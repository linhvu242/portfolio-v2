import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {paintScene} from './GlassLens';
import {createMercury} from './mercury';
import {MORPH_FRAGMENT, MORPH_VERTEX} from './morphShader';
import {LOBES, breakStart, canBreak, stateAt} from './morphTimeline';

const REST = {x: 761, y: 449};   // centre of the current Hero cube on the 1440 x 900 artboard
const UNIT = 322;                // artboard px per shader unit; gives the current cube's outline size
const BASE_DPR = 2;
const DEG = Math.PI / 180;

/*
 * Draws the morph inside the Hero artboard, above the text. `clock` owns the time
 * ({t, tick(delta)}), `settings` is a ref so sliders never rebuild the scene.
 */
export default function MorphGlass({clock, settings, onReady, onFail, onTouch}) {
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
    let dirty = true;            // something other than time or pointer changed
    let drawn = '';
    let drawnSettings = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const region = {w: 1440, h: artboard.offsetHeight || 900};
    const pointer = {x: 0, y: 0, active: false};
    const shown = {yaw: 0, floatPx: 0};   // last drawn pose: the break starts from it
    const lag = {x: 0, y: 0, tx: 0, ty: 0, near: 0};   // near: 0..1, how present the pointer is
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
    const resize = () => {
      region.h = artboard.offsetHeight || region.h;
      const ratio = pixelRatio() * quality;
      renderer.setSize(Math.round(region.w * ratio), Math.round(region.h * ratio), false);
      renderer.getDrawingBufferSize(uniforms.uBuffer.value);
      uniforms.uRegion.value.set(region.w, region.h);
      mercury.resize(region);
      dirty = true;
    };

    const raster = async () => {
      const id = ++rasterId;
      try {
        await document.fonts.ready;
        // Paint off screen first: an await inside paintScene must never expose a half-drawn page.
        const next = document.createElement('canvas');
        await paintScene(next, artboard, Math.max(1, pixelRatio()), region);
        if (disposed || id !== rasterId) return;
        if (page.width !== next.width || page.height !== next.height) {
          page.width = next.width;
          page.height = next.height;
          // WebGL texture storage has a fixed size, so a resized page needs a new texture.
          pageTexture.dispose();
          pageTexture = makePageTexture();
          uniforms.uPage.value = pageTexture;
        }
        const ctx = page.getContext('2d');
        ctx.clearRect(0, 0, page.width, page.height);
        ctx.drawImage(next, 0, 0);
        pageTexture.needsUpdate = true;
        dirty = true;
      } catch (error) {
        console.warn('Morph page raster failed', error);
      }
    };

    const draw = delta => {
      const s = settings.current;
      const still = reduced.matches;
      const unit = UNIT * s.size;
      const restY = REST.y * region.h / 900;
      const st = stateAt(clock.t, s, {still, balls: uniforms.uBalls.value, touch: clock.touch});

      if (pointer.active && !still) {
        const box = artboard.getBoundingClientRect();
        lag.tx = (pointer.x - box.left) * region.w / box.width - REST.x;
        lag.ty = (pointer.y - box.top) * region.h / box.height - REST.y;
      } else {
        lag.tx = 0;
        lag.ty = 0;
      }
      const damping = 1 - Math.exp(-delta * 4);
      lag.x += (lag.tx - lag.x) * damping;
      lag.y += (lag.ty - lag.y) * damping;
      lag.near += ((pointer.active && !still ? 1 : 0) - lag.near) * damping;

      // Paused and settled: keep the last frame instead of redrawing the same one.
      const frameKey = `${clock.t} ${lag.x.toFixed(1)} ${lag.y.toFixed(1)} ${lag.near.toFixed(2)} ${still}`;
      if (!dirty && frameKey === drawn && s === drawnSettings) return;
      dirty = false;
      drawn = frameKey;
      drawnSettings = s;

      uniforms.uCenter.value.set(
        REST.x + lag.x * s.follow * st.grip,
        restY + st.floatPx + lag.y * s.follow * st.grip
      );
      euler.set(
        st.pitch + lag.y / region.h * 2 * s.tilt * DEG * st.grip,
        st.yaw + lag.x / region.w * 2 * s.tilt * DEG * st.grip, st.roll
      );
      rotation.makeRotationFromEuler(euler).transpose();
      uniforms.uRotation.value.setFromMatrix4(rotation);

      if (st.touch) uniforms.uTouch.value.set(st.touch.x, st.touch.y, st.touch.radius, Math.max(st.touch.on, 1e-4));
      else uniforms.uTouch.value.set(0, 0, 0, 0);

      // The button lies over the cube and only exists for the pointer while there is a cube to break.
      const ready = !still && canBreak(clock.t, s);
      if (button.disabled === ready) button.disabled = !ready;
      const {x: cx, y: cy} = uniforms.uCenter.value;
      button.style.transform = `translate(${cx}px, ${cy}px) scale(${unit / UNIT})`;
      shown.yaw = st.yaw;
      shown.floatPx = st.floatPx;

      const values = {
        Unit: unit, Time: clock.t, Neck: st.neck, Glass: st.metal ? 0 : st.glass, Morph: st.morph,
        Ripple: st.ripple, Round: st.round, Scene: st.scene, Chrome: s.chrome, Iris: s.iris,
        Refraction: s.refraction, Dispersion: s.dispersion, Frost: s.frost, Light: s.light,
        Blue: st.blue, Orange: st.orange, Pink: st.pink, Clear: s.clear, Crystal: st.crystal, Sweep: st.sweep, SweepAt: st.sweepAt
      };
      for (const name in values) uniforms[`u${name}`].value = values[name];
      renderer.clear();
      const {opacity, zoom, push} = st.mercury;
      if (opacity < 1 || still) renderer.render(scene, camera);
      if (opacity > 0 && !still) {
        hole.x = (REST.x + lag.x - uniforms.uCenter.value.x) / unit;
        hole.y = (uniforms.uCenter.value.y - REST.y - lag.y) / unit;
        hole.push = push * s.push * lag.near;
        mercury.draw(clock.t, s, {zoom, opacity, pointer: hole, touch: clock.touch, top: restY / unit + 0.4});
      }
    };

    const loop = now => {
      if (disposed) return;
      const elapsed = (now - last) / 1000;
      last = now;
      const delta = Math.min(Math.max(elapsed, 0), 0.05);
      clock.tick(delta);
      draw(delta);
      // Sustained frames under ~40 fps: render the glass at a lower resolution.
      if (elapsed < 0.5) slow = elapsed > 0.025 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && quality > 0.5) {
        quality = Math.max(0.5, quality - 0.17);
        slow = 0;
        resize();
      }
      frame = requestAnimationFrame(loop);
    };

    const onBreak = event => {
      const s = settings.current;
      if (reduced.matches || !canBreak(clock.t, s)) return;
      const box = artboard.getBoundingClientRect();
      const {x: cx, y: cy} = uniforms.uCenter.value;
      const unit = uniforms.uUnit.value;
      // A key press has no position (detail 0), so it breaks from the centre.
      const keyboard = event.detail === 0;
      const x = keyboard ? 0 : ((event.clientX - box.left) * region.w / box.width - cx) / unit;
      const y = keyboard ? 0 : (cy - (event.clientY - box.top) * region.h / box.height) / unit;
      onTouch(breakStart(s), {x, y, ...shown});
    };
    const onPointer = event => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; };
    const onLeave = () => { pointer.active = false; };
    let resizeTimer = 0;
    const observer = new ResizeObserver(() => {
      resize();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(raster, 150);
    });
    const onWindowResize = () => { resize(); clearTimeout(resizeTimer); resizeTimer = setTimeout(raster, 150); };
    const refresh = setInterval(raster, 10000);   // keeps the live clock current under the glass

    resize();
    raster().finally(() => {
      if (disposed) return;
      mercury.compile();
      draw(0);
      if (failed) {
        onFail?.('Shader không chạy được trên GPU này, đang hiển thị khối kính hiện tại.');
        return;
      }
      host.prepend(canvas);
      button.addEventListener('click', onBreak);
      observer.observe(artboard);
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
      button.removeEventListener('click', onBreak);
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
    <button ref={buttonRef} type="button" className="morph-touch" aria-label="Tách khối kính thành giọt thủy ngân" disabled/>
  </div>;
}
