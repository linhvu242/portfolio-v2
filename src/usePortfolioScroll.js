import {useEffect, useRef} from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import 'lenis/dist/lenis.css';

export default function usePortfolioScroll(modalOpen) {
  const lenisRef = useRef(null);
  const snapRef = useRef(null);
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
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
      Array.from(document.querySelectorAll('.viewport')),
      {align: ['start']}
    );
    const updateMotion = () => {
      if (motion.matches) snap.stop();
      else if (!lenis.isStopped) snap.start();
    };
    updateMotion();
    motion.addEventListener('change', updateMotion);
    lenisRef.current = lenis;
    snapRef.current = snap;
    return () => {
      motion.removeEventListener('change', updateMotion);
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
