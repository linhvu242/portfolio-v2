import React from 'react';
import './process-orbit.css';

/* A draft of the steps as an orbit, shown at ?process=2: a disc with the glass in it, a dot on its rim for
   each step, and the steps before and after at the sides. The rim turns so the step being read stands at
   the same place, and the ring around it fills as the page is scrolled through the step. */
const FIRST = 100;   // where the step being read stands, degrees clockwise from the top
const at = angle => ({left: `${(50 + 50 * Math.sin(angle * Math.PI / 180)).toFixed(3)}%`, top: `${(50 - 50 * Math.cos(angle * Math.PI / 180)).toFixed(3)}%`});
const count = i => String(i + 1).padStart(2, '0');

/* Inside the dial, which rises and settles with the opening of the section. */
export function OrbitDisc({steps, notes, how, active, goTo, children}) {
  return <>
    <div className="orbit-glow" style={{rotate: `${active * 90}deg`}} aria-hidden="true"/>
    <div className="orbit-disc">
      <div className="orbit-rim" style={{rotate: `${active * 90}deg`}} aria-hidden="true"/>
    </div>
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
      <span className="orbit-turn" style={at(FIRST)} aria-hidden="true"/>
      <div className="orbit-dots" style={{rotate: `${-active * 90}deg`}}>
        {steps.map((name, i) => <button key={i} type="button" className="orbit-dot" style={at(FIRST + i * 90)}
          aria-label={name} aria-current={i === active ? 'step' : undefined} onClick={() => goTo(i)}/>)}
      </div>
    </div>
  </>;
}

/* Around the dial, on the stage: the wide arcs behind, the steps beside, the arrows and the way to the work. */
export function OrbitSides({steps, active, goTo, more}) {
  const side = (to, way, arrow, label) => <>
    <button type="button" className={`orbit-arrow is-${way}`} disabled={to < 0 || to >= steps.length} aria-label={label} onClick={() => goTo(to)}>{arrow}</button>
    {steps[to] && <button type="button" className={`orbit-side is-${way}`} onClick={() => goTo(to)}>{steps[to]}</button>}
  </>;
  return <div className="orbit-sides">
    <div className="orbit-arcs" style={{'--turn': `${active * 40}deg`}} aria-hidden="true"><i/><i/><i/></div>
    {side(active - 1, 'before', '←', steps[active - 1] || steps[0])}
    {side(active + 1, 'after', '→', steps[active + 1] || steps[steps.length - 1])}
    <a className="orbit-more" href="#work">{more} <span aria-hidden="true">→</span></a>
  </div>;
}
