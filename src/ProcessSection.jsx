import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import './process.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = [
  ['Discover', 'I map user needs and business goals, then review the current experience to identify where people get stuck and which problems are worth solving first.'],
  ['Design', 'I turn research into clear user flows, explore different interface directions, and refine the strongest option into a consistent design that supports the task.'],
  ['Build', 'I create interactive prototypes to test how the experience works. I define key states and document design decisions so developers can build with confidence.'],
  ['Validation', 'I test the experience with users, look for friction in key tasks, and use what I learn to refine the design before it ships.']
];
const HOLD = 0.8;    // scroll length of each step, in viewports
const ENTER = 0.35;  // the opening starts by itself once the stage has come up to this height
/* When each part appears after the opening starts, in seconds: [start, length] */
const LINE = [0, 1], OPEN = [0.7, 2.6], OFF = [3.5, 1.2], TITLE = [3.9, 0.9], RULES = [4.2, 0.9], GLASS = [4.4, 1.3], BEAM = [5, 1.6], INFO = [5.4, 1];
const DONE = 6.6;

const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };

export default function ProcessSection({title = 'My process'}) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const lightRef = useRef(0);   // how much of the beam has reached the glass, read by ProcessGlass
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, step = 0, changed = 9;
    try { curtain = createProcessCurtain(canvas); } catch (error) { canvas.hidden = true; }

    const read = () => {
      const height = stage.offsetHeight, top = -track.getBoundingClientRect().top;
      if (time < 0 && top > -ENTER * height) time = 0;
      const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(top / (HOLD * height))));
      if (next !== step) { step = next; changed = 0; setActive(next); }
    };
    const render = now => {
      frame = 0;
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      const still = reduced.matches;
      last = now;
      clock += delta;
      changed += delta;
      if (time >= 0) time = still ? DONE : Math.min(DONE, time + delta);
      const t = Math.max(0, time);
      const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
      set('--title', glide(t, TITLE));
      set('--rules', glide(t, RULES));
      set('--glass', glide(t, GLASS));
      set('--info', glide(t, INFO));
      // While the glass changes shape the beam weakens, then comes back.
      const beam = glide(t, BEAM);
      const dip = still || changed > 1.1 ? 0 : 0.6 * Math.sin(Math.PI * changed / 1.1) ** 2;
      lightRef.current = clamp((beam - 0.35) / 0.4) * (1 - dip);
      curtain?.draw({line: glide(t, LINE), open: glide(t, OPEN), off: glide(t, OFF), beam: beam * (1 - dip * 0.5), time: still ? 0 : clock});
      if (visible && !still) wake();
      else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      curtain?.resize(stage.clientWidth, stage.clientHeight, Math.min(1.25, window.devicePixelRatio || 1));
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
    const top = window.scrollY + trackRef.current.getBoundingClientRect().top + HOLD * (index + 0.5) * height;
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };
  const [name, copy] = STEPS[active];

  return <section className="process-section" aria-label="Process">
    <div ref={trackRef} className="process-track" style={{'--length': 1 + HOLD * STEPS.length}}>
      <div ref={stageRef} className="process-stage">
        <canvas ref={canvasRef} className="process-curtain" aria-hidden="true"/>
        <h2 className="process-title">{title}</h2>
        <svg className="process-fork" viewBox="0 0 236 76" aria-hidden="true">
          <path d="M0 1L118 45L236 1"/><path d="M118 1V76"/>
        </svg>
        <div className="process-object">
          {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={active} streak={1} light={lightRef} onFail={() => setGlassFailed(true)}/></Suspense>}
        </div>
        <i className="process-stem" aria-hidden="true"/>
        <p key={`n${active}`} className="process-side is-name">{name}</p>
        <p key={`c${active}`} className="process-side is-count">{`0${active + 1} / 0${STEPS.length}`}</p>
        <div className="process-info">
          <p key={active} className="process-copy">{copy}</p>
          <nav className="process-marks" aria-label="Process steps">
            {STEPS.map(([step], index) => <button key={step} type="button" aria-label={step}
              aria-current={active === index ? 'step' : undefined} onClick={() => goTo(index)}/>)}
          </nav>
        </div>
      </div>
    </div>
  </section>;
}
