/* Time and settings of the Floating Morph, shared by the Hero of the site and the playground. */
import {MORPH_DEFAULTS, canBreak} from './morphTimeline';

const STORAGE_KEY = 'hero-morph-settings-v8';
const PAGE_PACE = 2.2;   // the Hero text enters this much faster than on the site, so there is something to read at once
const HURRY = 3;         // speed while the visitor skips ahead to the cube

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const known = Object.entries(saved).filter(([k, v]) => k in MORPH_DEFAULTS && Number.isFinite(v));
    return {...MORPH_DEFAULTS, ...Object.fromEntries(known)};
  } catch (error) {
    return {...MORPH_DEFAULTS};
  }
}

export function saveSettings(settings) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (error) { /* storage unavailable */ }
}

/** One clock drives the glass and the CSS entrance of the Hero text and grid. */
export function createClock(getArtboard, getSettings, startAt = 0) {
  const clock = {
    t: startAt,
    playing: false,
    speed: 1,
    touch: null,   // set once the cube has been touched; the Hero text then stays in place
    /** Everything back to the first frame, the cube back in its place. */
    rewind(playing) {
      Object.assign(clock.place, {x: 0, y: 0, wantX: 0, wantY: 0});
      clock.set({t: 0, playing, touch: null, hurried: false});
    },
    hurried: false,
    /** The visitor does not want to wait: run on to the finished cube instead of jumping there. */
    hurry() {
      if (clock.playing && !clock.hurried && !canBreak(clock.t, getSettings())) clock.set({hurried: true});
    },
    place: {x: 0, y: 0, wantX: 0, wantY: 0},   // where the cube was dragged to, artboard px from its resting point
    onTick: null,
    tick(delta) {
      if (clock.playing) clock.t += delta * clock.speed * (clock.hurried ? HURRY : 1);
      if (clock.hurried && canBreak(clock.t, getSettings())) clock.set({hurried: false});
      clock.onTick?.(clock.t);
    },
    syncPage() {
      getArtboard()?.getAnimations({subtree: true}).forEach(animation => {
        if (animation instanceof CSSTransition) return;
        const {endTime} = animation.effect.getComputedTiming();
        const pace = endTime === Infinity ? 1 : PAGE_PACE;
        animation.playbackRate = clock.speed * pace * (clock.hurried ? HURRY : 1);
        if (clock.touch && endTime === Infinity) return;   // loops simply keep running
        const time = clock.touch ? endTime : clock.t * 1000 * pace;
        // finish() rather than pause at the end: the current cube waits for `finished`.
        if (time >= endTime) { animation.finish(); return; }
        animation.pause();
        animation.currentTime = time;
        if (clock.playing) animation.play();
      });
    },
    set(patch) {
      Object.assign(clock, patch);
      clock.syncPage();
    }
  };
  return clock;
}
