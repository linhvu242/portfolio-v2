/*
 * Gives each part the class `is-in` once it is on the screen, `margin` above its lower edge, and takes it away
 * when the part is back below the screen, so that it comes in again. `onEnter(part)` is called just before it
 * comes in, in the order of `parts`. Returns the clean-up.
 */
export function enterOnScreen(parts, margin, onEnter) {
  const enter = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
    if (!isIntersecting || target.classList.contains('is-in')) return;
    onEnter?.(target);
    target.classList.add('is-in');
  }), {rootMargin: `0px 0px -${margin} 0px`});
  const leave = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting, boundingClientRect}) => {
    if (!isIntersecting && boundingClientRect.top > 0) target.classList.remove('is-in');
  }));
  parts.forEach(part => { enter.observe(part); leave.observe(part); });
  return () => { enter.disconnect(); leave.disconnect(); };
}
