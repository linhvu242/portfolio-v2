import React, {useRef} from 'react';

const two = number => String(number).padStart(2, '0');

/* The contents of a case study on a phone: one line below the header with the section that is read, out of how many, over a
   thin line that shows how far the text has gone by (--read, from CasePage.jsx). A press brings the list of all of them up
   from the bottom, under the thumb. `sections`: [{id, name}]; `at`: the number of the one that is read. */
export default function CaseSections({boxRef, sections, at, label, closeLabel, onJump}) {
  const sheetRef = useRef(null);
  const open = () => {
    sheetRef.current.showModal();
    sheetRef.current.focus();   // or the browser would mark the first button
  };
  const close = () => sheetRef.current.close();
  return <nav ref={boxRef} className="case-sections" aria-label={label}>
    <button type="button" className="case-sections-bar" aria-haspopup="dialog" onClick={open}>
      <span className="case-sections-count">{two(at + 1)} / {two(sections.length)}</span>
      <span className="case-sections-name">{sections[at].name}</span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 9.25l5-5 5 5"/></svg>
    </button>
    <i className="case-sections-line" aria-hidden="true"/>
    <dialog ref={sheetRef} className="case-sheet" tabIndex={-1} aria-label={label} data-lenis-prevent=""
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="case-sheet-head"><p>{label}</p>
        <button type="button" aria-label={closeLabel} onClick={close}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5"/></svg></button></div>
      <ol>
        {sections.map(({id, name}, i) => <li key={id}><a href={`#${id}`} aria-current={i === at ? 'true' : undefined}
          onClick={event => { event.preventDefault(); close(); onJump(id); }}><span>{two(i + 1)}</span>{name}</a></li>)}
      </ol>
    </dialog>
  </nav>;
}
