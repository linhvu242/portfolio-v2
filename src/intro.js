/*
 * The opening of the site: a number counts to 100 on black, and as it grows the page moves up with it, so the Hero
 * is pulled in from under the lower edge. At 100 it runs on into place without a stop.
 *
 * It plays when the home page is loaded, not on the way back from another page, not for an address with a #section, and
 * not for a visitor who asked for less motion. The count is honest at its end: it slows down near 65 for as long as the
 * glass of the Hero is not ready to be drawn.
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

const TURN = .65;          // near here the count waits, if the glass is not ready yet
const START = 1.2;         // seconds it stays on 00 at most: getting the glass ready takes whole frames, which would show in the movement
const PATIENCE = 9;        // seconds, then it goes on without the glass
const PACE = .72;          // of the count, per second
const HURRY = 2;           // times as fast for a visitor who scrolls or presses

/** The count, from 0 to 1. `step(seconds)` moves it on; `speed` is what it has at that moment, per second. */
export function createCount() {
  let value = 0, spent = 0;
  return {
    hurried: false,
    speed: 0,
    step(delta) {
      spent += delta;
      if (!value && !glass && spent < START) return 0;
      const pace = PACE * (this.hurried ? HURRY : 1);
      const free = glass || spent > PATIENCE;
      const want = free ? pace : Math.min(pace, Math.max(0, TURN + .1 - value) * 2.5);
      this.speed += (want - this.speed) * (1 - Math.exp(-delta * 5));
      value = Math.min(1, value + this.speed * delta);
      return value;
    }
  };
}
