import React from 'react';
import {isStill} from './pageTransition';
import {asked} from './tuning';
import './process-orbit.css';

/* The steps as an orbit: a disc with the glass in it and four dots that stand
   still on its rim, one for each step; the step's name above, what it is about below, and the section and
   number at the sides. The rim is two rings, one on the other: a faint one, always whole, and a strong one that
   grows with the scroll from the dot at the top. Each dot it touches opens the next step.
   The opening: the headline melts into the light, and once it is gone the disc spreads out of the middle; then
   the lines draw themselves in white, the dots come in one by one, and last the glass and the words. */
/** The dial that stood here before still shows at ?process=1 on the previews. */
export const ORBIT = asked('process') !== '1';

const at = angle => ({left: `${(50 + 50 * Math.sin(angle * Math.PI / 180)).toFixed(3)}%`, top: `${(50 - 50 * Math.cos(angle * Math.PI / 180)).toFixed(3)}%`});
const mix = (a, b, t) => a + (b - a) * t;
const count = i => String(i + 1).padStart(2, '0');

/* [start, length] on the clock of the opening, see ProcessSection. */
const SPREAD = [3.6, 2], APPEAR = [3.6, .7], MELT = [2.7, .9], DIM = [3.9, 2.4], DARK = [8.2, 2.2];
const RIM = [5.4, 1.5], LENS = [6.2, 1.6], WIDE = [6.9, 1.9], DOTS = [8, 1.2], GLASS = [8.2, 2.2], REST = [8.7, 1.5], RUN = [8.4, 2];
const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };

/* The thin circles around the disc, each in the order it is drawn. Drawn, the outer ones sink into the dark but for
   the light running along them; the rim keeps enough of its own to be seen all the way round. */
const LINES = [
  {on: RIM, d: 'M0 -100 A100 100 0 1 1 -.01 -100'},
  {on: LENS, d: 'M0 -192 A100 192 0 0 1 0 192'}, {on: LENS, d: 'M0 -192 A100 192 0 0 0 0 192'},
  {on: WIDE, d: 'M-245 0 A245 245 0 0 1 0 -245'}, {on: WIDE, d: 'M-245 0 A245 245 0 0 0 0 245'},
  {on: WIDE, d: 'M245 0 A245 245 0 0 0 0 -245'}, {on: WIDE, d: 'M245 0 A245 245 0 0 1 0 245'}
];
// From 145 above the middle to 145 below, in the units of the lines.
const LIGHT = [[0, .5], [.5, .2], [1, .03]], RIM_LIGHT = [[0, .24], [.5, .18], [1, .13]];
const SUNK = .32;   // what is left of the outer lines, once drawn, where the running light is not
/* Two short streaks of light, across from each other, run clockwise along a line, from above the screen to below it
   on the right and up again on the left. First on the ellipse, then on the widest circle, and over again. The rim
   has none: there the strong ring is the light. */
const RUNS = [{rx: 100, ry: 192}, {rx: 245, ry: 245}];
const TURN = 3.85, FROM = 10, TO = 170;   // seconds for one line, and the way it goes in that time, in degrees from the top
// Across the line's box, so along the curve only the last 28 degrees at each end are lit, softly.
const STREAK = [[0, .95], [.02, .4], [.06, 0], [.94, 0], [.98, .4], [1, .95]];

/** Moves the light along the lines while they are on the screen. Returns the clean-up. */
export function runLight(stage, dial) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lights = [...dial.querySelectorAll('.orbit-run')].map(line => ({line, gradient: dial.querySelector(`#${line.id}-light`)}));
  let frame = 0, last = 0, clock = 0;
  const place = () => {
    const shown = lights.filter(({line}) => line.style.display !== 'none');   // on a phone only the ellipse
    const now = clock / TURN, turn = Math.floor(now) % shown.length, way = now % 1;
    shown.forEach(({line, gradient}, i) => {
      line.setAttribute('stroke-opacity', i === turn ? Math.min(1, 9 * Math.min(way, 1 - way)).toFixed(3) : 0);
      if (i === turn) gradient.setAttribute('gradientTransform', `scale(${line.getAttribute('rx')} ${line.getAttribute('ry')}) rotate(${(mix(FROM, TO, way) - 90).toFixed(2)})`);
    });
  };
  const run = now => {
    frame = requestAnimationFrame(run);
    const delta = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    if (reduced.matches || isStill() || !stage.hasAttribute('data-drawn')) return;
    clock += delta;
    place();
  };
  const views = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(run);
  });
  place();
  views.observe(stage);
  return () => { cancelAnimationFrame(frame); views.disconnect(); };
}

/** Writes numbers as variables of `element`, only those that changed: all that is inside it is styled anew each time. */
export function writer(element) {
  const known = {};
  return (name, value) => {
    const next = value.toFixed(4);
    if (known[name] !== next) element.style.setProperty(name, known[name] = next);
  };
}

/* Drives the opening. Returns a function of the clock, which says how far the light behind has gone out and what of the
   lens is lit. */
export function createOrbit(stage, dial, title) {
  const lines = [...dial.querySelectorAll('.orbit-line')], heads = [...dial.querySelectorAll('.orbit-head')];
  const set = writer(stage), turn = writer(dial.querySelector('.orbit-arc'));
  const disc = dial.querySelector('.orbit-disc');
  const widest = dial.querySelector('#orbit-run-1');
  const seen = [];   // of each line, how it was drawn last
  let known = null, radius = 0;
  return (t, still, words, place, filled) => {
    if (place !== known) {   // the screen has another size
      known = place;
      // The radius of the disc on the screen: the words stand around it, and the lines stay one pixel wide.
      radius = parseFloat(getComputedStyle(disc).width) * place.size / place.base / 2 || 1;
      stage.style.setProperty('--r', `${radius.toFixed(1)}px`);
      dial.style.setProperty('--line', (100 / radius).toFixed(3));
      // The widest circle touches the sides of the screen with the outside of its line. In the units of the lines, the disc is 100.
      const wide = Math.round((stage.clientWidth / 2 - .5) / radius * 1e4) / 100;
      widest.setAttribute('rx', wide);
      widest.setAttribute('ry', wide);
      widest.style.display = wide < 150 ? 'none' : '';
      // On a narrow screen it would be a second ring close around the disc, so it is left out.
      lines.slice(3).forEach(line => { line.style.display = wide < 150 ? 'none' : ''; });
      heads.slice(3).forEach(head => { head.style.display = wide < 150 ? 'none' : ''; });
      [[-1, 1], [-1, 0], [1, 0], [1, 1]].forEach(([side, sweep], i) => lines[3 + i].setAttribute('d',
        `M${side * wide} 0 A${wide} ${wide} 0 0 ${sweep} 0 ${(i % 2 ? 1 : -1) * wide}`));
    }
    const spread = still ? 1 : glide(t, SPREAD), melt = still ? 1 - words : glide(t, MELT), rest = still ? 1 - words : glide(t, REST);
    const scale = mix(.14, 1, spread), size = place.size;
    dial.style.transform = `translate(-50%, ${(place.top + size * (1 - scale) / 2).toFixed(1)}px) scale(${(size * scale / place.base).toFixed(4)})`;
    set('--show', still ? 1 - words : glide(t, APPEAR));
    set('--soft', 1 - spread);
    set('--settle', rest);
    set('--dots', still ? 4 : 4 * clamp((t - DOTS[0]) / DOTS[1]));
    const lit = still ? 1 - words : clamp((t - GLASS[0]) / GLASS[1]);
    set('--glass', lit);
    const drawn = still ? 1 : glide(t, RUN);
    set('--run', drawn);
    turn('--turn', filled);
    stage.toggleAttribute('data-drawn', drawn > 0);
    lines.forEach((line, i) => {
      const p = still ? 1 : glide(t, LINES[i].on), head = heads[i];
      if (seen[i] === `${p} ${drawn}`) return;
      seen[i] = `${p} ${drawn}`;
      line.style.strokeDasharray = `${p.toFixed(4)} 1`;
      line.style.opacity = p > 0 ? (LINES[i].on === RIM ? 1 : mix(1, SUNK, drawn)).toFixed(3) : 0;
      head.style.opacity = p > 0 && p < 1 ? Math.min(1, 4 * Math.min(p, 1 - p)) : 0;
      if (p > 0 && p < 1) {
        const at = line.getPointAtLength(p * line.getTotalLength());
        head.setAttribute('cx', at.x.toFixed(2)); head.setAttribute('cy', at.y.toFixed(2));
      }
    });
    title.style.transform = `translateY(${place.middle.toFixed(1)}px)`;
    title.style.opacity = (1 - melt).toFixed(3);
    title.style.visibility = melt < 1 ? '' : 'hidden';
    title.style.filter = melt > 0 && melt < 1 ? `blur(${(9 * melt).toFixed(2)}px)` : '';
    return {
      melt,
      off: still ? 1 - words : .8 * glide(t, DIM) + .2 * glide(t, DARK),
      // The rim as the edge of a lens, drawn by the curtain behind.
      lens: {on: lit * lit * (3 - 2 * lit), radius: radius * scale}
    };
  };
}

const stops = list => list.map(([at, much]) => <stop key={at} offset={at} stopColor="#fff" stopOpacity={much}/>);

/* Inside the dial, which rises and settles with the opening of the section. */
export function OrbitDisc({steps, active, goTo, children}) {
  return <>
    <div className="orbit-disc" aria-hidden="true"/>
    <svg className="orbit-lines" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="orbit-light" gradientUnits="userSpaceOnUse" x1="0" y1="-145" x2="0" y2="145">
          {stops(LIGHT)}
        </linearGradient>
        <linearGradient id="orbit-rim-light" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="100">
          {stops(RIM_LIGHT)}
        </linearGradient>
        {RUNS.map((run, i) => <linearGradient key={i} id={`orbit-run-${i}-light`} gradientUnits="userSpaceOnUse" x1="-1" y1="0" x2="1" y2="0">
          {stops(STREAK)}
        </linearGradient>)}
        <radialGradient id="orbit-tip"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
      </defs>
      {LINES.map(line => <path key={line.d} className="orbit-line" d={line.d} pathLength="1" stroke={`url(#${line.on === RIM ? 'orbit-rim-light' : 'orbit-light'})`}/>)}
      {RUNS.map(({rx, ry}, i) => <ellipse key={i} id={`orbit-run-${i}`} className="orbit-run" rx={rx} ry={ry} stroke={`url(#orbit-run-${i}-light)`}/>)}
      {LINES.map(line => <circle key={line.d} className="orbit-head" r="4"/>)}
      <path className="orbit-arc" d={LINES[0].d} pathLength="1"/>
    </svg>
    {children}
    <div className="orbit-ring">
      {steps.map((name, i) => <button key={i} type="button" className="orbit-dot" style={{...at(i * 90), '--at': i}}
        aria-label={name} aria-current={i === active ? 'step' : undefined} onClick={() => goTo(i)}/>)}
    </div>
  </>;
}

/* Around the dial, on the stage. */
export function OrbitWords({label, steps, about, active}) {
  const each = (name, id, lines) => <div data-text={id} className={`orbit-slot is-${name}`}>
    {lines.map((line, i) => <span key={i} className="orbit-text" data-on={i === active || undefined} aria-hidden={i !== active}>{line}</span>)}
  </div>;
  return <div className="orbit-words">
    <span data-text="process-label" className="orbit-label" aria-hidden="true">{label}</span>
    {each('name', 'process-step', steps)}
    {each('number', 'process-number', steps.map((name, i) => count(i)))}
    {each('about', 'process-about', about)}
  </div>;
}

/* At the two sides of the screen: a step back and a step on. */
export function OrbitArrows({steps, active, goTo}) {
  const arrow = (way, to, d) => <button type="button" className={`orbit-arrow is-${way}`} disabled={!steps[to]} aria-label={steps[to] || steps[active]} onClick={() => goTo(to)}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>
  </button>;
  return <>
    {arrow('back', active - 1, 'M21 12H3.5M11 4.5 3.5 12l7.5 7.5')}
    {arrow('on', active + 1, 'M3 12h17.5M13 4.5l7.5 7.5-7.5 7.5')}
  </>;
}
