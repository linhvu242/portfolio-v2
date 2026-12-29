import React, {useEffect, useRef} from 'react';

/* A picture answers the mouse only, so on a phone none of this is loaded. */
const MOUSE = '(hover: hover) and (pointer: fine)';

// One picture after the other, each when the page has a moment to spare: they never hold up the scroll together.
const idle = () => new Promise(done => window.requestIdleCallback ? window.requestIdleCallback(done, {timeout: 600}) : setTimeout(done, 60));
let line = Promise.resolve();

/* The place of rippleScene.js over a picture of Works. It is made ready once the picture comes into the window. */
export default function Ripple({settingsRef, enabled}) {
  const host = useRef(null);
  useEffect(() => {
    const node = host.current, image = node?.parentElement.querySelector('img');
    if (!enabled || !image || !window.matchMedia(MOUSE).matches) return undefined;
    let gone = false, dispose;
    const start = async () => {
      const [{createRipple}] = await Promise.all([import('./rippleScene'), image.decode()]);
      await idle();
      if (!gone) dispose = createRipple(node, image.currentSrc, settingsRef);   // the copy on the page is sharp enough and already here
    };
    const sight = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      sight.disconnect();
      line = line.then(() => gone ? undefined : start()).catch(() => {});   // without it the picture just stays as it is
    });
    sight.observe(node.parentElement);
    return () => {
      gone = true;
      sight.disconnect();
      dispose?.();
    };
  }, [enabled, settingsRef]);
  return <span ref={host} aria-hidden="true" style={{position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}}/>;
}
