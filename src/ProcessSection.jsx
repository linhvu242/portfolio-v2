import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = ['Discover', 'Design', 'Build', 'Validation'];
const HEADLINE = ['My process connects research,', 'strategy and design. I start by', 'understanding the problem'];
const MOVE = 0.6;    // scroll length that brings the dial to the middle, in viewports
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.35;  // the opening starts by itself once the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length].
   Light comes in, the headline lights up from its foot, then the content arrives. */
const LINE = [0, 1.4], OPEN = [1.2, 2.4], LIT = [2.4, 3.2];
const SPREAD = [3, 2.6];     // the opening goes all the way, up and down
const FADE = [5.3, 2.2];     // then the light goes out, slowly
const GLASS = [7.5, 1.7];    // only when no light is left does the glass appear
const DONE = 9.2;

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
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, step = 0, progress = 0, shown = 0, moved = 0;
    let place = {base: 0, size0: 0, top0: 0, size1: 0, top1: 0, rise: 0, drop: 0, lift: 0};
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

    const read = () => {
      const height = stage.offsetHeight, top = -track.getBoundingClientRect().top;
      if (time < 0 && top > -ENTER * height) time = 0;
      moved = clamp(top / (MOVE * height));
      progress = clamp((top - MOVE * height) / (HOLD * STEPS.length * height));
      const next = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += delta;
      const still = reduced.matches;
      if (time >= 0) time = still ? DONE : Math.min(DONE, time + delta * (moved > 0.15 ? 1.8 : 1));   // hurry when the reader scrolls on
      shown = still || Math.abs(progress - shown) < 0.001 ? progress : shown + (progress - shown) * (1 - Math.exp(-delta * 7));
      const t = Math.max(0, time), open = glide(t, OPEN), arrive = glide(t, GLASS);
      const m = moved * moved * (3 - 2 * moved);
      const size = mix(place.size0, place.size1, m), top = mix(place.top0, place.top1, m) + (1 - arrive) * place.rise;
      dial.style.transform = `translate(-50%, ${top.toFixed(1)}px) scale(${(size / place.base).toFixed(4)})`;
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--lit', glide(t, LIT));
      set('--glass', arrive);
      // The circle waits for the glass: it is drawn as the scroll brings the two to the middle.
      const ring = clamp((m - 0.15) / 0.85) * arrive;
      set('--labels', clamp((ring - 0.7) / 0.3));
      circle.style.strokeDashoffset = 1 - ring;
      circle.style.opacity = ring > 0 ? 1 : 0;
      ticks.forEach((tick, i) => { tick.style.opacity = ring > 0 ? clamp((ring - i / 4) * 6 + 0.2) : 0; });
      // The bright arc is the way through the four steps: a quarter for each.
      arc.style.strokeDasharray = `${(shown * 360).toFixed(2)} 360`;
      arc.style.opacity = ring > 0.999 && shown > 0.001 ? 1 : 0;
      // The headline drops into place as the light opens, then leaves upwards with the scroll.
      title.style.transform = `translateY(${((1 - open) * place.drop - m * place.lift).toFixed(1)}px)`;
      curtain?.draw({line: glide(t, LINE), open, full: glide(t, SPREAD), off: glide(t, FADE), beam: 0, time: still ? 0 : clock});
      if (visible && !still && time >= 0 && (time < DONE || shown !== progress)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      const width = stage.clientWidth, height = stage.clientHeight, k = Math.min(1, width / 1440);
      const bottom = title.offsetTop + title.offsetHeight;   // foot of the headline
      // As drawn: the circle is 850 across; once pinned it is shrunk until it fits the screen with its ticks.
      const full = Math.min(850, width * 0.94), size1 = Math.min(full, (height - 40) * 850 / 871), top1 = (height - size1) / 2;
      // Before the circle comes, the glass (0.255 to 0.81 down the circle) stands in the room under the headline.
      const size0 = Math.min(full, (height - bottom - 40) / 0.555), top0 = (bottom + height) / 2 - size0 * 0.532;
      const base = Math.max(size0, size1);
      // The headline leaves upwards only where the circle would run into it.
      place = {base, size0, size1, top0, top1, rise: height * 0.2, drop: 44 * k, lift: top1 - 12 < bottom ? bottom + 40 : 0};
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
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + (MOVE + HOLD * (index + 0.6)) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section id="process" className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + MOVE + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <canvas ref={canvasRef} className="process-curtain" aria-hidden="true"/>
        <h2 ref={titleRef} className="process-title">{HEADLINE.map(line => <span key={line}>{line} </span>)}</h2>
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
