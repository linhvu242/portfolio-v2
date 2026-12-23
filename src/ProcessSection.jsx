import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
const HEADLINE = ['My process connects research,', 'strategy and design. I start by', 'understanding the problem.'];
const INTRO = 3;     // scroll length of the opening, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.35;  // the opening starts once the stage has come up to this height
/* The opening is scrubbed by the scroll, so scrolling back up plays it backwards.
   When each part plays on its own clock, 0 to DONE: [start, length].
   Light comes in and the headline lights up from its foot; both go out; the glass comes up large,
   then draws back to its place as the circle is drawn around it. */
const LINE = [0, 1.1], OPEN = [0.9, 2], LIT = [1.7, 2.4];
const SPREAD = [2.2, 2.2];   // the opening goes all the way, up and down
const FADE = [4.5, 1.8];     // then the light goes out, slowly
const GONE = [4.8, 1.5];     // and takes the headline with it
const GLASS = [6, 2];        // the glass comes up, growing large
const SHRINK = [8.4, 1.7];   // and draws back
const RING = [9, 1.8];       // while the circle is drawn around it
const DONE = 10.8;

// The circle of the design: 850 across, with a tick at each step.
const TICKS = ['M425 -10.5V10.5', 'M839.5 425H860.5', 'M425 839.5V860.5', 'M-10.5 425H10.5'];

const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;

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
    const circle = dial.querySelector('.process-circle'), arc = dial.querySelector('.process-arc'), ticks = [...dial.querySelectorAll('.process-tick')];
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, want = 0, step = 0, progress = 0, shown = 0, lead = 0;
    let place = {base: 0, big: 0, bigTop: 0, size: 0, top: 0, drop: 0};
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

    const read = () => {
      const height = stage.offsetHeight, top = -track.getBoundingClientRect().top;
      want = clamp((top / height + ENTER) / (INTRO + ENTER)) * DONE;
      lead = top / height;
      progress = clamp((top - INTRO * height) / (HOLD * STEPS.length * height));
      const next = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += delta;
      const still = reduced.matches;
      // Follows the scroll, a little softened, in both directions.
      if (still) time = DONE;
      else if (time < 0 || Math.abs(want - time) < 0.01) time = want;
      else time += (want - time) * (1 - Math.exp(-delta * 6));
      shown = still || Math.abs(progress - shown) < 0.001 ? progress : shown + (progress - shown) * (1 - Math.exp(-delta * 7));
      const t = time, open = glide(t, OPEN), arrive = glide(t, GLASS), back = glide(t, SHRINK);
      // With reduced motion nothing plays: the headline shows first, and scrolling on swaps it for the dial.
      const words = still ? (lead < 0.15 ? 1 : 0) : 1 - glide(t, GONE);
      const size = mix(place.big * mix(0.6, 1, arrive), place.size, back);
      // The glass sits 0.532 down the circle: hold that point in the middle of the screen while it is large.
      const top = mix(place.bigTop + (place.big - size) * 0.532, place.top, back);
      dial.style.transform = `translate(-50%, ${top.toFixed(1)}px) scale(${(size / place.base).toFixed(4)})`;
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--lit', glide(t, LIT));
      set('--glass', still ? 1 - words : arrive);
      const ring = still ? 1 - words : glide(t, RING);
      set('--labels', clamp((ring - 0.7) / 0.3));
      circle.style.strokeDashoffset = 1 - ring;
      circle.style.opacity = ring > 0 ? 1 : 0;
      ticks.forEach((tick, i) => { tick.style.opacity = ring > 0 ? clamp((ring - i / 4) * 6 + 0.2) : 0; });
      // The bright arc is the way through the four steps: a quarter for each.
      arc.style.strokeDasharray = `${(shown * 360).toFixed(2)} 360`;
      arc.style.opacity = ring > 0.999 && shown > 0.001 ? 1 : 0;
      // The headline drops into place as the light opens.
      title.style.transform = `translateY(${((1 - open) * place.drop).toFixed(1)}px)`;
      title.style.opacity = words.toFixed(4);
      curtain?.draw({line: glide(t, LINE), open, full: glide(t, SPREAD), off: glide(t, FADE), beam: 0, time: still ? 0 : clock});
      if (visible && !still && (time !== want || shown !== progress)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      const width = stage.clientWidth, height = stage.clientHeight, k = Math.min(1, width / 1440);
      // As drawn: the circle is 850 across; in its place it is shrunk until it fits the screen with its ticks.
      const size = Math.min(850, width * 0.94, (height - 40) * 850 / 871), top = (height - size) / 2;
      // Large, the glass alone fills most of the screen.
      const big = Math.min(height * 1.44, width * 1.5, size * 1.65), bigTop = height / 2 - big * 0.532;
      const base = Math.max(size, big);
      place = {base, big, bigTop, size, top, drop: 44 * k};
      dial.style.width = `${base}px`;
      curtain?.resize(width, height, Math.min(1.25, window.devicePixelRatio || 1));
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
  }, []);

  const goTo = index => {
    const height = stageRef.current.offsetHeight;
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (INTRO + HOLD * (index + 0.6)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section id="process" className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + INTRO + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <canvas ref={canvasRef} className="process-curtain" aria-hidden="true"/>
        <h2 ref={titleRef} className="process-title">{HEADLINE.map(line => <span key={line}>{line} </span>)}</h2>
        <div className="process-marks" aria-hidden="true"/>
        <div ref={dialRef} className="process-dial">
          <svg viewBox="0 0 850 850" aria-hidden="true">
            <circle className="process-circle" cx="425" cy="425" r="425" pathLength="1" transform="rotate(-90 425 425)"/>
            <circle className="process-arc" cx="425" cy="425" r="425" pathLength="360" transform="rotate(-90 425 425)"/>
            {TICKS.map(d => <path key={d} className="process-tick" d={d}/>)}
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
