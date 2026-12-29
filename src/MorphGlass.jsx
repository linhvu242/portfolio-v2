import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {paintScene} from './GlassLens';
import {TEXT_CHANGED} from './i18n';
import './morph-glass.css';
import {createMercury} from './mercury';
import {MORPH_FRAGMENT, MORPH_VERTEX} from './morphShader';
import {LOBES, breakStart, canBreak, canHold, phasesOf, stateAt} from './morphTimeline';
import {isStill} from './pageTransition';

const REST = {x: 761, y: 449};   // on a phone .hero-stage says where, see measure(). Centre of the current Hero cube on the 1440 x 900 artboard
const UNIT = 322;                // artboard px per shader unit; gives the outline size of the cube in the drawing
const DESK = 0.56;               // the cube on a desktop next to that one
const HALF = 0.6;                 // cube half edge, same as in the shader
const GAP = 12;                  // artboard px kept free between the cube and the nav line
const EDGE = 4;                  // the same for the left, right and bottom edge of the window
const ROOM = {across: 0.72, down: 0.8};   // on a phone: how much of its place, see .hero-stage, the cube takes
const TUCKED = 0.5;              // size of the cube in a corner, relative to the middle of the stage
const BASE_DPR = 2;
const COMPILE_TIME = 4000;       // ms to wait for the shaders at most, then they are finished in the first frame
const DEG = Math.PI / 180;

/*
 * Draws the morph inside the Hero artboard, above the text. `clock` owns the time
 * ({t, tick(delta)}), `settings` is a ref so sliders never rebuild the scene.
 */
export default function MorphGlass({clock, settings, onReady, onFail, onTouch, onVisible}) {
  const hostRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const artboard = host?.parentElement;
    const button = buttonRef.current;
    if (!host || !artboard) return undefined;

    const canvas = document.createElement('canvas');
    canvas.className = 'hero-lens-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, premultipliedAlpha: true});
    } catch (error) {
      onFail?.('Trình duyệt này không bật WebGL, đang hiển thị khối kính hiện tại.');
      return undefined;
    }
    renderer.setClearColor(0x000000, 0);

    let disposed = false;
    let failed = false;
    let frame = 0;
    let last = 0;
    let quality = 1;             // lowered when the GPU cannot keep up
    let slow = 0;
    let rasterId = 0;
    let visible = true;          // the Hero is on screen
    let dirty = true;            // something other than time or pointer changed
    let drawn = '';
    let drawnSettings = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    // All positions are artboard px. `side` = what a very wide window shows beyond the artboard on each side.
    const region = {w: 1440, h: artboard.offsetHeight || 900, side: 0, fits: 0};   // fits: the width of the window it was measured in
    // Where the cube rests, and how large it is next to the drawing. `aim` is the height the mouse is measured from.
    const rest = {x: REST.x, y: REST.y, aim: REST.y, scale: DESK};
    const centre = {x: REST.x, y: REST.y};
    const pointer = {x: 0, y: 0, active: false, led: false};   // led: the mouse decided where the cube is
    const shown = {yaw: 0, floatPx: 0};   // last drawn pose: the break starts from it
    const lag = {x: 0, y: 0, tx: 0, ty: 0, near: 0};   // near: 0..1, how present the pointer is
    const drag = {on: false, moved: false, id: 0, x: 0, y: 0, startX: 0, startY: 0, vx: 0, vy: 0, time: 0, free: 1, from: [0, 0]};
    let tuck = 0;                         // 0 = resting size, 1 = small enough to sit in a corner
    const reach = {x: 0, y: 0};           // half size of the turned cube on screen, artboard px
    let navLine = artboard.querySelector('.hero-rule-top')?.offsetTop ?? 57;
    const hole = {x: 0, y: 0, push: 0};
    const rotation = new THREE.Matrix4();
    const euler = new THREE.Euler(0, 0, 0, 'XYZ');

    const page = document.createElement('canvas');
    const makePageTexture = () => {
      const texture = new THREE.CanvasTexture(page);
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.premultiplyAlpha = true;
      return texture;
    };
    let pageTexture = makePageTexture();

    const uniforms = {
      uPage: {value: pageTexture},
      uBuffer: {value: new THREE.Vector2()}, uRegion: {value: new THREE.Vector2()}, uCenter: {value: new THREE.Vector2()},
      uRotation: {value: new THREE.Matrix3()},
      uBalls: {value: new Float32Array(LOBES * 4)}, uCount: {value: LOBES},
      uTouch: {value: new THREE.Vector4()}
    };
    for (const name of ['Unit', 'Time', 'Neck', 'Glass', 'Morph', 'Ripple', 'Round', 'Scene', 'Chrome', 'Iris',
      'Refraction', 'Dispersion', 'Frost', 'Light', 'Blue', 'Orange', 'Pink', 'Clear', 'Crystal', 'Sweep', 'SweepAt']) uniforms[`u${name}`] = {value: 0};

    const material = new THREE.ShaderMaterial({
      vertexShader: MORPH_VERTEX, fragmentShader: MORPH_FRAGMENT, uniforms,
      transparent: true, blending: THREE.NoBlending, depthTest: false, depthWrite: false
    });
    renderer.autoClear = false;
    const mercury = createMercury(renderer, uniforms);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(mesh);
    const camera = new THREE.Camera();

    renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
      failed = true;
      console.error('Morph shader failed', gl.getShaderInfoLog(fragment) || gl.getProgramInfoLog(program));
    };

    const pixelRatio = () => {
      const scale = artboard.getBoundingClientRect().width / region.w || 1;
      return Math.min(BASE_DPR, (window.devicePixelRatio || 1) * scale);
    };
    const measure = () => {
      region.w = artboard.offsetWidth || region.w;
      region.h = artboard.offsetHeight || region.h;
      navLine = artboard.querySelector('.hero-rule-top')?.offsetTop ?? 57;
      const stage = artboard.querySelector('.hero-stage');
      if (stage) {
        rest.x = stage.offsetLeft + stage.offsetWidth / 2;
        rest.y = rest.aim = stage.offsetTop + stage.offsetHeight / 2;
        rest.scale = Math.min(ROOM.across * stage.offsetWidth, ROOM.down * stage.offsetHeight) / (2 * HALF * Math.sqrt(3) * UNIT);
      } else {
        Object.assign(rest, {x: REST.x, y: REST.y * region.h / 900, aim: REST.y, scale: DESK});
      }
      dirty = true;
    };
    const resize = () => {
      measure();
      const scale = artboard.getBoundingClientRect().width / region.w || 1;
      region.side = Math.max(0, Math.ceil((artboard.parentElement.clientWidth / scale - region.w) / 2));
      host.style.left = host.style.right = `${-region.side}px`;
      region.fits = artboard.parentElement.clientWidth;
      const wide = region.w + 2 * region.side;
      const ratio = pixelRatio() * quality;
      renderer.setSize(Math.round(wide * ratio), Math.round(region.h * ratio), false);
      renderer.getDrawingBufferSize(uniforms.uBuffer.value);
      uniforms.uRegion.value.set(wide, region.h);
      mercury.resize(wide, region.h);
      dirty = true;
    };

    const raster = async () => {
      const id = ++rasterId;
      try {
        await document.fonts.ready;
        measure();   // the words may have moved the place of the cube
        // Paint off screen first: an await inside paintScene must never expose a half-drawn page.
        const next = document.createElement('canvas');
        const texScale = Math.max(1, pixelRatio());
        const margin = Math.round(region.side * texScale);
        await paintScene(next, artboard, texScale, region);
        if (disposed || id !== rasterId) return;
        const width = next.width + 2 * margin;
        if (page.width !== width || page.height !== next.height) {
          page.width = width;
          page.height = next.height;
          // WebGL texture storage has a fixed size, so a resized page needs a new texture.
          pageTexture.dispose();
          pageTexture = makePageTexture();
          uniforms.uPage.value = pageTexture;
        }
        const ctx = page.getContext('2d');
        ctx.clearRect(0, 0, page.width, page.height);
        ctx.drawImage(next, margin, 0);
        pageTexture.needsUpdate = true;
        dirty = true;
      } catch (error) {
        console.warn('Morph page raster failed', error);
      }
    };

    // Nearest centre at which the whole cube is on screen and below the nav line.
    const keepInside = (x, y) => ({
      x: Math.max(reach.x + EDGE - region.side, Math.min(region.w + region.side - reach.x - EDGE, x)),
      y: Math.max(navLine + GAP + reach.y, Math.min(region.h - reach.y - EDGE, y))
    });
    // Remembers where the hand is, not where the cube fits: it shrinks on the way out and then fits closer.
    const moveTo = (x, y) => {
      clock.place.wantX = Math.max(-region.side, Math.min(region.w + region.side, x)) - rest.x;
      clock.place.wantY = Math.max(navLine, Math.min(region.h, y)) - rest.y;
    };

    const toArtboard = event => {
      const box = artboard.getBoundingClientRect();
      return {x: (event.clientX - box.left) * region.w / box.width, y: (event.clientY - box.top) * region.h / box.height};
    };

    const draw = delta => {
      const s = settings.current;
      const still = reduced.matches;
      // On short screens the cube shrinks, so it always fits between the nav line and the bottom.
      const fullUnit = Math.min(UNIT * rest.scale * s.size, (region.h - navLine - GAP - EDGE) / (2 * HALF * Math.sqrt(3)));
      const restY = rest.y;
      const {place} = clock;
      // From the moment the liquid turns to glass the shape follows the mouse. While it is mercury it stays put.
      const p = phasesOf(s);
      const led = still ? 0 : Math.min(1, Math.max(0, (clock.t - p.flow) / 0.9));
      if (led > 0 && !drag.on) {
        // Checked every frame: scrolling moves the Hero away from under a mouse that stands still.
        const at = toArtboard({clientX: pointer.x, clientY: pointer.y});
        if (pointer.active && at.y >= 0 && at.y <= region.h) {
          moveTo(rest.x + (at.x - rest.x) * s.follow, restY + (at.y - restY) * s.follow);
          pointer.led = true;
        } else if (pointer.led) {
          place.wantX = place.wantY = 0;   // the mouse left: back into the composition
          pointer.led = false;
        }
      }
      const out = Math.max(Math.abs(place.wantX) / (region.w * 0.5 + region.side), Math.abs(place.wantY) / (region.h * 0.5));
      const outEased = Math.min(1, Math.max(0, (out - 0.2) / 0.5));
      tuck += (outEased * outEased * (3 - 2 * outEased) - tuck) * (1 - Math.exp(-delta * 9));
      const unit = fullUnit * (1 - (1 - TUCKED) * tuck);
      const st = stateAt(clock.t, s, {still, balls: uniforms.uBalls.value, touch: clock.touch});

      if (pointer.active && !still) {
        const box = artboard.getBoundingClientRect();
        lag.tx = (pointer.x - box.left) * region.w / box.width - rest.x;
        lag.ty = (pointer.y - box.top) * region.h / box.height - rest.aim;
      } else {
        lag.tx = place.x;
        lag.ty = place.y;
      }
      const damping = 1 - Math.exp(-delta * 4);
      lag.x += (lag.tx - lag.x) * damping;
      lag.y += (lag.ty - lag.y) * damping;
      lag.near += ((pointer.active && !still ? 1 : 0) - lag.near) * damping;

      // Where the cube was dragged to. It trails the hand a little and leans into the movement.
      const chase = 1 - Math.exp(-delta * (drag.on ? 16 : 5.5 * Math.max(led, 0.2)));   // heavy glass: it trails the mouse softly
      const goal = keepInside(rest.x + place.wantX, restY + place.wantY);
      const toX = goal.x - rest.x, toY = goal.y - restY;
      // Untouched it rests exactly in the composition of the Hero.
      const moved = place.wantX !== 0 || place.wantY !== 0;
      place.x += ((moved ? toX : 0) - place.x) * chase;
      place.y += ((moved ? toY : 0) - place.y) * chase;
      drag.free += ((drag.on ? 0 : 1) - drag.free) * damping;
      const leanX = still ? 0 : Math.max(-1, Math.min(1, ((moved ? toX : 0) - place.x) / (160 * rest.scale))) * 16 * st.grip;
      const leanY = still ? 0 : Math.max(-1, Math.min(1, ((moved ? toY : 0) - place.y) / (160 * rest.scale))) * 16 * st.grip;

      // Paused and settled: keep the last frame instead of redrawing the same one.
      const frameKey = `${clock.t} ${lag.x.toFixed(1)} ${lag.y.toFixed(1)} ${lag.near.toFixed(2)} ${place.x.toFixed(1)} ${place.y.toFixed(1)} ${drag.free.toFixed(2)} ${tuck.toFixed(3)} ${still}`;
      if (!dirty && frameKey === drawn && s === drawnSettings) return;
      dirty = false;
      drawn = frameKey;
      drawnSettings = s;

      euler.set(
        st.pitch + ((lag.y - place.y) / region.h * 2 * s.tilt * st.grip + leanY) * DEG,
        st.yaw + ((lag.x - place.x) / region.w * 2 * s.tilt * st.grip + leanX) * DEG, st.roll
      );
      rotation.makeRotationFromEuler(euler).transpose();
      uniforms.uRotation.value.setFromMatrix4(rotation);

      // The turned cube is measured every frame, so not even a corner of it crosses the limits.
      const e = rotation.elements;
      reach.x = HALF * unit * (Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]));
      reach.y = HALF * unit * (Math.abs(e[4]) + Math.abs(e[5]) + Math.abs(e[6]));
      const freeX = rest.x + place.x;
      const freeY = restY + place.y + st.floatPx * rest.scale * (0.4 + 0.6 * drag.free);
      const kept = keepInside(freeX, freeY);
      centre.x = freeX + (kept.x - freeX) * st.grip;
      centre.y = freeY + (kept.y - freeY) * st.grip;
      uniforms.uCenter.value.set(centre.x + region.side, centre.y);

      if (st.touch) uniforms.uTouch.value.set(st.touch.x, st.touch.y, st.touch.radius, Math.max(st.touch.on, 1e-4));
      else uniforms.uTouch.value.set(0, 0, 0, 0);

      // The button lies over the shape. It can be held from the splash on, long before it is a cube.
      const ready = still || canHold(clock.t, s);
      if (button.disabled === ready) button.disabled = !ready;
      const {x: cx, y: cy} = uniforms.uCenter.value;
      button.style.transform = `translate(${cx}px, ${cy}px) scale(${unit / UNIT})`;
      shown.yaw = st.yaw;
      shown.floatPx = st.floatPx;

      const values = {
        Unit: unit, Time: clock.t, Neck: st.neck, Glass: st.metal ? 0 : st.glass, Morph: st.morph,
        Ripple: st.ripple, Round: st.round * (1 + 0.8 * tuck),   // keeps the bevels wider than a pixel when small
        Scene: st.scene, Chrome: s.chrome, Iris: s.iris,
        Refraction: s.refraction, Dispersion: s.dispersion, Frost: s.frost, Light: s.light,
        Blue: st.blue, Orange: st.orange, Pink: st.pink, Clear: s.clear, Crystal: st.crystal, Sweep: st.sweep, SweepAt: st.sweepAt
      };
      for (const name in values) uniforms[`u${name}`].value = values[name];
      renderer.clear();
      const {opacity, zoom, push} = st.mercury;
      if (opacity < 1 || still) renderer.render(scene, camera);
      if (opacity > 0 && !still) {
        hole.x = (rest.x + lag.x - centre.x) / unit;
        hole.y = (centre.y - rest.aim - lag.y) / unit;
        hole.push = push * s.push * lag.near;
        mercury.draw(clock.t, s, {zoom, opacity, pointer: hole, touch: clock.touch, top: restY / fullUnit + 0.4});
      }
    };

    const loop = now => {
      if (disposed) return;
      if (isStill()) { last = now; frame = requestAnimationFrame(loop); return; }
      const elapsed = (now - last) / 1000;
      last = now;
      const delta = Math.min(Math.max(elapsed, 0), 0.05);
      clock.tick(delta);
      if (visible) draw(delta);
      // Sustained frames under ~40 fps: render the glass at a lower resolution.
      if (visible && elapsed < 0.5) slow = elapsed > 0.025 ? slow + Math.min(14, (elapsed / 0.025) ** 2) : Math.max(0, slow - 1);   // the slower, the sooner
      if (slow > 40 && quality > 0.5) {
        quality = Math.max(0.5, quality - 0.17);
        slow = 0;
        resize();
      }
      frame = requestAnimationFrame(loop);
    };

    const onBreak = event => {
      const s = settings.current;
      if (drag.moved) { drag.moved = false; return; }   // the end of a drag is not a tap
      if (reduced.matches) return;
      if (!canBreak(clock.t, s)) { clock.hurry(); return; }   // not a cube yet: get there faster
      const unit = uniforms.uUnit.value;
      // A key press has no position (detail 0), so it breaks from the centre.
      const keyboard = event.detail === 0;
      const at = toArtboard(event);
      const x = keyboard ? 0 : (at.x - centre.x) / unit;
      const y = keyboard ? 0 : (centre.y - at.y) / unit;
      onTouch(breakStart(s), {x, y, ...shown});
    };
    const onGrab = event => {
      if (event.button !== 0 || drag.on) return;
      if (event.pointerType === 'mouse' && !reduced.matches) return;   // the mouse leads it without holding a button
      event.preventDefault();   // no text selection or native drag while the cube moves
      button.focus({preventScroll: true, focusVisible: false});
      const at = toArtboard(event);
      Object.assign(drag, {on: true, moved: false, id: event.pointerId, startX: event.clientX, startY: event.clientY,
        x: at.x - rest.x - clock.place.x, y: at.y - rest.y - clock.place.y, vx: 0, vy: 0, time: event.timeStamp,
        from: [clock.place.wantX, clock.place.wantY]});
      button.setPointerCapture(event.pointerId);
    };
    const onDrag = event => {
      if (!drag.on || event.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
      drag.moved = true;
      button.classList.add('is-dragging');
      const at = toArtboard(event);
      const {wantX, wantY} = clock.place;
      moveTo(at.x - drag.x, at.y - drag.y);
      const span = Math.max(8, event.timeStamp - drag.time);
      drag.vx = 0.6 * drag.vx + 0.4 * (clock.place.wantX - wantX) / span;
      drag.vy = 0.6 * drag.vy + 0.4 * (clock.place.wantY - wantY) / span;
      drag.time = event.timeStamp;
    };
    const onDrop = event => {
      if (!drag.on || event.pointerId !== drag.id) return;
      drag.on = false;
      pointer.led = false;
      button.classList.remove('is-dragging');
      if (event.type === 'pointercancel') {   // the finger scrolls the page after all: the cube stays where it was
        drag.moved = false;
        [clock.place.wantX, clock.place.wantY] = drag.from;
        return;
      }
      // Let go while moving: it glides on a little.
      if (drag.moved && !reduced.matches && event.timeStamp - drag.time < 60) {
        moveTo(rest.x + clock.place.wantX + drag.vx * 140, rest.y + clock.place.wantY + drag.vy * 140);
      }
    };
    const onArrow = event => {
      const step = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
      if (!step) return;
      event.preventDefault();
      moveTo(rest.x + clock.place.wantX + step[0] * 48, rest.y + clock.place.wantY + step[1] * 48);
    };
    const handlers = {click: onBreak, pointerdown: onGrab, pointermove: onDrag, pointerup: onDrop, pointercancel: onDrop, keydown: onArrow};
    const onPointer = event => {
      if (event.pointerType !== 'mouse') return;   // a finger holds the cube itself, see onGrab
      const target = event.target instanceof Element ? event.target : null;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      // Over the settings the cube goes home, so it is not in the way while they change.
      pointer.active = !target?.closest('.morph-ui, .glass-settings, dialog');
      // The cube is always under the mouse: links stay clickable and text stays selectable through it.
      const below = document.elementsFromPoint(event.clientX, event.clientY)
        .some(el => el !== button && el.matches('a, button, a *, button *, .hero-text, .hero-text *'));
      button.classList.toggle('lets-through', below);
    };
    // A plain click on text under the cube still belongs to the cube.
    const onStageClick = event => {
      if (event.target.closest('a, button') || window.getSelection()?.toString()) return;
      const at = toArtboard(event);
      if (Math.hypot(at.x - centre.x, at.y - centre.y) < Math.min(reach.x, reach.y) && !button.disabled) onBreak(event);
    };
    const onLeave = () => { pointer.active = false; };
    let resizeTimer = 0;
    const observer = new ResizeObserver(() => {
      if (artboard.offsetWidth === region.w && artboard.offsetHeight === region.h && region.fits === artboard.parentElement.clientWidth) return;   // as it was drawn
      resize();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(raster, 150);
    });
    const onWindowResize = () => { resize(); clearTimeout(resizeTimer); resizeTimer = setTimeout(raster, 150); };
    let first = true;
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      onVisible?.(visible);
      if (visible && !first) raster();
      first = false;   // the page has only just been painted
    }, {rootMargin: '-1px'});   // sections that only touch the edge of the window are not on screen
    window.addEventListener(TEXT_CHANGED, raster);
    const refresh = setInterval(() => { if (visible) raster(); }, 10000);   // keeps the live clock current under the glass

    resize();
    // The shaders are compiled by the graphics driver while the page goes on, also the one of the cube, which comes later.
    const compiled = Promise.race([Promise.all([mercury.compile(), renderer.compileAsync(scene, camera)]),
      new Promise(done => setTimeout(done, COMPILE_TIME))]).catch(() => {});
    Promise.allSettled([raster(), compiled]).then(() => {
      if (disposed) return;
      draw(0);
      if (failed) {
        onFail?.('Shader không chạy được trên GPU này, đang hiển thị khối kính hiện tại.');
        return;
      }
      host.prepend(canvas);
      for (const type in handlers) button.addEventListener(type, handlers[type]);
      observer.observe(artboard);
      sight.observe(artboard.parentElement);
      artboard.addEventListener('click', onStageClick);
      window.addEventListener('resize', onWindowResize);
      window.addEventListener('pointermove', onPointer, {passive: true});
      window.addEventListener('blur', onLeave);
      document.documentElement.addEventListener('mouseleave', onLeave);
      onReady?.();
      last = performance.now();
      frame = requestAnimationFrame(loop);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearInterval(refresh);
      clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener(TEXT_CHANGED, raster);
      sight.disconnect();
      artboard.removeEventListener('click', onStageClick);
      for (const type in handlers) button.removeEventListener(type, handlers[type]);
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('blur', onLeave);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      mercury.dispose();
      geometry.dispose();
      material.dispose();
      pageTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
    // The callbacks are only used while mounting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock, settings]);

  return <div ref={hostRef} className="hero-lens-host">
    <button ref={buttonRef} type="button" className="morph-touch" aria-label="Khối kính: kéo hoặc dùng phím mũi tên để di chuyển, bấm để tách thành thủy ngân" disabled/>
  </div>;
}
