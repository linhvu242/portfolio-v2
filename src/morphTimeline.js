/*
 * Floating Morph timeline.
 *
 * Everything the shader needs is derived from one number, the time in seconds, so the
 * motion can be paused, scrubbed and replayed and always looks the same at a given time.
 *
 *   fall -> hover -> morph -> colour -> idle
 */

export const MORPH_DEFAULTS = {
  fall: 1.7, hover: 0.7, morph: 2.4, color: 2.2,
  stretch: 0.55, wobble: 0.5, float: 9, sway: 14, spin: 0,
  size: 1, round: 0.13,
  refraction: 0.8, dispersion: 0.55, frost: 2.2, light: 1,
  blue: 1, orange: 0.85,
  follow: 0.12, tilt: 9
};

export const MORPH_SCHEMA = [
  {group: 'Thời gian', items: [
    {k: 'fall', label: 'Rơi và giảm tốc', min: 0.6, max: 4, step: 0.05, unit: 's'},
    {k: 'hover', label: 'Lơ lửng', min: 0, max: 3, step: 0.05, unit: 's'},
    {k: 'morph', label: 'Morph thành khối', min: 0.6, max: 6, step: 0.05, unit: 's'},
    {k: 'color', label: 'Chuyển sắc', min: 0.3, max: 6, step: 0.05, unit: 's'}
  ]},
  {group: 'Chuyển động', items: [
    {k: 'stretch', label: 'Kéo dài giọt khi rơi', min: 0, max: 1.2, step: 0.01},
    {k: 'wobble', label: 'Độ rung của chất lỏng', min: 0, max: 1.5, step: 0.01},
    {k: 'float', label: 'Biên độ lơ lửng', min: 0, max: 30, step: 0.5, unit: 'px'},
    {k: 'sway', label: 'Đung đưa khi nghỉ', min: 0, max: 45, step: 0.5, unit: '°'},
    {k: 'spin', label: 'Xoay liên tục khi nghỉ', min: -40, max: 40, step: 0.5, unit: '°/s'},
    {k: 'follow', label: 'Di chuyển theo chuột', min: 0, max: 0.6, step: 0.01},
    {k: 'tilt', label: 'Nghiêng theo chuột', min: 0, max: 30, step: 0.5, unit: '°'}
  ]},
  {group: 'Hình khối', items: [
    {k: 'size', label: 'Kích thước', min: 0.5, max: 1.5, step: 0.01, unit: '×'},
    {k: 'round', label: 'Bo góc', min: 0.03, max: 0.4, step: 0.005}
  ]},
  {group: 'Chất liệu kính', items: [
    {k: 'refraction', label: 'Khúc xạ chữ phía sau', min: 0, max: 1.5, step: 0.01},
    {k: 'dispersion', label: 'Tách màu quang phổ', min: 0, max: 1.5, step: 0.01},
    {k: 'frost', label: 'Làm mờ chữ qua kính', min: 0, max: 5, step: 0.1},
    {k: 'light', label: 'Cường độ ánh sáng', min: 0.2, max: 2, step: 0.01},
    {k: 'blue', label: 'Sắc xanh', min: 0, max: 1.5, step: 0.01},
    {k: 'orange', label: 'Sắc cam', min: 0, max: 1.5, step: 0.01}
  ]}
];

const DEG = Math.PI / 180;
const clamp01 = v => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
// Zero velocity and zero acceleration at both ends, so the morph starts and lands softly.
const smoother = x => { const c = clamp01(x); return c * c * c * (c * (c * 6 - 15) + 10); };

// Damped spring: arrives fast, slows down, dips slightly below rest and floats back up.
const DECAY = 5.4;
const FREQ = 4.1;
const spring = x => 1 - Math.exp(-DECAY * x) * Math.cos(FREQ * x);
const springVelocity = x => Math.exp(-DECAY * x) * (DECAY * Math.cos(FREQ * x) + FREQ * Math.sin(FREQ * x));

export function phasesOf(s) {
  const hover = s.fall;
  const morph = hover + s.hover;
  const color = morph + s.morph;
  const idle = color + s.color * 0.65;
  return {
    marks: [
      {id: 'fall', label: 'Rơi', start: 0},
      {id: 'hover', label: 'Lơ lửng', start: hover},
      {id: 'morph', label: 'Morph', start: morph},
      {id: 'color', label: 'Chuyển sắc', start: color},
      {id: 'idle', label: 'Nghỉ', start: idle}
    ],
    hover, morph, color, idle,
    end: idle + 3
  };
}

/** `still` = reduced motion: the finished cube without spin, float or wobble. */
export function stateAt(t, s, {still = false} = {}) {
  const p = phasesOf(s);
  if (still) t = p.idle;

  const x = t / s.fall;
  const drop = spring(x);
  const speed = springVelocity(x) / DECAY;           // 1 at the start, ~0 at rest
  const m = smoother((t - p.morph) / s.morph);

  // Landing makes the drop ring like a liquid; the ringing dies out before the morph ends.
  const landed = Math.max(0, t - s.fall * 0.42);
  const ring = Math.exp(-landed * 1.5) * smooth(0, 0.25, landed) * (1 - m);
  const squash = still ? 0 : Math.sin(landed * 8.5) * ring * 0.16 * s.wobble;
  const melt = 4 * m * (1 - m);                       // peaks halfway through the morph
  const ripple = still ? 0 : s.wobble * (0.028 * (1 - m) * smooth(0, 0.6, landed) + 0.022 * melt);

  // The colour starts to bleed in during the last part of the morph: silver, blue, then orange.
  const colorStart = p.color - s.color * 0.35;
  const c = (t - colorStart) / s.color;

  // Idle: sway around the corner view of the original cube. Both motions ease in from rest.
  const after = Math.max(0, t - p.color);
  const spun = still ? 0 : s.spin * (after - (1 - Math.exp(-after)));

  const swayed = still ? 0 : s.sway * Math.sin(after * 0.45) * smooth(0, 3, after);

  return {
    drop,
    floatPx: still ? 0 : Math.sin((t - s.fall * 0.6) * 1.15) * s.float * smooth(s.fall * 0.6, s.fall + 1, t),
    stretch: Math.max(0, speed) * s.stretch + squash,
    taper: Math.max(0, speed) * s.stretch * 0.9,
    morph: m,
    ripple,
    yaw: (45 - (1 - m) * 110 + spun + swayed) * DEG,
    pitch: (-35.26 * (0.35 + 0.65 * m)) * DEG,
    blue: smooth(0, 0.6, c) * s.blue,
    orange: smooth(0.35, 1, c) * s.orange,
    // The page under the glass is revealed together with the real Hero text.
    scene: still ? 1 : smooth(1.95, 2.7, t)
  };
}
