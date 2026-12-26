import React, {useEffect, useRef} from 'react';
import {createCount, heroLands, introEnds} from './intro';
import './intro.css';

const PULL = .95;          // seconds from 100 until the Hero is in place
const LANDS = .88;         // the part of it after which the Hero begins to play
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
/* From 0 to 1 while x does, leaving with the speed it is given and coming to rest softly: no jolt on either side. */
const glide = (x, speed) => speed * x + (10 - 6 * speed) * x ** 3 + (8 * speed - 15) * x ** 4 + (6 - 3 * speed) * x ** 5;

/* The opening of the site, see intro.js. The black sheet with the number and the drawing of the Hero move as one long page. */
export default function Intro({onEnd}) {
  const rootRef = useRef(null), sheetRef = useRef(null), countRef = useRef(null), digitsRef = useRef(null), barRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current, sheet = sheetRef.current, line = countRef.current;
    const main = document.querySelector('main');
    const count = createCount();
    let frame = 0, last = 0, full = false, pull = 0, push = 0, begun = false, height = 1, hold = 0, shown = -1;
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
        if (value >= 1) full = true;
      } else {
        const time = PULL / (count.hurried ? 1.3 : 1);
        if (!pull) push = Math.min(1.8, hold * count.speed * time / Math.max(1, height - hold));   // the speed it has, over that of the pull
        pull = Math.min(1, pull + delta / time);
        if (!begun && pull > LANDS) { begun = true; heroLands(); }
        place(hold + (height - hold) * glide(pull, push));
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
    document.fonts.load('600 100px "Bricolage Grotesque Variable"', '0%').then(start, start);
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
