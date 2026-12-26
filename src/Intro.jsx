import React, {useEffect, useRef} from 'react';
import {createCount, heroLands, introEnds} from './intro';
import './intro.css';

const REST = 200;          // ms on 100 before the last pull
const PULL = 1100;         // ms of that pull
const LANDS = .78;         // the part of it after which the Hero begins to play
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

/* The opening of the site, see intro.js. The black sheet with the number and the drawing of the Hero move as one long page. */
export default function Intro({onEnd}) {
  const rootRef = useRef(null), sheetRef = useRef(null), countRef = useRef(null), digitsRef = useRef(null), barRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current, sheet = sheetRef.current, line = countRef.current;
    const main = document.querySelector('main');
    const count = createCount();
    let frame = 0, last = 0, full = 0, pull = 0, begun = false, height = 1, hold = 0, shown = -1;
    window.scrollTo(0, 0);
    main.inert = true;

    // At 100 the number has come to the top of the screen, as far from it as the line was from the lower edge.
    const measure = () => {
      height = sheet.offsetHeight;
      hold = Math.max(0, Math.min(height * .75, line.offsetTop - (height - barRef.current.parentElement.offsetTop)));
    };
    const place = lifted => {
      sheet.style.transform = `translate3d(0,${-lifted}px,0)`;
      const hero = document.querySelector('.hero-artboard');   // `translate`, as the drawing already has a transform
      if (hero) hero.style.translate = `0 ${height - lifted}px`;
    };
    const write = value => {
      const number = Math.floor(value * 100 + 1e-6);
      barRef.current.style.transform = `scaleX(${value})`;
      if (number === shown) return;
      shown = number;
      digitsRef.current.replaceChildren(...String(number).padStart(2, '0').split('').map(digit => {
        const box = document.createElement('span');
        box.textContent = digit;
        return box;
      }));
    };
    const loop = now => {
      const delta = Math.min((now - last) / 1000, .05);
      last = now;
      if (!full) {
        const value = count.step(delta);
        write(value);
        place(hold * value);
        if (value >= 1) full = now;
      } else {
        const speed = count.hurried ? 1.6 : 1;
        if (now - full > REST / speed) pull = Math.min(1, pull + delta * 1000 * speed / PULL);
        if (!begun && pull > LANDS) { begun = true; heroLands(); }
        place(hold + (height - hold) * ease(pull));
        if (pull === 1) { onEnd(); return; }
      }
      frame = requestAnimationFrame(loop);
    };

    measure();
    write(0);
    place(0);
    let gone = false;
    const start = () => {   // the number is not shown in another font first
      if (gone || frame) return;
      measure();
      root.classList.add('is-shown');
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    document.fonts.load('600 100px "Haffer XH"', '0%').then(start, start);
    const late = setTimeout(start, 1500);

    const hurry = event => { event.preventDefault(); event.stopPropagation(); count.hurried = true; };
    const key = event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      count.hurried = true;
      if (SCROLL_KEYS.has(event.key)) event.preventDefault();
    };
    root.addEventListener('wheel', hurry, {passive: false});
    root.addEventListener('touchmove', hurry, {passive: false});
    root.addEventListener('pointerdown', () => { count.hurried = true; });
    window.addEventListener('keydown', key);
    window.addEventListener('resize', measure);
    return () => {
      gone = true;
      clearTimeout(late);
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', key);
      window.removeEventListener('resize', measure);
      const hero = document.querySelector('.hero-artboard');
      if (hero) hero.style.translate = '';
      main.inert = false;
      introEnds();
    };
    // Runs once; onEnd takes the intro off the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={rootRef} className="intro" aria-hidden="true">
    <div ref={sheetRef} className="intro-sheet">
      <div ref={countRef} className="intro-count"><span ref={digitsRef} className="intro-digits"/><span className="intro-percent">%</span></div>
      <div className="intro-line"><div ref={barRef} className="intro-bar"/></div>
    </div>
  </div>;
}
