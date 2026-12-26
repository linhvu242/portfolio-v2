/*
 * Tells the sound of the page when a large title comes in, so that a sweep of air goes with it.
 *   By itself: a title that plays its animation is noticed as its last part starts, which is the first to come.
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

const TITLE = 'soft-in';   // the animation of reveal.css that only the large titles have

const running = element => element.getAnimations().find(({animationName}) => animationName === TITLE);

/** Did it only just begin? The Hero also restarts animations that are half way, when the visitor hurries it. */
function isFresh(element) {
  const animation = running(element);
  return Boolean(animation) && (animation.currentTime - animation.effect.getTiming().delay) / animation.playbackRate < 200;
}

/** Seconds from now until the animation of `element` has ended. */
function secondsLeft(element) {
  const animation = running(element);
  if (!animation) return 0;
  return (animation.effect.getComputedTiming().endTime - animation.currentTime) / animation.playbackRate / 1000;
}

/**
 * starts(seconds): a title on the screen begins to come in and takes that long.
 * moved(share): see `revealed`.
 */
export function listenToReveals({starts, moved}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onStart = ({target, animationName}) => {
    if (animationName !== TITLE || target.closest('.is-soft-scrubbed')) return;
    const parts = [...target.closest('.is-soft-in').querySelectorAll('.soft-part')];
    if (target !== parts.at(-1)) return;
    const {top, bottom, width} = target.getBoundingClientRect();
    if (!width || bottom < 0 || top > innerHeight || !isFresh(target)) return;
    starts(secondsLeft(parts[0]));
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
