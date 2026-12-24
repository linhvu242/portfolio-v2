/*
 * Moves a row that follows the scroll of the page sideways: with a trackpad or a tilted wheel, or by holding it and pulling.
 * The row has the class `is-pulled` while the hand holds it. It scrolls the page itself, so both ways always agree, and comes to rest on a whole step.
 *
 *   area     the row
 *   range()  where on the page the row begins and ends, [px, px]
 *   steps    how many steps lie between
 *   stride   px of the hand for one step
 */
const START = 6;        // px before a press is a pull and no longer a click
const REST = 140;       // ms without a wheel event until it settles
const THROW = 0.35;     // px/ms at which letting go carries it on to the next

/** Returns the clean-up. */
export function attachSideways({area, lenisRef, range, steps, stride}) {
  let settling = 0, way = 0, press = null, pulled = false;
  const where = () => {
    const [start, end] = range(), lenis = lenisRef.current;
    const y = lenis?.targetScroll ?? window.scrollY;
    return {start, step: (end - start) / steps, at: Math.min(steps, Math.max(0, (y - start) / (end - start) * steps)), there: window.scrollY >= start - 1 && window.scrollY <= end + 1};
  };
  const go = (at, {start, step}, immediate) => lenisRef.current?.scrollTo(start + Math.min(steps, Math.max(0, at)) * step, {immediate});
  const move = (px, from = where()) => go(from.at + px / stride, from, from.there);   // from outside, the page first glides to the row
  // A small push is enough to go on to the next one.
  const settle = direction => {
    const now = where(), over = now.at - Math.floor(now.at);
    if (over < .01 || over > .99) return go(Math.round(now.at), now);
    go(direction > 0 ? Math.floor(now.at) + (over > .15 ? 1 : 0) : direction < 0 ? Math.floor(now.at) + (over > .85 ? 1 : 0) : Math.round(now.at), now);
  };

  const wheel = event => {
    const x = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
    if (event.ctrlKey || Math.abs(x) <= Math.abs(event.shiftKey ? 0 : event.deltaY)) { clearTimeout(settling); return; }
    event.preventDefault();      // nor back to the last page
    event.stopPropagation();     // Lenis would scroll by the part that goes down
    move(event.deltaMode ? x * 32 : x);
    way = Math.sign(x);
    clearTimeout(settling);
    settling = setTimeout(() => settle(way), REST);
  };
  const down = event => {
    pulled = false;
    if (event.button || !event.isPrimary) return;
    clearTimeout(settling);
    press = {id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX, time: event.timeStamp, speed: 0, from: null};
  };
  const drag = event => {
    if (!press || event.pointerId !== press.id) return;
    const x = event.clientX - press.x;
    if (!press.from) {
      if (Math.abs(x) < START || Math.abs(x) < Math.abs(event.clientY - press.y)) return;
      press.from = where();
      pulled = true;
      area.setPointerCapture(press.id);
      area.classList.add('is-pulled');
    }
    const time = event.timeStamp - press.time;
    if (time > 0) press.speed += ((event.clientX - press.last) / time - press.speed) * .4;
    press.last = event.clientX;
    press.time = event.timeStamp;
    go(press.from.at - x / stride, press.from, press.from.there);
  };
  const up = event => {
    if (!press || event.pointerId !== press.id) return;
    const {from, speed, x, time} = press;
    press = null;
    if (!from) return;
    area.classList.remove('is-pulled');
    const thrown = event.type === 'pointerup' && event.timeStamp - time < 80 && Math.abs(speed) > THROW;
    const far = Math.abs(event.clientX - x) / stride;
    settle(thrown || far > .15 && far < 1 ? -Math.sign(thrown ? speed : event.clientX - x) : 0);
  };
  // The press that pulled the row does not open the project under it.
  const click = event => { if (pulled) { pulled = false; event.preventDefault(); event.stopPropagation(); } };

  area.addEventListener('wheel', wheel, {passive: false});
  area.addEventListener('pointerdown', down);
  area.addEventListener('pointermove', drag);
  area.addEventListener('pointerup', up);
  area.addEventListener('pointercancel', up);
  area.addEventListener('click', click, true);
  return () => {
    clearTimeout(settling);
    area.removeEventListener('wheel', wheel);
    area.removeEventListener('pointerdown', down);
    area.removeEventListener('pointermove', drag);
    area.removeEventListener('pointerup', up);
    area.removeEventListener('pointercancel', up);
    area.removeEventListener('click', click, true);
  };
}
