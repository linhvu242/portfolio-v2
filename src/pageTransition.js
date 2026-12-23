/*
 * The way from one page to the other without loading the site again, so the music plays on. A curtain comes up from
 * the foot of the screen, the pages change behind it, it shows the name of the new page and goes down again: the new
 * page shows from its top, while the name stays where it is and is cut off by the edge.
 */
import {useSyncExternalStore} from 'react';
import {flushSync} from 'react-dom';

/* The two ways it can go, until one is chosen: ?chuyen=2 shows the second. `from` is where the curtain waits, in heights
   of the screen: 100 is below it, -100 above. */
const WAYS = {
  1: {from: 100, named: true,
      close: {duration: 850, easing: 'cubic-bezier(.45,0,.1,1)', fill: 'both'}, open: {duration: 950, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'both'}},
  // Down from the top and straight back up, without a name.
  2: {from: -100, named: false,
      close: {duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both'}, open: {duration: 700, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'both'}}
};
const WAY = WAYS[new URLSearchParams(window.location.search).get('chuyen')] ?? WAYS[1];
const NAME_IN = 250, NAME_STAYS = 450;   // ms
const AHEAD = 300;                       // ms the new page starts before the curtain moves, so there is something at its top to show
const PATIENCE = 2500;                   // ms to wait for a page that is still getting ready
const SOFTENED = '.hero-text, .hero-title-word, .hero-artboard > .soft-wordmark, .about-bar > *, .about-text section, .site-footer-pitch, .site-footer-contact, .site-footer-bar, .site-footer-name';

/** Sent on window as the visitor leaves for the other page. */
export const PAGE_LEAVING = 'portfolio:page-leaving';

const pageAt = path => path === '/' ? 'home' : /^\/about\/?$/.test(path) ? 'about' : null;

let page = pageAt(window.location.pathname) ?? 'home';
let curtain = null;           // the element, once it is on the page
let nameOf = () => '';
let busy = false, held = false;
let opening = [];             // what starts as the curtain goes down
let waits = new Set();        // what the curtain waits for
const pageListeners = new Set();

export const usePage = () => useSyncExternalStore(listener => {
  pageListeners.add(listener);
  return () => pageListeners.delete(listener);
}, () => page);

/** Has the visitor gone back or on to the other page, which is not shown yet? */
export const isLeaving = () => pageAt(window.location.pathname) !== page;

/** Runs `start` just before the curtain goes down, or right away without one. Returns the clean-up. */
export function whenOpened(start) {
  if (!held) { start(); return () => {}; }
  opening.push(start);
  return () => { opening = opening.filter(other => other !== start); };
}

/** The curtain stays up until the function that is returned is called. */
export function holdCurtain() {
  if (!held) return () => {};
  const wait = {};
  waits.add(wait);
  return () => waits.delete(wait);
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause = ms => new Promise(done => setTimeout(done, ms));
const frame = () => new Promise(done => requestAnimationFrame(done));

/** The words of the old page go soft while the curtain comes up. */
function soften() {
  document.querySelectorAll(SOFTENED).forEach(part => {
    const {top, bottom} = part.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) part.animate({filter: ['blur(0)', 'blur(9px)'], opacity: 0.25}, {duration: 500, easing: 'ease-out', fill: 'forwards'});
  });
}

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
    const inner = curtain.firstElementChild, name = inner.querySelector('.page-curtain-name');
    name.textContent = !WAY.named ? '' : nameOf(address ? new URL(address, window.location.href) : window.location);
    root.inert = true;
    window.dispatchEvent(new Event(PAGE_LEAVING));
    curtain.hidden = false;
    const shown = name.animate({opacity: [0, 1]}, {duration: NAME_IN, fill: 'both'});
    shown.pause();
    if (WAY.named) soften();
    // The inside moves the other way, so the name stays in its place.
    const move = (from, to, timing) => Promise.all([
      curtain.animate({transform: [`translateY(${from}%)`, `translateY(${to}%)`]}, timing).finished,
      inner.animate({transform: [`translateY(${-from}%)`, `translateY(${-to}%)`]}, timing).finished
    ]);
    await move(WAY.from, 0, WAY.close);

    held = true;
    document.documentElement.classList.add('is-page-held');
    go();
    change(scroll);
    await frame();
    await frame();
    shown.play();
    if (WAY.named) await pause(NAME_IN + NAME_STAYS - AHEAD);
    for (const since = performance.now(); waits.size && performance.now() - since < PATIENCE;) await pause(50);

    open();
    await pause(WAY.named ? AHEAD : AHEAD / 2);
    await move(0, WAY.from, WAY.open);
  } finally {
    if (held) open();
    if (curtain) {
      curtain.hidden = true;
      curtain.getAnimations({subtree: true}).forEach(animation => animation.cancel());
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

/** `element` is the curtain, `names(url)` the name it shows. Returns the clean-up. */
export function attachCurtain(element, names) {
  curtain = element;
  nameOf = names;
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
