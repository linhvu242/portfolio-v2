import {useEffect, useRef} from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import 'lenis/dist/lenis.css';
import {isLeaving} from './pageTransition';
import {scrollPlaceOf} from './footerReveal';

let current = null;

/** Holds the page at `y`, taking what is left of the visitor's scroll with it. A way asked for in the menu goes on: returns false. */
export function holdScroll(y) {
  if (current?.userData?.travels) return false;
  if (current) current.scrollTo(y, {immediate: true});
  else window.scrollTo({top: y, behavior: 'instant'});
  return true;
}

export default function usePortfolioScroll(modalOpen) {
  const lenisRef = useRef(null);
  const snapRef = useRef(null);
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: false,
      lerp: 0.1,
      respectReducedMotion: true
    });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const snap = new Snap(lenis, {
      type: 'proximity',
      distanceThreshold: '20%',
      debounce: 200
    });
    const removeSections = snap.addElements(
      Array.from(document.querySelectorAll('.viewport:not(.work-viewport):not(.process-scroll-track > .viewport)')),
      {align: ['start']}
    );
    const updateMotion = () => {
      if (motion.matches) snap.stop();
      else if (!lenis.isStopped) snap.start();
    };
    updateMotion();
    motion.addEventListener('change', updateMotion);
    const onHistory = () => {
      if (isLeaving()) return;
      const id = window.location.hash.slice(1) || 'top';
      const target = document.getElementById(id);
      if (target) lenis.scrollTo(scrollPlaceOf(target), {immediate: true});
    };
    window.addEventListener('popstate', onHistory);
    if (window.location.hash) onHistory();
    lenisRef.current = current = lenis;
    snapRef.current = snap;
    return () => {
      motion.removeEventListener('change', updateMotion);
      window.removeEventListener('popstate', onHistory);
      removeSections();
      snap.destroy();
      lenis.destroy();
      lenisRef.current = null;
      if (current === lenis) current = null;
      snapRef.current = null;
    };
  }, []);
  useEffect(() => {
    const lenis = lenisRef.current;
    const snap = snapRef.current;
    if (!lenis || !snap) return;
    if (modalOpen) {
      snap.stop();
      lenis.stop();
    } else {
      lenis.start();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) snap.start();
    }
  }, [modalOpen]);
  return lenisRef;
}
