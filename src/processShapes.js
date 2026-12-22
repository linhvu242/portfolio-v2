/*
 * The four shapes of the Process section: three blocks of glass above each other,
 * of which each one is either a small cube or a wide slab. From step to step the
 * stack makes a quarter turn while the blocks grow or shrink. The blocks turn one after the other.
 *
 * Unit: half the width of a slab. Order everywhere: top, middle, bottom.
 */
export const BLOCKS = 3;
const DEG = Math.PI / 180;
const CUBE = 0.27, SLAB = 1;   // half widths
const HEIGHT = 0.25;           // half height of every block
const ROUND_CUBE = 0.045, ROUND_SLAB = 0.065;   // of the edges
const STEP = 0.64;             // from the middle of one block to the next
const VIEW = 42.3 * DEG;       // how far the camera looks down

export const SHAPES = [
  [CUBE, CUBE, SLAB],   // 01 Discover
  [CUBE, CUBE, CUBE],   // 02 Design
  [CUBE, SLAB, SLAB],   // 03 Build
  [SLAB, SLAB, SLAB]    // 04 Validation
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
  const widths = SHAPES[first].map(width => spring(width, 62, 13.2));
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
        wanted.fill({widths: SHAPES[next], turn: (45 + quarter * 90) * DEG});
      }
      if (!immediate) return;
      widths.forEach((s, i) => Object.assign(s, {at: SHAPES[next][i], soft: SHAPES[next][i], goal: SHAPES[next][i], speed: 0}));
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
            widths[i].goal = wanted[i].widths[i];
            turns[i].goal = wanted[i].turn;
            wanted[i] = null;
          }
          advance(widths[i], dt);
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
        const y = (1 - i) * (STEP + lift.at * 0.10) + breath;
        const m = multiply(view, aroundY(turns[i].at));
        rotations.set(m, i * 9);   // rows here = columns for the shader: view -> block
        for (let r = 0; r < 3; r++) positions[i * 3 + r] = up[r] * y;
        const width = widths[i].at, corner = width * Math.SQRT2;
        sizes.set([width, HEIGHT, width], i * 3);
        rounds[i] = ROUND_CUBE + (ROUND_SLAB - ROUND_CUBE) * (width - CUBE) / (SLAB - CUBE);
        reaches.set([corner, corner * Math.sin(VIEW) + HEIGHT * Math.cos(VIEW)], i * 2);
      }
      // Where light flares: the left corner of the middle block and the right corner of the lowest one.
      [[1, -1, 1], [2, 1, -1]].forEach(([i, side, top], k) => {
        let best = null;
        for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const c = [sx * sizes[i * 3], top * HEIGHT, sz * sizes[i * 3 + 2]];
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
