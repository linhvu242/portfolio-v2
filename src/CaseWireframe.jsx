import React, {useCallback, useEffect, useRef, useState} from 'react';

/* The wireframe of the reservation list, as it stands in the design (code layer 1323:174): a page of its own in a frame
   (public/work/lotus-xpert/wireframe.html, -en in English) in which everything can be clicked, and five numbers over it that explain it. */
const SPOTS = [   // where each number stands until the frame has loaded, %; `at`: what it then stands beside, and on which side
  {left: 53.6, top: 7.3, at: '.top .search', side: 'left', place: 'bottom'},
  {left: 82.3, top: 13.1, at: '#chips label:last-of-type', side: 'right', place: 'left'},
  {left: 36.9, top: 18, at: '[data-row="move"]', side: 'right', place: 'bottom'},
  {left: 92.5, top: 28.8, at: '#th th.act', side: 'left', place: 'left'},
  {left: 22.6, top: 90.9, at: '#colBtn', side: 'right', place: 'top'}
];
const SIZE = 2.459;   // of a number, % of the width

export default function CaseWireframe({page, title, close, guides}) {
  const frameRef = useRef(null);
  const [spots, setSpots] = useState(SPOTS);
  const [open, setOpen] = useState(-1);

  const place = useCallback(() => {
    const view = frameRef.current?.contentWindow, doc = frameRef.current?.contentDocument;
    if (!doc || !view?.innerWidth) return;
    const {innerWidth: width, innerHeight: height} = view, size = width * SIZE / 100;
    setSpots(SPOTS.map(spot => {
      const box = doc.querySelector(spot.at)?.getBoundingClientRect();
      if (!box) return spot;
      const x = spot.side === 'left' ? box.left - size * 1.25 : box.right + size * .25, y = box.top + (box.height - size) / 2;
      return {...spot, left: Math.max(0, Math.min(100 - SIZE, x / width * 100)), top: Math.max(0, Math.min(100 - size / height * 100, y / height * 100))};
    }));
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    let stop = () => {};
    const connect = () => {
      const doc = frame.contentDocument;
      if (!doc?.querySelector('.app')) return;
      stop();
      const later = () => requestAnimationFrame(place);
      const changes = new MutationObserver(later), sizes = new ResizeObserver(later), scroller = doc.querySelector('.scroll');
      changes.observe(doc.body, {attributes: true, subtree: true, attributeFilter: ['class']});
      [doc.documentElement, doc.querySelector('.app > div')].forEach(part => part && sizes.observe(part));
      scroller?.addEventListener('scroll', later, {passive: true});
      stop = () => { changes.disconnect(); sizes.disconnect(); scroller?.removeEventListener('scroll', later); };
      later();
    };
    const key = event => { if (event.key === 'Escape') setOpen(-1); };
    frame.addEventListener('load', connect);
    window.addEventListener('keydown', key);
    connect();
    return () => { stop(); frame.removeEventListener('load', connect); window.removeEventListener('keydown', key); };
  }, [place, page]);

  return <div className="case-wireframe">
    <div className="case-stage">
      <iframe key={page} ref={frameRef} src={`/work/lotus-xpert/${page}`} title={title} loading="lazy"/>
      {open >= 0 && <button type="button" className="case-scrim" aria-label={close} onClick={() => setOpen(-1)}/>}
      {spots.map(({left, top, place: side}, i) => <React.Fragment key={i}>
        <button type="button" className="case-spot" style={{left: `${left}%`, top: `${top}%`}} aria-label={`${i + 1}. ${guides[i][0]}`} aria-expanded={open === i}
          onClick={() => setOpen(open === i ? -1 : i)}>{i + 1}</button>
        {open === i && <div className={`case-guide is-${side}`} style={{left: `${left + SIZE / 2}%`, top: `${top + SIZE * 610 / 451 / 2}%`}} aria-live="polite">
          <strong>0{i + 1}</strong><b>{guides[i][0]}</b><p>{guides[i][1]}</p>
        </div>}
      </React.Fragment>)}
    </div>
  </div>;
}
