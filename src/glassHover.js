/*
 * What the mouse does to the page:
 *   large titles   melt under it, in the colours of the glass, see gooText.js
 *   work pictures  are stirred by it, see Ripple.jsx, which reads `lens`; a ring stands there in place of the mouse
 * Links and buttons are plain CSS, see glass-hover.css. Touch and reduced motion get none of this.
 */
import {PAGE_LEAVING} from './pageTransition';
import './glass-hover.css';

const COVERS = 'dialog, aside, .glass-settings';   // over these the page below stays as it is

/** The glass in window px, trailing the mouse a little. `media` is the work picture under it, if any; `shown`: the mouse is on the panel
    of the pictures, and the glass over one of them only to show it. */
export const lens = {x: 0, y: 0, media: null, shown: false};

/** The place the glass keeps while its panel is in use: the middle of a picture beside it, the last one if it is still well in view. */
function placeBeside(panel, before) {
  const edge = panel.getBoundingClientRect().left - 8;
  const places = [...document.querySelectorAll('.work-design-media')].filter(media => getComputedStyle(media).opacity > 0.6).map(media => {
    const box = media.getBoundingClientRect(), right = Math.min(box.right, edge), top = Math.max(box.top, 0), bottom = Math.min(box.bottom, innerHeight);
    return {media, x: (box.left + right) / 2, y: (top + bottom) / 2, size: Math.max(0, right - box.left) * Math.max(0, bottom - top)};
  }).sort((a, b) => b.size - a.size);
  const same = places.find(({media}) => media === before);
  const best = same?.size > 40000 ? same : places[0];
  return best?.size > 0 ? best : null;
}

/** Returns the clean-up. */
export function attachGlassHover(label) {
  const able = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = {x: 0, y: 0, on: false};
  let frame = 0, last = 0, scrolled = false, latest = null;   // latest: the last picture under it

  const aim = target => {
    const free = target instanceof Element && !target.closest(COVERS) && !label.closest('[inert]');   // inert: the page is being changed
    mouse.on = free;
    lens.media = free ? target.closest('.work-design-media') ?? null : null;
    if (lens.media) {   // it may still be coming in
      const box = lens.media.getBoundingClientRect();
      if (mouse.x < box.left || mouse.x > box.right || mouse.y < box.top || mouse.y > box.bottom || getComputedStyle(lens.media).opacity < 0.6) lens.media = null;
    }
    if (lens.media) latest = lens.media;
    document.documentElement.classList.toggle('is-viewing', Boolean(lens.media));
  };

  const run = now => {
    frame = 0;
    const delta = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    if (scrolled) { scrolled = false; aim(document.elementFromPoint(mouse.x, mouse.y)); }
    const chase = 1 - Math.exp(-delta * 14);
    lens.x += (mouse.x - lens.x) * chase;
    lens.y += (mouse.y - lens.y) * chase;
    label.style.transform = `translate3d(${lens.x.toFixed(1)}px,${lens.y.toFixed(1)}px,0) translate(-50%,-50%)`;

    const moving = Math.hypot(mouse.x - lens.x, mouse.y - lens.y) > 0.2 || Boolean(lens.media);
    if (moving) wake(); else last = 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(run); };

  const stop = () => {
    mouse.on = false;
    lens.media = null;
    document.documentElement.classList.remove('is-viewing');
  };
  const move = event => {
    if (event.pointerType !== 'mouse' || reduced.matches || !able.matches) return;
    if (!mouse.on && !frame) { lens.x = event.clientX; lens.y = event.clientY; }   // comes in where the mouse is
    const panel = event.target.closest?.('.picture-settings:has(.glass-settings-panel)'), place = panel && placeBeside(panel, latest);
    lens.shown = Boolean(place);
    if (place) {
      Object.assign(mouse, {x: place.x, y: place.y, on: true});
      lens.media = latest = place.media;
      document.documentElement.classList.add('is-viewing');
      wake();
      return;
    }
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    aim(event.target);
    wake();
  };
  const scroll = () => {
    if (!mouse.on) return;
    scrolled = true;
    wake();
  };
  const leave = () => { stop(); wake(); };
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('blur', leave);
  window.addEventListener(PAGE_LEAVING, leave);
  document.documentElement.addEventListener('mouseleave', leave);
  reduced.addEventListener('change', leave);
  return () => {
    cancelAnimationFrame(frame);
    stop();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('blur', leave);
    window.removeEventListener(PAGE_LEAVING, leave);
    document.documentElement.removeEventListener('mouseleave', leave);
    reduced.removeEventListener('change', leave);
  };
}
