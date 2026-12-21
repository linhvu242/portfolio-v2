import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';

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
const BLOB = {x: GLASS_CENTER.x, y: GLASS_CENTER.y, halfW: 313, halfH: 319}; // visible silhouette of the artwork
const ARTBOARD_WIDTH = 1440;
const CAMERA_DISTANCE = 900;
const DEG = Math.PI / 180;

// Motion tuning (artboard px / degrees / 1-per-second).
const FLOAT_PX = 10;
const BREATHE = 0.012;
const TILT_X = 3.2;
const TILT_Y = 4.2;
const SPIN_DEG_PER_S = 14;     // constant spin of the cube (negative = counter-clockwise)
const MOUSE_ROT = 8;           // extra degrees of roll that follow the pointer
const FOLLOW_SPEED = 3.2;      // how fast the glass chases the pointer (higher = tighter)
const CORNER_REACH = 0;        // px the cube CENTRE may go past each Hero edge (0 = it can sit on an edge/corner)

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

  // Look settings (from the tuner).
  const float STRENGTH = 1.0;     // bend that follows the facets
  const float EDGE = 1.2;         // bend close to the rim (inside the body)
  const float DISPERSION = 0.55;  // red / green / blue split
  const float SOLID = 0.12;       // 0 = fully clear, 1 = artwork opaque
  const float TINT = 0.3;         // slight darkening inside the glass
  const float BRIGHTNESS = 1.0;
  const float SATURATION = 1.1;
  const float BEND_PX = 175.0;    // artboard px of displacement at full gradient
  const float MAX_PX = 56.0;      // upper limit of the displacement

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
    vec2 grad = gradL * STRENGTH + gradA * EDGE;
    float cr = cos(uRot), sr = sin(uRot);
    vec2 gs = vec2(cr * grad.x - sr * grad.y, sr * grad.x + cr * grad.y);

    // Refraction only inside the body: it fades to zero towards the outline.
    float interior = smoothstep(0.72, 0.97, textureLod(uGlass, vUv, 4.5).a);
    vec2 offsetPx = gs * BEND_PX * interior;
    offsetPx *= min(1.0, MAX_PX / max(length(offsetPx), 1e-3));
    vec2 off = offsetPx / uRegion;

    vec2 screenUv = gl_FragCoord.xy / uBuffer;

    // Spectral dispersion: 8 taps along the displacement, tinted red -> blue.
    vec3 color = vec3(0.0);
    vec3 cover = vec3(0.0);
    vec3 wsum = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float t = float(i) / 7.0;
      vec3 w = vec3(smoothstep(0.55, 0.0, t), 1.0 - abs(2.0 * t - 1.0) * 0.9, smoothstep(0.45, 1.0, t));
      vec2 uv = screenUv + off * (1.0 + DISPERSION * (t - 0.5) * 2.0);
      vec4 s = texture2D(uText, uv);
      color += s.rgb * w;
      cover += s.a * w;
      wsum += w;
    }
    color = color / wsum * uMix;
    cover = cover / wsum * uMix;

    // The scene behind the glass over the page background, a touch darker inside.
    vec3 scene = vec3(0.0039) * (1.0 - cover) + color;
    vec3 inner = scene * (1.0 - TINT * interior);

    // Artwork colour (un-premultiplied), screened over the refracted scene so its
    // dark areas stay see-through and its prismatic edges keep their colour.
    vec3 art = g.rgb / max(g.a, 0.001) * BRIGHTNESS;
    art = max(mix(vec3(luma(art)), art, SATURATION), 0.0);
    vec3 screened = 1.0 - (1.0 - inner) * (1.0 - clamp(art, 0.0, 1.0));
    vec3 solid = mix(inner, art, g.a);
    vec3 rgb = mix(screened, solid, SOLID);

    gl_FragColor = vec4(rgb * g.a, g.a) * uMix;
  }
`;

/** Draws everything that sits under the glass (rules, images, glyphs) into `canvas`. */
async function paintScene(canvas, artboard, texScale, region) {
  canvas.width = Math.max(1, Math.round(region.w * texScale));
  canvas.height = Math.max(1, Math.round(region.h * texScale));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(texScale, 0, 0, texScale, 0, 0);
  ctx.clearRect(0, 0, region.w, region.h);

  // Rules and the vertical grid line (offset* ignores their reveal animation).
  ctx.fillStyle = '#343434';
  artboard.querySelectorAll('.hero-rule, .hero-grid-line').forEach(el => {
    ctx.fillRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight);
  });

  // Title SVGs, portrait and small graphics.
  const images = Array.from(artboard.querySelectorAll('img.hero-title-svg, img.hero-portrait, img.hero-graphic'));
  await Promise.all(images.map(img => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
  images.forEach(img => {
    if (!img.complete || !img.naturalWidth) return;
    ctx.drawImage(img, img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight);
  });

  // Text: one fillText per character at the position the browser gave it.
  const box = artboard.getBoundingClientRect();
  const scale = box.width / ARTBOARD_WIDTH || 1;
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
    textTexture.minFilter = THREE.LinearFilter;
    textTexture.magFilter = THREE.LinearFilter;
    textTexture.generateMipmaps = false;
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
      const damping = moving ? 1 - Math.exp(-delta * 7) : 1;
      current.x += (target.x - current.x) * damping;
      current.y += (target.y - current.y) * damping;

      // The glass chases the pointer (in artboard px), clamped to the Hero rectangle so it can reach every edge and corner.
      let goalX = BLOB.x;
      let goalY = BLOB.y;
      if (moving && pointer.active) {
        const box = artboard.getBoundingClientRect();
        const scale = box.width / ARTBOARD_WIDTH || 1;
        goalX = (pointer.x - box.left) / scale;
        goalY = (pointer.y - box.top) / scale;
        // No size-based padding: the centre can travel over the whole Hero (nav bar and all
        // four corners), whatever the cube's size is.
        goalX = THREE.MathUtils.clamp(goalX, -CORNER_REACH, region.w + CORNER_REACH);
        goalY = THREE.MathUtils.clamp(goalY, -CORNER_REACH, region.h + CORNER_REACH);
      }
      const followDamping = moving ? 1 - Math.exp(-delta * FOLLOW_SPEED) : 1;
      follow.x += (goalX - follow.x) * followDamping;
      follow.y += (goalY - follow.y) * followDamping;

      const floatY = moving ? Math.sin(time * 0.00105) * FLOAT_PX : 0;
      const breathing = moving ? 1 + Math.sin(time * 0.00072) * BREATHE : 1;
      const centerX = GLASS_CENTER.x + (follow.x - BLOB.x);
      const centerY = GLASS_CENTER.y + (follow.y - BLOB.y) + floatY;
      mesh.position.set(centerX - region.w / 2, -(centerY - region.h / 2), 0);
      mesh.scale.setScalar(breathing * (0.985 + 0.015 * uniforms.uMix.value));
      if (moving) spin += SPIN_DEG_PER_S * delta;
      mesh.rotation.x = moving ? current.y * TILT_X * DEG : 0;
      mesh.rotation.y = moving ? current.x * TILT_Y * DEG : 0;
      mesh.rotation.z = moving ? -(spin + current.x * MOUSE_ROT) * DEG : 0;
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

    window.addEventListener('pointermove', updatePointer, {passive: true});
    document.documentElement.addEventListener('mouseleave', resetPointer);
    window.addEventListener('blur', resetPointer);
    window.addEventListener('resize', onResize);
    document.fonts?.addEventListener?.('loadingdone', onFonts);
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
      window.removeEventListener('pointermove', updatePointer);
      document.documentElement.removeEventListener('mouseleave', resetPointer);
      window.removeEventListener('blur', resetPointer);
      window.removeEventListener('resize', onResize);
      document.fonts?.removeEventListener?.('loadingdone', onFonts);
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
