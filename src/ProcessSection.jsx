import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessDoor} from './processDoor';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
export const LONG_COPY = 'My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback.';
export const SHORT_COPY = 'I start with the problem, set a clear direction, then build and test it with feedback.';
const INTRO = 0.4;   // scroll length before the first step, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.4;   // the opening starts by itself when the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length].
   First the line of light comes down and flares open, then its light lands on the text, then the glass. */
const LINE = [0, 0.9], FLARE = [0.6, 2.4], LAND = [1.1, 2], TEXT = [2.1, 1.9];
/* These wait until the text can be read: they are counted from the moment it is lit, plus READ for each word. */
const RISE = [0, 1.1], LEAVE = [0, 1.8], GLASS = [1.1, 1], GROW = [1, 2.6], RING = [3.4, 1.3], LABELS = [4.1, 0.8];   // the ring waits for the full glass
const LIT = 4.1, READ = 0.06;
const DRIFT = 1.9;   // from here the edges keep drawing apart until they leave
const SUBLINE = 0.45; // seconds between the title and the sentence under it
const SPREAD = 0.6;  // seconds the light takes from the middle of the text to its ends
const DOOR = 1.8;    // the light has left the screen
const END = 4.9;       // everything is in place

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
    const wait = LIT + words.length * READ, done = wait + END;
    let door = null, frame = 0, visible = false, last = 0, time = -1, target = 0, step = 0, turn = 0, painted = '', delays = [], foot = 0.4;
    try { door = createProcessDoor(canvas); } catch (error) { canvas.hidden = true; }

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
      const still = reduced.matches, goal = step * 90;
      if (time >= 0) time = still ? (target < 0.5 ? wait : done) : Math.min(done, time + delta * (target > 0.1 ? 2.5 : 1));   // hurry when the reader scrolls on
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      const after = time - wait;
      paint();
      words.forEach((word, i) => {
        const shown = appear(time, [TEXT[0] + SUBLINE + delays[i], TEXT[1]]);
        word.style.opacity = shown;
        word.style.translate = shown < 1 ? `0 ${((1 - shown) * 0.6).toFixed(3)}em` : 'none';
      });
      stage.style.setProperty('--title', appear(time, [TEXT[0], 2.4]).toFixed(4));
      stage.style.setProperty('--lift', appear(time, [TEXT[0], 2.8]).toFixed(4));
      stage.style.setProperty('--rise', glide(after, RISE).toFixed(4));
      stage.style.setProperty('--grow', glide(after, GROW).toFixed(4));
      stage.style.setProperty('--glass', glide(after, GLASS).toFixed(4));
      stage.style.setProperty('--labels', glide(after, LABELS).toFixed(4));
      const covered = after < DOOR;
      if (door) {
        canvas.style.visibility = covered ? 'visible' : 'hidden';
        if (covered) door.draw({
          line: glide(time, LINE), flare: glide(time, FLARE), land: glide(time, LAND), drift: clamp((time - DRIFT) / (wait - DRIFT)) ** 1.5,
          leave: glide(after, LEAVE), foot, time: Math.max(0, time)
        });
      }
      if (visible && !still && ((time >= 0 && time < done) || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const layout = () => {
      const middle = stage.clientWidth / 2;
      delays = words.map(word => Math.abs(intro.offsetLeft + word.offsetLeft + word.offsetWidth / 2 - middle) / middle * SPREAD);
      const height = stage.clientHeight, top = 0.62 * height - intro.offsetHeight / 2;
      foot = 1 - top / height - 0.012;
      stage.style.setProperty('--center', `${top.toFixed(1)}px`);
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
