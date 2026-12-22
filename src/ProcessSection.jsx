import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessDoor} from './processDoor';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
const COPY = 'My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback.';
const DOOR = 1.7;    // scroll length of the opening, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const EARLY = 0.45;  // the line of light appears while the stage is still coming in

const clamp = value => Math.min(1, Math.max(0, value));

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
  const doorRef = useRef(null);
  const dialRef = useRef(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = doorRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const outer = [...dialRef.current.querySelectorAll('.outer')], inner = [...dialRef.current.querySelectorAll('.inner')];
    let door = null, frame = 0, visible = false, last = 0, start = 0, shown = -1, target = 0, step = 0, turn = 0, painted = null;
    try { door = createProcessDoor(canvas); } catch (error) { canvas.hidden = true; }

    const paint = () => {
      if (painted === turn) return;
      painted = turn;
      TICKS.forEach((tick, i) => {
        const from = tick.angle - turn, a = ((from % 360) + 360) % 360, grey = Math.round(level(from));
        outer[i].style.stroke = `rgb(${grey} ${grey} ${grey})`;
        inner[i].style.stroke = outer[i].style.stroke;
        if (!tick.major) inner[i].style.opacity = a <= 90 ? 1 : a < 93 ? (93 - a) / 3 : a > 357 ? (a - 357) / 3 : 0;
      });
    };
    const read = () => {
      const height = stage.offsetHeight, top = -track.getBoundingClientRect().top;
      target = clamp((top + EARLY * height) / ((DOOR + EARLY) * height));
      const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor((top - DOOR * height) / (HOLD * height))));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      start ||= now;
      last = now;
      const still = reduced.matches;
      const ease = 1 - Math.exp(-delta * 7), goal = step * 90;
      if (shown < 0 || still) shown = still ? 1 : target;
      shown = Math.abs(target - shown) < 0.0004 || still ? (still ? 1 : target) : shown + (target - shown) * ease;
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      paint();
      const open = clamp((shown - 0.42) / 0.5);
      stage.style.setProperty('--open', (open * open * (3 - 2 * open)).toFixed(4));
      const covered = shown < 0.9995;
      if (door) {
        canvas.style.visibility = covered ? 'visible' : 'hidden';
        if (covered) door.draw(shown, (now - start) / 1000);
      }
      if (visible && !still && ((covered && shown > 0) || shown !== target || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      door?.resize(stage.clientWidth, stage.clientHeight, Math.min(1.5, window.devicePixelRatio || 1));
      read();
      wake();
    };
    const lost = event => { event.preventDefault(); door = null; canvas.hidden = true; };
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
  }, []);

  const goTo = index => {
    const height = stageRef.current.offsetHeight;
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (DOOR + HOLD * (index + 0.5)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section className="process-section" aria-label="Process">
    <p className="process-intro"><i aria-hidden="true"/>{COPY}</p>
    <div ref={trackRef} className="process-track" style={{'--length': 1 + DOOR + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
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
        <canvas ref={doorRef} className="process-door" aria-hidden="true"/>
      </div>
    </div>
  </section>;
}
