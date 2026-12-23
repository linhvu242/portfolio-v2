import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
export const LONG_COPY = 'My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback.';
export const SHORT_COPY = 'I start with the problem, set a clear direction, then build and test it with feedback.';
const INTRO = 0.4;   // scroll length before the first step, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.12;  // the curtain opens by itself once the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length].
   The curtain of light opens, the text grows in the gap, then the marker under it. */
const OPEN = [0, 2], TEXT = [0.8, 1.7], THREAD = [2, 0.9];
/* These wait until the text can be read: they are counted from the moment it is lit, plus READ for each word. */
const RISE = [0, 1.2], GLASS = [0.25, 0.9], GROW = [0.1, 2.2], RING = [2, 1.3], LABELS = [2.7, 0.8];   // the ring waits for the full glass
const LIT = 2.3, READ = 0.08;
const END = 3.5;     // everything is in place

const clamp = value => Math.min(1, Math.max(0, value));
const appear = (time, [start, length]) => { const t = clamp((time - start) / length); return 1 - (1 - t) ** 3; };
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };

/* Grey level of the dial at an angle measured from the start of the active quarter. */
function level(angle) {
  const a = ((angle % 360) + 360) % 360;
  if (a <= 90) return 231;
  if (a <= 177) return 231 - (a - 90) * 1.76;
  if (a <= 270) return 77;
  if (a <= 357) return 77 + (a - 270) * 0.68;
  return 136 + (a - 357) * 31.7;
}

const TICKS = Array.from({length: 120}, (_, i) => {
  const angle = i * 3, major = i % 5 === 0, sin = Math.sin(angle * Math.PI / 180), cos = -Math.cos(angle * Math.PI / 180);
  const line = (outer, length) => ({
    x1: 719.5 + sin * outer, y1: 719.5 + cos * outer,
    x2: 719.5 + sin * (outer - length), y2: 719.5 + cos * (outer - length)
  });
  return {angle, major, outer: line(670.16, major ? 39.06 : 24.66), inner: line(major ? 620.8 : 635.2, 16.45)};
});

export default function ProcessSection({title = 'My process', copy = SHORT_COPY}) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const curtainRef = useRef(null);
  const dialRef = useRef(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = curtainRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const outer = [...dialRef.current.querySelectorAll('.outer')], inner = [...dialRef.current.querySelectorAll('.inner')];
    const wait = LIT + copy.split(' ').length * READ, done = wait + END;
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, target = 0, step = 0, turn = 0, painted = '';
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

    const paint = () => {
      const ring = appear(time - wait, RING), state = `${turn} ${ring}`;
      if (painted === state) return;
      painted = state;
      TICKS.forEach((tick, i) => {
        const from = tick.angle - turn, a = ((from % 360) + 360) % 360, grey = Math.round(level(from));
        const drawn = clamp((ring * 420 - tick.angle) / 60);   // the ring is drawn clockwise from the first step
        outer[i].style.stroke = inner[i].style.stroke = `rgb(${grey} ${grey} ${grey})`;
        outer[i].style.opacity = drawn;
        inner[i].style.opacity = drawn * (tick.major || a <= 90 ? 1 : a < 93 ? (93 - a) / 3 : a > 357 ? (a - 357) / 3 : 0);
      });
    };
    const read = () => {
      const height = stage.offsetHeight, top = -track.getBoundingClientRect().top;
      if (time < 0 && top > -ENTER * height) time = 0;
      target = clamp(top / (INTRO * height));
      const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor((top - INTRO * height) / (HOLD * height))));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += delta;
      const still = reduced.matches, goal = step * 90;
      if (time >= 0) time = still ? (target < 0.5 ? wait : done) : Math.min(done, time + delta * (target > 0.1 ? 2.5 : 1));   // hurry when the reader scrolls on
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      const after = time - wait;
      paint();
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--text', appear(time, TEXT));
      set('--thread', appear(time, THREAD));
      set('--rise', glide(after, RISE));
      set('--grow', appear(after, GROW));
      set('--glass', glide(after, GLASS));
      set('--labels', glide(after, LABELS));
      const open = still && time >= 0 ? 1 : glide(time, OPEN), covered = open < 1;
      if (curtain) {
        canvas.style.visibility = covered ? 'visible' : 'hidden';
        if (covered) curtain.draw(open, clock);
      }
      // Before it opens the streaks keep moving, so the stage is alive while it comes into view.
      if (visible && !still && (time < done || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      curtain?.resize(stage.clientWidth, stage.clientHeight, Math.min(1.5, window.devicePixelRatio || 1));
      read();
      wake();
    };
    const lost = event => { event.preventDefault(); curtain = null; canvas.hidden = true; };
    const sizes = new ResizeObserver(resize);
    sizes.observe(stage);
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { read(); wake(); }
    });
    views.observe(track);
    const arrivals = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); arrivals.disconnect(); }
    }, {rootMargin: '100% 0px'});
    arrivals.observe(track);
    canvas.addEventListener('webglcontextlost', lost);
    window.addEventListener('scroll', onScroll, {passive: true});
    reduced.addEventListener('change', wake);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      arrivals.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('scroll', onScroll);
      reduced.removeEventListener('change', wake);
      // The canvas stays with the component, so its context is kept for the next mount.
    };
  }, [copy]);

  const goTo = index => {
    const height = stageRef.current.offsetHeight;
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (INTRO + HOLD * (index + 0.5)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + INTRO + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <div className="process-intro"><h2>{title}</h2><p>{copy}</p></div>
        <i className="process-thread" aria-hidden="true"/>
        <div ref={dialRef} className="process-dial">
          <div className="process-light" aria-hidden="true"/>
          <svg viewBox="0 0 1439 1439" aria-hidden="true">
            {TICKS.map(({angle, major, outer, inner}) => <React.Fragment key={angle}>
              <line className="outer" {...outer} strokeWidth={major ? 3.29 : 2.88}/>
              <line className="inner" {...inner} strokeWidth="2.36"/>
            </React.Fragment>)}
          </svg>
          <div className="process-object">
            {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={active} onFail={() => setGlassFailed(true)}/></Suspense>}
          </div>
          {STEPS.map((name, index) => <button key={name} type="button" className={`process-label at-${index}`}
            aria-current={active === index ? 'step' : undefined} onClick={() => goTo(index)}>{name}</button>)}
        </div>
        <canvas ref={curtainRef} className="process-curtain" aria-hidden="true"/>
      </div>
    </div>
  </section>;
}
