import React, {useEffect, useRef, useState} from 'react';
import {CANVAS_MARGIN, createCollage} from './collageScene';
import {holdCurtain, isInDark} from './pageTransition';
import './about-collage.css';

/* The collage in the pieces it was made of, from back to front; lengths are pixels of the 1376 x 1143 artwork, angles
   degrees. `at` is when a piece comes in, `depth` how near it is, `over` its angle under the mouse. */
const WIDTH = 1376, HEIGHT = 1143, DEGREE = Math.PI / 180;
const PIECES = [
  {name: 'photo', x: 468, y: 39, width: 730, height: 990, at: 0, depth: 0.25, angle: 4.9, over: 2.4},
  {name: 'portrait', x: 244, y: 200, width: 351, height: 448, at: 0.14, depth: 0.6, angle: 0, over: 2},
  {name: 'clip', x: 440, y: 96, width: 120, height: 210, at: 0.34, depth: 0.68, angle: 0, over: -4},
  {name: 'laptop', x: 14, y: 691, width: 720, height: 437, at: 0.5, depth: 0.9, angle: 0, over: -2},
  {name: 'mouse', x: 940, y: 619, width: 424, height: 522, at: 0.8, depth: 1.2, angle: 0, over: 3}
];
const PATIENCE = 4000;   // ms to wait for pictures that are still loading

/** Fetches the pictures ahead, so the way to the About page does not have to wait for them. */
export const loadCollage = () => PIECES.forEach(({name}) => { new Image().src = `/media/about/${name}.webp`; });

/* Drawn through glass on a canvas (collageScene.js). The pictures themselves show where that is not possible, and for
   those who asked for less motion. */
export default function AboutCollage({label}) {
  const ref = useRef(null);
  const [look, setLook] = useState('');   // '' while loading, then 'is-glass' or 'is-plain'

  useEffect(() => {
    const host = ref.current, images = [...host.querySelectorAll('img')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = true, dispose = null, canvas = null;
    const letCurtainGo = holdCurtain();
    const plain = () => {
      letCurtainGo();
      if (!current) return;
      dispose?.();
      canvas?.remove();
      dispose = canvas = null;
      setLook('is-plain');
    };
    const start = () => {
      if (!current || dispose) return;
      if (reduced.matches) { plain(); return; }
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = `left:${-100 * CANVAS_MARGIN}%;top:${-100 * CANVAS_MARGIN}%;width:${100 + 200 * CANVAS_MARGIN}%;height:${100 + 200 * CANVAS_MARGIN}%`;
      host.append(canvas);
      try {
        dispose = createCollage({host, canvas, images, width: WIDTH, height: HEIGHT, onLost: plain, finished: isInDark(),
          pieces: PIECES.map(piece => ({...piece, angle: piece.angle * DEGREE, over: piece.over * DEGREE}))});
        setLook('is-glass');
        letCurtainGo();
      } catch (error) {
        console.warn('The collage is shown without glass:', error.message);
        plain();
      }
    };
    const timer = setTimeout(plain, PATIENCE);
    Promise.all(images.map(image => image.decode())).then(() => { clearTimeout(timer); start(); }, () => { clearTimeout(timer); plain(); });
    reduced.addEventListener('change', plain);
    return () => {
      current = false;
      clearTimeout(timer);
      reduced.removeEventListener('change', plain);
      dispose?.();
      canvas?.remove();
    };
  }, []);

  return <div ref={ref} className={`about-collage ${look}`} role="img" aria-label={label}>
    {PIECES.map(({name, x, y, width, height, at, angle}) => <img key={name} className="about-piece"
      src={`/media/about/${name}.webp`} width={width} height={height} alt="" draggable="false"
      style={{left: `${x / WIDTH * 100}%`, top: `${y / HEIGHT * 100}%`, width: `${width / WIDTH * 100}%`, rotate: `${angle}deg`, '--at': `${at}s`}}/>)}
  </div>;
}
