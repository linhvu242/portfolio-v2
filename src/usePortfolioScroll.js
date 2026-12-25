import {useEffect, useRef} from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import 'lenis/dist/lenis.css';
import {isLeaving} from './pageTransition';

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
    // The pictures of Works fill one screen: whoever stops close to it sees them all. On a phone they stand one under the other.
    const wide = window.matchMedia('(min-width: 960px)');
    let removeWorks = null;
    const updateWide = () => {
      removeWorks?.();
      removeWorks = wide.matches ? snap.addElements([...document.querySelectorAll('.work-design-grid')], {align: ['start']}) : null;
    };
    updateWide();
    wide.addEventListener('change', updateWide);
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
      if (target) lenis.scrollTo(target, {immediate: true});
    };
    window.addEventListener('popstate', onHistory);
    if (window.location.hash) onHistory();
    lenisRef.current = lenis;
    snapRef.current = snap;
    return () => {
      motion.removeEventListener('change', updateMotion);
      window.removeEventListener('popstate', onHistory);
      wide.removeEventListener('change', updateWide);
      removeWorks?.();
      removeSections();
      snap.destroy();
      lenis.destroy();
      lenisRef.current = null;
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
