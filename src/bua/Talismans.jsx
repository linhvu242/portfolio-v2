import React, {useEffect, useRef, useState} from 'react';
import CHARMS from './charms';
import './talismans.css';

const APART = 130;   // ms between two charms when all are stuck at once

/** The hidden wall of charms. A press sticks one on, with a seal; the button sticks the rest. */
export default function Talismans({onClose}) {
  const dialogRef = useRef(null);
  const timersRef = useRef([]);
  const [stuck, setStuck] = useState(() => new Set());
  const all = stuck.size === CHARMS.length;
  const stick = i => setStuck(now => new Set(now).add(i));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  const stickAll = () => {
    const left = CHARMS.map((_, i) => i).filter(i => !stuck.has(i));
    const step = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : APART;
    timersRef.current = left.map((i, turn) => setTimeout(() => stick(i), turn * step));
  };

  return <dialog ref={dialogRef} className="bua" lang="vi" data-lenis-prevent aria-labelledby="bua-title" onClose={onClose}>
    <header className="bua-head">
      <h2 id="bua-title">Bùa hút việc xịn</h2>
      <button type="button" className="bua-close" aria-label="Đóng" onClick={() => dialogRef.current.close()}>×</button>
      <p>Bấm vào từng lá để dán. Tâm thành thì linh, portfolio đẹp thì linh hơn.</p>
    </header>
    <ul className="bua-wall">
      {CHARMS.map(({art, name, wish}, i) => <li key={name}>
        <button type="button" className={`bua-strip${stuck.has(i) ? ' is-stuck' : ''}`} style={{'--lean': `${[-1.6, 1.1, -.7, 1.8, -1.2, .8][i % 6]}deg`}} aria-pressed={stuck.has(i)} onClick={() => stick(i)}>
          <svg className="bua-top" viewBox="0 0 200 34" aria-hidden="true"><path d="M100 4V30M84 10Q100 20 116 10M20 26C20 8 44 8 44 20 44 28 32 28 32 20M180 26C180 8 156 8 156 20 156 28 168 28 168 20M54 22H78M122 22H146"/></svg>
          <svg className="bua-art" viewBox="0 0 200 200" aria-hidden="true">{art}</svg>
          <span className="bua-name">{name}</span>
          <span className="bua-wish">{wish}</span>
          <span className="bua-seal" aria-hidden="true">Đã dán</span>
        </button>
      </li>)}
    </ul>
    <footer className="bua-foot">
      <p role="status">{all ? 'Đủ mười hai lá. Giờ chỉ việc chờ điện thoại reo.' : `Đã dán ${stuck.size}/${CHARMS.length} lá`}</p>
      {!all && <button type="button" className="bua-all" onClick={stickAll}>Dán hết</button>}
    </footer>
  </dialog>;
}
