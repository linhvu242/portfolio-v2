/*
 * The letters of a large title bend around the mouse as if glass passed over them, with no glass to be
 * seen. glassHover.js hides the letters near the mouse; here they are painted into a texture as they are
 * and drawn over the page in the same place, bent. The bend is flat at the edge of its reach, so they
 * join the letters around them.
 */
import * as THREE from 'three';
import {BEND} from './glassBend';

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
  uniform float uReach, uOn, uTime, uForce;
  varying vec2 vAt;
  ${BEND}
  vec4 letters(vec2 at) {
    vec2 p = at - uRect.xy;
    vec2 inside = step(vec2(0.0), p) * step(p, uRect.zw);
    return texture2D(uLetters, vec2(p.x / uSheet.x, 1.0 - p.y / uSheet.y)) * inside.x * inside.y;
  }

  void main() {
    vec2 way = bendWay((vAt - uMouse) / uReach, uTime, uPull) * uOn * uForce * uReach;
    // Four looks within the pixel keep the borders smooth where the letters are pressed together.
    vec2 x = dFdx(vAt + way) * 0.25, y = dFdy(vAt + way) * 0.25, at = vAt + way;
    gl_FragColor = 0.25 * (letters(at + x + y) + letters(at + x - y) + letters(at - x + y) + letters(at - x - y));
  }
`;

/** Returns null when there is no WebGL: the letters then stay as they are. */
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
  const ctx = picture.getContext('2d');
  const texture = new THREE.CanvasTexture(picture);
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const uniforms = {
    uLetters: {value: texture}, uRect: {value: new THREE.Vector4()}, uWindow: {value: new THREE.Vector2()}, uSheet: {value: new THREE.Vector2()},
    uMouse: {value: new THREE.Vector2()}, uPull: {value: new THREE.Vector2()},
    uReach: {value: 1}, uOn: {value: 0}, uTime: {value: 0}, uForce: {value: 1}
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
  const paintLetter = letter => {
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
      const scale = letter.getBoundingClientRect().width / letter.offsetWidth;   // the sections are scaled to the window
      ctx.font = font(size * scale);
      ctx.fillText(glyph.textContent, box.left, box.top + (box.height - (up + under) * scale) / 2 + up * scale);
    }
  };

  return {
    get ready() { return ready; },
    /** letters: the elements to draw. The rest as in glassHover.js. */
    draw({letters, x, y, on, reach, force, pull, time}) {
      canvas.style.visibility = letters.length ? 'visible' : 'hidden';
      if (!letters.length) return;
      let left = Infinity, top = Infinity, right = 0, foot = 0;
      letters.forEach(letter => {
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
      ctx.fillStyle = '#fff';
      letters.forEach(paintLetter);
      texture.needsUpdate = true;

      uniforms.uRect.value.set(left, top, wide, high);
      uniforms.uSheet.value.set(picture.width / ratio, picture.height / ratio);
      uniforms.uMouse.value.set(x, y);
      uniforms.uPull.value.set(pull.x, pull.y);
      uniforms.uReach.value = reach;
      uniforms.uOn.value = on;
      uniforms.uTime.value = time;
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
