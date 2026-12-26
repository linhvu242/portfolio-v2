/*
 * The opening of the site: a number counts to 100 on black, and as it grows the page moves up with it, so the Hero
 * is pulled in from under the lower edge. At 100 it goes the rest of the way into place.
 *
 * It plays when the home page is loaded, not on the way back from another page, not for an address with a #section, and
 * not for a visitor who asked for less motion. The count is honest at its end: it waits near 65 until the glass of the
 * Hero is ready to be drawn.
 */
const params = new URLSearchParams(window.location.search);
const arrived = performance.getEntriesByType('navigation')[0]?.type;

let runs = window.location.pathname === '/' && !window.location.hash && !params.has('view') && arrived !== 'back_forward'
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let glass = false;
const waiting = new Set();

if (runs) {
  window.history.scrollRestoration = 'manual';   // it opens at the top, also when the page is loaded again further down
  document.documentElement.classList.add('has-intro', 'is-intro');
}

export const introRuns = () => runs;
export const glassIsReady = () => glass;
export const setGlassReady = () => { glass = true; };

/** Calls back as the Hero comes into place: at once when there is no intro. Returns the way to call it off. */
export function whenHeroLands(callback) {
  if (!runs) { callback(); return () => {}; }
  waiting.add(callback);
  return () => waiting.delete(callback);
}

export function heroLands() {
  if (!runs) return;
  runs = false;
  waiting.forEach(callback => callback());
  waiting.clear();
}

export function introEnds() {
  heroLands();
  document.documentElement.classList.remove('is-intro');
  window.history.scrollRestoration = 'auto';
}

const TURN = .65;          // where the count slows down and waits for the glass
const BREATH = .55;        // seconds it stays slow at least
const PATIENCE = 9;        // seconds, then it goes on without the glass
const FAST = .62, LAST = .6, SLOW = .07;   // of the count, per second
const HURRY = 2.5;         // times as fast for a visitor who scrolls or presses

/** The count, from 0 to 1. `step(seconds)` moves it on. */
export function createCount() {
  let value = 0, speed = 0, spent = 0, slow = 0;
  return {
    hurried: false,
    step(delta) {
      const time = delta * (this.hurried ? HURRY : 1);
      spent += delta;
      const free = (glass || spent > PATIENCE) && (slow > BREATH || this.hurried);
      let want = FAST;
      if (free && value > TURN - .1) want = Math.min(LAST, (1 - value) * 5 + .06);
      else if (value > TURN - .15) {
        slow += time;
        want = value < TURN ? Math.max(SLOW, (TURN - value) * 4) : Math.max(0, .85 - value) * .3;
      }
      speed += (want - speed) * (1 - Math.exp(-time * 6));
      value = Math.min(1, value + speed * time);
      return value;
    }
  };
}
