/*
 * Floating Morph timeline.
 *
 * Concept: Nature -> Technology. A drop of mercury falls, wells up, splashes towards the four
 * corners and pulls itself back together. It clears into dark iridescent glass that flows like
 * a living thing, and finally settles into a precise cube.
 *
 *   fall -> scatter -> merge (mercury.js) -> flow (metal turns to glass) -> morph -> crystallise -> idle
 *
 * Touching the cube sends a wave through it that turns it back into metal. The wave ends exactly
 * where "scatter" starts, so from there the same timeline builds the cube again.
 *
 * Everything the shaders need is derived from one number, the time in seconds, so the
 * motion can be paused, scrubbed and replayed and always looks the same at a given time.
 */

export const MORPH_DEFAULTS = {
  fall: 0.45, scatter: 1.05, merge: 0.85, flow: 0.55, morph: 0.8, color: 0.5, shatter: 0.5,
  volume: 1.4, spread: 1, stir: 1, folds: 1, push: 0.3,
  neck: 1, organic: 1,
  float: 10, sway: 14, spin: 0,
  size: 1, round: 0.055,
  chrome: 1, iris: 1,
  refraction: 0.8, dispersion: 1, clear: 0.75, frost: 0.7, light: 1, sweep: 1,
  blue: 1, orange: 1, pink: 1,
  follow: 0.12, tilt: 9
};

export const MORPH_SCHEMA = [
  {group: 'Thời gian', items: [
    {k: 'fall', label: 'Giọt rơi', min: 0.3, max: 3, step: 0.05, unit: 's'},
    {k: 'scatter', label: 'Loang ra và xé', min: 0.5, max: 5, step: 0.05, unit: 's'},
    {k: 'merge', label: 'Hút lại với nhau', min: 0.7, max: 3, step: 0.05, unit: 's'},
    {k: 'flow', label: 'Kính uốn lượn', min: 0.2, max: 6, step: 0.05, unit: 's'},
    {k: 'morph', label: 'Thành hình vuông', min: 0.5, max: 5, step: 0.05, unit: 's'},
    {k: 'color', label: 'Kết tinh và chuyển sắc', min: 0.3, max: 4, step: 0.05, unit: 's'},
    {k: 'shatter', label: 'Tan thành thủy ngân khi chạm', min: 0.3, max: 2, step: 0.05, unit: 's'}
  ]},
  {group: 'Thủy ngân', items: [
    {k: 'volume', label: 'Độ lớn khi loang', min: 1, max: 2, step: 0.01, unit: '×'},
    {k: 'spread', label: 'Lực bắn về 4 góc', min: 0.2, max: 2, step: 0.01, unit: '×'},
    {k: 'stir', label: 'Độ khuấy và xé', min: 0, max: 2, step: 0.01},
    {k: 'folds', label: 'Nếp gợn trên mặt', min: 0, max: 2, step: 0.01},
    {k: 'push', label: 'Rẽ ra theo con trỏ', min: 0, max: 0.6, step: 0.01},
    {k: 'chrome', label: 'Độ sáng kim loại', min: 0.3, max: 1.6, step: 0.01}
  ]},
  {group: 'Kính uốn lượn', items: [
    {k: 'neck', label: 'Độ dính giữa các thùy', min: 0.3, max: 2, step: 0.01},
    {k: 'organic', label: 'Biên độ uốn lượn', min: 0, max: 1.6, step: 0.01},
    {k: 'iris', label: 'Sắc cầu vồng', min: 0, max: 1.6, step: 0.01}
  ]},
  {group: 'Khối lập phương', items: [
    {k: 'size', label: 'Kích thước', min: 0.5, max: 1.5, step: 0.01, unit: '×'},
    {k: 'round', label: 'Bo góc khi đã kết tinh', min: 0.02, max: 0.4, step: 0.005},
    {k: 'clear', label: 'Độ trong, nhìn thấy chữ', min: 0, max: 1, step: 0.01},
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

export const LOBES = 5;   // balls that carry the glass body

export const END_ZOOM = 1.2;    // size at which the mercury meets that body
const HANDOVER = 0.4;     // seconds in which the mercury hands over to the ray marched body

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
      {id: 'scatter', label: 'Loang', start: scatter},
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

/**
 * Writes x, y, z, radius of every lobe into `out`. The lobes never stop orbiting each other, so the
 * mercury (which gathers into this same shape) closes into a lopsided, living body, not into a ball.
 */
export function placeLobes(t, s, p, m, out) {
  // The impact of the last pieces runs through the body as a slowly fading wobble.
  const hit = Math.max(0, t - p.flow + s.merge * 0.45);
  const wobble = 0.13 * Math.exp(-hit * 1.5) * smooth(0, 0.3, hit) * s.organic;
  const grown = smooth(p.flow - HANDOVER, p.flow + s.flow * 0.6, t);
  const w = t * 1.25;
  const amp = 0.36 * s.organic * (1 - m);
  for (let i = 0; i < LOBES; i++) {
    const a = i * 2.513;
    const swing = wobble * Math.sin(hit * 7.5 + i * 1.7) * (1 - m);
    out[i * 4] = amp * (Math.cos(a + w * 0.9) + 0.45 * Math.sin(w * 1.3 + i * 1.9)) + swing * Math.cos(a);
    out[i * 4 + 1] = amp * (Math.sin(a * 1.3 + w * 0.7) * 0.95 + 0.35 * Math.cos(w * 1.1 + i)) + swing * Math.sin(a);
    out[i * 4 + 2] = amp * 0.7 * Math.sin(a * 0.7 + w * 0.8) * grown;
    out[i * 4 + 3] = mix(mix(0.34, 0.44, grown), 0.50, m) * (1 + 0.16 * s.organic * (1 - m) * Math.sin(w * 1.2 + i * 2.4));
  }
}

/** Before the splash there is only a small falling drop: nothing to hold yet. */
export const canHold = (t, s) => t >= phasesOf(s).scatter;
/** The cube can be touched once its edges have formed. */
export const canBreak = (t, s) => t >= phasesOf(s).color + s.color * 0.5;
/** Where the timeline jumps to when the cube is touched. */
export const breakStart = s => phasesOf(s).scatter - s.shatter;

/** How the mercury is drawn at time t: overall size and opacity, 0 while the glass body stands alone. */
function mercuryAt(t, s, p, broken) {
  const wave = broken === null ? 1 : smooth(0.86, 1, broken);
  return {
    opacity: wave * (1 - smooth(p.flow - HANDOVER, p.flow, t)),
    zoom: 1 + (END_ZOOM - 1) * smooth(p.scatter, p.flow - HANDOVER, t) + (s.volume - 1) * smooth(p.scatter, p.scatter + s.scatter * 0.7, t) * (1 - smooth(p.merge, p.flow - HANDOVER, t)),
    push: smooth(p.scatter, p.scatter + 0.3, t) * (1 - smooth(p.merge + s.merge * 0.3, p.flow - HANDOVER, t))
  };
}

/**
 * `touch` = {x, y, yaw, floatPx} of the touch that started this round, or null on the first one.
 * `still` = reduced motion: the finished cube without spin, float or flow.
 */
export function stateAt(t, s, {still = false, balls, touch = null}) {
  const p = phasesOf(s);
  if (still) t = p.idle;

  // 0..1 while the touched cube breaks apart, otherwise null.
  const broken = touch && t < p.scatter ? clamp01((t - breakStart(s)) / s.shatter) : null;
  const m = smoother((t - p.morph) / s.morph);
  placeLobes(t, s, p, m, balls);
  const mercury = mercuryAt(t, s, p, broken);
  const neck = 0.34 * s.neck;
  if (broken !== null) {
    const grip = 1 - smooth(0.1, 0.9, broken);   // lets go of the pointer and of the idle float
    return {
      neck, mercury,
      floatPx: touch.floatPx * grip, grip,
      glass: 1, morph: broken < 1 ? 0.9999 : 0, ripple: 0, crystal: 1, round: s.round,
      touch: broken < 1 ? {x: touch.x, y: touch.y, radius: -0.25 + 3.4 * Math.pow(broken, 1.5),
        on: smooth(0, 0.08, broken) * (1 - smooth(0.65, 1, broken))} : null,
      metal: broken >= 1,
      sweepAt: 0, sweep: 0, yaw: touch.yaw, pitch: -35.26 * DEG, roll: -10 * DEG,
      blue: s.blue, orange: s.orange, pink: s.pink, scene: 1
    };
  }

  // Technology arrives as one decisive move: edges tighten quickly, then settle without a bounce.
  const lead = s.morph * 0.5;
  const x = clamp01((t - p.color + lead) / (s.color + lead));
  const crystal = smooth(0, 1, 1 - Math.pow(1 - x, 2.2));
  const sweep = clamp01((t - p.color) / s.color);

  // Idle: sway around the corner view of the original cube. Both motions ease in from rest.
  const after = Math.max(0, t - p.color);
  const spun = still ? 0 : s.spin * (after - (1 - Math.exp(-after)));
  const swayed = still ? 0 : s.sway * Math.sin(after * 0.45) * smooth(0, 3, after);

  return {
    neck, mercury,
    floatPx: still ? 0 : Math.sin((t - p.merge) * 1.15) * s.float * smooth(p.merge, p.flow + 0.6, t),
    // Metal clears into glass right after the pieces have joined.
    grip: m, touch: null, metal: false,
    glass: smooth(p.flow, p.flow + s.flow * 0.55, t),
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
    scene: still || touch ? 1 : smooth(0.85, 1.25, t)
  };
}
