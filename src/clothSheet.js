/*
 * A sheet of cloth that hangs from its two upper corners, as points held together by threads (Verlet, position based).
 * The height of its frame is 1 and its width `aspect`; y goes up from the middle and z comes towards the viewer. It knows nothing of the page.
 */
const COLS = 36, ROWS = 28;
const STEP = 1 / 60;       // s of one step of the movement
const ROUNDS = 10;         // how often the threads are pulled straight in a step
const LONG = 0.95;         // its length, of the height of its frame
const DEEP = 0.22;         // how far from the wall it swings before it is held back
const EDGE = 0.22;         // how firmly its sides are kept under its nails, in line with the text below
export const EYE = 2.6;    // how far the eye is from it
const FOLD = 0.012;        // how deep it is folded before it first moves
export const GRID = {cols: COLS, rows: ROWS};

/** `turn` is any number: each sheet folds and moves in its own way. */
export function createSheet(aspect, turn = 0) {
  const count = (COLS + 1) * (ROWS + 1), at = (col, row) => row * (COLS + 1) + col;
  const now = new Float32Array(count * 3), before = new Float32Array(count * 3);
  const isPin = i => i === 0 || i === COLS;
  let clock = turn * 7, left = 0, loose = 0, wide = aspect;

  for (let row = 0; row <= ROWS; row++) for (let col = 0; col <= COLS; col++) {
    const i = at(col, row) * 3, u = col / COLS, v = row / ROWS;
    now[i] = (u - .5) * aspect;
    now[i + 1] = .5 - v;
    now[i + 2] = FOLD * (Math.sin(u * 9 + v * 2.2 + turn * 2) + .6 * Math.sin(u * 17 - v * 3 + 1 + turn)) * (.25 + v);
  }
  before.set(now);

  // Threads: along, down, across both ways, and longer ones that keep it from creasing. `soft`: how little of the way it gives back.
  const threads = [];
  for (let row = 0; row <= ROWS; row++) for (let col = 0; col <= COLS; col++) {
    if (col < COLS) threads.push([at(col, row), at(col + 1, row), 1, 0, 1, row]);
    if (row < ROWS) threads.push([at(col, row), at(col, row + 1), 0, 1, 1, row]);
    if (col < COLS && row < ROWS) {
      threads.push([at(col, row), at(col + 1, row + 1), 1, 1, .35, row]);
      threads.push([at(col + 1, row), at(col, row + 1), 1, 1, .35, row]);
    }
    if (col < COLS - 3) threads.push([at(col, row), at(col + 4, row), 4, 0, .16, row]);
    if (row < ROWS - 3) threads.push([at(col, row), at(col, row + 4), 0, 4, .16, row]);
  }
  const ends = new Uint16Array(threads.flatMap(([a, b]) => [a, b])), give = new Float32Array(threads.map(thread => thread[4]));
  const rest = new Float32Array(threads.length);
  let cut = '';
  const measure = slack => {
    const key = `${wide.toFixed(4)} ${slack}`;
    if (key === cut) return;
    cut = key;
    // Nearly tight along its top and wider further down, where it folds; a little short, as it sinks below its nails.
    threads.forEach(([, , over, down, , row], i) => { rest[i] = Math.hypot(over * wide * (1.001 + slack * row / ROWS) / COLS, down * LONG / ROWS); });
  };

  const pull = () => {
    for (let t = 0; t < rest.length; t++) {
      const a = ends[2 * t], b = ends[2 * t + 1], i = a * 3, j = b * 3;
      const x = now[j] - now[i], y = now[j + 1] - now[i + 1], z = now[j + 2] - now[i + 2];
      const long = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      const heldA = isPin(a), heldB = isPin(b);
      if (heldA && heldB) continue;
      const by = (long - rest[t]) / long * give[t], byA = heldA ? 0 : heldB ? by : by / 2, byB = by - byA;
      now[i] += x * byA; now[i + 1] += y * byA; now[i + 2] += z * byA;
      now[j] -= x * byB; now[j + 1] -= y * byB; now[j + 2] -= z * byB;
    }
  };

  /* `push`: {x, y, on} is the mouse on the sheet; `drag`: how far its nails moved since the last time, {x, y}. */
  const step = (settings, push, drag) => {
    clock += STEP;
    loose = Math.min(1, loose * .965 + Math.abs(drag.x) * 40);   // 1 while the row moves: the sides swing freely then
    const hold = EDGE * (1 - .8 * push.on) * (1 - .97 * loose);
    const {gravity, damping, wind, depth, radius} = settings, keep = 1 - damping, fall = gravity * STEP * STEP;
    for (let row = 0; row <= ROWS; row++) for (let col = 0; col <= COLS; col++) {
      const p = at(col, row);
      if (isPin(p)) continue;
      const i = p * 3, v = row / ROWS;
      // What hangs free stays behind when the nails move on.
      now[i] -= drag.x * v; before[i] -= drag.x * v;
      now[i + 1] -= drag.y * v; before[i + 1] -= drag.y * v;
      const x = now[i], y = now[i + 1], z = now[i + 2];
      const air = wind * STEP * STEP * (Math.sin(x * 4.1 + y * 1.7 - clock * 1.1) + .7 * Math.sin(x * 7.3 - y * 4.6 + clock * .77) + .5 * Math.sin(y * 6.1 + clock * 1.6));
      now[i] = x + (x - before[i]) * keep + air * .12;
      now[i + 1] = y + (y - before[i + 1]) * keep - fall;
      now[i + 2] = z + (z - before[i + 2]) * keep + air - z * (.0015 + .12 * Math.max(0, Math.abs(z) - DEEP));   // it hangs along a wall
      before[i] = x; before[i + 1] = y; before[i + 2] = z;
      if (push.on > .001) {
        const near = 1 - ((x - push.x) ** 2 + (y - push.y) ** 2) / (radius * radius);
        if (near > 0) now[i + 2] += (-depth - now[i + 2]) * near * near * push.on * .07;
      }
    }
    for (let round = 0; round < ROUNDS; round++) {
      pull();
      // As the eye sees them: what comes towards it looks further out. The mouse and the swing may still take them away.
      for (let row = 1; row <= ROWS; row++) for (const col of [0, COLS]) {
        const i = at(col, row) * 3, goal = (col ? .5 : -.5) * wide * (1 - now[i + 2] / EYE);
        now[i] += (goal - now[i]) * hold;
      }
    }
  };

  return {
    points: now,
    /** `aspect` may change from one time to the next: the picture grows and shrinks. */
    move(seconds, aspect, settings, push, drag) {
      if (aspect !== wide) {
        const by = aspect / wide;
        for (let i = 0; i < now.length; i += 3) { now[i] *= by; before[i] *= by; }
        wide = aspect;
      }
      measure(settings.slack);
      now[0] = before[0] = -wide / 2; now[COLS * 3] = before[COLS * 3] = wide / 2;
      now[1] = before[1] = now[COLS * 3 + 1] = before[COLS * 3 + 1] = .5;
      now[2] = before[2] = now[COLS * 3 + 2] = before[COLS * 3 + 2] = 0;
      left = Math.min(left + seconds, 3 * STEP);   // a slow computer sees it slower, not broken
      const steps = Math.floor(left / STEP);
      for (let i = 0; i < steps; i++) step(settings, push, {x: drag.x / steps, y: drag.y / steps});
      left -= steps * STEP;
      return steps > 0;
    }
  };
}
