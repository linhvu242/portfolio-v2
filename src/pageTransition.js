/*
 * The way from one page to the other without loading the site again, so the music plays on. A curtain comes down
 * from the top of the screen, the pages change behind it, and it goes back up.
 *
 * The curtain must run evenly, so nothing else is drawn while it moves: the canvases stand still (`isStill`), and
 * the new page is made ready in the dark. It then stands there finished, as its entrance is only for a visitor who
 * comes from outside.
 */
import {useSyncExternalStore} from 'react';
import {flushSync} from 'react-dom';
import {caseAt, studyAt} from './caseStudies';

const CLOSE = {duration: 800, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both'};
const OPEN = {...CLOSE, duration: 900};
const EVEN = 34, EVEN_FRAMES = 3, SETTLE = 500;   // the page is ready after so many frames under EVEN ms, or after SETTLE ms
const PATIENCE = 2500;   // ms to wait for a page that is still getting ready

/** Sent on window as the visitor leaves for the other page. */
export const PAGE_LEAVING = 'portfolio:page-leaving';

const pageAt = path => path === '/' ? 'home' : /^\/about\/?$/.test(path) ? 'about' : caseAt(path) >= 0 || studyAt(path) >= 0 ? path.replace(/\/$/, '') : null;   // a case study goes by its path

// A case study that is not there yet, or not any more: on to the works.
if (/^\/(work|research)\//.test(window.location.pathname) && !pageAt(window.location.pathname)) window.history.replaceState(null, '', '/#work');

let page = pageAt(window.location.pathname) ?? 'home';
let curtain = null;           // the element, once it is on the page
let busy = false, dark = false, still = false;
let waits = new Set();        // what the curtain waits for
const pageListeners = new Set();

export const usePage = () => useSyncExternalStore(listener => {
  pageListeners.add(listener);
  return () => pageListeners.delete(listener);
}, () => page);

/** Has the visitor gone back or on to the other page, which is not shown yet? */
export const isLeaving = () => pageAt(window.location.pathname) !== page;

/** Is the curtain moving? Whatever draws every frame leaves this one out. */
export const isStill = () => still;

/** Is the page made behind the curtain? It then shows without its entrance. */
export const isInDark = () => dark;

/** The curtain stays down until the function that is returned is called. */
export function holdCurtain() {
  if (!dark) return () => {};
  const wait = {};
  waits.add(wait);
  return () => waits.delete(wait);
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = ms => new Promise(done => setTimeout(done, ms));
const frame = () => new Promise(done => requestAnimationFrame(done));

function change(scroll) {
  page = pageAt(window.location.pathname);
  window.scrollTo(0, 0);
  flushSync(() => pageListeners.forEach(listener => listener()));   // a #section in the address is scrolled to by the page
  if (scroll) window.scrollTo(0, scroll);
}

/** So the keyboard and screen readers go on from the top of the new page. */
function focusPage() {
  const main = document.querySelector('main');
  main.tabIndex = -1;
  main.style.outline = 'none';
  main.focus({preventScroll: true});
}

/** Takes every entrance on the new page to its end. */
function finishEntrances() {
  document.querySelector('main').getAnimations({subtree: true}).forEach(animation => {
    if (animation instanceof CSSAnimation && animation.playState !== 'finished' && animation.effect.getComputedTiming().endTime !== Infinity) animation.finish();
  });
}

/** Waits until the work of the new page is behind us and frames come evenly. */
async function settle() {
  const since = performance.now();
  for (let even = 0, last = since; even < EVEN_FRAMES && last - since < SETTLE;) {
    await frame();
    const now = performance.now();
    even = now - last < EVEN ? even + 1 : 0;
    last = now;
  }
}

async function run(address, scroll) {
  busy = true;
  const root = document.getElementById('root');
  const go = () => { if (address) window.history.pushState(null, '', address); };
  try {
    if (!curtain || reduced()) { go(); change(scroll); return; }
    root.inert = true;
    window.dispatchEvent(new Event(PAGE_LEAVING));
    curtain.hidden = false;
    still = true;
    const move = (from, to, timing) => curtain.animate({transform: [`translateY(${from}%)`, `translateY(${to}%)`]}, timing).finished;
    await move(-100, 0, CLOSE);

    still = false;
    dark = true;
    go();
    change(scroll);
    await frame();
    for (const since = performance.now(); waits.size && performance.now() - since < PATIENCE;) await pause(20);
    for (let i = 0; i < 3; i++) await frame();   // what is on the screen comes in, and each canvas draws its picture
    finishEntrances();
    still = true;
    await settle();
    finishEntrances();
    dark = false;
    await move(0, -100, OPEN);
  } finally {
    dark = still = false;
    waits.clear();
    if (curtain) {
      curtain.hidden = true;
      curtain.getAnimations().forEach(animation => animation.cancel());
    }
    root.inert = false;
    focusPage();
    busy = false;
  }
  if (isLeaving()) run(null, window.history.state?.scroll);   // back was pressed in the meantime
}

/** Goes to `/`, `/#section`, `/about`, `/work/<slug>` or `/research/<slug>`. */
export function navigate(address) {
  if (busy) return;
  if (pageAt(new URL(address, window.location.href).pathname) === page) { window.location.assign(address); return; }
  window.history.scrollRestoration = 'manual';
  window.history.replaceState({...window.history.state, scroll: window.scrollY}, '');   // for the way back
  run(address);
}

/** `element` is the curtain. Returns the clean-up. */
export function attachCurtain(element) {
  curtain = element;
  const click = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin || link.search) return;
    const goal = pageAt(link.pathname);
    if (!goal || goal === page) return;
    event.preventDefault();
    navigate(link.pathname + link.hash);
  };
  const back = () => { if (!busy && isLeaving()) run(null, window.history.state?.scroll); };
  const leave = () => { window.history.scrollRestoration = 'auto'; };   // a page that is loaded again finds its place
  const still = event => event.preventDefault();
  document.addEventListener('click', click);
  window.addEventListener('popstate', back);
  window.addEventListener('pagehide', leave);
  element.addEventListener('wheel', still, {passive: false});
  element.addEventListener('touchmove', still, {passive: false});
  const halt = event => event.stopPropagation();
  element.addEventListener('wheel', halt);
  element.addEventListener('touchmove', halt);
  return () => {
    curtain = null;
    document.removeEventListener('click', click);
    window.removeEventListener('popstate', back);
    window.removeEventListener('pagehide', leave);
  };
}
