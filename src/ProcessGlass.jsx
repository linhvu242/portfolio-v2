import React, {useEffect, useRef} from 'react';
import {ARTWORK_UNIT, createProcessScene} from './processScene';
import {isStill} from './pageTransition';

const WIDTH = 616, HEIGHT = 542;   // the artwork area on the 1440 artboard
const LEAN = 0.38;                 // how far the glass turns towards the mouse, radians
const MOST = 2200;                 // widest drawing, px

/* The glass shapes of the Process section. `step` is 0..3; changing it starts the transition. */
export default function ProcessGlass({step, onFail, streak = 0, light}) {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const wakeRef = useRef(null);
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    const host = hostRef.current;
    // A new canvas each time: a disposed WebGL context cannot be used again.
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    let scene;
    try {
      scene = createProcessScene(canvas, stepRef.current, streak);
    } catch (error) {
      onFail?.();
      return undefined;
    }
    host.append(canvas);
    sceneRef.current = scene;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lean = {x: 0, y: 0, toX: 0, toY: 0};
    const glow = {x: 0, y: 0, on: 0};   // where the mouse holds its light
    let frame = 0, last = 0, visible = false, ready = false, disposed = false;
    const gone = host.closest('.process-section');   // it may have melted on its way up, see footerReveal.js
    let quality = 1, slow = 0, quick = 0, drops = 0;

    const resize = () => {
      // One drawn pixel for each screen pixel, at the size the glass is read at. The Process dial is laid
      // out larger than that and scaled down; it says by how much in data-fit.
      const fit = Number(host.closest('.process-dial')?.dataset.fit) || 1;
      const shown = (host.offsetWidth * fit || WIDTH) * Math.min(2, window.devicePixelRatio || 1);
      scene.resize(WIDTH, HEIGHT, Math.min(MOST, shown) / WIDTH * quality);
      if (ready) paint();   // a resized canvas is empty until it is drawn again
      wake();
    };
    const paint = () => {
      // A slow sway keeps the light moving over the glass while a step is being read.
      const still = reduced.matches, time = scene.motion.time;
      scene.draw(still ? 0 : lean.x + 0.045 * Math.sin(time * 0.6), still ? 0 : lean.y + 0.06 * Math.sin(time * 0.45), still, light?.current ?? 0);
    };
    const render = now => {
      frame = 0;
      if (!visible || !ready || disposed) return;
      if (isStill() || gone?.hasAttribute('data-melted')) { last = 0; wake(); return; }
      const real = last ? (now - last) / 1000 : 1 / 60;
      const delta = Math.min(real, 0.05);
      last = now;
      const still = reduced.matches;
      scene.motion.go(stepRef.current, still);
      if (!still) scene.motion.tick(delta);
      const ease = 1 - Math.exp(-delta * 5);
      lean.x += (lean.toX - lean.x) * ease;
      lean.y += (lean.toY - lean.y) * ease;
      scene.hover.x += (glow.x - scene.hover.x) * ease;
      scene.hover.y += (glow.y - scene.hover.y) * ease;
      scene.hover.z = still ? 0 : scene.hover.z + (glow.on - scene.hover.z) * (1 - Math.exp(-delta * (glow.on ? 10 : 5)));
      paint();
      if (still && (light?.current ?? 1) > 0.99) return;
      // Only frames of the glass in full view tell what this GPU can do: the opening of the page around it
      // is busy by itself. Too slow draws fewer pixels, and smooth again gives them back.
      const stage = host.closest('.process-stage');
      if (!stage || stage.style.getPropertyValue('--glass') === '1.0000') {
        slow = real > 0.026 && real < 0.5 ? slow + 1 : Math.max(0, slow - 2);
        quick = real < 0.019 ? quick + 1 : 0;
        if (slow > 40 && quality > 0.7) {
          quality = Math.max(0.7, quality - 0.15);
          slow = quick = 0;
          drops++;
          resize();
        } else if (quick > 150 && quality < 1 && drops < 3) {
          quality = Math.min(1, quality + 0.15);
          quick = 0;
          resize();
        }
      }
      wake();
    };
    const wake = () => { if (!frame && visible && ready && !disposed) frame = requestAnimationFrame(render); };
    wakeRef.current = wake;

    const move = event => {
      if (event.pointerType !== 'mouse') return;
      const box = host.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
      lean.toX = y * LEAN * 2;
      lean.toY = x * LEAN * 2;
      Object.assign(glow, {x: x * WIDTH / ARTWORK_UNIT, y: -y * HEIGHT / ARTWORK_UNIT, on: 1});
    };
    const leave = () => { lean.toX = lean.toY = glow.on = 0; };
    const lost = event => { event.preventDefault(); onFail?.(); };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    canvas.addEventListener('webglcontextlost', lost);
    reduced.addEventListener('change', wake);
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    window.addEventListener('resize', resize);
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      wake();
    });
    views.observe(host);

    scene.draw();
    scene.compile().then(() => {
      if (disposed) return;
      if (scene.failed) { onFail?.(); return; }
      ready = true;
      wake();
    }, () => onFail?.());

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', lost);
      reduced.removeEventListener('change', wake);
      window.removeEventListener('resize', resize);
      sizes.disconnect();
      views.disconnect();
      scene.dispose();
      canvas.remove();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => wakeRef.current?.(), [step]);
  return <div ref={hostRef} className="process-glass" style={{position: 'absolute', inset: 0}}/>;
}
