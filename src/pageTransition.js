/*
 * The way from one page to the other without loading the site again, so the music plays on. A curtain comes down
 * from the top of the screen, the pages change behind it, and it goes straight back up.
 */
import {useSyncExternalStore} from 'react';
import {flushSync} from 'react-dom';

const CLOSE = {duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both'};
const OPEN = {...CLOSE, duration: 700};
const AHEAD = 150;       // ms the new page starts before the curtain moves, so there is something to show
const PATIENCE = 2500;   // ms to wait for a page that is still getting ready

/** Sent on window as the visitor leaves for the other page. */
export const PAGE_LEAVING = 'portfolio:page-leaving';

const pageAt = path => path === '/' ? 'home' : /^\/about\/?$/.test(path) ? 'about' : null;

let page = pageAt(window.location.pathname) ?? 'home';
let curtain = null;           // the element, once it is on the page
let busy = false, held = false;
let opening = [];             // what starts as the curtain goes up
let waits = new Set();        // what the curtain waits for
const pageListeners = new Set();

export const usePage = () => useSyncExternalStore(listener => {
  pageListeners.add(listener);
  return () => pageListeners.delete(listener);
}, () => page);

/** Has the visitor gone back or on to the other page, which is not shown yet? */
export const isLeaving = () => pageAt(window.location.pathname) !== page;

/** Runs `start` just before the curtain goes up, or right away without one. Returns the clean-up. */
export function whenOpened(start) {
  if (!held) { start(); return () => {}; }
  opening.push(start);
  return () => { opening = opening.filter(other => other !== start); };
}

/** The curtain stays down until the function that is returned is called. */
export function holdCurtain() {
  if (!held) return () => {};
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

function open() {
  held = false;
  document.documentElement.classList.remove('is-page-held');
  const starts = opening;
  opening = [];
  waits = new Set();
  starts.forEach(start => start());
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
    const move = (from, to, timing) => curtain.animate({transform: [`translateY(${from}%)`, `translateY(${to}%)`]}, timing).finished;
    await move(-100, 0, CLOSE);

    held = true;
    document.documentElement.classList.add('is-page-held');
    go();
    change(scroll);
    await frame();
    await frame();
    for (const since = performance.now(); waits.size && performance.now() - since < PATIENCE;) await pause(50);

    open();
    await pause(AHEAD);
    await move(0, -100, OPEN);
  } finally {
    if (held) open();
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

/** Goes to `/`, `/#section` or `/about`. */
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
