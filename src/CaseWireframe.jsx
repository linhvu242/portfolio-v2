import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import './case-wireframe.css';

/* The wireframe of the reservation list, in black and white on the grid of the final screen. It is shown in one of three ways:
   with four notes that say why a part stands where it does, or as one of two situations that the reader clicks through, step by
   step. In both, what matters now is outlined and the rest steps back. Texts are in the content of the case (`wireframe`). */

const TODAY = '18/09/2025';
/* Made-up reservations. */
const ROWS = [
  ['R250915.0142', 'Trần Hải Yến', 'Deluxe King', '302', 'Clean', '15/09/2025', TODAY, '0', '2 / 0', '—', 'Due Out'],
  ['R250918.0157', 'Lê Quốc Dũng', 'Premier Twin', '305', 'Inspected', TODAY, '20/09/2025', '1,850,000', '2 / 1', 'Company 01', 'Due In'],
  ['R250916.0149', 'Emma Wilson', 'Family Suite', '410', 'Dirty', '16/09/2025', '19/09/2025', '0', '4 / 2', '—', 'In House'],
  ['R250917.0153', 'Trần Hải Yến', 'Deluxe Twin', '207', 'Clean', '17/09/2025', '21/09/2025', '960,000', '1 / 0', 'Company 02', 'In House'],
  ['R250918.0160', 'Phạm Thu Trang', 'Deluxe King', '308', 'Inspected', TODAY, '19/09/2025', '0', '2 / 0', '—', 'Due In'],
  ['R250914.0138', 'Kenji Mori', 'Executive Suite', '501', 'Clean', '14/09/2025', TODAY, '3,200,000', '1 / 0', 'Company 03', 'Due Out'],
  ['R250920.0171', 'Trần Hải Yến', 'Premier King', '—', '', '20/09/2025', '22/09/2025', '2,400,000', '2 / 0', '—', 'Reserved'],
  ['R250918.0162', 'Sofia Martin', 'Deluxe Twin', '211', 'Clean', TODAY, '23/09/2025', '4,100,000', '2 / 2', 'Company 01', 'Due In'],
  ['R250917.0155', 'Hoàng Gia Bảo', 'Premier Twin', '306', 'Dirty', '17/09/2025', '20/09/2025', '0', '3 / 1', '—', 'In House'],
  ['R250918.0165', 'Ngô Thanh Tâm', 'Family Suite', '412', 'Dirty', TODAY, '21/09/2025', '1,200,000', '4 / 1', 'Company 04', 'Due In'],
  ['R250921.0174', 'Bùi Khắc Huy', 'Deluxe King', '—', '', '21/09/2025', '24/09/2025', '3,600,000', '2 / 0', 'Company 02', 'Reserved'],
  ['R250918.0168', 'Đặng Ngọc Lan', 'Executive Suite', '503', 'Inspected', TODAY, '20/09/2025', '0', '1 / 0', '—', 'Due In'],
  ['R250919.0170', 'Oliver Brown', 'Premier King', '—', '', '19/09/2025', '22/09/2025', '980,000', '2 / 1', 'Company 03', 'Reserved']
].map(([id, name, type, room, state, arrival, departure, balance, guests, company, status]) => ({id, name, type, room, state, arrival, departure, balance, guests, company, status}));
const COLUMNS = [['id', 'Res No.'], ['name', 'Guest Name'], ['type', 'Room Type'], ['room', 'Room'], ['arrival', 'Arrival Date'], ['departure', 'Departure Date'], ['balance', 'Balance'], ['guests', '#Guest'], ['company', 'Company']];
const STATUSES = ['Reserved', 'Due In', 'In House', 'Due Out', 'Checked Out', 'Cancelled', 'No-Show'];
const NAME = 'Trần Hải Yến', LEAVING = ROWS[0].id, ARRIVING = ROWS[1].id;

const NOTES = ['search', 'status', 'pins', 'actions'];   // the part each note is about
/* The screen at every step of a situation; `press` is what takes the reader to the next one. The last step has none. */
const TRIES = [
  [
    {press: 'search'},
    {press: 'dates', query: NAME},
    {press: 'leaving', query: NAME, dates: true},
    {press: LEAVING, query: NAME, departure: TODAY},
    {press: 'out', query: NAME, departure: TODAY, selected: LEAVING},
    {query: NAME, departure: TODAY, done: LEAVING, message: `${LEAVING} → Checked Out`}
  ],
  [
    {press: 'due-in'},
    {press: ARRIVING, status: 'Due In'},
    {press: 'in', status: 'Due In', selected: ARRIVING},
    {status: 'Due In', done: ARRIVING, gone: true, message: `${ARRIVING} → In House`}
  ]
];
/* No pointer can rest on a note of a phone, which shows the words of one note at a time: it begins with the first. */
const FIRST = window.matchMedia('(max-width: 959px)').matches ? 0 : -1;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Icon = ({d}) => <svg className="wf-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const SEARCH = 'M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M13 13l4 4', FILTER = 'M3 4h14l-5.5 6.5V16l-3 1v-6.5z';

export default function CaseWireframe({title, why, again, step: stepWord, notes, tries}) {
  const [mode, setMode] = useState(-1);   // -1: the notes, else the situation
  const [note, setNote] = useState(FIRST), [step, setStep] = useState(0), [typed, setTyped] = useState(NAME.length), [missed, setMissed] = useState(0);
  const [marks, setMarks] = useState({boxes: [], width: 0, height: 0});
  const viewRef = useRef(null), sheetRef = useRef(null), tableRef = useRef(null), usedRef = useRef(false);

  const now = mode < 0 ? {} : TRIES[mode][step], typing = Boolean(now.query) && typed < NAME.length;
  const target = mode < 0 ? NOTES[note] : typing ? null : now.press, last = mode >= 0 && !now.press;
  const rows = ROWS.filter(row => (!now.query || typing || row.name === now.query) && (!now.departure || row.departure === now.departure)
    && (!now.status || row.status === now.status) && !(now.gone && row.id === now.done));

  const show = next => { setMode(next); setNote(FIRST); setStep(0); setMissed(0); };
  const go = () => {
    usedRef.current = true;
    if (now.press === 'search' && !still()) setTyped(0);
    setMissed(0);
    setStep(step + 1);
  };
  const restart = () => { usedRef.current = false; setStep(0); setMissed(0); };
  /** What a part of the screen needs to be the next thing to press, or to stand still. */
  const part = id => ({'data-wf': id, disabled: mode < 0 || target !== id, onClick: go});

  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => setTyped(typed + 1), 55);
    return () => clearTimeout(timer);
  }, [typing, typed]);

  // Where the outlined parts are in the sheet. What the table hides of a row is left out.
  const measure = useCallback(() => {
    const sheet = sheetRef.current, from = sheet.getBoundingClientRect(), clip = tableRef.current.getBoundingClientRect();
    const boxes = target ? [...sheet.querySelectorAll(`[data-wf="${target}"]`)].map(part => {
      const box = part.getBoundingClientRect(), inside = tableRef.current.contains(part);
      const left = inside ? Math.max(box.left, clip.left) : box.left, right = inside ? Math.min(box.right, clip.right) : box.right;
      const top = inside ? Math.max(box.top, clip.top) : box.top, bottom = inside ? Math.min(box.bottom, clip.bottom) : box.bottom;
      return {x: left - from.left, y: top - from.top, width: right - left, height: bottom - top};
    }) : [];
    setMarks({boxes, width: from.width, height: from.height});
    return boxes;
  }, [target]);
  useLayoutEffect(() => {
    const boxes = measure(), view = viewRef.current, behavior = still() ? 'auto' : 'smooth';
    // On a narrow screen the sheet is wider than its frame, which moves to what is outlined.
    if (boxes.length && view.scrollWidth > view.clientWidth) {
      const {x, width} = boxes[0];
      view.scrollTo({left: width > view.clientWidth - 24 ? x - 12 : x - (view.clientWidth - width) / 2, behavior});
    }
    // The columns move sideways under the pinned ones while their note is read.
    tableRef.current.scrollTo({left: target === 'pins' ? tableRef.current.scrollWidth : 0, behavior});
    const observer = new ResizeObserver(measure);
    observer.observe(sheetRef.current);
    return () => observer.disconnect();
  }, [measure, target, step, mode]);
  // Whoever goes on with the keyboard finds the next part under the finger.
  useEffect(() => {
    if (!usedRef.current || !target || mode < 0) return;
    const next = sheetRef.current.querySelector(`button[data-wf="${target}"],[data-wf="${target}"] button`);
    next?.focus({preventScroll: true});
  }, [target, mode]);

  const {boxes, width, height} = marks, room = 4;
  const Number = ({i}) => mode < 0 && <span className={`wf-number${note === i ? ' is-on' : ''}`} aria-hidden="true">{i + 1}</span>;
  const chip = name => {
    const on = now.status === name, id = name === 'Due In' ? 'due-in' : undefined;
    return id ? <button key={name} type="button" className="wf-chip" aria-pressed={on} {...part(id)}><i className={on ? 'is-on' : undefined}/>{name}</button>
      : <span key={name} className="wf-chip"><i/>{name}</span>;
  };
  return <div className="case-wf">
    <div className="wf-ways">
      {[why, ...tries.map(({name}) => name)].map((name, i) => <button key={name} type="button" aria-pressed={mode === i - 1} onClick={() => { usedRef.current = false; show(i - 1); }}>{name}</button>)}
    </div>
    <div className="wf-words">
      {mode < 0 ? <div className="wf-notes" onPointerLeave={event => { if (event.pointerType === 'mouse') setNote(-1); }}>
        {notes.map(([name, reason], i) => <button key={name} type="button" aria-pressed={note === i} onPointerEnter={event => { if (event.pointerType === 'mouse') setNote(i); }}
          onFocus={event => { if (event.target.matches(':focus-visible')) setNote(i); }} onClick={() => setNote(i)}>
          <span className="wf-note-number" aria-hidden="true">{i + 1}</span><strong>{name}</strong><span>{reason}</span>
        </button>)}
      </div> : <div className="wf-step">
        <p aria-live="polite"><strong>{stepWord} {step + 1}/{TRIES[mode].length}</strong><span>{tries[mode].steps[step]}</span></p>
        <button type="button" className={last ? 'is-last' : undefined} disabled={!step} onClick={restart}>{again}</button>
      </div>}
    </div>

    <div className="case-frame">
      <div ref={viewRef} className="wf-view" role="group" aria-label={title}>
        <div ref={sheetRef} className="wf-sheet" onClick={event => { if (target && mode >= 0 && !event.target.closest(`[data-wf="${target}"]`)) setMissed(missed + 1); }}>
          <div className="wf-side" aria-hidden="true"><b/>{Array.from({length: 8}, (_, i) => <i key={i} className={i ? undefined : 'is-on'}/>)}</div>
          <div className="wf-top"><b>Sample Hotel</b><span aria-hidden="true"><i/><i/><i/><i/></span><span>{TODAY} 14:05</span><i className="wf-face" aria-hidden="true"/></div>
          <div className="wf-title">
            <b>Reservation</b>
            <button type="button" className={`wf-box wf-search${now.query ? ' is-full' : ''}`} {...part('search')}><Number i={0}/><Icon d={SEARCH}/>
              {now.query ? <span>{now.query.slice(0, typed)}{typing && <i className="wf-caret"/>}</span> : 'Search by Res No., Booking No., Guest Name, Room'}</button>
            <button type="button" className={`wf-box${now.departure ? ' is-dark' : ''}`} {...part('dates')}><Icon d={FILTER}/>Advanced Search{now.departure && ' (1)'}</button>
            {now.dates && <div className="wf-dates">
              <b>Advanced Search</b>
              <span>Arrival Date</span><span className="wf-box">dd/mm/yyyy</span>
              <span>Departure Date</span><button type="button" className="wf-box" {...part('leaving')}>{TODAY}<small>Today</small></button>
            </div>}
          </div>
          <div className="wf-chips"><div data-wf="status"><Number i={1}/>{STATUSES.map(chip)}</div><div>{['Walk In', 'Group'].map(chip)}</div></div>
          <div className="wf-panel">
            <div className="wf-tools" data-wf="actions"><Number i={3}/>
              <span className="wf-box is-dark"><Icon d="M10 4v12M4 10h12"/>Add</span>
              {['M6 8V3h8v5M4 8h12v6H4zM7 12h6v5H7z', 'M7 7h10v10H7zM4 13V3h9', 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M10 7v3l2 2'].map(d => <span key={d} className="wf-box is-square"><Icon d={d}/></span>)}
              <button type="button" className={`wf-box wf-in${now.selected === ARRIVING ? ' is-dark' : ''}`} {...part('in')}>Check In</button>
              <button type="button" className={`wf-box${now.selected === LEAVING ? ' is-dark' : ''}`} {...part('out')}>Check Out</button>
            </div>
            <div className="wf-table">
              <div ref={tableRef} className="wf-scroll">
                <table>
                  <thead><tr><th className="is-check"><i className="wf-check"/></th>{COLUMNS.map(([id, name]) => <th key={id} className={`is-${id}`}>{name}</th>)}<th className="is-action">Action</th></tr></thead>
                  <tbody>{rows.map(row => {
                    const chosen = now.selected === row.id || now.done === row.id, wanted = target === row.id;
                    return <tr key={row.id} data-wf={row.id} className={`${chosen ? 'is-chosen' : ''}${wanted ? ' is-wanted' : ''}`} onClick={wanted ? go : undefined}>
                      <td className="is-check">{wanted ? <button type="button" className="wf-check" aria-label={`${row.id} ${row.name}`}/> : <i className={`wf-check${chosen ? ' is-on' : ''}`}/>}</td>
                      {COLUMNS.map(([id]) => <td key={id} className={`is-${id}`}>{id === 'id' ? <u>{row.id}</u> : row[id]}{id === 'room' && row.state && <small>{row.state}</small>}</td>)}
                      <td className="is-action" aria-hidden="true">···</td>
                    </tr>;
                  })}</tbody>
                </table>
              </div>
              <div className="wf-pins" data-wf="pins"><Number i={2}/></div>
              <div className="wf-ends" data-wf="actions"><Number i={3}/></div>
            </div>
            <div className="wf-foot"><span className="wf-box">Customise Columns</span><span>Total {rows.length}</span><span className="wf-box is-square is-dark">1</span><span className="wf-box">15 / page</span></div>
          </div>
          {now.message && <div className="wf-message">{now.message}</div>}
          <svg key={`${mode} ${target} ${missed}`} className={`wf-marks${mode >= 0 ? ' is-asking' : ''}`} viewBox={`0 0 ${width || 1} ${height || 1}`} aria-hidden="true">
            {boxes.length > 0 && <path className="wf-veil" fillRule="evenodd" d={`M0 0H${width}V${height}H0Z${boxes.map(({x, y, width: w, height: h}) => `M${x - room} ${y - room}h${w + room * 2}v${h + room * 2}h${-w - room * 2}Z`).join('')}`}/>}
            {boxes.map((box, i) => <rect key={i} x={box.x - room} y={box.y - room} width={box.width + room * 2} height={box.height + room * 2} rx="4"/>)}
          </svg>
        </div>
      </div>
    </div>
  </div>;
}
