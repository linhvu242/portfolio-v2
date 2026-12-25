/*
 * The letters of a large title bend around the mouse as if glass passed over them, with no glass to be
 * seen. glassHover.js hides the letters near the mouse; here they are painted into a texture with the ink
 * they have at that moment, and drawn over the page in the same place, bent, split into colours, a little
 * soft and grainy. All of it fades to nothing at the edge of its reach, so they join the letters around.
 */
import * as THREE from 'three';
import {BEND} from './glassBend';

const ROOM = 0.8;   // em around a letter, --room in reveal.css

const VERTEX = /* glsl */`
  uniform vec4 uRect;     // of the picture in the window: left, top, width, height, px
  uniform vec2 uWindow;
  varying vec2 vAt;
  void main() {
    vAt = uRect.xy + vec2(uv.x, 1.0 - uv.y) * uRect.zw;
    gl_Position = vec4(vAt.x / uWindow.x * 2.0 - 1.0, 1.0 - vAt.y / uWindow.y * 2.0, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uLetters;
  uniform vec4 uRect;
  uniform vec2 uSheet;     // size of the whole texture, px of the window
  uniform vec2 uMouse, uPull;
  uniform float uReach, uOn, uTime, uSoft, uForce;
  varying vec2 vAt;
  ${BEND}
  vec4 letters(vec2 at) {
    vec2 p = at - uRect.xy;
    vec2 inside = step(vec2(0.0), p) * step(p, uRect.zw);
    return texture2D(uLetters, vec2(p.x / uSheet.x, 1.0 - p.y / uSheet.y)) * inside.x * inside.y;
  }

  void main() {
    vec2 q = (vAt - uMouse) / uReach;
    float field = max(1.0 - dot(q, q), 0.0) * uOn;
    vec2 way = bendWay(q, uTime, uPull) * uOn * uForce * uReach;

    float turn = 6.2832 * fract(sin(dot(gl_FragCoord.xy, vec2(41.3, 289.1))) * 4378.5);
    vec3 rgb = vec3(0.0), cover = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float k = (float(i) + 0.5) / 8.0, a = turn + float(i) * 2.4;
      vec2 soft = vec2(cos(a), sin(a)) * sqrt(k) * uSoft * field;
      for (int c = 0; c < 3; c++) {
        float split = 1.0 + (float(c) - 1.0 + (k - 0.5) * 0.45) * 0.26;
        vec4 ink = letters(vAt + way * split + soft);
        rgb[c] += ink[c] / 8.0;
        cover[c] += ink.a / 8.0;
      }
    }
    float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
    float clear = 1.0 - 0.38 * grain * smoothstep(0.0, 0.5, field);
    gl_FragColor = vec4(rgb, max(cover.r, max(cover.g, cover.b))) * clear;
  }
`;

/** Returns null when there is no WebGL: the letters then keep their colours but do not bend. */
export function createGlassText() {
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-text';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, premultipliedAlpha: true});
  } catch (error) { return null; }
  renderer.setClearColor(0x000000, 0);
  document.body.append(canvas);

  const picture = document.createElement('canvas');
  canvas.append(picture);   // never seen there, but so its letters are smoothed as those of the page: a Mac draws them bolder otherwise
  const ctx = picture.getContext('2d');
  const texture = new THREE.CanvasTexture(picture);
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const uniforms = {
    uLetters: {value: texture}, uRect: {value: new THREE.Vector4()}, uWindow: {value: new THREE.Vector2()}, uSheet: {value: new THREE.Vector2()},
    uMouse: {value: new THREE.Vector2()}, uPull: {value: new THREE.Vector2()},
    uReach: {value: 1}, uOn: {value: 0}, uTime: {value: 0}, uSoft: {value: 0}, uForce: {value: 1}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    transparent: true, blending: THREE.NoBlending, depthTest: false, depthWrite: false
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene(), camera = new THREE.Camera();
  scene.add(mesh);
  let ready = false, ratio = 1;
  renderer.compileAsync(scene, camera).then(() => { ready = true; }, () => {});
  const resize = () => {
    ratio = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(ratio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.uWindow.value.set(window.innerWidth, window.innerHeight);
  };
  resize();
  window.addEventListener('resize', resize);

  const shapes = new Map();   // svg path data -> Path2D
  const paintLetter = (letter, {near, x, y, reach, em}, inkOf) => {
    const outer = letter.getBoundingClientRect(), scale = outer.width / letter.offsetWidth, room = ROOM * em * scale;
    const cx = outer.left + room + x * scale, cy = outer.top + room + y * scale;
    // A little paler than on the page, so that the split of the light shows at the borders.
    const ink = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach * scale);
    inkOf(near * 0.75).forEach(([at, colour]) => ink.addColorStop(at, colour));
    ctx.save();
    ctx.fillStyle = ink;
    const glyph = letter.firstElementChild, path = letter.querySelector('path');
    if (path) {
      const svg = path.ownerSVGElement, box = svg.getBoundingClientRect(), view = svg.viewBox.baseVal, d = path.getAttribute('d');
      if (!shapes.has(d)) shapes.set(d, new Path2D(d));
      const shape = new Path2D();
      const zoom = box.width / view.width;
      shape.addPath(shapes.get(d), new DOMMatrix([zoom, 0, 0, box.height / view.height, box.left - view.x * zoom, box.top - view.y * box.height / view.height]));
      ctx.fill(shape);
    } else {
      const range = document.createRange(), style = getComputedStyle(glyph);
      range.selectNodeContents(glyph);
      const box = range.getBoundingClientRect(), size = parseFloat(style.fontSize), font = px => `${style.fontWeight} ${px}px ${style.fontFamily}`;
      ctx.font = font(size);
      const {fontBoundingBoxAscent: up, fontBoundingBoxDescent: under} = ctx.measureText(glyph.textContent);
      ctx.font = font(size * scale);   // the sections are scaled to the window
      ctx.fillText(glyph.textContent, box.left, box.top + (box.height - (up + under) * scale) / 2 + up * scale);
    }
    ctx.restore();
  };

  return {
    get ready() { return ready; },
    /** letters: Map of element -> its state in glassHover.js. inkOf(near): [[offset, colour]]. The rest in window px. */
    draw({letters, inkOf, x, y, on, reach, force, pull, time, soft}) {
      canvas.style.visibility = letters.size ? 'visible' : 'hidden';
      if (!letters.size) return;
      let left = Infinity, top = Infinity, right = 0, foot = 0;
      letters.forEach((state, letter) => {
        const box = letter.getBoundingClientRect();
        left = Math.min(left, box.left); top = Math.min(top, box.top);
        right = Math.max(right, box.right); foot = Math.max(foot, box.bottom);
      });
      // Bent letters may reach past their own box, up to the edge of the field.
      left = Math.max(0, Math.floor(Math.min(left, x - reach))); top = Math.max(0, Math.floor(Math.min(top, y - reach)));
      right = Math.min(window.innerWidth, Math.ceil(Math.max(right, x + reach))); foot = Math.min(window.innerHeight, Math.ceil(Math.max(foot, y + reach)));
      const wide = right - left, high = foot - top;
      if (wide <= 0 || high <= 0) { renderer.clear(); return; }
      if (picture.width < wide * ratio || picture.height < high * ratio) {
        picture.width = Math.max(picture.width, Math.ceil(wide * ratio / 128) * 128);
        picture.height = Math.max(picture.height, Math.ceil(high * ratio / 128) * 128);
        texture.dispose();   // its storage has a fixed size
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, picture.width, picture.height);
      ctx.setTransform(ratio, 0, 0, ratio, -left * ratio, -top * ratio);
      letters.forEach((state, letter) => paintLetter(letter, state, inkOf));
      texture.needsUpdate = true;

      uniforms.uRect.value.set(left, top, wide, high);
      uniforms.uSheet.value.set(picture.width / ratio, picture.height / ratio);
      uniforms.uMouse.value.set(x, y);
      uniforms.uPull.value.set(pull.x, pull.y);
      uniforms.uReach.value = reach;
      uniforms.uOn.value = on;
      uniforms.uTime.value = time;
      uniforms.uSoft.value = soft;
      uniforms.uForce.value = force;
      renderer.render(scene, camera);
    },
    dispose() {
      window.removeEventListener('resize', resize);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
