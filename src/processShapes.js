/*
 * The four shapes of the Process section: three blocks of glass above each other,
 * of which each one is either a small cube or a wide slab. From step to step the
 * stack makes a quarter turn while the blocks grow or shrink. The blocks turn one after the other.
 * At the last step the three become one cube, like the one of the Hero: the outer two sink into it.
 *
 * Unit: half the width of a slab. Order everywhere: top, middle, bottom.
 */
export const BLOCKS = 3;
const DEG = Math.PI / 180;
const CUBE = 0.27, SLAB = 1;   // half widths
const HEIGHT = 0.25;           // half height of every block
const ROUND_CUBE = 0.045, ROUND_SLAB = 0.065;   // of the edges
const STEP = 0.64;             // from the middle of one block to the next
const BOX = 0.74, ROUND_BOX = 0.07;   // half width of the one cube, and of its edges
const VIEW = 42.3 * DEG;       // how far the camera looks down

// Each block: half width, half height, height of its middle above the middle of the stack.
// Every shape is brought to about the same size on screen, and set so that its middle is the
// middle of the drawing: scale grows or shrinks the whole stack.
const stack = (widths, scale) => {
  // How far a block reaches above and below its middle on screen, turned corner first.
  const reach = width => (width * Math.SQRT2 * Math.sin(VIEW) + HEIGHT * Math.cos(VIEW)) / Math.cos(VIEW);
  const top = Math.max(...widths.map((width, i) => (1 - i) * STEP + reach(width)));
  const foot = Math.min(...widths.map((width, i) => (1 - i) * STEP - reach(width)));
  const middle = (top + foot) / 2;
  return widths.map((width, i) => [width * scale, HEIGHT * scale, ((1 - i) * STEP - middle) * scale]);
};
const NONE = [0, 0, 0];
export const SHAPES = [
  stack([CUBE, CUBE, SLAB], 0.92),    // 01 Discover
  stack([CUBE, CUBE, CUBE], 1.32),    // 02 Design
  stack([CUBE, SLAB, SLAB], 0.9),     // 03 Build
  [NONE, [BOX, BOX, 0], NONE]         // 04 Validation
];

const multiply = (m, n) => {
  const out = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out.push(m[r * 3] * n[c] + m[r * 3 + 1] * n[3 + c] + m[r * 3 + 2] * n[6 + c]);
  return out;
};
const aroundX = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
const aroundY = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];

/*
 * Moves the blocks towards the chosen shape. Width and turn are springs behind a softened target,
 * so a transition starts and ends gently and can be redirected at any moment without a jump.
 */
export function createMotion(first = 0) {
  const spring = (at, stiff, damp) => ({at, soft: at, goal: at, speed: 0, stiff, damp});
  const blocks = SHAPES[first].map(shape => shape.map(value => spring(value, 62, 13.2)));   // width, height, y
  const turns = SHAPES[first].map(() => spring(45 * DEG, 52, 12.6));
  const lift = {at: 0};
  const wanted = Array(BLOCKS).fill(null);
  let step = first, quarter = 0, since = 10, time = 0;

  const rotations = new Float32Array(BLOCKS * 9);
  const positions = new Float32Array(BLOCKS * 3);
  const sizes = new Float32Array(BLOCKS * 3);
  const glints = new Float32Array(2 * 3);
  const rounds = new Float32Array(BLOCKS);
  const reaches = new Float32Array(BLOCKS * 2);   // half width and half height on screen, turned corner first

  const advance = (s, dt) => {
    s.soft += (s.goal - s.soft) * (1 - Math.exp(-dt * 7));
    s.speed += ((s.soft - s.at) * s.stiff - s.speed * s.damp) * dt;
    s.at += s.speed * dt;
  };

  return {
    rotations, positions, sizes, rounds, reaches, glints,
    get step() { return step; },
    get time() { return time; },
    go(next, immediate = false) {
      if (next !== step) {
        // Forwards turns one way, backwards the other. After the last step it goes on forwards.
        const back = next < step && !(step === SHAPES.length - 1 && next === 0);
        quarter += back ? -1 : 1;
        step = next;
        since = 0;
        wanted.fill({shape: SHAPES[next], turn: (45 + quarter * 90) * DEG});
      }
      if (!immediate) return;
      blocks.forEach((block, i) => block.forEach((s, k) => Object.assign(s, {at: SHAPES[next][i][k], soft: SHAPES[next][i][k], goal: SHAPES[next][i][k], speed: 0})));
      turns.forEach(s => Object.assign(s, {at: 45 * DEG, soft: 45 * DEG, goal: 45 * DEG, speed: 0}));
      wanted.fill(null);
      quarter = 0;
      lift.at = 0;
      since = 10;
    },
    tick(delta) {
      const steps = Math.max(1, Math.ceil(delta / 0.008));
      const dt = delta / steps;
      for (let n = 0; n < steps; n++) {
        time += dt;
        since += dt;
        for (let i = 0; i < BLOCKS; i++) {
          if (wanted[i] && since >= i * 0.085) {
            blocks[i].forEach((s, k) => { s.goal = wanted[i].shape[i][k]; });
            turns[i].goal = wanted[i].turn;
            wanted[i] = null;
          }
          blocks[i].forEach(s => advance(s, dt));
          advance(turns[i], dt);
        }
        // Turning blocks move apart a little, so their corners never touch.
        const busy = Math.min(1, Math.max(...turns.map(s => Math.abs(s.speed))) / 2.6);
        lift.at += (busy - lift.at) * (1 - Math.exp(-dt * 7));
      }
    },
    /* Fills the arrays for the shader. leanX and leanY turn the whole stack, in radians. */
    pose(leanX, leanY, still) {
      const view = multiply(aroundX(VIEW + leanX), aroundY(leanY));
      const up = [view[1], view[4], view[7]];
      for (let i = 0; i < BLOCKS; i++) {
        const breath = still ? 0 : 0.012 * Math.sin(time * 1.1 + i * 1.9);
        const [width, height, middle] = blocks[i].map((s, k) => (k < 2 ? Math.max(0, s.at) : s.at));
        const y = middle + (1 - i) * lift.at * 0.10 + breath;
        const m = multiply(view, aroundY(turns[i].at));
        rotations.set(m, i * 9);   // rows here = columns for the shader: view -> block
        for (let r = 0; r < 3; r++) positions[i * 3 + r] = up[r] * y;
        const corner = width * Math.SQRT2;
        sizes.set([width, height, width], i * 3);
        // The edges get rounder as the block grows tall into the cube.
        const flat = ROUND_CUBE + (ROUND_SLAB - ROUND_CUBE) * (width - CUBE) / (SLAB - CUBE);
        const tall = Math.min(1, Math.max(0, (height - HEIGHT) / (BOX - HEIGHT)));
        rounds[i] = Math.max(1e-3, Math.min(flat + (ROUND_BOX - flat) * tall, 0.6 * Math.min(width, height)));
        reaches.set([corner, corner * Math.sin(VIEW) + height * Math.cos(VIEW)], i * 2);
      }
      // Where light flares: the left corner of the middle block and the right corner of the lowest one.
      [[1, -1, 1], [sizes[6] > 0.15 ? 2 : 1, 1, -1]].forEach(([i, side, top], k) => {
        let best = null;
        for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const c = [sx * sizes[i * 3], top * sizes[i * 3 + 1], sz * sizes[i * 3 + 2]];
          const at = [0, 1].map(r => positions[i * 3 + r] + rotations[i * 9 + r * 3] * c[0] + rotations[i * 9 + r * 3 + 1] * c[1] + rotations[i * 9 + r * 3 + 2] * c[2]);
          if (!best || at[0] * side > best[0] * side) best = at;
        }
        // Brightest when a corner points sideways, gone half way through a quarter turn.
        const facing = Math.pow(Math.abs(Math.sin(2 * (turns[i].at + leanY))), 6);
        glints.set([best[0], best[1], facing * (still ? 1 : 0.88 + 0.12 * Math.sin(time * 1.7 + k * 2))], k * 3);
      });
    }
  };
}
