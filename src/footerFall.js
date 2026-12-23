/*
 * The way into the footer: the cube that ends the Process section leaves its circle, falls into the
 * footer and only then the footer shows its content.
 *
 * It is the very same cube, moved with a transform, so there is no second WebGL scene and no swap.
 * Scrolling back up lifts it into the circle again.
 *
 * A page without the Process section puts a cube of its own into the slot. It falls in from above the screen
 * and leaves the same way.
 */
const LET_GO = 0.6, TAKE_BACK = 0.35;   // how much of the screen the footer covers when it falls / goes back
const FALL = 0.72, LIFT = 0.55;         // seconds
const PATIENCE = 1500;                  // ms to wait for a cube that is still loading
const CUBE_WIDE = 0.51, CUBE_HIGH = 0.692;   // the cube within its canvas
const CIRCLE_FOOT = 0.972;                    // foot of the circle within the box of the dial

const mix = (a, b, t) => a + (b - a) * t;
const soft = t => t * t * (3 - 2 * t);

/** `slot` is the element in the footer that the cube comes to rest in. Returns the clean-up. */
export function attachFall({footer, slot, onLand, onLeave}) {
  const section = document.querySelector('.process-section');
  const stage = section?.querySelector('.process-stage');
  const dial = section?.querySelector('.process-dial');
  const own = section ? null : slot.firstElementChild;
  const cube = own ?? section?.querySelector('.process-object');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'home';        // home, waiting, falling, resting, lifting
  let frame = 0, since = 0, from = 0, way = 0;   // way: 0 = in the circle, 1 = in the footer
  let landed = false;

  const land = value => {
    if (landed === value) return;
    landed = value;
    if (value) onLand(); else onLeave();
  };
  const enter = (next, now) => { state = next; since = now; from = way; };
  const goHome = () => {
    state = 'home';
    way = 0;
    if (!cube) return;
    if (own) { own.style.visibility = 'hidden'; return; }
    section.classList.remove('has-loose-cube', 'is-cut');
    cube.style.transform = '';
  };

  const place = (extra, turn) => {
    if (own) {
      const goal = slot.getBoundingClientRect();
      own.style.visibility = 'visible';
      own.style.transform = `translateY(${(extra * goal.height - (1 - way) * (Math.max(0, goal.top) + own.offsetHeight)).toFixed(2)}px) rotate(${turn.toFixed(2)}deg)`;
      return;
    }
    // Both ends are measured each frame: the page keeps scrolling while the cube is on its way.
    const ring = dial.getBoundingClientRect(), goal = slot.getBoundingClientRect(), view = stage.getBoundingClientRect();
    const zoom = ring.width / dial.offsetWidth;
    const wide = cube.offsetWidth * zoom, high = cube.offsetHeight * zoom;
    const x = ring.left + cube.offsetLeft * zoom + wide / 2, y = ring.top + cube.offsetTop * zoom + high / 2;
    const size = Math.min(goal.width / (wide * CUBE_WIDE), goal.height / (high * CUBE_HIGH));
    const dx = (goal.left + goal.width / 2 - x) * Math.min(1, way);
    const dy = (goal.top + goal.height / 2 - y) * way + extra * goal.height;
    cube.style.transform = `translate(${(dx / zoom).toFixed(2)}px, ${(dy / zoom).toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${mix(1, size, soft(Math.min(1, way))).toFixed(4)})`;
    // After a jump down the page the circle may still be half open and would hang into the footer.
    section.classList.toggle('is-cut', ring.top + ring.height * CIRCLE_FOOT > view.bottom + 1);
  };

  const run = now => {
    frame = 0;
    const time = (now - since) / 1000;
    if (state === 'waiting') {
      if (cube?.querySelector('canvas')) enter('falling', now);
      else if (now - since > PATIENCE) land(true);   // keeps looking: a late cube still falls in
      if (state === 'waiting' && now - since > 4 * PATIENCE) return;
    }
    if (state === 'falling') {
      const t = Math.min(1, (now - since) / 1000 / FALL);
      section?.classList.add('has-loose-cube');
      way = mix(from, 1, t * t);   // gravity
      place(0, 14 * Math.sin(Math.PI * t));
      if (t === 1) { enter('resting', now); land(true); }
    } else if (state === 'resting') {
      // It sinks in a little, comes back, and then floats like the cube of the Hero.
      way = 1;
      const sink = Math.exp(-6.5 * time) * Math.sin(12 * time);
      place(0.2 * sink + 0.018 * Math.sin(time * 1.15) * Math.min(1, time / 2), -7 * sink);
    } else if (state === 'lifting') {
      const t = Math.min(1, time / LIFT);
      way = from * (1 - soft(t));
      place(0, 0);
      if (t === 1) { goHome(); return; }
    }
    if (state !== 'home') wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(run); };

  const check = () => {
    const seen = (window.innerHeight - footer.getBoundingClientRect().top) / window.innerHeight;
    const now = performance.now();
    if (reduced.matches) {
      if (state !== 'home') goHome();
      land(true);
      return;
    }
    if (seen >= LET_GO && (state === 'home' || state === 'lifting')) { enter(cube ? 'waiting' : 'home', now); if (cube) wake(); else land(true); }
    else if (seen < TAKE_BACK) {
      land(false);
      if (state === 'waiting') goHome();
      else if (state === 'falling' || state === 'resting') { enter('lifting', now); wake(); }
    }
  };
  // Whoever tabs into the footer must see where they are.
  const onFocus = () => land(true);

  if (own) goHome();
  check();
  window.addEventListener('scroll', check, {passive: true});
  window.addEventListener('resize', check);
  reduced.addEventListener('change', check);
  footer.addEventListener('focusin', onFocus);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', check);
    window.removeEventListener('resize', check);
    reduced.removeEventListener('change', check);
    footer.removeEventListener('focusin', onFocus);
    goHome();
  };
}
