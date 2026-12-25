import {TEXT_CHANGED} from './i18n';
import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {getGlass, subscribeGlass} from './glassSettings';

/*
 * Hero glass-cube lens.
 *
 * The glass is drawn in WebGL over the whole Hero artboard. Its body is clear:
 * everything under it (grid, text, title, portrait) is seen THROUGH the glass,
 * refracted along the cube's own facets and split into RGB bands. The refraction
 * fades to zero at the rim so the artwork's outline stays exactly as drawn; the
 * artwork's prismatic colour is screened on top. Outside the silhouette the
 * canvas is transparent, so the real, selectable HTML stays crisp.
 *
 * The refracted copy is rasterised from the live DOM (every glyph is drawn at
 * the exact position the browser laid it out), so it always matches the page.
 * The glass follows the pointer with a soft lag.
 */

const GLASS_URL = '/media/hero-glass-cube.webp';
const GLASS = {x: 250, y: -62, size: 1023};           // square artboard box that holds the cube artwork
const GLASS_CENTER = {x: GLASS.x + GLASS.size / 2, y: GLASS.y + GLASS.size / 2};
const BASE_SCALE = 1.36;                              // artwork scale when the "size" setting is BASE_SIZE
const BASE_SIZE = 79;
const BLOB = {x: GLASS_CENTER.x, y: GLASS_CENTER.y, halfW: 313, halfH: 319}; // artwork silhouette at scale 1
const cubeScale = () => BASE_SCALE * getGlass().size / BASE_SIZE;
const ARTBOARD_WIDTH = 1440;
const CAMERA_DISTANCE = 900;
const DEG = Math.PI / 180;

// Motion tuning (artboard px / degrees / 1-per-second).
const FLOAT_PX = 0;
// Movement area: the whole Hero BELOW the nav bar. The nav rule sits at y=57 (artboard px).
const NAV_BOTTOM = 58;         // the nav bar's bottom rule; the cube may rise to touch it
const BREATHE = 0;
const TILT_X = 0;
const TILT_Y = 0;

const VERTEX = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uGlass;  // premultiplied RGBA cube artwork
  uniform sampler2D uText;   // premultiplied RGBA: everything that sits under the glass
  uniform vec2 uBuffer;      // drawing buffer size in px
  uniform vec2 uRegion;      // artboard size in px
  uniform float uRot;        // mesh roll (rad, counter-clockwise) so the lens field turns with the cube
  uniform float uTime;
  uniform float uMix;        // 0 = nothing refracted yet, 1 = full scene
  varying vec2 vUv;

  // Look settings (live, from the settings panel).
  uniform float uStrength, uEdge, uDisp, uFrost, uSolid, uScreen, uTint, uBright, uSat, uOpacity;
  uniform float uBendPx, uMaxPx;  // artboard px of displacement at full gradient / upper limit

  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  void main() {
    vec4 g = texture2D(uGlass, vUv);
    if (g.a < 0.003) discard;

    // Lens field from the artwork: blurred luminance relief (the facets) and
    // blurred silhouette (near the rim).
    float e = 8.0 / 1023.0;
    vec2 gradL = vec2(
      luma(textureLod(uGlass, vUv + vec2(e, 0.0), 3.5).rgb) - luma(textureLod(uGlass, vUv - vec2(e, 0.0), 3.5).rgb),
      luma(textureLod(uGlass, vUv + vec2(0.0, e), 3.5).rgb) - luma(textureLod(uGlass, vUv - vec2(0.0, e), 3.5).rgb)
    );
    float ea = 32.0 / 1023.0;
    vec2 gradA = vec2(
      textureLod(uGlass, vUv + vec2(ea, 0.0), 4.0).a - textureLod(uGlass, vUv - vec2(ea, 0.0), 4.0).a,
      textureLod(uGlass, vUv + vec2(0.0, ea), 4.0).a - textureLod(uGlass, vUv - vec2(0.0, ea), 4.0).a
    );
    vec2 grad = gradL * uStrength + gradA * uEdge;
    float cr = cos(uRot), sr = sin(uRot);
    vec2 gs = vec2(cr * grad.x - sr * grad.y, sr * grad.x + cr * grad.y);

    // Refraction only inside the body: it fades to zero towards the outline.
    float interior = smoothstep(0.72, 0.97, textureLod(uGlass, vUv, 4.5).a);
    vec2 offsetPx = gs * uBendPx * interior;
    offsetPx *= min(1.0, uMaxPx / max(length(offsetPx), 1e-3));
    vec2 off = offsetPx / uRegion;

    vec2 screenUv = gl_FragCoord.xy / uBuffer;

    // Spectral dispersion: 8 taps along the displacement, tinted red -> blue.
    vec3 color = vec3(0.0);
    vec3 cover = vec3(0.0);
    vec3 wsum = vec3(0.0);
    if (uDisp < 0.001) {
      vec4 s = textureLod(uText, screenUv + off, uFrost);
      color = s.rgb * uMix;
      cover = vec3(s.a) * uMix;
    } else {
      for (int i = 0; i < 8; i++) {
        float t = float(i) / 7.0;
        vec3 w = vec3(smoothstep(0.55, 0.0, t), 1.0 - abs(2.0 * t - 1.0) * 0.9, smoothstep(0.45, 1.0, t));
        vec2 uv = screenUv + off * (1.0 + uDisp * (t - 0.5) * 2.0);
        vec4 s = textureLod(uText, uv, uFrost);
        color += s.rgb * w;
        cover += s.a * w;
        wsum += w;
      }
      color = color / wsum * uMix;
      cover = cover / wsum * uMix;
    }

    // The scene behind the glass over the page background, a touch darker inside.
    vec3 scene = vec3(0.0039) * (1.0 - cover) + color;
    vec3 inner = scene * (1.0 - uTint * interior);

    // Artwork colour (un-premultiplied), screened over the refracted scene so its
    // dark areas stay see-through and its prismatic edges keep their colour.
    vec3 art = g.rgb / max(g.a, 0.001) * uBright;
    art = max(mix(vec3(luma(art)), art, uSat), 0.0);
    vec3 screened = 1.0 - (1.0 - inner) * (1.0 - clamp(art * uScreen, 0.0, 1.0));
    vec3 solid = mix(inner, art, g.a);
    vec3 rgb = mix(screened, solid, uSolid);

    gl_FragColor = vec4(rgb * g.a, g.a) * uMix * uOpacity;
  }
`;

/** Draws everything that sits under the glass (rules, images, glyphs) into `canvas`. */
export async function paintScene(canvas, artboard, texScale, region) {
  canvas.width = Math.max(1, Math.round(region.w * texScale));
  canvas.height = Math.max(1, Math.round(region.h * texScale));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(texScale, 0, 0, texScale, 0, 0);
  ctx.clearRect(0, 0, region.w, region.h);

  // Rules and the vertical grid line (offset* ignores their reveal animation).
  artboard.querySelectorAll('.hero-rule, .hero-grid-line').forEach(el => {
    ctx.fillStyle = getComputedStyle(el).backgroundColor;
    ctx.fillRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight);
  });

  // Title SVGs, portrait and small graphics.
  const images = Array.from(artboard.querySelectorAll('img.hero-title-svg, img.hero-portrait, img.hero-graphic'));
  await Promise.all(images.map(img => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
  images.forEach(img => {
    if (!img.complete || !img.naturalWidth) return;
    let x = 0, y = 0;
    for (let el = img; el && el !== artboard; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
    ctx.drawImage(img, x, y, img.offsetWidth, img.offsetHeight);
  });

  // Text: one fillText per character at the position the browser gave it.
  const box = artboard.getBoundingClientRect();
  const scale = box.width / region.w || 1;
  const range = document.createRange();
  artboard.querySelectorAll('.hero-text').forEach(el => {
    const layerOpacity = parseFloat(el.style.opacity || '1');
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent || !node.textContent) continue;
      const cs = getComputedStyle(parent);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fillStyle = cs.color;
      ctx.globalAlpha = Number.isFinite(layerOpacity) ? layerOpacity : 1;
      ctx.textBaseline = 'alphabetic';
      const ascent = ctx.measureText('Mg').fontBoundingBoxAscent;
      const text = node.textContent;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (!ch.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.width && !r.height) continue;
        const x = (r.left - box.left) / scale;
        const top = (r.top - box.top) / scale;
        const baseline = Number.isFinite(ascent) ? top + ascent : top + (r.height / scale) * 0.8;
        ctx.fillText(ch, x, baseline);
      }
    }
  });
  ctx.globalAlpha = 1;
}

export default function GlassLens({onReady, onFail}) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const artboard = host?.parentElement;
    if (!host || !artboard) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-lens-canvas';
    canvas.setAttribute('aria-hidden', 'true');

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, premultipliedAlpha: true});
    } catch (error) {
      onFail?.();
      return undefined;
    }
    host.appendChild(canvas);
    renderer.setClearColor(0x000000, 0);

    const region = {w: ARTBOARD_WIDTH, h: artboard.offsetHeight || 900};

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, region.w / region.h, 10, CAMERA_DISTANCE * 4);
    camera.position.set(0, 0, CAMERA_DISTANCE);

    const textCanvas = document.createElement('canvas');
    const textTexture = new THREE.CanvasTexture(textCanvas);
    textTexture.minFilter = THREE.LinearMipmapLinearFilter;
    textTexture.magFilter = THREE.LinearFilter;
    textTexture.generateMipmaps = true;
    textTexture.premultiplyAlpha = true;

    const glassTexture = new THREE.Texture();
    glassTexture.premultiplyAlpha = true;
    glassTexture.generateMipmaps = true;
    glassTexture.minFilter = THREE.LinearMipmapLinearFilter;
    glassTexture.magFilter = THREE.LinearFilter;

    const uniforms = {
      uGlass: {value: glassTexture},
      uText: {value: textTexture},
      uBuffer: {value: new THREE.Vector2(1, 1)},
      uRegion: {value: new THREE.Vector2(region.w, region.h)},
      uTime: {value: 0},
      uRot: {value: 0},
      uStrength: {value: 0}, uEdge: {value: 0}, uDisp: {value: 0}, uFrost: {value: 0},
      uSolid: {value: 0}, uScreen: {value: 1}, uTint: {value: 0}, uBright: {value: 1},
      uSat: {value: 1}, uOpacity: {value: 1}, uBendPx: {value: 250}, uMaxPx: {value: 80},
      uMix: {value: 0}
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
      transparent: true,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false
    });
    const geometry = new THREE.PlaneGeometry(GLASS.size, GLASS.size);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    let ready = false;
    let visible = true;
    let frame = 0;
    let lastTime = 0;
    const mixDuration = 1.4;               // seconds for the glass to fade in
    let revealStart = null;                // set once every hero animation has finished
    const target = {x: 0, y: 0};          // window-normalised pointer (-1..1) for the tilt
    const current = {x: 0, y: 0};
    const pointer = {x: 0, y: 0, active: false};
    const follow = {x: BLOB.x, y: BLOB.y}; // where the centre of the glass currently is
    const buffer = new THREE.Vector2();
    let spin = 0;                          // accumulated spin, degrees clockwise
    const drag = {active: false, vel: 0, last: 0, t: 0};   // drag-to-spin (deg, deg/s)
    let topReachPx = null;                 // smoothed top clearance, in artboard px (see render)

    const applySize = () => {
      const box = artboard.getBoundingClientRect();
      const scale = box.width / ARTBOARD_WIDTH || 1;
      region.h = artboard.offsetHeight || region.h;
      const dpr = window.devicePixelRatio || 1;
      const pr = Math.min(2, dpr * scale);
      renderer.setPixelRatio(1);
      renderer.setSize(Math.round(region.w * pr), Math.round(region.h * pr), false);
      renderer.getDrawingBufferSize(buffer);
      uniforms.uBuffer.value.copy(buffer);
      uniforms.uRegion.value.set(region.w, region.h);
      camera.fov = 2 * Math.atan(region.h / 2 / CAMERA_DISTANCE) / DEG;
      camera.aspect = region.w / region.h;
      camera.updateProjectionMatrix();
      return Math.min(2, Math.max(1, dpr * scale));
    };

    let texScale = applySize();
    let rasterToken = 0;
    const raster = async () => {
      const token = ++rasterToken;
      try {
        await document.fonts.ready;
        if (disposed || token !== rasterToken) return;
        await paintScene(textCanvas, artboard, texScale, region);
        if (disposed || token !== rasterToken) return;
        textTexture.needsUpdate = true;
        renderOnce();
      } catch (error) {
        console.warn('Glass lens scene raster failed', error);
      }
    };

    const render = time => {
      const delta = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
      lastTime = time;
      const moving = !reduced.matches;
      const st = getGlass();
      const sizeK = cubeScale();
      // Movement area = the Hero below the nav bar's bottom rule (NAV_BOTTOM). The whole cube
      // (its real, current size) stays inside it: it touches the left / right / bottom edges
      // and the top rule, and the pointer maps evenly across the area so all four corners are
      // reached equally. BLOB is only where it rests before the pointer arrives.
      // Left/right/bottom have nothing to clear, so they use the full, tight, slightly-negative
      // margin (0.96x): the cube runs a hair past the true edge rather than stopping short of
      // it, and that margin is a constant so that motion stays perfectly smooth.
      // The top needs to clear the nav bar's own row (About/Works/Process) at every spin angle,
      // including the diagonal, where the cube's rotated footprint reaches furthest up — but
      // reading that true, exact clearance straight off the live rotation every frame made the
      // follow target itself flinch with every small, fast wheel of the cube (it also tilts a
      // little extra with left/right pointer position), which read as jitter rather than a
      // smooth glide. So it's read through a slow low-pass filter instead: it still settles on
      // the exact right number, just over roughly half a second, which smooths out that flinch
      // while still easily keeping pace with the cube's actual (much slower, ~20s-per-cycle)
      // spin — so it stays both smooth and, for all practical purposes, just as tight.
      const edgeHalfW = BLOB.halfW * sizeK * 0.96;
      const edgeHalfH = BLOB.halfH * sizeK * 0.96 + FLOAT_PX;
      const cosZ = Math.abs(Math.cos(mesh.rotation.z));
      const sinZ = Math.abs(Math.sin(mesh.rotation.z));
      const liveTopReach = edgeHalfW * sinZ + edgeHalfH * cosZ;
      if (topReachPx === null) topReachPx = liveTopReach;
      topReachPx += (liveTopReach - topReachPx) * (1 - Math.exp(-delta * 2));
      // Never let the smoothing itself relax the clearance below what this exact instant
      // truly needs — only let it damp the moments it would otherwise ease back off the rule.
      const safeTopReach = Math.max(topReachPx, liveTopReach);
      const minX = edgeHalfW;
      const maxX = Math.max(minX, region.w - edgeHalfW);
      const minY = NAV_BOTTOM + safeTopReach;
      const maxY = Math.max(minY, region.h - edgeHalfH);
      const baseX = (minX + maxX) / 2;
      const baseY = (minY + maxY) / 2;
      const reachX = st.follow / 100 * (maxX - minX) / 2;
      const reachY = st.follow / 100 * (maxY - minY) / 2;
      const restX = THREE.MathUtils.clamp(BLOB.x, minX, maxX);
      const restY = THREE.MathUtils.clamp(BLOB.y, minY, maxY);
      uniforms.uStrength.value = st.strength; uniforms.uEdge.value = st.edge;
      uniforms.uDisp.value = st.dispersion; uniforms.uFrost.value = st.frost;
      uniforms.uSolid.value = st.solid; uniforms.uScreen.value = st.screen;
      uniforms.uTint.value = st.tint; uniforms.uBright.value = st.brightness;
      uniforms.uSat.value = st.saturation; uniforms.uOpacity.value = st.opacity / 100;
      uniforms.uBendPx.value = 187 * sizeK; uniforms.uMaxPx.value = 58.7 * sizeK;
      const damping = moving ? 1 - Math.exp(-delta * 7) : 1;
      current.x += (target.x - current.x) * damping;
      current.y += (target.y - current.y) * damping;

      // The glass drifts towards the pointer (up to FOLLOW_REACH px), eased like the tuner.
      // The pointer is mapped through the cube's OWN travel band (minX/maxX, minY/maxY), not
      // the full window: the cube's centre can only ever sit somewhere in that band (it's what
      // keeps every edge in bounds), so the pointer reaching the near edge of that band — not
      // the far edge of the whole screen — is what should mean "fully there". For the top edge
      // in particular, that band starts right at the nav rule, not at the top of the window, so
      // hovering just under the nav bar (where someone naturally stops, rather than pushing the
      // pointer up over the menu text itself) already reads as "all the way up".
      let goalX = restX;
      let goalY = restY;
      if (moving && pointer.active) {
        const box = artboard.getBoundingClientRect();
        // The artboard is a fixed-size (region.w x region.h) box that CSS uniformly scales up
        // with `transform: scale(...)` to fill the real viewport — so getBoundingClientRect()
        // (real screen px) and region.w/region.h (its own unscaled, logical px) disagree by
        // that same scale factor on BOTH axes. minX/maxX/minY/maxY are all in that logical
        // space, so a real pointer position has to be converted into logical px first, on
        // both axes, before comparing against them.
        const localX = (pointer.x - box.left) * (region.w / box.width);
        const localY = (pointer.y - box.top) * (region.h / box.height);
        const nx = THREE.MathUtils.clamp((localX - minX) / ((maxX - minX) || 1) * 2 - 1, -1, 1);
        const ny = THREE.MathUtils.clamp((localY - minY) / ((maxY - minY) || 1) * 2 - 1, -1, 1);
        goalX = baseX + nx * reachX;
        goalY = baseY + ny * reachY;
      }
      const followDamping = moving ? 1 - Math.pow(1 - st.ease, delta * 60) : 1;
      follow.x += (goalX - follow.x) * followDamping;
      follow.y += (goalY - follow.y) * followDamping;

      const floatY = moving ? Math.sin(time * 0.00105) * FLOAT_PX : 0;
      const breathing = moving ? 1 + Math.sin(time * 0.00072) * BREATHE : 1;
      const centerX = GLASS_CENTER.x + (follow.x - BLOB.x);
      const centerY = GLASS_CENTER.y + (follow.y - BLOB.y) + floatY;
      mesh.position.set(centerX - region.w / 2, -(centerY - region.h / 2), 0);
      mesh.scale.setScalar(sizeK * breathing * (0.985 + 0.015 * uniforms.uMix.value));
      const fxn = reachX ? (follow.x - baseX) / reachX : 0;
      if (moving && !drag.active) {
        spin += (st.spin + drag.vel) * delta;
        drag.vel *= Math.pow(st.inertia, delta * 60);
        if (Math.abs(drag.vel) < 0.01) drag.vel = 0;
      }
      mesh.rotation.x = moving ? current.y * TILT_X * DEG : 0;
      mesh.rotation.y = moving ? current.x * TILT_Y * DEG : 0;
      mesh.rotation.z = moving ? -(spin + fxn * st.mouseRot) * DEG : 0;
      uniforms.uRot.value = mesh.rotation.z;

      const sinceReveal = revealStart === null ? -1 : time / 1000 - revealStart;
      uniforms.uMix.value = reduced.matches ? 1 : THREE.MathUtils.smoothstep(sinceReveal, 0, mixDuration);
      uniforms.uTime.value = moving ? time / 1000 : 0;
      renderer.render(scene, camera);
    };

    const renderOnce = () => {
      if (disposed || !ready) return;
      render(performance.now());
    };

    const loop = time => {
      if (disposed) return;
      render(time);
      frame = visible && !reduced.matches ? requestAnimationFrame(loop) : 0;
    };
    const startLoop = () => {
      if (!frame && !disposed && ready) frame = requestAnimationFrame(loop);
    };

    const scheduleReveal = () => {
      if (reduced.matches) {
        revealStart = 0;
        renderOnce();
        return;
      }
      const running = artboard.getAnimations({subtree: true}).filter(anim => {
        const timing = anim.effect?.getComputedTiming();
        return timing && Number.isFinite(timing.endTime);
      });
      Promise.allSettled(running.map(anim => anim.finished)).then(() => {
        if (disposed) return;
        revealStart = performance.now() / 1000;
        startLoop();
      });
    };

    const updatePointer = event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      target.x = (event.clientX / window.innerWidth - 0.5) * 2;
      target.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const resetPointer = () => {
      pointer.active = false;
      target.x = 0;
      target.y = 0;
    };
    // `mouseleave` on <html> is meant to catch the pointer leaving the browser window entirely
    // (switching apps, moving to another monitor) so the cube doesn't stay stuck wherever the
    // pointer last was — but Chrome can also fire it for a single frame during a fast swipe
    // toward the screen edge, even though the pointer never actually left the window. Since that
    // happens right when someone is swiping the cube out to an edge or corner, treating it the
    // same as a real "pointer left" reset made the cube flinch back to its resting position
    // instead of reaching the edge. event.clientX/Y double-check whether the pointer is really
    // outside the window before resetting.
    const handleDocumentMouseLeave = event => {
      const reallyLeft = event.clientY <= 0 || event.clientX <= 0
        || event.clientX >= window.innerWidth || event.clientY >= window.innerHeight;
      if (reallyLeft) resetPointer();
    };

    // Drag the cube to spin it. Only a mouse press that lands on the cube (and not on a link or
    // button) starts a drag, so the rest of the page keeps working.
    const cubeScreen = () => {
      const box = artboard.getBoundingClientRect();
      const scale = box.width / ARTBOARD_WIDTH || 1;
      return {
        x: box.left + (GLASS_CENTER.x + follow.x - BLOB.x) * scale,
        y: box.top + (GLASS_CENTER.y + follow.y - BLOB.y) * scale,
        r: BLOB.halfW * cubeScale() * scale * 0.85
      };
    };
    const angleTo = (c, e) => Math.atan2(e.clientY - c.y, e.clientX - c.x) / DEG;
    const onDragStart = event => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || reduced.matches || !ready || !getGlass().drag) return;
      if (event.target.closest?.('a, button, input, textarea, select, label, [role="button"], .glass-settings')) return;
      const c = cubeScreen();
      if (Math.hypot(event.clientX - c.x, event.clientY - c.y) > c.r) return;
      drag.active = true;
      drag.vel = 0;
      drag.last = angleTo(c, event);
      drag.t = performance.now();
      event.preventDefault();
    };
    const onDragMove = event => {
      if (!drag.active) return;
      const c = cubeScreen();
      const a = angleTo(c, event);
      let d = a - drag.last;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      const now = performance.now();
      spin += d;
      drag.vel = THREE.MathUtils.clamp(d / (Math.max(1, now - drag.t) / 1000), -900, 900);
      drag.last = a;
      drag.t = now;
    };
    const onDragEnd = () => { drag.active = false; };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (disposed) return;
        texScale = applySize();
        raster();
        renderOnce();
      }, 150);
    };
    const onFonts = () => raster();
    const onMotionChange = () => {
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        renderOnce();
      } else startLoop();
    };
    // Keeps the live clock (and anything else that changes) fresh under the glass.
    const refresh = setInterval(() => {
      if (visible && ready) raster();
    }, 10000);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
    });
    observer.observe(artboard);

    const unsubscribe = subscribeGlass(() => { if (!frame) renderOnce(); });
    window.addEventListener('pointermove', updatePointer, {passive: true});
    window.addEventListener('pointerdown', onDragStart);
    window.addEventListener('pointermove', onDragMove, {passive: true});
    window.addEventListener('pointerup', onDragEnd);
    window.addEventListener('pointercancel', onDragEnd);
    document.documentElement.addEventListener('mouseleave', handleDocumentMouseLeave);
    window.addEventListener('blur', resetPointer);
    window.addEventListener('resize', onResize);
    document.fonts?.addEventListener?.('loadingdone', onFonts);
    window.addEventListener(TEXT_CHANGED, onFonts);
    reduced.addEventListener('change', onMotionChange);

    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (disposed) return;
      glassTexture.image = image;
      glassTexture.needsUpdate = true;
      ready = true;
      raster().finally(() => {
        if (disposed) return;
        renderOnce();
        onReady?.();
        startLoop();
        scheduleReveal();
      });
    };
    image.onerror = () => {
      if (!disposed) onFail?.();
    };
    image.src = GLASS_URL;

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(resizeTimer);
      clearInterval(refresh);
      observer.disconnect();
      unsubscribe();
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerdown', onDragStart);
      window.removeEventListener('pointermove', onDragMove);
      window.removeEventListener('pointerup', onDragEnd);
      window.removeEventListener('pointercancel', onDragEnd);
      document.documentElement.removeEventListener('mouseleave', handleDocumentMouseLeave);
      window.removeEventListener('blur', resetPointer);
      window.removeEventListener('resize', onResize);
      document.fonts?.removeEventListener?.('loadingdone', onFonts);
      window.removeEventListener(TEXT_CHANGED, onFonts);
      reduced.removeEventListener('change', onMotionChange);
      geometry.dispose();
      material.dispose();
      glassTexture.dispose();
      textTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={hostRef} className="hero-lens-host" aria-hidden="true"/>;
}
