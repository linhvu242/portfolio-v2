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
const LINE = [0, 1.4], OPEN = [1.2, 2.4], LIT = [1.6, 2.4], NOTE_LIT = [2.8, 1.2];
const CLOSE = [4.1, 1.7];   // the two masses come back together, leaving the line
const FADE = [5.6, 2];       // then the line goes out, slowly
const GLASS = [7.6, 1.7];    // only when no light is left does the glass appear
const DONE = 9.3;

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
    const circle = dial.querySelector('.process-circle'), arc = dial.querySelector('.process-arc');
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, step = 0, turn = 0, moved = 0;
    let place = {base: 0, size0: 0, top0: 0, size1: 0, top1: 0, rise: 0, drop: 0, lift: 0};
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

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
      if (time >= 0) time = still ? DONE : Math.min(DONE, time + delta * (moved > 0.15 ? 1.8 : 1));   // hurry when the reader scrolls on
      turn = still || Math.abs(goal - turn) < 0.05 ? goal : turn + (goal - turn) * (1 - Math.exp(-delta * 4.5));
      const t = Math.max(0, time), open = glide(t, OPEN), arrive = glide(t, GLASS);
      const m = moved * moved * (3 - 2 * moved);
      const size = mix(place.size0, place.size1, m), top = mix(place.top0, place.top1, m) + (1 - arrive) * place.rise;
      dial.style.transform = `translate(-50%, ${top.toFixed(1)}px) scale(${(size / place.base).toFixed(4)})`;
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--lit', glide(t, LIT));
      set('--note', glide(t, NOTE_LIT));
      set('--glass', arrive);
      // The circle waits for the glass: it is drawn as the scroll brings the two to the middle.
      const ring = clamp((m - 0.15) / 0.85) * arrive;
      set('--labels', clamp((ring - 0.7) / 0.3));
      circle.style.strokeDashoffset = 1 - ring;
      circle.style.opacity = ring > 0 ? 1 : 0;
      arc.style.opacity = clamp((ring - 0.6) / 0.4);
      arc.setAttribute('transform', `rotate(${(turn - 135).toFixed(2)} 719.5 719.5)`);
      // The headline drops into place as the light opens, then leaves upwards with the scroll.
      title.style.transform = `translateY(${((1 - open) * place.drop - m * place.lift).toFixed(1)}px)`;
      curtain?.draw({line: glide(t, LINE), open: open * (1 - glide(t, CLOSE)), off: glide(t, FADE), beam: 0, time: still ? 0 : clock});
      if (visible && !still && time >= 0 && (time < DONE || turn !== goal)) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      const width = stage.clientWidth, height = stage.clientHeight, k = Math.min(1, width / 1440);
      const bottom = title.offsetTop + title.offsetHeight;   // foot of the headline
      const size1 = Math.min(width * 1.03, (height - 32) / 0.931), top1 = (height - size1) / 2;
      // Before the circle, the glass stands alone in the room under the headline (it fills about half of the dial).
      const size0 = Math.min(size1, (height - bottom - 24) / 0.52), top0 = (bottom + height) / 2 - size0 * 0.52;
      const base = Math.max(size0, size1);
      // The headline leaves upwards only where the circle would run into it.
      place = {base, size0, size1, top0, top1, rise: height * 0.2, drop: 44 * k, lift: top1 + size1 * 0.034 < bottom ? bottom + 40 : 0};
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
            <circle className="process-circle" cx="719.5" cy="719.5" r="670" pathLength="1" transform="rotate(-90 719.5 719.5)"/>
            <circle className="process-arc" cx="719.5" cy="719.5" r="670" pathLength="360"/>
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
