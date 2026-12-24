import React from 'react';
import './process-orbit.css';

/* A draft of the steps as an orbit, shown at ?process=2: a disc with the glass in it, a dot on its rim for
   each step, and the steps before and after at the sides. The rim turns so the step being read stands at
   the same place.
   The opening: the disc spreads out of the middle while the headline melts into the light, then the lines
   draw themselves in white, the dots come in one by one, and last the glass and the words. */
const FIRST = 135;   // where the step being read stands, degrees clockwise from the top: the four dots take the four corners
const at = angle => ({left: `${(50 + 50 * Math.sin(angle * Math.PI / 180)).toFixed(3)}%`, top: `${(50 - 50 * Math.cos(angle * Math.PI / 180)).toFixed(3)}%`});
const mix = (a, b, t) => a + (b - a) * t;
const count = i => String(i + 1).padStart(2, '0');

/* [start, length] on the clock of the opening, see ProcessSection. */
const SPREAD = [3.6, 2], APPEAR = [3.6, .7], MELT = [3.7, 1.7], DIM = [3.9, 2.4], DARK = [8.2, 2.2];
const RIM = [5.4, 1.5], LENS = [6.2, 1.6], WIDE = [6.9, 1.9], DOTS = [8, 1.2], GLASS = [8.2, 2.2], REST = [8.7, 1.5];
const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };

/* The thin circles around the disc, each in the order it is drawn. Their light falls from the top of the
   screen to its foot, soft at the top and nearly gone below. */
const LINES = [
  {on: RIM, d: 'M0 -100 A100 100 0 1 1 -.01 -100'},
  {on: LENS, d: 'M0 -192 A100 192 0 0 1 0 192'}, {on: LENS, d: 'M0 -192 A100 192 0 0 0 0 192'},
  {on: WIDE, d: 'M-245 0 A245 245 0 0 1 0 -245'}, {on: WIDE, d: 'M-245 0 A245 245 0 0 0 0 245'},
  {on: WIDE, d: 'M245 0 A245 245 0 0 0 0 -245'}, {on: WIDE, d: 'M245 0 A245 245 0 0 1 0 245'}
];
const LIGHT = [[0, .5], [.5, .2], [1, .03]];   // from 145 above the middle to 145 below, in the units of the lines

/* Drives the opening. Returns a function of the clock, which says how far the light behind has gone out. */
export function createOrbit(stage, dial, title) {
  const lines = [...dial.querySelectorAll('.orbit-line')], heads = [...dial.querySelectorAll('.orbit-head')];
  const set = (name, value) => stage.style.setProperty(name, value.toFixed(4));
  const disc = dial.querySelector('.orbit-disc');
  let reach = 0;
  return (t, still, words, place) => {
    // The widest circle just meets the sides of the screen, whatever its shape. In the units of the lines, the disc is 100.
    const wide = Math.round(stage.clientWidth / 2 / (disc.offsetWidth * place.size / place.base / 2) * 1000 - 5) / 10;
    if (wide !== reach && wide > 0) {
      reach = wide;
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
    stage.toggleAttribute('data-settled', rest > .05);
    lines.forEach((line, i) => {
      const p = still ? 1 : glide(t, LINES[i].on), head = heads[i];
      line.style.strokeDasharray = `${p.toFixed(4)} 1`;
      line.style.opacity = p > 0 ? 1 : 0;
      head.style.opacity = p > 0 && p < 1 ? Math.min(1, 4 * Math.min(p, 1 - p)) : 0;
      if (p > 0 && p < 1) {
        const at = line.getPointAtLength(p * line.getTotalLength());
        head.setAttribute('cx', at.x.toFixed(2)); head.setAttribute('cy', at.y.toFixed(2));
      }
    });
    title.style.transform = `translateY(${place.middle.toFixed(1)}px)`;
    title.style.opacity = (1 - melt).toFixed(3);
    title.style.filter = melt > 0 && melt < 1 ? `blur(${(9 * melt).toFixed(2)}px)` : '';
    return still ? 1 - words : .8 * glide(t, DIM) + .2 * glide(t, DARK);
  };
}

/* Inside the dial, which rises and settles with the opening of the section. */
export function OrbitDisc({steps, notes, how, active, goTo, children}) {
  return <>
    <div className="orbit-disc" aria-hidden="true"/>
    <svg className="orbit-lines" viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="orbit-light" gradientUnits="userSpaceOnUse" x1="0" y1="-145" x2="0" y2="145">
          {LIGHT.map(([at, much]) => <stop key={at} offset={at} stopColor="#fff" stopOpacity={much}/>)}
        </linearGradient>
        <radialGradient id="orbit-tip"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
      </defs>
      {LINES.map(line => <path key={line.d} className="orbit-line" d={line.d} pathLength="1" stroke="url(#orbit-light)"/>)}
      {LINES.map(line => <circle key={line.d} className="orbit-head" r="4"/>)}
    </svg>
    {children}
    <div className="orbit-words">
      {steps.map((name, i) => <div key={i} className="orbit-text" data-on={i === active || undefined} aria-hidden={i !== active}>
        <span className="orbit-count">{count(i)} / {count(steps.length - 1)}</span>
        <strong>{name}</strong>
        <p>{notes[i]}</p>
        <ul>{how[i].map(line => <li key={line}>{line}</li>)}</ul>
      </div>)}
    </div>
    <div className="orbit-ring">
      <div className="orbit-dots" style={{rotate: `${-active * 90}deg`}}>
        {steps.map((name, i) => <button key={i} type="button" className="orbit-dot" style={{...at(FIRST + i * 90), '--at': i}}
          aria-label={name} aria-current={i === active ? 'step' : undefined} onClick={() => goTo(i)}/>)}
      </div>
    </div>
  </>;
}

/* Around the dial, on the stage: the steps beside, the arrows and the way to the work. */
export function OrbitSides({steps, active, goTo, more}) {
  const side = (to, way, arrow, label) => <>
    <button type="button" className={`orbit-arrow is-${way}`} disabled={to < 0 || to >= steps.length} aria-label={label} onClick={() => goTo(to)}>{arrow}</button>
    {steps[to] && <button type="button" className={`orbit-side is-${way}`} onClick={() => goTo(to)}>{steps[to]}</button>}
  </>;
  return <div className="orbit-sides">
    {side(active - 1, 'before', '←', steps[active - 1] || steps[0])}
    {side(active + 1, 'after', '→', steps[active + 1] || steps[steps.length - 1])}
    <a className="orbit-more" href="#work">{more} <span aria-hidden="true">→</span></a>
  </div>;
}
