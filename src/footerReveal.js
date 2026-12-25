/*
 * Under the Process section the footer does not come up from below: it already lies there, and the section is drawn up
 * over it like a curtain, see footer.css. It takes its place under it, marked with `data-behind`, half a screen (EARLY) before that shows.
 */
const EARLY = 0.5;   // screens

/** The top of `element` as the visitor sees it, in the window: for a footer under the curtain, the foot of the curtain. */
export function topOf(element) {
  const seen = element.hasAttribute('data-behind') ? element.previousElementSibling.getBoundingClientRect().bottom : 0;
  return seen > 0 ? seen : element.getBoundingClientRect().top;
}
/** Where the page has to be scrolled to for `element` to stand at the top of the window. */
export function scrollPlaceOf(element) {
  const behind = element.hasAttribute('data-behind');
  return window.scrollY + (behind ? element.previousElementSibling.getBoundingClientRect().bottom : element.getBoundingClientRect().top);
}

/** Returns the clean-up. */
export function attachReveal(footer) {
  const curtain = footer.previousElementSibling;
  if (!curtain?.matches('.process-section')) return () => {};
  const check = () => footer.toggleAttribute('data-behind', curtain.getBoundingClientRect().bottom < window.innerHeight * (1 + EARLY));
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
