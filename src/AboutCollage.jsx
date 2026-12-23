import React, {useEffect, useRef, useState} from 'react';
import './about-collage.css';

/* The collage in the pieces it was made of, from back to front; the numbers are pixels of the 1376 x 1143 artwork.
   `side` is where a piece comes from (-1 left, 1 right), `depth` how far it follows the mouse in motion 2. */
const WIDTH = 1376, HEIGHT = 1143;
const PIECES = [
  {name: 'photo', x: 468, y: 39, width: 730, height: 990, side: 1, depth: 0.25},
  {name: 'portrait', x: 244, y: 200, width: 351, height: 448, side: -1, depth: 0.6},
  {name: 'clip', x: 440, y: 96, width: 120, height: 210, side: -1, depth: 0.7},
  {name: 'laptop', x: 14, y: 691, width: 720, height: 437, side: -1, depth: 0.9},
  {name: 'mouse', x: 940, y: 619, width: 424, height: 522, side: 1, depth: 1.2}
];
const PATIENCE = 2500;   // ms to wait for pictures that are still loading

/* Three ways to come in, to choose from with ?motion=1, 2 or 3 in the address:
   1 the pieces fly in from the sides, 2 they come into focus out of coloured light, 3 they are laid down one by one. */
const asked = new URLSearchParams(window.location.search).get('motion');
const MOTION = ['1', '2', '3'].includes(asked) ? asked : '1';

export default function AboutCollage({label}) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let current = true;
    const show = () => { if (current) setReady(true); };
    Promise.allSettled([...ref.current.querySelectorAll('img')].map(image => image.decode())).then(show);
    const timer = setTimeout(show, PATIENCE);
    return () => { current = false; clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (MOTION !== '2') return undefined;
    const move = event => {
      if (event.pointerType !== 'mouse') return;
      ref.current.style.setProperty('--mouse-x', (event.clientX / window.innerWidth - 0.5).toFixed(3));
      ref.current.style.setProperty('--mouse-y', (event.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener('pointermove', move, {passive: true});
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return <div ref={ref} className={`about-collage motion-${MOTION}${ready ? ' is-ready' : ''}`} role="img" aria-label={label}>
    {PIECES.map(({name, x, y, width, height, side, depth}) => <img key={name} className={`about-piece is-${name}`}
      src={`/media/about/${name}.webp`} width={width} height={height} alt="" draggable="false"
      style={{left: `${x / WIDTH * 100}%`, top: `${y / HEIGHT * 100}%`, width: `${width / WIDTH * 100}%`, '--side': side, '--depth': depth}}/>)}
  </div>;
}
