/*
 * Floating Morph timeline.
 *
 * Concept: Nature -> Technology. A liquid-metal drop falls, bursts into droplets and pulls itself
 * back together, clears into iridescent glass that flows like a living thing, and finally
 * settles into a precise cube.
 *
 *   fall -> scatter -> merge -> flow (metal turns to glass) -> morph -> crystallise -> idle
 *
 * Touching the cube turns it back into metal droplets. The break ends exactly where "merge"
 * starts, so from there the same timeline builds the cube again.
 *
 * Everything the shader needs is derived from one number, the time in seconds, so the
 * motion can be paused, scrubbed and replayed and always looks the same at a given time.
 */

export const MORPH_DEFAULTS = {
  fall: 0.75, scatter: 0.95, merge: 1.05, flow: 1.7, morph: 1.4, color: 0.8, shatter: 1.1,
  drops: 15, spread: 1, neck: 1, stretch: 0.5, organic: 1,
  float: 10, sway: 14, spin: 0,
  size: 1, round: 0.055,
  chrome: 1, iris: 1,
  refraction: 0.8, dispersion: 1, frost: 2.4, light: 1, sweep: 1,
  blue: 1, orange: 1, pink: 1,
  follow: 0.12, tilt: 9
};

export const MORPH_SCHEMA = [
  {group: 'Thời gian', items: [
    {k: 'fall', label: 'Giọt rơi', min: 0.3, max: 3, step: 0.05, unit: 's'},
    {k: 'scatter', label: 'Vỡ thành nhiều giọt', min: 0.3, max: 3, step: 0.05, unit: 's'},
    {k: 'merge', label: 'Hút lại với nhau', min: 0.4, max: 3, step: 0.05, unit: 's'},
    {k: 'flow', label: 'Kính uốn lượn', min: 0.5, max: 6, step: 0.05, unit: 's'},
    {k: 'morph', label: 'Thành hình vuông', min: 0.5, max: 5, step: 0.05, unit: 's'},
    {k: 'color', label: 'Kết tinh và chuyển sắc', min: 0.3, max: 4, step: 0.05, unit: 's'},
    {k: 'shatter', label: 'Tách ra khi chạm', min: 0.5, max: 3, step: 0.05, unit: 's'}
  ]},
  {group: 'Giọt kim loại', items: [
    {k: 'drops', label: 'Số giọt nhỏ', min: 0, max: 15, step: 1},
    {k: 'spread', label: 'Độ tỏa rộng', min: 0.3, max: 1.4, step: 0.01, unit: '×'},
    {k: 'neck', label: 'Độ dính giữa các giọt', min: 0.3, max: 2, step: 0.01},
    {k: 'stretch', label: 'Kéo dài khi rơi', min: 0, max: 1.2, step: 0.01},
    {k: 'chrome', label: 'Độ sáng kim loại', min: 0.3, max: 1.6, step: 0.01}
  ]},
  {group: 'Kính uốn lượn', items: [
    {k: 'organic', label: 'Biên độ uốn lượn', min: 0, max: 1.6, step: 0.01},
    {k: 'iris', label: 'Sắc cầu vồng', min: 0, max: 1.6, step: 0.01}
  ]},
  {group: 'Khối lập phương', items: [
    {k: 'size', label: 'Kích thước', min: 0.5, max: 1.5, step: 0.01, unit: '×'},
    {k: 'round', label: 'Bo góc khi đã kết tinh', min: 0.02, max: 0.4, step: 0.005},
    {k: 'refraction', label: 'Khúc xạ chữ phía sau', min: 0, max: 1.5, step: 0.01},
    {k: 'dispersion', label: 'Tách màu quang phổ', min: 0, max: 1.5, step: 0.01},
    {k: 'frost', label: 'Làm mờ chữ qua kính', min: 0, max: 5, step: 0.1},
    {k: 'light', label: 'Cường độ ánh sáng', min: 0.2, max: 2, step: 0.01},
    {k: 'sweep', label: 'Vệt sáng lúc kết tinh', min: 0, max: 2, step: 0.01},
    {k: 'blue', label: 'Sắc xanh', min: 0, max: 1.5, step: 0.01},
    {k: 'orange', label: 'Sắc cam đỏ', min: 0, max: 1.5, step: 0.01},
    {k: 'pink', label: 'Sắc hồng tím', min: 0, max: 1.5, step: 0.01}
  ]},
  {group: 'Khi nghỉ', items: [
    {k: 'float', label: 'Biên độ lơ lửng', min: 0, max: 30, step: 0.5, unit: 'px'},
    {k: 'sway', label: 'Đung đưa', min: 0, max: 45, step: 0.5, unit: '°'},
    {k: 'spin', label: 'Xoay liên tục', min: -40, max: 40, step: 0.5, unit: '°/s'},
    {k: 'follow', label: 'Di chuyển theo chuột', min: 0, max: 0.6, step: 0.01},
    {k: 'tilt', label: 'Nghiêng theo chuột', min: 0, max: 30, step: 0.5, unit: '°'}
  ]}
];

const DEG = Math.PI / 180;
const SOFT_ROUND = 0.4;   // corner radius while the shape is still organic
const clamp01 = v => Math.min(1, Math.max(0, v));
const mix = (a, b, v) => a + (b - a) * v;
const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
// Zero velocity and zero acceleration at both ends, so the morph starts and lands softly.
const smoother = x => { const c = clamp01(x); return c * c * c * (c * (c * 6 - 15) + 10); };

export const LOBES = 5;
export const MAX_BALLS = LOBES + 15;

// Fixed layout: five lobes carry the body, the rest are satellites that get swallowed again.
// A few sit close to a lobe on purpose, so they stay joined by a neck.
// x, y = where the burst throws it (shader units), z = depth, r = radius while apart.
const BALLS = [
  {x: -0.62, y: -0.30, z: 0.10, r: 0.21}, {x: 0.66, y: 0.24, z: -0.12, r: 0.18},
  {x: 0.10, y: -0.66, z: 0.18, r: 0.15}, {x: -0.22, y: 0.52, z: -0.18, r: 0.13}, {x: 1.02, y: -0.44, z: 0.0, r: 0.12},
  {x: -1.30, y: 0.36, z: 0.1, r: 0.062}, {x: 1.46, y: 0.44, z: -0.2, r: 0.055}, {x: -1.02, y: -0.72, z: 0.2, r: 0.07},
  {x: 0.52, y: 0.78, z: 0.0, r: 0.048}, {x: 1.62, y: -0.26, z: 0.1, r: 0.06}, {x: -0.66, y: 0.86, z: -0.1, r: 0.042},
  {x: 0.30, y: -0.74, z: 0.16, r: 0.085}, {x: -1.72, y: -0.22, z: 0.0, r: 0.045}, {x: -0.30, y: -1.02, z: -0.1, r: 0.04},
  {x: 1.22, y: 0.86, z: 0.2, r: 0.036}, {x: -1.48, y: 0.84, z: 0.1, r: 0.034}, {x: 1.30, y: -0.90, z: -0.2, r: 0.042},
  {x: 0.86, y: 0.42, z: -0.1, r: 0.075}, {x: -0.86, y: -0.20, z: 0.1, r: 0.08}, {x: 1.94, y: 0.12, z: 0.0, r: 0.034}
];

export function phasesOf(s) {
  const scatter = s.fall;
  const merge = scatter + s.scatter;
  const flow = merge + s.merge;
  const morph = flow + s.flow;
  const color = morph + s.morph;
  const idle = color + s.color;
  return {
    marks: [
      {id: 'fall', label: 'Rơi', start: 0},
      {id: 'scatter', label: 'Vỡ', start: scatter},
      {id: 'merge', label: 'Hợp', start: merge},
      {id: 'flow', label: 'Uốn lượn', start: flow},
      {id: 'morph', label: 'Thành khối', start: morph},
      {id: 'color', label: 'Kết tinh', start: color},
      {id: 'idle', label: 'Nghỉ', start: idle}
    ],
    scatter, merge, flow, morph, color, idle,
    end: idle + 3
  };
}

/** Writes x, y, z, radius of every ball into `out` and returns how many are in use. */
function placeBalls(t, s, p, top, m, out, broken) {
  const gatherAll = smooth(p.merge + s.merge * 0.25, p.flow + 0.15, t);
  // Decelerating fall: the drop is already moving when it enters and slows into the burst.
  const f = clamp01(t / (s.fall + s.scatter * 0.35));
  const y0 = broken === null ? top * Math.pow(1 - f, 2.3) : 0;
  // Critically damped burst: droplets part slowly, stay joined by a neck, then let go.
  const since = Math.max(0, t - s.fall * 0.82) / s.scatter;
  const opened = x => 1 - Math.exp(-6.5 * x) * (1 + 6.5 * x);
  // After a touch the body has to melt first; `settled` makes both bursts end on the same value.
  const settled = opened(since);
  const burst = broken === null ? settled
    : mix(opened(Math.max(0, broken - 0.22) * 1.15), settled, smooth(0.7, 1, broken));
  // After the pieces collide the body rings, then its lobes keep orbiting each other.
  const hit = Math.max(0, t - p.flow + s.merge * 0.12);
  const ring = Math.exp(-hit * 2.6) * Math.sin(hit * 9) * 0.16 * smooth(0, 0.12, hit);
  const alive = broken === null ? s.organic * smooth(p.flow - s.merge * 0.3, p.flow + 0.5, t) * (1 - m) : 0;
  const count = gatherAll >= 1 ? LOBES : LOBES + Math.round(s.drops);

  for (let i = 0; i < count; i++) {
    const b = BALLS[i];
    const lobe = i < LOBES;
    // Near pieces arrive first. Each one starts slowly and is pulled in faster and faster.
    const reach = Math.min(1, Math.hypot(b.x, b.y) / 1.9);
    const start = p.merge + s.merge * 0.3 * reach;
    const g = Math.pow(smooth(start, start + s.merge * (lobe ? 0.72 : 0.62), t), 1.35);
    const away = burst * (1 - g) * s.spread;
    const turn = g * 1.1;                              // spiral in rather than fly straight
    const drift = 0.05 * away;
    let x = (b.x * Math.cos(turn) - b.y * Math.sin(turn)) * away + drift * Math.sin(t * 1.7 + i * 2.1);
    let y = (b.x * Math.sin(turn) + b.y * Math.cos(turn)) * away + drift * Math.cos(t * 1.4 + i * 1.3) + y0;
    let z = b.z * away;
    let r;
    if (lobe) {
      const a = i * 2.513;
      const w = t * 1.25;
      const amp = 0.36 * alive;
      x += amp * (Math.cos(a + w * 0.9) + 0.45 * Math.sin(w * 1.3 + i * 1.9)) + ring * Math.cos(a);
      y += amp * (Math.sin(a * 1.3 + w * 0.7) * 0.95 + 0.35 * Math.cos(w * 1.1 + i)) - ring * Math.sin(a);
      z += amp * 0.7 * Math.sin(a * 0.7 + w * 0.8);
      const apart = mix(broken === null ? 0.27 : 0.50, b.r, burst);
      const joined = mix(0.44, 0.50, m) * (1 + 0.16 * alive * Math.sin(w * 1.2 + i * 2.4));
      r = mix(apart, joined, gatherAll);
    } else {
      r = b.r * (1 - smooth(0.93, 1, g)) * smooth(0, 0.35, burst);
    }
    out[i * 4] = x;
    out[i * 4 + 1] = y;
    out[i * 4 + 2] = z;
    out[i * 4 + 3] = r;
  }
  return {count, neck: mix(broken === null ? 0.13 : mix(0.34, 0.13, burst), 0.34, gatherAll) * s.neck,
    speed: broken === null ? Math.pow(1 - f, 1.3) : 0};
}

/** The cube can be touched once its edges have formed. */
export const canBreak = (t, s) => t >= phasesOf(s).color + s.color * 0.5;
/** Where the timeline jumps to when the cube is touched. */
export const breakStart = s => phasesOf(s).merge - s.shatter;

/**
 * `touch` = {x, y, yaw, floatPx} of the touch that started this round, or null on the first one.
 * `still` = reduced motion: the finished cube without spin, float or flow.
 * `top` = distance from the resting point to just above the artboard, in shader units.
 */
export function stateAt(t, s, {still = false, top = 2.2, balls, touch = null}) {
  const p = phasesOf(s);
  if (still) t = p.idle;

  // 0..1 while the touched cube breaks apart, otherwise null.
  const broken = touch && t < p.merge ? clamp01((t - breakStart(s)) / s.shatter) : null;
  const m = smoother((t - p.morph) / s.morph);
  const body = placeBalls(t, s, p, top, m, balls, broken);
  if (broken !== null) {
    const grip = 1 - smooth(0.1, 0.9, broken);   // lets go of the pointer and of the idle float
    return {
      count: body.count, neck: body.neck, stretch: 1,
      floatPx: touch.floatPx * grip, grip,
      glass: 1, morph: broken < 0.6 ? 0.9999 : 0, ripple: 0, crystal: 1, round: s.round,
      touch: broken < 0.6 ? {x: touch.x, y: touch.y, radius: -0.25 + 3.4 * Math.pow(broken / 0.6, 1.5),
        on: smooth(0, 0.08, broken) * (1 - smooth(0.4, 0.6, broken))} : null,
      metal: broken >= 0.6,
      sweepAt: 0, sweep: 0, yaw: touch.yaw, pitch: -35.26 * DEG, roll: -10 * DEG,
      blue: s.blue, orange: s.orange, pink: s.pink, scene: 1
    };
  }

  // Technology arrives as one decisive move: edges tighten quickly, then settle without a bounce.
  const lead = s.morph * 0.3;
  const x = clamp01((t - p.color + lead) / (s.color + lead));
  const crystal = smooth(0, 1, 1 - Math.pow(1 - x, 2.2));
  const sweep = clamp01((t - p.color) / s.color);

  // Idle: sway around the corner view of the original cube. Both motions ease in from rest.
  const after = Math.max(0, t - p.color);
  const spun = still ? 0 : s.spin * (after - (1 - Math.exp(-after)));
  const swayed = still ? 0 : s.sway * Math.sin(after * 0.45) * smooth(0, 3, after);

  return {
    count: body.count,
    neck: body.neck,
    stretch: 1 + body.speed * s.stretch,
    floatPx: still ? 0 : Math.sin((t - p.merge) * 1.15) * s.float * smooth(p.merge, p.flow + 0.6, t),
    // Metal clears into glass right after the pieces have joined.
    grip: m, touch: null, metal: false,
    glass: smooth(p.flow - s.merge * 0.12, p.flow + s.flow * 0.55, t),
    morph: m,
    ripple: still ? 0 : 0.012 * s.organic * smooth(p.flow, p.flow + 0.6, t) * (1 - m),
    crystal,
    round: SOFT_ROUND + (s.round - SOFT_ROUND) * crystal,
    sweepAt: -1.3 + 2.6 * smooth(0, 1, sweep),
    sweep: still ? 0 : Math.sin(Math.PI * sweep) * s.sweep,
    yaw: (45 - (1 - m) * 80 + spun + swayed) * DEG,
    pitch: (-35.26 * (0.35 + 0.65 * m)) * DEG,
    roll: -10 * DEG * m,
    // The liquid already carries the colours of the finished cube.
    blue: s.blue, orange: s.orange, pink: s.pink,
    // The page under the glass is revealed together with the real Hero text.
    scene: still || touch ? 1 : smooth(1.95, 2.7, t)
  };
}
