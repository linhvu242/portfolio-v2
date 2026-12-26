/*
 * Under the Process section the footer does not come up from below: it already lies there, and the section is drawn up
 * over it like a curtain, see footer.css. It takes its place under it, marked with `data-behind`, half a screen (EARLY) before that shows.
 */
const EARLY = 0.5;   // screens
/* The curtain starts to rise softly and only reaches the pace of the scroll after LIFT screens (process-lift in process-orbit.css).
   Where the browser cannot tie that to the scroll by itself, it is moved from here. */
const LIFT = 0.7, TIED = CSS.supports('animation-timeline: view()');

/** Where `element` stands on the page, whatever moves it there for the eye. */
export function pageTop(element) {
  let top = 0;
  for (let box = element; box; box = box.offsetParent) top += box.offsetTop;
  return top;
}

/** The top of `element` as the visitor sees it, in the window: for a footer under the curtain, the foot of the curtain. */
export function topOf(element) {
  const seen = element.hasAttribute('data-behind') ? element.previousElementSibling.getBoundingClientRect().bottom : 0;
  return seen > 0 ? seen : element.getBoundingClientRect().top;
}
/** How much of `part` of the footer the visitor sees, 0 to 1: neither below the window nor under the curtain. */
export function shareSeen(part, footer) {
  const {top, bottom, height} = part.getBoundingClientRect();
  return Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, topOf(footer), 0)) / (height || 1);
}
/** Where the page has to be scrolled to for `element` to stand at the top of the window. */
export function scrollPlaceOf(element) {
  const before = element.hasAttribute('data-behind') && element.previousElementSibling;
  return before ? pageTop(before) + before.offsetHeight : pageTop(element);
}

/** Returns the clean-up. */
export function attachReveal(footer) {
  const curtain = footer.previousElementSibling;
  if (!curtain?.matches('.process-section')) return () => {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lift = () => {
    const height = curtain.querySelector('.process-stage').offsetHeight;
    const way = 1 + LIFT / 2 - (pageTop(curtain) + curtain.offsetHeight - window.scrollY) / height;   // since it began to rise, in screens
    const more = reduced.matches || way <= 0 || way >= LIFT ? 0 : Math.min(way, LIFT - way) ** 2 / (2 * LIFT);
    const fade = Math.max(0, Math.min(1, way / 0.81, (1 + LIFT / 2 - way) / 0.34));
    curtain.style.setProperty('--fade', (fade * fade * (3 - 2 * fade)).toFixed(3));   // process-fade in process.css
    curtain.querySelector('.process-stage').style.setProperty('--veil', Math.max(0, Math.min(1, way / 1.2)).toFixed(3));   // and process-veil
    curtain.style.translate = more ? `0 ${(-more * height).toFixed(1)}px` : '';
  };
  const check = () => {
    if (!TIED && curtain.matches('.is-orbit')) lift();
    footer.toggleAttribute('data-behind', curtain.getBoundingClientRect().bottom < window.innerHeight * (1 + EARLY));
  };
  const measure = () => { footer.style.setProperty('--tall', `${footer.offsetHeight}px`); check(); };
  // Whoever tabs into it must see where they are.
  const focus = event => {
    if (footer.hasAttribute('data-behind') && topOf(footer) > 1 && event.target.matches(':focus-visible')) window.scrollTo({top: scrollPlaceOf(footer), behavior: 'instant'});
  };
  const sizes = new ResizeObserver(measure);
  sizes.observe(footer);
  measure();
  window.addEventListener('scroll', check, {passive: true});
  window.addEventListener('resize', check);
  footer.addEventListener('focusin', focus);
  return () => {
    sizes.disconnect();
    window.removeEventListener('scroll', check);
    window.removeEventListener('resize', check);
    footer.removeEventListener('focusin', focus);
  };
}
