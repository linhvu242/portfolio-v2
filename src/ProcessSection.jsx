import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import pool from './processPool.svg';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
const HEADLINE = ['My process connects research,', 'strategy and design. I start by', 'understanding the problem'];
const NOTE = 'I map user needs and business goals, then review the current experience to identify where people get stuck and which problems are worth solving first.';
const MOVE = 0.6;    // scroll length that brings the dial to the middle, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.35;  // the opening starts by itself once the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length].
   Light comes in, the headline lights up from its foot, then the content arrives. */
const LINE = [0, 1], OPEN = [0.8, 2.4], LIT = [1.2, 2.4], NOTE_LIT = [2.4, 1.2], OFF = [3.9, 1.5], DIAL = [3.9, 1.8], RING = [4.6, 1.5], LABELS = [5.4, 0.8];
const DONE = 6.4;

const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;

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

export default function ProcessSection() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const dialRef = useRef(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current, title = titleRef.current, dial = dialRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const outer = [...dial.querySelectorAll('.outer')], inner = [...dial.querySelectorAll('.inner')];
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, step = 0, turn = 0, moved = 0, painted = '';
    let place = {base: 0, size0: 0, top0: 0, size1: 0, top1: 0, rise: 0};
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

    const paint = ring => {
      const state = `${turn} ${ring}`;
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
      moved = clamp(top / (MOVE * height));
      const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor((top - MOVE * height) / (HOLD * height))));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += delta;
      const still = reduced.matches, goal = step * 90;
      if (time >= 0) time = still ? DONE : Math.min(DONE, time + delta * (moved > 0.15 ? 3 : 1));   // hurry when the reader scrolls on
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      const t = Math.max(0, time), open = glide(t, OPEN), arrive = glide(t, DIAL);
      const m = moved * moved * (3 - 2 * moved);
      const size = mix(place.size0, place.size1, m), top = mix(place.top0, place.top1, m) + (1 - arrive) * place.rise;
      dial.style.transform = `translate(-50%, ${top.toFixed(1)}px) scale(${(size / place.base).toFixed(4)})`;
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--lit', glide(t, LIT));
      set('--note', glide(t, NOTE_LIT));
      set('--dial', arrive);
      set('--labels', glide(t, LABELS));
      // The headline drops into place as the light opens, then leaves upwards with the scroll.
      title.style.transform = `translateY(${((1 - open) * place.size0 * 0.03 - m * Math.max(0, place.top0 - place.top1)).toFixed(1)}px)`;
      paint(glide(t, RING));
      curtain?.draw({line: glide(t, LINE), open, off: glide(t, OFF), beam: 0, time: still ? 0 : clock});
      if (visible && !still && time >= 0 && (time < DONE || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      const width = stage.clientWidth, height = stage.clientHeight, k = Math.min(1, width / 1440);
      const size0 = Math.min(width, 1440), size1 = Math.min(width * 1.03, height * 1.25), base = Math.max(size0, size1);
      // As in the design: the dial starts under the headline, 121px below it on the 1440 frame.
      place = {base, size0, size1, top0: title.offsetTop + title.offsetHeight * 0.95 + Math.max(16, 121 * k) - size0 * 0.02, top1: (height - size1) / 2, rise: height * 0.2};
      dial.style.width = `${base}px`;
      curtain?.resize(width, height, Math.min(1.25, window.devicePixelRatio || 1));
      read();
      wake();
    };
    const lost = event => { event.preventDefault(); curtain = null; canvas.hidden = true; };
    const sizes = new ResizeObserver(resize);
    sizes.observe(stage);
    sizes.observe(title);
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
  }, []);

  const goTo = index => {
    const height = stageRef.current.offsetHeight;
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (MOVE + HOLD * (index + 0.5)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + MOVE + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <canvas ref={canvasRef} className="process-curtain" aria-hidden="true"/>
        <h2 ref={titleRef} className="process-title">{HEADLINE.map(line => <span key={line}>{line} </span>)}</h2>
        <p className="process-note">{NOTE}</p>
        <div ref={dialRef} className="process-dial">
          <img className="process-pool" src={pool} alt="" aria-hidden="true"/>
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
      </div>
    </div>
  </section>;
}
