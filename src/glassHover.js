/*
 * What the mouse does to the page, as if a small piece of glass lay under it:
 *   large titles   the letters near it go a little soft, take the colours of the glass and bend, see
 *                  glassText.js; not in the Hero, where only the glass that is there bends them, nor the
 *                  name in the footer, which melts, see gooName.js
 *   work pictures  are stirred by it, see Ripple.jsx, which reads `lens`; a ring with the word "View"
 *                  stands there in place of the mouse
 * Links and buttons are plain CSS, see glass-hover.css. Touch and reduced motion get none of this.
 */
import {createGlassText} from './glassText';
import {PAGE_LEAVING} from './pageTransition';
import {topOf} from './footerReveal';
import './glass-hover.css';

const TITLES = '.work-design-title, .work-design-count, .process-title, .site-footer-slogan, .about-lead';
const LETTERS = '.soft-grain';
const COVERS = 'dialog, aside, .glass-settings';   // over these the page below stays as it is
const IN = 10, OUT = 5;      // speed of a letter: about .3s in, .6s out
const ROOM = 0.8;            // em around a letter, --room in reveal.css
const PAD = 0.3;             // em around its ink while it is coloured, see glass-hover.css
// From the middle of the glass outwards; the same colours as SPECTRUM in ProcessSection.jsx.
const RINGS = [[0, [150, 190, 255]], [0.22, [47, 107, 255]], [0.45, [200, 62, 196]], [0.64, [255, 74, 31]], [0.82, [255, 190, 96]], [1, [255, 255, 255]]];

/** The glass in window px, trailing the mouse a little. `media` is the work picture under it, if any;
    `pull` is how far the mouse is ahead, 0 to 0.7; `shown`: the mouse is on the panel
    of the pictures, and the glass over one of them only to show it. */
export const lens = {x: 0, y: 0, media: null, time: 0, pull: {x: 0, y: 0}, shown: false};

const clamp = value => Math.min(1, Math.max(0, value));
const colour = (rgb, strength) => `rgb(${rgb.map(c => Math.round(255 + (c - 255) * strength * 0.88)).join(' ')})`;

const inkOf = near => RINGS.map(([at, rgb]) => [at, colour(rgb, near)]);

let gradients = 0;
function gradientOf(path) {
  const svg = path.ownerSVGElement;
  let gradient = svg.querySelector('radialGradient');
  if (gradient) return gradient;
  const make = name => document.createElementNS('http://www.w3.org/2000/svg', name);
  gradient = make('radialGradient');
  gradient.id = `glass-ink-${gradients++}`;
  gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
  RINGS.forEach(([at]) => {
    const stop = make('stop');
    stop.setAttribute('offset', at);
    gradient.append(stop);
  });
  svg.prepend(gradient);
  return gradient;
}

// A letter still coming in, or gone again, belongs to its own animation. So does one whose whole title is fading or
// gone: the glass would draw it at full strength over what has taken its place.
function atRest(ink) {
  const title = ink.closest(TITLES);
  if (title && getComputedStyle(title).opacity < 0.99) return false;
  const footer = ink.closest('[data-behind]');
  if (footer && ink.getBoundingClientRect().top < topOf(footer)) return false;   // under the Process section
  const {opacity, filter} = getComputedStyle(ink);
  return opacity > 0.99 && (filter === 'none' || filter.startsWith('blur(0px) brightness(1)'));
}

function clear(letter) {
  letter.classList.remove('is-near', 'is-bent');
  letter.style.removeProperty('--near');
  const path = letter.querySelector('path');
  if (path) path.style.fill = '';
}

function paint(letter, {near, x, y, reach, em, view}) {
  const ink = letter.firstElementChild, path = ink.querySelector('path');
  letter.classList.add('is-near');
  letter.style.setProperty('--near', near.toFixed(3));
  letter.style.setProperty('--soft', `${Math.min(3.5, em * 0.022).toFixed(2)}px`);
  if (path) {
    const gradient = gradientOf(path);
    gradient.setAttribute('cx', view.x + x * view.zoom);
    gradient.setAttribute('cy', view.y + y * view.zoom);
    gradient.setAttribute('r', reach * view.zoom);
    [...gradient.children].forEach((stop, i) => stop.setAttribute('stop-color', colour(RINGS[i][1], near)));
    path.style.fill = `url(#${gradient.id})`;
  } else {
    const rings = RINGS.map(([at, rgb]) => `${colour(rgb, near)} ${at * 100}%`).join(',');
    letter.style.setProperty('--glass-ink', `radial-gradient(circle ${reach.toFixed(1)}px at ${(x + PAD * em).toFixed(1)}px ${(y + PAD * em).toFixed(1)}px,${rings})`);
  }
}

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
  const lit = new Map();   // letter -> its state while it is coloured
  const bend = {text: undefined, on: 0, reach: 100, soft: 1, force: 1, goal: null};   // text: made when first needed
  let frame = 0, last = 0, scrolled = false, passing = 0, latest = null;   // latest: the last picture under it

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

  const measure = () => {
    const found = new Map();
    bend.goal = null;
    if (!mouse.on || lens.media) return found;
    let closest = 0;
    document.querySelectorAll(TITLES).forEach(title => {
      if (passing && title.closest('[data-behind]')) return;   // the Process section is going up over it
      const box = title.getBoundingClientRect();
      if (lens.y < box.top - 260 || lens.y > box.bottom + 260 || lens.x < box.left - 260 || lens.x > box.right + 260) return;
      title.querySelectorAll(LETTERS).forEach(letter => {
        const outer = letter.getBoundingClientRect();
        if (!outer.width) return;
        const em = parseFloat(getComputedStyle(letter).fontSize), scale = outer.width / letter.offsetWidth, room = ROOM * em * scale;
        const left = outer.left + room, top = outer.top + room, width = outer.width - 2 * room, height = outer.height - 2 * room;
        const reach = Math.min(230, Math.max(120, em * scale * 1.1));
        const away = Math.hypot(Math.max(left - lens.x, 0, lens.x - left - width), Math.max(top - lens.y, 0, lens.y - top - height));
        const close = clamp(1 - away / reach);
        if (!close || !atRest(letter.firstElementChild)) return;
        if (close > closest) { closest = close; bend.goal = {reach, soft: Math.min(3.5, em * 0.022) * scale,
          force: Math.min(1, Math.max(0.5, em * scale / 200))}; }
        const svg = letter.querySelector('svg')?.viewBox.baseVal;
        found.set(letter, {goal: close * close * (3 - 2 * close), x: (lens.x - left) / scale, y: (lens.y - top) / scale, reach: reach / scale, em,
          view: svg && {x: svg.x, y: svg.y, zoom: svg.width * scale / width}});
      });
    });
    return found;
  };

  const prepare = () => { if (bend.text === undefined) bend.text = createGlassText(); };
  // The bend swells over a title, flows while the mouse is there and smooths out again.
  // Returns whether there is still something to draw.
  const flow = delta => {
    const goal = bend.goal ? 1 : 0, ease = speed => 1 - Math.exp(-delta * speed);
    if (goal) prepare();
    bend.on += (goal - bend.on) * ease(goal ? IN : OUT);
    if (!goal && bend.on < 0.004) bend.on = 0;
    if (goal) bend.reach = bend.on < 0.05 ? bend.goal.reach : bend.reach + (bend.goal.reach - bend.reach) * ease(8);
    if (goal) Object.assign(bend, {soft: bend.goal.soft, force: bend.goal.force});   // thin letters would fall apart at full force
    lens.time += delta;
    const far = Math.hypot(mouse.x - lens.x, mouse.y - lens.y), long = Math.min(0.7, far / 130) / (far || 1);
    lens.pull.x += ((mouse.x - lens.x) * long - lens.pull.x) * ease(9);
    lens.pull.y += ((mouse.y - lens.y) * long - lens.pull.y) * ease(9);

    // The letters it draws are hidden on the page.
    const ready = Boolean(bend.text?.ready), letters = new Map(ready ? lit : []);
    lit.forEach((state, letter) => letter.classList.toggle('is-bent', letters.has(letter)));
    bend.text?.draw({letters, inkOf, x: lens.x, y: lens.y, on: bend.on, reach: bend.reach, soft: bend.soft, force: bend.force, pull: lens.pull, time: lens.time});
    return bend.on > 0 || Boolean(lens.media);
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

    const found = measure();
    let moving = Math.hypot(mouse.x - lens.x, mouse.y - lens.y) > 0.2;
    found.forEach((next, letter) => lit.set(letter, {near: 0, ...lit.get(letter), ...next}));
    lit.forEach((state, letter) => {
      // Left behind, a letter keeps the light where it was and lets it go.
      const goal = found.has(letter) ? state.goal : 0;
      state.near += (goal - state.near) * (1 - Math.exp(-delta * (goal > state.near ? IN : OUT)));
      if (Math.abs(goal - state.near) > 0.004) moving = true;
      else state.near = goal;
      const gone = !letter.isConnected || state.near < 0.004 && !goal || !found.has(letter) && !atRest(letter.firstElementChild);
      if (gone) { clear(letter); lit.delete(letter); } else paint(letter, state);
    });
    if (flow(delta)) moving = true;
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
    clearTimeout(passing);
    passing = setTimeout(() => { passing = 0; wake(); }, 150);
    wake();
  };
  const leave = () => { stop(); wake(); };
  // Its shader takes a moment to compile: have it done before the first title is reached.
  const early = able.matches && !reduced.matches ? setTimeout(prepare, 3500) : 0;
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('blur', leave);
  window.addEventListener(PAGE_LEAVING, leave);
  document.documentElement.addEventListener('mouseleave', leave);
  reduced.addEventListener('change', leave);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(early);
    clearTimeout(passing);
    stop();
    lit.forEach((state, letter) => clear(letter));
    bend.text?.dispose();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('blur', leave);
    window.removeEventListener(PAGE_LEAVING, leave);
    document.documentElement.removeEventListener('mouseleave', leave);
    reduced.removeEventListener('change', leave);
  };
}
