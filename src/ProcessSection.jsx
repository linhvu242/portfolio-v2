import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessDoor} from './processDoor';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
export const LONG_COPY = 'My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback.';
export const SHORT_COPY = 'I start with the problem, set a clear direction, then build and test it with feedback.';
const INTRO = 0.7;   // scroll length in which the text leaves and the dial takes the middle, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.4;   // the opening starts by itself when the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length].
   First the line of light flares open, then the text is lit, then the glass. */
const LINE = [0, 0.7], FLARE = [0.5, 1.5], SPOT = [1.4, 1], TEXT = [1.8, 0.9];
const RISE = [3.6, 1.2], GLASS = [3.9, 1.1], LEAVE = [3.8, 1.3], RING = [4.6, 1.2], LABELS = [5.2, 0.8];
const SUBLINE = 0.45; // seconds between the title and the sentence under it
const SPREAD = 0.5;  // seconds the light takes from the middle of the text to its ends
const DOOR = 5.1;    // the domes have left the screen
const DONE = 6;      // everything is in place

const clamp = value => Math.min(1, Math.max(0, value));
const appear = (time, [start, length]) => { const t = clamp((time - start) / length); return 1 - (1 - t) ** 3; };
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * (3 - 2 * t); };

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
  const doorRef = useRef(null);
  const dialRef = useRef(null);
  const introRef = useRef(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = doorRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const outer = [...dialRef.current.querySelectorAll('.outer')], inner = [...dialRef.current.querySelectorAll('.inner')];
    const intro = introRef.current, words = [...intro.querySelectorAll('span')];
    let door = null, frame = 0, visible = false, last = 0, time = -1, target = 0, moved = -1, step = 0, turn = 0, painted = '', delays = [];
    try { door = createProcessDoor(canvas); } catch (error) { canvas.hidden = true; }

    const paint = () => {
      const ring = appear(time, RING), state = `${turn} ${ring}`;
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
      const still = reduced.matches, goal = step * 90;
      if (time >= 0) time = still ? DONE : Math.min(DONE, time + delta * (target > 0.05 ? 2.5 : 1));   // hurry when the reader scrolls on
      moved = moved < 0 || still || Math.abs(target - moved) < 0.0004 ? target : moved + (target - moved) * (1 - Math.exp(-delta * 9));
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      paint();
      words.forEach((word, i) => {
        const shown = appear(time, [TEXT[0] + SUBLINE + delays[i], TEXT[1]]);
        word.style.opacity = shown;
        word.style.translate = shown < 1 ? `0 ${((1 - shown) * 0.18).toFixed(3)}em` : 'none';
      });
      stage.style.setProperty('--title', glide(time, [TEXT[0], 1.2]).toFixed(4));
      stage.style.setProperty('--rise', glide(time, RISE).toFixed(4));
      stage.style.setProperty('--glass', appear(time, GLASS).toFixed(4));
      stage.style.setProperty('--labels', appear(time, LABELS).toFixed(4));
      stage.style.setProperty('--moved', moved.toFixed(4));
      const covered = time < DOOR;
      if (door) {
        canvas.style.visibility = covered ? 'visible' : 'hidden';
        if (covered) door.draw({
          line: glide(time, LINE), flare: glide(time, FLARE), leave: glide(time, LEAVE),
          spot: glide(time, SPOT) * (1 - glide(time, RISE)), time: Math.max(0, time)
        });
      }
      if (visible && !still && ((time >= 0 && time < DONE) || moved !== target || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const layout = () => {
      const middle = stage.clientWidth / 2;
      delays = words.map(word => Math.abs(intro.offsetLeft + word.offsetLeft + word.offsetWidth / 2 - middle) / middle * SPREAD);
      stage.style.setProperty('--center', `${(0.53 * stage.clientHeight - intro.offsetTop - intro.offsetHeight / 2).toFixed(1)}px`);
      // At first the dial stands under the text, as far down as the whole glass still shows.
      const height = stage.clientHeight, size = dialRef.current.offsetWidth, rest = (height - size) / 2;
      const under = intro.offsetTop + intro.offsetHeight - rest, lowest = height - 0.735 * size - rest;
      stage.style.setProperty('--drop', `${Math.max(0, Math.min(under, lowest)).toFixed(1)}px`);
    };
    const resize = () => {
      door?.resize(stage.clientWidth, stage.clientHeight, Math.min(1.5, window.devicePixelRatio || 1));
      layout();
      read();
      wake();
    };
    document.fonts?.ready.then(() => { layout(); wake(); });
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
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (INTRO + HOLD * (index + 0.5)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + INTRO + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <div ref={introRef} className="process-intro"><h2>{title}</h2><p>{copy.split(' ').map((word, i) => <React.Fragment key={i}><span>{word}</span>{' '}</React.Fragment>)}</p></div>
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
