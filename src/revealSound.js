/*
 * Tells the sound of the page when a large title comes in, so that a sweep of air goes with it.
 *   By itself: a title that fades in (fade-title in reveal.css) is noticed as it starts.
 *   By the scroll: a title that is scrubbed reports with `revealed` how much of it came out in this frame.
 *   By a call: a title that the scroll only sets off, and that then comes in by itself, says so with `revealing`.
 */
let listener = null;

/** share: the part (0 to 1) of a title that came out since the last frame */
export function revealed(share) {
  if (share > 0) listener?.moved(share);
}

/** seconds: how long the title that now begins to come in will take */
export function revealing(seconds) {
  listener?.starts(seconds);
}

/**
 * starts(seconds): a title on the screen begins to come in and takes that long.
 * moved(share): see `revealed`.
 */
export function listenToReveals({starts, moved}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let heard = -Infinity;
  const onStart = ({target, animationName}) => {
    if (animationName !== 'fade-title' || performance.now() - heard < 300) return;   // once for two that come together
    const {top, bottom, width} = target.getBoundingClientRect();
    if (!width || bottom < 0 || top > innerHeight) return;
    heard = performance.now();
    listener.starts(parseFloat(getComputedStyle(target).animationDuration));
  };
  listener = {
    moved: share => { if (!reduced.matches) moved(share); },
    starts: seconds => { if (!reduced.matches) starts(seconds); }
  };
  document.addEventListener('animationstart', onStart);
  return () => {
    listener = null;
    document.removeEventListener('animationstart', onStart);
  };
}
