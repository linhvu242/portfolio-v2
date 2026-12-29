/*
 * Liquid mercury for the opening of the Floating Morph.
 *
 * A few hundred particles behave as one heavy, sticky liquid (double density relaxation, after
 * Clavet et al. 2005). They are drawn as soft dots into a small height field, and the field is
 * shaded as polished metal, so the liquid can stretch, tear open, drip and close again freely.
 *
 * The simulation runs in fixed steps from a fixed start and keeps every step, so the timeline
 * can still be paused and scrubbed: the same second always shows the same shape.
 */
import * as THREE from 'three';
import {MERCURY} from './morphShader';
import {END_ZOOM, LOBES, phasesOf, placeLobes} from './morphTimeline';

export const COUNT = 300;
const DROP = 30;              // particles in the falling drop; the rest wells up from it
const STEP = 1 / 60;
const REACH = 0.125;          // distance at which particles feel each other
const REST_DENSITY = 3.2;
const SPACING = 0.056;
const SKIN = 0.078;           // the visible outline lies this far outside the outermost particles
const FIELD_SCALE = 0.75;     // field px per artboard px
const GOLDEN = 2.39996;

const clamp01 = v => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const random = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const disc = i => { const r = SPACING * 0.56 * Math.sqrt(i + 0.5); return [r * Math.cos(i * GOLDEN), r * Math.sin(i * GOLDEN)]; };
// The splash throws the liquid along the diagonals, towards the four corners of the stage.
const CORNER = Math.atan2(0.62, 1);
const ARMS = [CORNER, Math.PI - CORNER, Math.PI + CORNER, -CORNER];
const isDust = i => i >= DROP && i % 5 === 0;   // small beads that fly on their own

/** `touch` = null for the opening, or the {x, y} where the finished cube was touched. */
export function createSimulation(s, touch, top) {
  const p = phasesOf(s);
  const start = touch ? p.scatter : 0;
  const x = new Float32Array(COUNT), y = new Float32Array(COUNT);
  const vx = new Float32Array(COUNT), vy = new Float32Array(COUNT);
  const px = new Float32Array(COUNT), py = new Float32Array(COUNT);
  const size = new Float32Array(COUNT);
  const birth = new Float32Array(COUNT);
  const frames = [];

  // The body the liquid gathers into, seen from the front, in the scale of the particles.
  const lobes = new Float32Array(LOBES * 4);
  const body = {nx: 0, ny: 0};             // direction away from the nearest lobe
  const blend = 0.34 * s.neck / END_ZOOM;  // the same smooth joints as in the shader
  const outside = (qx, qy) => {
    let d = 1e3, nearest = 1e3;
    for (let k = 0; k < LOBES; k++) {
      const dx = qx - lobes[k * 4] / END_ZOOM, dy = qy - lobes[k * 4 + 1] / END_ZOOM;
      const length = Math.hypot(dx, dy) + 1e-4;
      const e = length - lobes[k * 4 + 3] / END_ZOOM + SKIN;
      if (e < nearest) { nearest = e; body.nx = dx / length; body.ny = dy / length; }
      const h = Math.max(blend - Math.abs(d - e), 0) / blend;
      d = Math.min(d, e) - h * h * blend * 0.25;
    }
    return d;
  };

  /*
   * Every particle gets a seat in the body: an angle around its middle and a share of the distance to
   * its outline. The liquid therefore fills the outline of the ray marched body while that keeps
   * moving, and the handover between the two cannot be seen.
   */
  const ANGLES = 72;
  const rim = new Float32Array(ANGLES + 1);
  const middle = {x: 0, y: 0};
  const seats = new Float32Array(COUNT * 2);   // angle in steps of the table, share
  let seated = false;
  const measureRim = () => {
    middle.x = middle.y = 0;
    for (let k = 0; k < LOBES; k++) {
      middle.x += lobes[k * 4] / END_ZOOM / LOBES;
      middle.y += lobes[k * 4 + 1] / END_ZOOM / LOBES;
    }
    for (let k = 0; k < ANGLES; k++) {
      const cos = Math.cos(k / ANGLES * 2 * Math.PI), sin = Math.sin(k / ANGLES * 2 * Math.PI);
      let radius = 1.4;
      for (let n = 0; n < 24; n++) {
        const d = outside(middle.x + cos * radius, middle.y + sin * radius);
        if (d < 0.002 || radius < 0.05) break;
        radius -= d;
      }
      rim[k] = Math.max(0.05, radius);
    }
    rim[ANGLES] = rim[0];
  };
  const seatAt = (step, share) => {
    const k = Math.floor(step), radius = (rim[k] + (rim[k + 1] - rim[k]) * (step - k)) * share;
    const angle = step / ANGLES * 2 * Math.PI;
    return [middle.x + radius * Math.cos(angle), middle.y + radius * Math.sin(angle)];
  };
  // Seats spread evenly over the body, from the middle outwards.
  const seat = n => [(n * GOLDEN / (2 * Math.PI) % 1) * ANGLES, Math.sqrt((n + 0.5) / COUNT)];
  const takeSeats = () => {
    seated = true;
    const taken = new Uint8Array(COUNT);
    // Outermost seats choose first, otherwise the last ones left over would be far away.
    for (let n = COUNT - 1; n >= 0; n--) {
      const [step, share] = seat(n);
      const [qx, qy] = seatAt(step, share);
      let best = -1, distance = 1e9;
      for (let i = 0; i < COUNT; i++) {
        const d = (x[i] - qx) ** 2 + (y[i] - qy) ** 2;
        if (!taken[i] && d < distance) { best = i; distance = d; }
      }
      taken[best] = 1;
      seats[best * 2] = step;
      seats[best * 2 + 1] = share;
    }
  };
  placeLobes(start, s, p, 0, lobes);

  measureRim();
  for (let i = 0; i < COUNT; i++) {
    if (touch) {
      [x[i], y[i]] = seatAt(...seat(i));
      size[i] = 1;
      birth[i] = -1;
    } else {
      birth[i] = i < DROP ? -1 : p.scatter - s.fall * 0.08 + (i - DROP) / (COUNT - DROP) * s.scatter * 0.24;
    }
  }

  // `loose`: the small beads fly free, so the jets do not swallow them on the way out.
  const relax = (active, loose) => {
    for (let i = 0; i < active; i++) {
      if (loose && isDust(i)) continue;
      let density = 0, near = 0;
      for (let j = 0; j < active; j++) {
        if (j === i || (loose && isDust(j))) continue;
        const dx = x[j] - x[i], dy = y[j] - y[i];
        const d2 = dx * dx + dy * dy;
        if (d2 >= REACH * REACH) continue;
        const q = 1 - Math.sqrt(d2) / REACH;
        density += q * q;
        near += q * q * q;
      }
      const pressure = 0.0022 * (density - REST_DENSITY), nearPressure = 0.0034 * near;
      let mx = 0, my = 0;
      for (let j = 0; j < active; j++) {
        if (j === i || (loose && isDust(j))) continue;
        let dx = x[j] - x[i], dy = y[j] - y[i];
        const d2 = dx * dx + dy * dy;
        if (d2 >= REACH * REACH) continue;
        let d = Math.sqrt(d2);
        if (d < 1e-5) { dx = 1e-4 * Math.cos(i); dy = 1e-4 * Math.sin(i); d = 1e-4; }
        const q = 1 - d / REACH;
        const push = Math.min(0.5 * (pressure * q + nearPressure * q * q), 0.006);
        x[j] += dx / d * push;
        y[j] += dy / d * push;
        mx -= dx / d * push;
        my -= dy / d * push;
      }
      x[i] += mx;
      y[i] += my;
    }
  };

  // The opening first wells up into a pool; a touched cube is already full and bursts at once.
  const burstAt = touch ? p.scatter : p.scatter + s.scatter * 0.26;
  const jet = new Float32Array(COUNT).fill(NaN);   // direction of the jet a particle belongs to
  const thin = new Float32Array(COUNT);             // how much thinner a jet gets towards its tip
  let burst = false;
  const splash = () => {
    burst = true;
    const cx = touch ? touch.x * 0.35 : 0, cy = touch ? touch.y * 0.35 : 0;
    for (let i = 0; i < COUNT; i++) {
      const dx = x[i] - cx, dy = y[i] - cy;
      const angle = Math.atan2(dy, dx);
      let arm = 0, turn = 9;
      for (const a of ARMS) {
        const away = Math.atan2(Math.sin(angle - a), Math.cos(angle - a));
        if (Math.abs(away) < Math.abs(turn)) { turn = away; arm = a; }
      }
      // Each jet is a stream of slow to fast liquid, so it stretches into a tongue, thins out and
      // lets go of drops at the tip. About a third stays behind as the body it came from.
      const stays = !isDust(i) && random(i + 21) < 0.38;
      const pace = random(i + 5);
      const speed = s.spread * (stays ? 0.25 : isDust(i) ? 1.2 + 3.4 * pace : 0.4 + 2.8 * pace);
      const direction = arm + turn * (isDust(i) ? 0.6 : 0.12);
      jet[i] = stays ? NaN : arm;
      thin[i] = stays || isDust(i) ? 0 : 0.5 * pace;
      vx[i] = Math.cos(direction) * speed;
      vy[i] = Math.sin(direction) * speed;
    }
  };

  const advance = t => {
    const u = clamp01((t - p.scatter) / s.scatter);
    const g = clamp01((t - p.merge) / s.merge);
    let active = 0;
    if (!touch && t < s.fall) {
      // The drop is already moving when it enters, slows down and rounds off as it arrives.
      const f = clamp01(t / s.fall);
      const y0 = top * Math.pow(1 - f, 1.9);
      const long = 1 + 0.55 * Math.pow(1 - f, 0.8);
      for (let i = 0; i < DROP; i++) {
        const [dx, dy] = disc(i);
        x[i] = dx / Math.sqrt(long);
        y[i] = y0 + dy * long + 0.1 * (long - 1) * Math.max(0, dy / 0.17);
        vx[i] = 0;
        vy[i] = -0.35;
        size[i] = 1;
      }
      return DROP;
    }
    while (active < COUNT && birth[active] <= t) {
      const i = active++;
      if (size[i] === 0) {
        const angle = i * GOLDEN + t * 3;
        const from = 0.02 + 0.11 * random(i + 60);
        x[i] = from * Math.cos(angle) + x[0] * 0.4;
        y[i] = from * Math.sin(angle) + y[0] * 0.4;
        const speed = 0.5 * s.spread;
        vx[i] = Math.cos(angle) * speed;
        vy[i] = Math.sin(angle) * speed;
      }
      size[i] = Math.min(1, size[i] + STEP * 7);
    }

    if (!burst && t >= burstAt && active === COUNT) splash();
    const wild = 0.3 * s.stir * smooth(0.45, 0.8, u) * (1 - smooth(0, 0.55, g));
    const pull = burst ? 1.6 * (1 - g) : 4.2;
    const gather = 95 * Math.pow(g, 1.5);
    if (g > 0) placeLobes(t, s, p, 0, lobes);
    if (g > 0.4) {
      measureRim();
      if (!seated) takeSeats();
    }
    const drag = Math.exp(-STEP * (1.9 + 9 * g));
    // An invisible finger travels through the sheet and opens it up.
    const path = 2.4 + (t - p.scatter) * 2.1;
    const fx = 0.30 * Math.cos(path), fy = 0.24 * Math.sin(path * 1.3);
    const finger = 17 * wild * smooth(0.5, 0.8, u);

    // Keeps the liquid around the middle of the stage while it is being stirred.
    let cx = 0, cy = 0;
    for (let i = 0; i < active; i++) { cx += x[i] / active; cy += y[i] / active; }

    for (let i = 0; i < active; i++) {
      const dust = isDust(i) && g < 0.25;
      let ax = -x[i] * pull * (dust ? 0.6 : 1) - cx * 14 * (1 - g), ay = -y[i] * pull * (dust ? 0.6 : 1) - cy * 14 * (1 - g) ;
      if (g > 0) {
        // Pulled to the nearest part of the body, not to its centre: pieces dock where they arrive.
        const d = outside(x[i], y[i]);
        const force = gather * Math.max(0, d) + 0.05 * gather;
        ax -= body.nx * force;
        ay -= body.ny * force;
      }
      if (jet[i] === jet[i] && g < 1) {
        // Surface tension along the whole jet: keeps it narrow while it stretches.
        const nx = -Math.sin(jet[i]), ny = Math.cos(jet[i]);
        const off = (x[i] * nx + y[i] * ny) * (dust ? 3 : 26) * (1 - g);
        ax -= nx * off;
        ay -= ny * off;
      }
      if (wild > 0) {
        // Divergence-free swirl: it folds and stretches the liquid without thinning it out.
        const k = 3.1;
        const a = x[i] * k + t * 0.9, b = y[i] * k - t * 0.7;
        ax += wild * 3.4 * (Math.cos(b) * Math.sin(a * 0.7 + 1.3) + 0.6 * Math.cos(b * 1.9 + a));
        ay += wild * 3.4 * (Math.sin(a) * Math.cos(b * 0.6 + 0.4) - 0.6 * Math.cos(b * 1.1 + a * 1.7));
        const dx = x[i] - fx, dy = y[i] - fy;
        const d = Math.hypot(dx, dy) + 1e-3;
        const near = clamp01(1 - d / 0.42);
        ax += dx / d * finger * near;
        ay += dy / d * finger * near;
      }
      vx[i] = (vx[i] + ax * STEP) * drag;
      vy[i] = (vy[i] + ay * STEP) * drag;
      px[i] = x[i];
      py[i] = y[i];
      x[i] += vx[i] * STEP;
      y[i] += vy[i] * STEP;
    }
    relax(active, burst && g < 0.3);
    if (seated) {
      const hold = 0.3 * Math.pow(smooth(0.4, 0.85, g), 1.5);
      for (let i = 0; i < active; i++) {
        const [qx, qy] = seatAt(seats[i * 2], seats[i * 2 + 1]);
        x[i] += (qx - x[i]) * hold;
        y[i] += (qy - y[i]) * hold;
      }
    }
    for (let i = 0; i < active; i++) {
      vx[i] = (x[i] - px[i]) / STEP;
      vy[i] = (y[i] - py[i]) / STEP;
    }
    return active;
  };

  return {
    /** Writes x, y, size per particle at time t into `out`; returns how many are alive. */
    sample(t, out) {
      const at = Math.max(0, (Math.min(t, p.flow + 0.1) - start) / STEP);
      const index = Math.floor(at);
      while (frames.length < index + 2) {
        const active = advance(start + frames.length * STEP);
        const now = start + frames.length * STEP;
        const flight = smooth(burstAt, burstAt + 0.35, now) * (1 - smooth(p.merge, p.merge + s.merge * 0.6, now));
        const frame = new Float32Array(active * 3);
        for (let i = 0; i < active; i++) {
          frame[i * 3] = x[i];
          frame[i * 3 + 1] = y[i];
          frame[i * 3 + 2] = size[i] * (isDust(i) ? 0.5 + 0.45 * random(i + 9) : 1 - thin[i] * flight);
        }
        frames.push(frame);
      }
      const a = frames[index], b = frames[index + 1], f = at - index;
      for (let i = 0; i < a.length; i++) out[i] = a[i] + (b[i] - a[i]) * f;
      return a.length / 3;
    }
  };
}

const DOTS_VERTEX = /* glsl */`
  attribute vec3 dot3;         // x, y, size
  attribute float seed;
  uniform vec2 uRegion, uCenter;
  uniform vec3 uPointer;       // where the pointer is, and how far it pushes the liquid away
  uniform float uUnit, uZoom, uPixels;
  varying float vSeed, vSize;
  const float RADIUS = 0.30;
  void main() {
    vec2 xy = dot3.xy * uZoom;
    // Moves everything outwards while keeping its area, which opens a hole around the pointer.
    vec2 away = xy - uPointer.xy;
    float d = length(away) + 1e-4;
    float fall = exp(-d * d * 1.6);
    xy = uPointer.xy + away / d * mix(d, sqrt(d * d + uPointer.z * uPointer.z), fall);
    vec2 px = uCenter + vec2(1.0, -1.0) * xy * uUnit;
    gl_Position = vec4(px.x / uRegion.x * 2.0 - 1.0, 1.0 - px.y / uRegion.y * 2.0, 0.0, 1.0);
    gl_PointSize = 2.0 * RADIUS * uZoom * uUnit * uPixels;
    vSeed = seed;
    vSize = dot3.z;
  }
`;

// r = tight dot that forms the outline, g = wide dot that gives the body its bulge, b = folds.
const DOTS_FRAGMENT = /* glsl */`
  precision highp float;
  varying float vSeed, vSize;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d2 = dot(q, q);
    if (d2 > 1.0) discard;
    float wide = 1.0 - d2;
    // New liquid fades in at a fixed size: a very small dot would be a spike in the surface.
    float wideness = max(vSize, 0.5);
    float tight = max(1.0 - d2 / (0.27 * wideness * wideness), 0.0);
    float fold = max(1.0 - d2 / 0.55, 0.0);
    gl_FragColor = vec4(tight * tight * smoothstep(0.0, 0.5, vSize), wide * wide * vSize, fold * fold * vSeed * vSize, 1.0);
  }
`;

const METAL_FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uField;
  uniform sampler2D uPage;
  uniform vec2 uBuffer, uRegion, uCenter, uTexel;
  uniform float uUnit, uZoom, uChrome, uIris, uLight, uFolds, uOpacity;
  uniform float uScene, uRefraction, uClear, uBlue, uOrange, uPink;
  const float EDGE = 0.42;
  ${MERCURY}

  // Cubic filtering: the field is small, and plain filtering would show as facets in the reflections.
  vec3 field(vec2 uv) {
    vec2 at = uv / uTexel - 0.5;
    vec2 f = fract(at), i = at - f;
    vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
    vec2 w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
    vec2 w3 = f * f * f / 6.0;
    vec2 w2 = 1.0 - w0 - w1 - w3;
    vec2 g0 = w0 + w1, g1 = w2 + w3;
    vec2 a = (i - 0.5 + w1 / g0) * uTexel, b = (i + 1.5 + w3 / g1) * uTexel;
    return g0.y * (g0.x * texture2D(uField, a).rgb + g1.x * texture2D(uField, vec2(b.x, a.y)).rgb)
      + g1.y * (g0.x * texture2D(uField, vec2(a.x, b.y)).rgb + g1.x * texture2D(uField, b).rgb);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uBuffer;
    vec3 f = field(uv);
    if (f.r < EDGE * 0.4) discard;
    vec2 h = uTexel * 2.0;
    vec3 dx = field(uv + vec2(h.x, 0.0)) - field(uv - vec2(h.x, 0.0));
    vec3 dy = field(uv + vec2(0.0, h.y)) - field(uv - vec2(0.0, h.y));
    vec2 cell = 2.0 * h * uRegion / uUnit / uZoom;     // the same span in shader units
    mat3x2 slope = mat3x2(dx.r / cell.x, dy.r / cell.y, dx.g / cell.x, dy.g / cell.y, dx.b / cell.x, dy.b / cell.y);

    float inside = f.r - EDGE;
    float alpha = smoothstep(-0.5, 0.5, inside / (length(slope[0]) * uRegion.x / uBuffer.x / uUnit / uZoom + 1e-4));
    if (alpha <= 0.0) discard;

    // Height of the liquid: round at every border, bulging where there is more of it, folded inside.
    // The first term levels off away from the border, so a thick sheet does not turn into a cone.
    float deep = exp(-inside / 2.4);
    vec2 rise = 0.20 * deep / 2.4 * slope[0] / (2.0 * sqrt(max(1.0 - deep, 0.002)));
    rise += 0.16 * slope[1] / (f.g + 4.0);
    rise += 0.32 * uFolds * (slope[2] * f.g - f.b * slope[1]) / (f.g * f.g + 1.0);
    vec3 n = normalize(vec3(-rise, 1.0));
    vec2 xy = (vec2(uv.x, 1.0 - uv.y) * uRegion - uCenter) * vec2(1.0, -1.0) / uUnit;
    vec3 rgb = mercury(vec3(xy, 0.0), n, vec3(0.0, 0.0, -1.0)) * uLight;
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));
    alpha *= uOpacity;
    gl_FragColor = vec4(max(rgb, 0.0) * alpha, alpha);
  }
`;

/** Draws the liquid with the renderer of the glass. `shared` = the uniforms both materials use. */
export function createMercury(renderer, shared) {
  const dots = new THREE.BufferGeometry();
  const data = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3);
  data.setUsage(THREE.DynamicDrawUsage);
  dots.setAttribute('dot3', data);
  dots.setAttribute('position', data);
  dots.setAttribute('seed', new THREE.BufferAttribute(Float32Array.from({length: COUNT}, (_, i) => random(i + 40) - 0.5), 1));

  // Full precision keeps the reflections clean; half floats work everywhere but show a little grain.
  const precise = renderer.extensions.has('EXT_float_blend') && renderer.extensions.has('OES_texture_float_linear')
    && renderer.extensions.has('EXT_color_buffer_float');
  const target = new THREE.WebGLRenderTarget(8, 8, {type: precise ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false});
  const own = {
    uPointer: {value: new THREE.Vector3()}, uZoom: {value: 1}, uPixels: {value: FIELD_SCALE},
    uField: {value: target.texture}, uTexel: {value: new THREE.Vector2()},
    uFolds: {value: 1}, uOpacity: {value: 1}
  };
  const uniforms = {...shared, ...own};
  const flat = {depthTest: false, depthWrite: false, transparent: true};
  const dotsMaterial = new THREE.ShaderMaterial({
    ...flat, uniforms, vertexShader: DOTS_VERTEX, fragmentShader: DOTS_FRAGMENT,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor
  });
  const metalMaterial = new THREE.ShaderMaterial({
    ...flat, uniforms, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: METAL_FRAGMENT,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
  });
  const plane = new THREE.PlaneGeometry(2, 2);
  const points = new THREE.Points(dots, dotsMaterial);
  const sheet = new THREE.Mesh(plane, metalMaterial);
  points.frustumCulled = sheet.frustumCulled = false;
  const dotsScene = new THREE.Scene().add(points);
  const sheetScene = new THREE.Scene().add(sheet);
  const camera = new THREE.Camera();
  let simulation = null;
  let key = '';

  return {
    /** Resolves once both can be drawn without a stop. The dots go into the field, which asks for a program of its own. */
    compile() {
      renderer.setRenderTarget(target);
      const dotsReady = renderer.compileAsync(dotsScene, camera);
      renderer.setRenderTarget(null);
      return Promise.all([dotsReady, renderer.compileAsync(sheetScene, camera)]);
    },
    resize(width, height) {
      const w = Math.round(width * FIELD_SCALE), h = Math.round(height * FIELD_SCALE);
      target.setSize(w, h);
      own.uTexel.value.set(1 / w, 1 / h);
    },
    /** Draws over whatever is already on the canvas. */
    draw(t, s, {zoom, opacity, pointer, touch, top}) {
      // Only these settings change the movement; the others just change how it is drawn.
      const next = [s.fall, s.scatter, s.merge, s.flow, s.spread, s.stir, s.organic, s.neck, touch?.x, touch?.y, top.toFixed(2)].join();
      if (next !== key) {
        simulation = createSimulation(s, touch, top);
        key = next;
      }
      dots.setDrawRange(0, simulation.sample(t, data.array));
      data.needsUpdate = true;
      own.uZoom.value = zoom;
      own.uOpacity.value = opacity;
      own.uFolds.value = s.folds;
      own.uPointer.value.set(pointer.x, pointer.y, pointer.push);
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(dotsScene, camera);
      renderer.setRenderTarget(null);
      renderer.render(sheetScene, camera);
    },
    dispose() {
      dots.dispose(); plane.dispose(); dotsMaterial.dispose(); metalMaterial.dispose(); target.dispose();
    }
  };
}
