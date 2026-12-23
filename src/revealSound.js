/*
 * Tells the sound of the page when content comes in, so that a sweep of air goes with it.
 *   By itself: whatever plays an animation of reveal.css is noticed as its movement starts.
 *   By the scroll: a title that is scrubbed reports with `revealed` how much of it came out in this frame.
 */
let listener = null;

/** share: the part (0 to 1) of a title that came out since the last frame */
export function revealed(share) {
  if (share > 0) listener?.moved(share);
}

const PARTS = new Set(['open-soft', 'soft-letter']);   // the rules between the parts stay silent

const running = (element, name) => element.getAnimations().find(({animationName}) => animationName === name);

/** Did it only just begin? The Hero also restarts animations that are half way, when the visitor hurries it. */
function isFresh(element, name) {
  const animation = running(element, name);
  return Boolean(animation) && (animation.currentTime - animation.effect.getTiming().delay) / animation.playbackRate < 200;
}

/** Seconds from now until the animation of `element` has ended. */
function secondsLeft(element, name) {
  const animation = running(element, name);
  if (!animation) return 0;
  return (animation.effect.getComputedTiming().endTime - animation.currentTime) / animation.playbackRate / 1000;
}

/**
 * starts(seconds): a part on the screen begins to come in and takes that long.
 * moved(share): see `revealed`.
 */
export function listenToReveals({starts, moved}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onStart = ({target, animationName: name}) => {
    if (!PARTS.has(name) || target.closest('.is-soft-scrubbed')) return;
    let last = target;
    if (name === 'soft-letter') {   // a title sounds once, from its first letter to its last
      const letters = [...target.closest('.is-soft-in').querySelectorAll('.soft-ink')];
      if (target !== letters[0]) return;
      last = letters.at(-1);
    }
    const {top, bottom, width} = target.getBoundingClientRect();
    if (!width || bottom < 0 || top > innerHeight || !isFresh(target, name)) return;
    starts(secondsLeft(last, name));
  };
  listener = {moved: share => { if (!reduced.matches) moved(share); }};
  document.addEventListener('animationstart', onStart);
  return () => {
    listener = null;
    document.removeEventListener('animationstart', onStart);
  };
}
