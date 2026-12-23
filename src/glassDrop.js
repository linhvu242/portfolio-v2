/*
 * The liquid glass of the Hero as a drop under the mouse: the same shader and the same flowing lobes, small.
 * What lies under it (letters of the large titles, work pictures) is painted into a texture each frame,
 * where the page has it, and the shader bends that as it bends the Hero text.
 */
import * as THREE from 'three';
import {MORPH_FRAGMENT, MORPH_VERTEX} from './morphShader';
import {LOBES, MORPH_DEFAULTS, phasesOf, placeLobes} from './morphTimeline';

const BOX = 540;          // side of the canvas, css px; the largest drop fits in it, stretched too
const PICTURE = 1024;     // side of the texture
// The Hero reads long lines through its glass; this drop is over a few letters, so it bends less and splits more.
const GLASS = {...MORPH_DEFAULTS, refraction: 0.5, iris: 1.1, clear: 1, frost: 0, pink: 0.6};
const PHASES = phasesOf(GLASS);
const NECK = 0.34;

/** Returns null when there is no WebGL: the titles then keep their colours only. */
export function createGlassDrop() {
  const canvas = document.createElement('canvas');
  canvas.className = 'glass-drop';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, premultipliedAlpha: true});
  } catch (error) { return null; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(BOX, BOX);
  renderer.setClearColor(0x000000, 0);
  document.body.append(canvas);

  const picture = document.createElement('canvas');
  picture.width = picture.height = PICTURE;
  const ctx = picture.getContext('2d');
  const texture = new THREE.CanvasTexture(picture);
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;

  const balls = new Float32Array(LOBES * 4);
  const uniforms = {
    uPage: {value: texture}, uBuffer: {value: renderer.getDrawingBufferSize(new THREE.Vector2())},
    uRegion: {value: new THREE.Vector2(BOX, BOX)}, uCenter: {value: new THREE.Vector2(BOX / 2, BOX / 2)},
    uRotation: {value: new THREE.Matrix3()}, uBalls: {value: balls}, uCount: {value: LOBES},
    uTouch: {value: new THREE.Vector4(0, 0, 0, 0)}, uHover: {value: new THREE.Vector3()}, uSplit: {value: 0.26}
  };
  const values = {
    Unit: 1, Time: 0, Neck: NECK, Glass: 1, Morph: 0, Ripple: 0.012, Round: 0.4, Scene: 1, Crystal: 0, Sweep: 0, SweepAt: 0,
    Chrome: GLASS.chrome, Iris: GLASS.iris, Refraction: GLASS.refraction, Dispersion: GLASS.dispersion, Frost: GLASS.frost,
    Light: GLASS.light, Blue: GLASS.blue, Orange: GLASS.orange, Pink: GLASS.pink, Clear: GLASS.clear
  };
  for (const name in values) uniforms[`u${name}`] = {value: values[name]};
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: MORPH_VERTEX, fragmentShader: MORPH_FRAGMENT,
    transparent: true, blending: THREE.NoBlending, depthTest: false, depthWrite: false
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene(), camera = new THREE.Camera();
  scene.add(mesh);

  let ready = false;
  renderer.compileAsync(scene, camera).then(() => { ready = true; }, () => {});

  const shapes = new Map();   // svg path data -> Path2D
  const paintLetter = letter => {
    const ink = letter.firstElementChild, path = letter.querySelector('path'), style = getComputedStyle(ink);
    ctx.save();
    ctx.globalAlpha = Number(style.opacity);
    if (path) {
      const svg = path.ownerSVGElement, box = svg.getBoundingClientRect(), view = svg.viewBox.baseVal, d = path.getAttribute('d');
      if (!shapes.has(d)) shapes.set(d, new Path2D(d));
      // The ink is in window px, so the shape is cut out first and then filled.
      const page = ctx.getTransform();
      ctx.translate(box.left, box.top);
      ctx.scale(box.width / view.width, box.height / view.height);
      ctx.translate(-view.x, -view.y);
      ctx.clip(shapes.get(d));
      ctx.setTransform(page);
      ctx.fillRect(box.left, box.top, box.width, box.height);
    } else {
      const range = document.createRange();
      range.selectNodeContents(ink);
      const box = range.getBoundingClientRect(), size = parseFloat(style.fontSize), font = px => `${style.fontWeight} ${px}px ${style.fontFamily}`;
      ctx.font = font(size);
      const {fontBoundingBoxAscent: up, fontBoundingBoxDescent: under} = ctx.measureText(ink.textContent);
      const zoom = box.height / (up + under);   // the sections are scaled to the window
      ctx.font = font(size * zoom);
      ctx.fillText(ink.textContent, box.left, box.top + up * zoom);
    }
    ctx.restore();
  };
  const paintPicture = media => {
    const image = media.querySelector('img'), box = media.getBoundingClientRect();
    const frame = media.closest('.work-design-gallery').getBoundingClientRect();
    if (!image?.complete || !image.naturalWidth) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(frame.left, frame.top, frame.width, frame.height);
    ctx.clip();
    ctx.globalAlpha = Number(getComputedStyle(media).opacity);
    ctx.drawImage(image, box.left, box.top, box.width, box.height);
    ctx.restore();
  };

  return {
    get ready() { return ready; },
    /**
     * x, y: window px. on: 0..1, its size. unit: px of its radius, about. pull: px it trails the mouse by.
     * rings: [[offset, colour]] of the ink over `reach` px. letters, media: the elements to paint.
     */
    draw({x, y, on, unit, time, pull, letters, media, rings, reach}) {
      canvas.style.visibility = ready && on > 0.02 ? 'visible' : 'hidden';
      if (!ready || on <= 0.02) return;
      canvas.style.transform = `translate3d(${(x - BOX / 2).toFixed(1)}px,${(y - BOX / 2).toFixed(1)}px,0)`;

      const zoom = PICTURE / BOX, left = x - BOX / 2, top = y - BOX / 2;
      const near = el => { const box = el.getBoundingClientRect(); return box.right > left && box.left < left + BOX && box.bottom > top && box.top < top + BOX; };
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, PICTURE, PICTURE);
      ctx.setTransform(zoom, 0, 0, zoom, -left * zoom, -top * zoom);
      media.filter(near).forEach(paintPicture);
      const ink = ctx.createRadialGradient(x, y, 0, x, y, reach);
      rings.forEach(([at, colour]) => ink.addColorStop(at, colour));
      ctx.fillStyle = ink;
      letters.filter(near).forEach(paintLetter);
      texture.needsUpdate = true;

      placeLobes(PHASES.morph + 4 + time, GLASS, PHASES, 0, balls);
      for (let i = 0; i < LOBES; i++) {
        // On the move the lobes string out behind the mouse, like a drop that is dragged.
        const late = i / (LOBES - 1) - 0.5;
        balls[i * 4] = balls[i * 4] * 0.95 - pull.x * late;
        balls[i * 4 + 1] = balls[i * 4 + 1] * 0.95 + pull.y * late;
      }
      // One lobe stays in the middle, so there is always glass right where the mouse is.
      balls.set([0, 0, 0, 0.66], 2 * 4);
      uniforms.uUnit.value = unit * (0.25 + 0.75 * on) * Math.min(1, on * 4);
      uniforms.uTime.value = time;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
