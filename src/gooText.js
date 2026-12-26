/*
 * The large titles melt under the mouse, in the colours of the glass: the letters near it swell, run into each other and close their
 * openings, like thick ink, and draw apart again behind it. Not in the Hero, where only the glass that is there bends them.
 *
 * The letters are kept as a map of distances to their outline (gooMap.worker.js), made as the mouse comes near a title. Moving that
 * outline outwards makes them swell; a softened copy of the map rounds the corners and pulls a neck between two letters. The title is
 * drawn over the page in the same place while it moves; at rest the page shows its own letters.
 * How much and how fast is in gooSettings.js. Mouse only: touch and reduced motion get plain titles.
 */
import {PAGE_LEAVING} from './pageTransition';
import {topOf} from './footerReveal';
import {gooSettings, onGooChange} from './gooSettings';

const TITLES = '.work-design-title, .work-design-count, .process-title, .site-footer-slogan, .site-footer-name, .about-lead';
const NAME = '.site-footer-name';   // the settings are those of its letters; those of smaller titles swell less
const NAME_CAPITAL = 267;    // height of its letters, px of the 1440 px design
const INKS = '.soft-grain > *';   // the letters, each in the box of its grain, see reveal.css
const COVERS = 'dialog, aside, .glass-settings';   // over these the page below stays as it is
const CLOSE = 30;            // px of the design around a title where it already moves
const EARLY = 320;           // px around a title where its map is made
const MOST = 2.2e6;          // px of a map

const VERTEX = `#version 300 es
in vec2 aAt; out vec2 vUv, vAt;
uniform vec4 uRect;     // of the map in the window: left, top, width, height, px
uniform vec2 uWindow;
void main() {
  vUv = aAt; vAt = uRect.xy + aAt * uRect.zw;
  gl_Position = vec4(vAt.x / uWindow.x * 2. - 1., 1. - vAt.y / uWindow.y * 2., 0., 1.);
}`;

// The colours lie in rings around the mouse, the same as SPECTRUM in ProcessSection.jsx.
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uMap;   // r: distance to the outline, inside negative; g: the same, softened
uniform vec4 uRect;
uniform vec2 uHead, uTail;
uniform vec3 uInk;
uniform float uOn, uGrow, uReach, uWobble, uTime, uScale, uUnit, uGlow, uColour, uSplit;
in vec2 vUv, vAt; out vec4 ink;

vec3 rings(float r) {
  vec3 c = mix(vec3(150., 190., 255.), vec3(47., 107., 255.), smoothstep(0., .22, r));
  c = mix(c, vec3(200., 62., 196.), smoothstep(.22, .45, r));
  c = mix(c, vec3(255., 74., 31.), smoothstep(.45, .64, r));
  c = mix(c, vec3(255., 190., 96.), smoothstep(.64, .82, r));
  return mix(c, vec3(255.), smoothstep(.82, 1., r)) / 255.;
}
float edgeAt(vec2 at, float near) {
  vec2 far = texture(uMap, (at - uRect.xy) / uRect.zw).rg * uScale;
  return mix(far.r, far.g, smoothstep(0., .3, near)) - uGrow * near;
}
void main() {
  vec2 way = uHead - uTail;
  float along = clamp(dot(vAt - uTail, way) / max(dot(way, way), 1e-3), 0., 1.);
  float thin = (1. - along) * min(length(way) / (2. * uReach), 1.);   // the trail, the longer the thinner at its end
  float away = length(vAt - mix(uTail, uHead, along)) / (uReach * (1. - .4 * thin));
  vec2 w = vAt / (90. * uUnit);
  away *= 1. + uWobble * .45 * (sin(w.x * 1.7 + uTime * 1.3 + sin(w.y * 1.3 - uTime * .7)) + sin(w.y * 2.1 - uTime * 1.1 + w.x)) * .5;   // flows by itself
  float near = uOn * exp(-2.6 * away * away) * (1. - .3 * thin);

  // As through glass: red, green and blue part at the borders, which go a little soft and grainy.
  vec2 off = vAt - mix(uHead, uTail, .25);
  float r = length(off) / uGlow, field = max(1. - r * r, 0.) * uOn;
  vec2 split = off / max(length(off), 1e-3) * uSplit * field * smoothstep(0., .25, r);
  float line = fwidth(vAt.x), soft = line + uSplit * .45 * field;
  vec3 colour = mix(uInk, rings(min(r, 1.)), uColour * uOn), cover;
  for (int c = 0; c < 3; c++) cover[c] = clamp(.5 - edgeAt(vAt - split * float(c - 1), near) / soft, 0., 1.);
  float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  ink = vec4(colour * cover, max(cover.r, max(cover.g, cover.b))) * (1. - .5 * uColour * grain * smoothstep(0., .5, field));
}`;

const UNIFORMS = ['uRect', 'uWindow', 'uHead', 'uTail', 'uInk', 'uOn', 'uGrow', 'uReach', 'uWobble', 'uTime', 'uScale', 'uUnit', 'uGlow', 'uColour', 'uSplit'];

function createPainter(canvas) {
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: false});
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'aAt');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const place = Object.fromEntries(UNIFORMS.map(key => [key, gl.getUniformLocation(program, key)]));
  return {
    get lost() { return gl.isContextLost(); },
    load(map, wide, high, old) {
      const texture = old ?? gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, wide, high, 0, gl.RG, gl.FLOAT, map);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
        .forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
      return texture;
    },
    drop(texture) { gl.deleteTexture(texture); },
    begin() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(texture, values) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      Object.entries(values).forEach(([key, value]) => {
        if (typeof value === 'number') gl.uniform1f(place[key], value);
        else gl[`uniform${value.length}f`](place[key], ...value);
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}

const inksOf = title => [...title.querySelectorAll(INKS)];

/** Height of its capitals on the screen, compared with those of the name. Small letters are not left behind as much as their size. */
function sizeOf(title, ink, unit) {
  const letter = ink.parentElement, scale = letter.getBoundingClientRect().width / letter.offsetWidth || 1;
  const capital = parseFloat(getComputedStyle(letter).fontSize) * scale * (ink.matches('svg') ? 1 : .7);
  return Math.min(1.2, (capital / (NAME_CAPITAL * unit)) ** .8);
}

/** Changes with what is written, its type and the way its lines break. */
function shapeOf(title, ink, box) {
  const {fontFamily, fontWeight} = getComputedStyle(ink);
  return [title.textContent, fontFamily, fontWeight, (box.width / box.height).toFixed(1), document.fonts.status, devicePixelRatio].join('|');
}

/** Draws letters of a title as they stand on the page. */
function drawLetters(ctx, inks, box, pad, zoom) {
  const picture = ctx.canvas;
  picture.width = Math.ceil((box.width + 2 * pad) * zoom);
  picture.height = Math.ceil((box.height + 2 * pad) * zoom);
  const left = pad - box.left, top = pad - box.top;
  inks.forEach(ink => {
    const path = ink.querySelector('path');
    if (path) {
      const seat = ink.getBoundingClientRect(), view = ink.viewBox.baseVal, x = seat.width / view.width, y = seat.height / view.height;
      ctx.setTransform(x * zoom, 0, 0, y * zoom, (seat.left + left - view.x * x) * zoom, (seat.top + top - view.y * y) * zoom);
      ctx.fill(new Path2D(path.getAttribute('d')));
      return;
    }
    const range = document.createRange(), style = getComputedStyle(ink), letter = ink.parentElement;
    range.selectNodeContents(ink);
    const seat = range.getBoundingClientRect(), scale = letter.getBoundingClientRect().width / letter.offsetWidth || 1;
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const {fontBoundingBoxAscent: up, fontBoundingBoxDescent: under} = ctx.measureText(ink.textContent);
    ctx.setTransform(scale * zoom, 0, 0, scale * zoom, (seat.left + left) * zoom, (seat.top + top + (seat.height - (up + under) * scale) / 2 + up * scale) * zoom);
    ctx.fillText(ink.textContent, 0, 0);
  });
  return ctx.getImageData(0, 0, picture.width, picture.height);
}

// A title that is fading belongs to its own animation.
function stands(title) {
  if (getComputedStyle(title).opacity < .99) return false;
  const footer = title.closest('[data-behind]');
  return !footer || title.getBoundingClientRect().top >= topOf(footer);   // not under the Process section
}
// So does a letter still coming in, or gone again. The others of its title already melt.
function atRest(ink) {
  const {opacity, filter} = getComputedStyle(ink);
  return ink.isConnected && opacity > .99 && (filter === 'none' || filter.startsWith('blur(0px) brightness(1)'));
}

/** Returns the clean-up. */
export function attachGooText() {
  const able = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas'), picture = document.createElement('canvas');
  canvas.className = 'goo-text';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.append(picture);   // never seen there, but so its letters are smoothed as those of the page: a Mac draws them bolder otherwise
  document.body.append(canvas);

  const mouse = {x: 0, y: 0, free: false, tuning: false};
  const titles = new Map();   // title -> its map and its movement
  let painter, worker, ctx, asks = 0, frame = 0, last = 0, time = 0, scrolled = false, passing = 0;

  const aim = target => {
    mouse.tuning = Boolean(gooSettings().on && target?.closest?.('.goo-settings:has(.glass-settings-panel)'));   // the name melts by itself
    mouse.free = gooSettings().on && target instanceof Element && !target.closest(COVERS) && !target.closest('.work-design-media') && !document.querySelector('main[inert], [inert] main');
  };
  const awayFrom = box => Math.max(box.left - mouse.x, mouse.x - box.right, box.top - mouse.y, mouse.y - box.bottom);
  const wanted = title => mouse.tuning ? title.matches(NAME) : mouse.free && !(passing && title.closest('[data-behind]'));   // passing: the Process section is going up over it

  /** Has the map of a title made, or made again when it has changed. */
  const prepare = (title, state, box, unit) => {
    const ink = title.querySelector(INKS);
    if (!ink) return;
    const shape = shapeOf(title, ink, box), {melt} = gooSettings();
    const inks = inksOf(title).filter(atRest), asked = `${shape}|${melt}|${inks.length}`;
    if (state.asked === asked || state.waits || !inks.length) return;
    if (painter === undefined) {
      painter = createPainter(canvas);
      ctx = picture.getContext('2d', {willReadFrequently: true});
      worker = painter && new Worker(new URL('./gooMap.worker.js', import.meta.url), {type: 'module'});
      if (worker) worker.onmessage = ({data: {id, map}}) => {
        titles.forEach(one => {
          if (one.ask?.id !== id || painter.lost) return;
          one.waits = false;
          one.map = {...one.ask, texture: painter.load(map, one.ask.wide, one.ask.high, one.map?.texture)};
          wake();
        });
      };
    }
    if (!painter) return;
    Object.assign(state, {asked, waits: true});
    const size = sizeOf(title, ink, unit), pad = Math.ceil(56 * unit * size + 14);
    const zoom = Math.min(2, devicePixelRatio || 1, Math.sqrt(MOST / (box.width + 2 * pad) / (box.height + 2 * pad)), 4096 / (box.width + 2 * pad));
    const {data, width: wide, height: high} = drawLetters(ctx, inks, box, pad, zoom);
    state.ask = {id: ++asks, shape, inks, size, pad, wide, high, width: box.width, zoom, ink: getComputedStyle(ink).color.match(/[\d.]+/g).slice(0, 3).map(part => part / 255)};
    worker.postMessage({id: asks, cover: data.buffer, wide, high, zoom, radius: Math.round(melt * unit * size * zoom)}, [data.buffer]);
  };

  // Its own letters are hidden while they are drawn here, see glass-hover.css.
  const hide = (state, inks) => {
    state.hidden?.forEach(ink => { if (!inks.includes(ink)) delete ink.dataset.goo; });
    inks.forEach(ink => { ink.dataset.goo = ''; });
    state.hidden = inks;
  };
  const rest = state => { state.on = 0; hide(state, []); };

  const run = now => {
    frame = 0;
    const delta = last ? Math.min((now - last) / 1000, .05) : 1 / 60, settings = gooSettings(), unit = Math.max(.6, innerWidth / 1440);
    last = now;
    time += delta;
    if (scrolled) { scrolled = false; aim(mouse.known ? document.elementFromPoint(mouse.x, mouse.y) : null); }
    if (mouse.free || mouse.tuning) document.querySelectorAll(TITLES).forEach(title => { if (!titles.has(title)) titles.set(title, {on: 0, head: {}, tail: {}}); });

    const ease = speed => 1 - Math.exp(-delta * speed), drawn = [];
    let moving = false;
    titles.forEach((state, title) => {
      if (!title.isConnected) { if (state.map) painter.drop(state.map.texture); titles.delete(title); return; }
      const want = wanted(title);
      if (!want && !state.on) return;
      const box = title.getBoundingClientRect(), away = mouse.tuning ? 0 : awayFrom(box);
      if (!box.width || !state.on && away > EARLY) return;
      const standing = stands(title);
      if (want && standing) prepare(title, state, box, unit);
      const {map} = state, inside = want && away < CLOSE * unit;
      if (!map || painter.lost || !inside && !state.on) return;
      if (map.shape !== shapeOf(title, title.querySelector(INKS) ?? title, box) || !standing || !map.inks.every(atRest)) { rest(state); return; }

      const {head, tail} = state, goal = mouse.tuning
        ? {x: box.width * (.5 - .5 * Math.cos(time * .8)), y: box.height * (.5 + .2 * Math.sin(time * 1.3))}
        : {x: mouse.x - box.left, y: mouse.y - box.top};
      if (inside) {
        if (state.on < .01) { Object.assign(head, goal); Object.assign(tail, goal); }   // starts where the mouse is
        head.x += (goal.x - head.x) * ease(settings.follow); head.y += (goal.y - head.y) * ease(settings.follow);
      }
      tail.x += (head.x - tail.x) * ease(1 / settings.trail); tail.y += (head.y - tail.y) * ease(1 / settings.trail);
      state.on += ((inside ? 1 : 0) - state.on) * ease(1 / (inside ? settings.swell : settings.settle));
      if (!inside && state.on < .004) { rest(state); return; }

      const scale = box.width / map.width, pad = map.pad * scale, glow = Math.min(230, Math.max(120, 230 * map.size)) * unit;
      drawn.push([state, map.texture, {
        uRect: [box.left - pad, box.top - pad, map.wide / map.zoom * scale, map.high / map.zoom * scale], uWindow: [innerWidth, innerHeight],
        uHead: [box.left + head.x, box.top + head.y], uTail: [box.left + tail.x, box.top + tail.y], uInk: map.ink,
        uOn: state.on, uGrow: settings.grow * unit * map.size, uReach: settings.reach * unit, uWobble: settings.wobble, uTime: time,
        uScale: scale, uUnit: unit, uGlow: glow, uColour: settings.colour, uSplit: settings.split * unit * Math.max(.3, map.size)
      }]);
      if (!inside || mouse.tuning || settings.wobble || state.on < .998 || Math.hypot(head.x - tail.x, head.y - tail.y) > .1
        || Math.hypot(goal.x - head.x, goal.y - head.y) > .1) moving = true;
    });

    canvas.style.visibility = drawn.length ? 'visible' : 'hidden';
    if (drawn.length) {
      const ratio = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      painter.begin();
      drawn.forEach(([state, texture, values]) => { painter.draw(texture, values); hide(state, state.map.inks); });
    }
    if (moving) wake(); else last = 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(run); };

  const move = event => {
    if (event.pointerType !== 'mouse' || !able.matches || reduced.matches) return;
    Object.assign(mouse, {x: event.clientX, y: event.clientY, known: true});
    aim(event.target);
    wake();
  };
  const again = () => { if (mouse.known) { scrolled = true; wake(); } };
  const scroll = () => {
    if (!mouse.known) return;
    clearTimeout(passing);
    passing = setTimeout(() => { passing = 0; again(); }, 150);
    again();
  };
  const leave = () => { Object.assign(mouse, {free: false, tuning: false, known: false}); wake(); };
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('resize', again);
  window.addEventListener('blur', leave);
  window.addEventListener(PAGE_LEAVING, leave);
  document.documentElement.addEventListener('mouseleave', leave);
  const forget = onGooChange(again);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(passing);
    forget();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', again);
    window.removeEventListener('blur', leave);
    window.removeEventListener(PAGE_LEAVING, leave);
    document.documentElement.removeEventListener('mouseleave', leave);
    titles.forEach(rest);
    worker?.terminate();
    painter?.dispose();
    canvas.remove();
  };
}
