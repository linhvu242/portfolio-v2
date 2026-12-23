/*
 * What the mouse does to the page: what lies under it bends, as if liquid glass that is not seen itself
 * passed over it. Only the shape changes, not the colour.
 *   large titles   their letters, see glassText.js; in the Hero the glass that is there bends them
 *   work pictures  in the shader of WorkSelection.jsx, from `lens`, inside a ring with the word "View"
 * Links and buttons are plain CSS, see glass-hover.css. Touch and reduced motion get none of this.
 */
import {createGlassText} from './glassText';
import './glass-hover.css';

const TITLES = '.work-design-title, .work-design-count, .process-title, .site-footer-pitch h2, .site-footer-name';
const LETTERS = '.soft-grain';
const COVERS = 'dialog, aside, .glass-settings';   // over these the page below stays as it is
const IN = 10, OUT = 5;      // about .3s in, .6s out
const ROOM = 0.8;            // em around a letter, --room in reveal.css
const FAR = 230;             // px, the longest reach

/** Radius of the ring over a work picture, and of the bend inside it, in heights of the picture. */
export const VIEW = 0.22;

/** Where the bend is, in window px, trailing the mouse a little. `media` is the work picture under it, if any;
    `pull` is how far the mouse is ahead, 0 to 0.7. */
export const lens = {x: 0, y: 0, media: null, time: 0, pull: {x: 0, y: 0}};

// A letter still coming in, or gone again, belongs to its own animation.
function atRest(ink) {
  const {opacity, filter} = getComputedStyle(ink);
  return opacity > 0.99 && (filter === 'none' || filter.startsWith('blur(0px) brightness(1)'));
}

/** Returns the clean-up. */
export function attachGlassHover(label) {
  const able = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = {x: 0, y: 0, on: false};
  const bend = {text: undefined, on: 0, reach: 100, force: 1};   // text: made when first needed
  let frame = 0, last = 0, scrolled = false, hidden = new Set();

  const aim = target => {
    const free = target instanceof Element && !target.closest(COVERS);
    mouse.on = free;
    lens.media = free ? target.closest('.work-design-card')?.querySelector('.work-design-media') ?? null : null;
    if (lens.media) {   // the card is a little larger than the picture, which may still be coming in
      const box = lens.media.getBoundingClientRect();
      if (mouse.x < box.left || mouse.x > box.right || mouse.y < box.top || mouse.y > box.bottom || getComputedStyle(lens.media).opacity < 0.6) lens.media = null;
      else label.style.setProperty('--ring', `${(2 * VIEW * box.height).toFixed(1)}px`);
    }
    document.documentElement.classList.toggle('is-viewing', Boolean(lens.media));
  };

  // The letters within reach, and the size of the bend for the title that is closest.
  const measure = () => {
    const letters = [];
    let closest = Infinity, size = null;
    document.querySelectorAll(TITLES).forEach(title => {
      const box = title.getBoundingClientRect();
      if (lens.y < box.top - FAR || lens.y > box.bottom + FAR || lens.x < box.left - FAR || lens.x > box.right + FAR) return;
      title.querySelectorAll(LETTERS).forEach(letter => {
        const outer = letter.getBoundingClientRect();
        if (!outer.width) return;
        const em = parseFloat(getComputedStyle(letter).fontSize) * outer.width / letter.offsetWidth, room = ROOM * em;
        const away = Math.hypot(Math.max(outer.left + room - lens.x, 0, lens.x - outer.right + room), Math.max(outer.top + room - lens.y, 0, lens.y - outer.bottom + room));
        const reach = Math.min(FAR, Math.max(120, em * 1.1));
        if (away >= Math.max(reach, bend.on ? bend.reach : 0) || !atRest(letter.firstElementChild)) return;
        letters.push(letter);
        // Thin letters would fall apart at full force.
        if (away < closest) { closest = away; size = {reach, force: Math.min(1, Math.max(0.5, em / 200))}; }
      });
    });
    return {letters, size};
  };

  const prepare = () => { if (bend.text === undefined) bend.text = createGlassText(); };
  // The bend swells over a title, flows while the mouse is there and smooths out again.
  // Returns whether there is still something to draw.
  const flow = delta => {
    const ease = speed => 1 - Math.exp(-delta * speed);
    lens.time += delta;
    const far = Math.hypot(mouse.x - lens.x, mouse.y - lens.y), long = Math.min(0.7, far / 130) / (far || 1);
    lens.pull.x += ((mouse.x - lens.x) * long - lens.pull.x) * ease(9);
    lens.pull.y += ((mouse.y - lens.y) * long - lens.pull.y) * ease(9);

    const {letters, size} = mouse.on || bend.on ? measure() : {letters: []};
    const goal = mouse.on && !lens.media && size ? 1 : 0;
    if (goal) prepare();
    if (size) {
      const settle = bend.on < 0.05 ? 1 : ease(8);
      bend.reach += (size.reach - bend.reach) * settle;
      bend.force += (size.force - bend.force) * settle;
    }
    bend.on = bend.text?.ready ? bend.on + (goal - bend.on) * ease(goal ? IN : OUT) : 0;
    if (!goal && bend.on < 0.004) bend.on = 0;

    // The letters it draws are hidden on the page.
    const drawn = new Set(bend.on ? letters : []);
    hidden.forEach(letter => { if (!drawn.has(letter)) letter.classList.remove('is-bent'); });
    drawn.forEach(letter => letter.classList.add('is-bent'));
    hidden = drawn;
    bend.text?.draw({...bend, ...lens, letters: [...drawn]});
    return goal > 0 || bend.on > 0 || Boolean(lens.media);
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
    const moving = Math.hypot(mouse.x - lens.x, mouse.y - lens.y) > 0.2;
    if (flow(delta) || moving) wake(); else last = 0;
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
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    aim(event.target);
    wake();
  };
  const scroll = () => { if (mouse.on) { scrolled = true; wake(); } };
  const leave = () => { stop(); wake(); };
  // Its shader takes a moment to compile: have it done before the first title is reached.
  const early = able.matches && !reduced.matches ? setTimeout(prepare, 3500) : 0;
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('blur', leave);
  document.documentElement.addEventListener('mouseleave', leave);
  reduced.addEventListener('change', leave);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(early);
    stop();
    hidden.forEach(letter => letter.classList.remove('is-bent'));
    bend.text?.dispose();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('blur', leave);
    document.documentElement.removeEventListener('mouseleave', leave);
    reduced.removeEventListener('change', leave);
  };
}
