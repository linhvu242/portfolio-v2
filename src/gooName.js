/*
 * The name in the footer melts under the mouse: the letters near it swell, run into each other and close their
 * openings, like thick ink, and draw apart again behind it.
 *
 * The letters are kept as a map of distances to their outline (made once, in px of the 1440 px design). Moving that
 * outline outwards makes them swell; a softened copy of the map rounds the corners and pulls a neck between two
 * letters. At rest the page shows its own sharp letters and nothing is drawn here.
 * How much and how fast is in gooSettings.js.
 * Mouse only: touch and reduced motion get the plain name.
 */
import {PAGE_LEAVING} from './pageTransition';

const PAD = 60;              // room around the name
const WIDE = 2048;           // px of the map

const VERTEX = `#version 300 es
in vec2 aAt; out vec2 vUv;
void main() { vUv = vec2(aAt.x, 1. - aAt.y); gl_Position = vec4(aAt * 2. - 1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uMap;   // r: distance to the outline, inside negative; g: the same, softened
uniform vec2 uSize, uHead, uTail;
uniform float uOn, uGrow, uReach, uWobble, uTime;
in vec2 vUv; out vec4 ink;
void main() {
  vec2 at = vUv * uSize, way = uHead - uTail;
  float along = clamp(dot(at - uTail, way) / max(dot(way, way), 1e-3), 0., 1.);
  float thin = (1. - along) * min(length(way) / (2. * uReach), 1.);   // the trail, the longer the thinner at its end
  float away = length(at - mix(uTail, uHead, along)) / (uReach * (1. - .4 * thin));
  vec2 w = at / 90.;
  away *= 1. + uWobble * .45 * (sin(w.x * 1.7 + uTime * 1.3 + sin(w.y * 1.3 - uTime * .7)) + sin(w.y * 2.1 - uTime * 1.1 + w.x)) * .5;   // flows by itself
  float near = uOn * exp(-2.6 * away * away) * (1. - .3 * thin);
  vec2 far = texture(uMap, vUv).rg;
  float edge = mix(far.r, far.g, smoothstep(0., .3, near)) - uGrow * near;
  ink = vec4(clamp(.5 - edge / max(fwidth(edge), 1e-4), 0., 1.));
}`;

/** Squared distances to the nearest 0 of a line of `n` values (Felzenszwalb and Huttenlocher). */
function transform(grid, from, step, n, f, v, z) {
  for (let i = 0; i < n; i++) f[i] = grid[from + i * step];
  let k = 0;
  v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q; z[k] = s; z[k + 1] = Infinity;
  }
  for (let q = 0, i = 0; q < n; q++) {
    while (z[i + 1] < q) i++;
    grid[from + q * step] = f[v[i]] + (q - v[i]) ** 2;
  }
}

function distances(cover, wide, high) {
  const FAR = 1e10, size = wide * high, out = new Float32Array(size), into = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const a = cover[i * 4 + 3] / 255;
    out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, .5 - a) ** 2;
    into[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - .5) ** 2;
  }
  const n = Math.max(wide, high), f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
  [out, into].forEach(grid => {
    for (let x = 0; x < wide; x++) transform(grid, x, wide, high, f, v, z);
    for (let y = 0; y < high; y++) transform(grid, y * wide, 1, wide, f, v, z);
  });
  return out.map((d, i) => Math.sqrt(d) - Math.sqrt(into[i]));
}

/** Three running means, close to a Gaussian. */
function soften(map, wide, high, radius) {
  let from = map.slice(), to = new Float32Array(map.length);
  const pass = (lines, n, line, step) => {
    for (let l = 0; l < lines; l++) {
      const start = l * line, at = i => from[start + Math.min(n - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < n; i++) { to[start + i * step] = sum / (2 * radius + 1); sum += at(i + radius + 1) - at(i - radius); }
    }
    [from, to] = [to, from];
  };
  for (let i = 0; i < 3; i++) { pass(high, wide, wide, 1); pass(wide, high, 1, wide); }
  return from;
}

/** The letters of `name` as {map, wide, high, size, soften}; size is that of the map in px of the design, soften(melt) works out its softened half again. */
function drawMap(name, unit, melt) {
  const box = name.getBoundingClientRect(), size = [box.width / unit + 2 * PAD, box.height / unit + 2 * PAD];
  const zoom = WIDE / size[0], wide = WIDE, high = Math.ceil(size[1] * zoom);
  size[1] = high / zoom;
  const picture = document.createElement('canvas');
  picture.width = wide; picture.height = high;
  const ctx = picture.getContext('2d', {willReadFrequently: true});
  name.querySelectorAll('svg').forEach(svg => {
    const seat = svg.getBoundingClientRect(), view = svg.viewBox.baseVal;
    const x = seat.width / view.width, y = seat.height / view.height, scale = zoom / unit;
    ctx.setTransform(x * scale, 0, 0, y * scale, (seat.left - box.left - view.x * x) * scale + PAD * zoom, (seat.top - box.top - view.y * y) * scale + PAD * zoom);
    ctx.fill(new Path2D(svg.querySelector('path').getAttribute('d')));
  });
  const sharp = distances(ctx.getImageData(0, 0, wide, high).data, wide, high);
  const map = new Float32Array(wide * high * 2);
  sharp.forEach((d, i) => { map[i * 2] = d / zoom; });
  const melted = {map, wide, high, size, soften(radius) {
    soften(sharp, wide, high, Math.round(radius * zoom)).forEach((d, i) => { map[i * 2 + 1] = d / zoom; });
  }};
  melted.soften(melt);
  return melted;
}

function createPainter(canvas, letters) {
  const {map, wide, high, size} = letters;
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
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const load = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, wide, high, 0, gl.RG, gl.FLOAT, map);
  load();
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
  const place = Object.fromEntries(['uSize', 'uHead', 'uTail', 'uOn', 'uGrow', 'uReach', 'uWobble', 'uTime'].map(key => [key, gl.getUniformLocation(program, key)]));
  gl.uniform2f(place.uSize, ...size);
  return {
    size,
    get lost() { return gl.isContextLost(); },
    melt(radius) { letters.soften(radius); load(); },
    draw(head, tail, on, {grow, reach, wobble}, time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(place.uHead, head.x, head.y);
      gl.uniform2f(place.uTail, tail.x, tail.y);
      Object.entries({uOn: on, uGrow: grow, uReach: reach, uWobble: wobble, uTime: time}).forEach(([key, value]) => gl.uniform1f(place[key], value));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}

/** `sign` holds the name and gets `is-settled` once its letters have come in. Returns {set, dispose}; set takes other settings. */
export function attachGooName(sign, first) {
  const footer = sign.closest('footer'), name = sign.querySelector('.site-footer-name');
  const able = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'site-footer-goo';
  canvas.setAttribute('aria-hidden', 'true');
  footer.append(canvas);   // not in the sign, which cuts off what swells past it

  const mouse = {x: 0, y: 0, inside: false, tuning: false}, head = {x: 0, y: 0}, tail = {x: 0, y: 0};
  let settings = first, melt = first.melt, painter, on = 0, time = 0, frame = 0, last = 0, scrolled = false;

  const show = shown => { name.classList.toggle('is-goo', shown); canvas.style.visibility = shown ? 'visible' : 'hidden'; };
  const aim = target => {
    mouse.tuning = Boolean(settings.on && sign.classList.contains('is-settled') && target?.closest?.('.goo-settings:has(.glass-settings-panel)'));
    if (mouse.tuning) { mouse.inside = true; return; }   // it runs over the name by itself
    const box = name.getBoundingClientRect(), room = 40 * innerWidth / 1440;
    mouse.inside = settings.on && target instanceof Element && footer.contains(target) && !footer.closest('[inert]') && sign.classList.contains('is-settled')
      && mouse.x > box.left - room && mouse.x < box.right + room && mouse.y > box.top - room && mouse.y < box.bottom + room;
  };

  const run = now => {
    frame = 0;
    const delta = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
    last = now;
    if (scrolled) { scrolled = false; aim(document.elementFromPoint(mouse.x, mouse.y)); }
    if (!sign.classList.contains('is-settled')) { mouse.inside = false; on = 0; }   // the letters are coming in again
    const box = name.getBoundingClientRect(), unit = innerWidth / 1440;
    if (mouse.inside && painter === undefined) painter = createPainter(canvas, drawMap(name, unit, melt));
    if (!painter || painter.lost) { on = 0; last = 0; show(false); return; }
    if (melt !== settings.melt) { melt = settings.melt; painter.melt(melt); }
    time += delta;

    const ease = speed => 1 - Math.exp(-delta * speed);
    const goal = mouse.tuning
      ? {x: box.width / unit * (.5 - .5 * Math.cos(time * .8)) + PAD, y: box.height / unit * (.5 + .2 * Math.sin(time * 1.3)) + PAD}
      : {x: (mouse.x - box.left) / unit + PAD, y: (mouse.y - box.top) / unit + PAD};
    if (mouse.inside) {
      if (on < .01) { Object.assign(head, goal); Object.assign(tail, goal); }   // starts where the mouse is
      head.x += (goal.x - head.x) * ease(settings.follow); head.y += (goal.y - head.y) * ease(settings.follow);
    }
    tail.x += (head.x - tail.x) * ease(1 / settings.trail); tail.y += (head.y - tail.y) * ease(1 / settings.trail);
    on += ((mouse.inside ? 1 : 0) - on) * ease(1 / (mouse.inside ? settings.swell : settings.settle));
    if (!mouse.inside && on < .004) { on = 0; last = 0; show(false); return; }

    const seat = footer.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
    const wide = painter.size[0] * unit, high = painter.size[1] * unit;
    const w = Math.round(wide * ratio), h = Math.round(high * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    Object.assign(canvas.style, {width: `${wide}px`, height: `${high}px`,
      left: `${box.left - seat.left - PAD * unit}px`, top: `${box.top - seat.top - PAD * unit}px`});
    painter.draw(head, tail, on, settings, time);
    show(true);
    const still = mouse.inside && !mouse.tuning && !settings.wobble && on > .998 && Math.hypot(head.x - tail.x, head.y - tail.y) < .1
      && Math.hypot(goal.x - head.x, goal.y - head.y) < .1;
    if (still) last = 0; else wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(run); };

  const move = event => {
    if (event.pointerType !== 'mouse' || !able.matches || reduced.matches) return;
    mouse.x = event.clientX; mouse.y = event.clientY;
    aim(event.target);
    if (mouse.inside || on) wake();
  };
  const again = () => { if (mouse.inside || on) { scrolled = true; wake(); } };
  const leave = () => { mouse.inside = false; if (on) wake(); };
  show(false);
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', again, {passive: true});
  window.addEventListener('resize', again);
  window.addEventListener('blur', leave);
  window.addEventListener(PAGE_LEAVING, leave);
  document.documentElement.addEventListener('mouseleave', leave);
  const dispose = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', again);
    window.removeEventListener('resize', again);
    window.removeEventListener('blur', leave);
    window.removeEventListener(PAGE_LEAVING, leave);
    document.documentElement.removeEventListener('mouseleave', leave);
    painter?.dispose();
    canvas.remove();
    name.classList.remove('is-goo');
  };
  return {
    set(next) { settings = next; if (!next.on) mouse.inside = false; scrolled = true; wake(); },   // looks again where the mouse is
    dispose
  };
}
