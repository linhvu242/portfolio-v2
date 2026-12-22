/*
 * The four shapes of the Process section. Every shape is made of the same four glass tiles, so one
 * can always flow into the next. Tile 0 is described here and the others are the same tile turned
 * by 90, 180 and 270 degrees around the axis of the group.
 *
 * A flat tile is given by the four corners of its front face as seen on screen (x right, y up, 1 =
 * half the height of the artwork), in the order apex, inner left, inner right, outer right.
 */
export const TILES = 4;
const DEG = Math.PI / 180;

// Order of the numbers that describe one tile. All of them are animated.
const POS = 0, TURN = 3, CORNERS = 6, BOW = 14, THICK = 18, MITRE = 19, BEND = 20;
const SIZE = 21;
const GROUP = 3;   // spin, tilt, drift

/* Rows of the matrix Rx * Ry * Rz. Its columns are the axes of the tile. */
function turn([rx, ry, rz]) {
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  return [
    c * e, -c * f, d,
    a * f + b * d * e, a * e - b * d * f, -b * c,
    b * f - a * d * e, b * e + a * d * f, a * c
  ];
}

const multiply = (m, n) => {
  const out = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out.push(m[r * 3] * n[c] + m[r * 3 + 1] * n[3 + c] + m[r * 3 + 2] * n[6 + c]);
  return out;
};

/* `scatter`: one [dx, dy, dz, rx, ry, rz] per tile, for a shape that is not perfectly regular. */
function flat({corners, turned, bow, thick, bend, spin, drift = 0, scatter}) {
  const angles = turned.map(value => value * DEG);
  const m = turn(angles);
  const middle = [0, 1].map(k => corners.reduce((sum, corner) => sum + corner[k], 0) / 4);
  const det = m[0] * m[4] - m[1] * m[3];
  // Undo the foreshortening of the tilt, so the tile covers exactly these corners on screen.
  const local = corners.flatMap(([x, y]) => {
    const dx = x - middle[0], dy = y - middle[1];
    return [(dx * m[4] - dy * m[1]) / det, (dy * m[0] - dx * m[3]) / det];
  });
  const front = [m[2], m[5], m[8]].map(value => value * thick);   // corners are on the front face
  const tile = [middle[0] - front[0], middle[1] - front[1], 0, ...angles, ...local, ...bow, thick, 0, bend];
  return {
    group: [spin * DEG, 0, drift],
    tiles: Array.from({length: TILES}, (_, i) => {
      const copy = [...tile];
      scatter?.[i].forEach((value, k) => { copy[k] += k < 3 ? value : value * DEG; });
      return copy;
    })
  };
}

function cube({half, height, thick, spin, tilt, bow}) {
  // A tile folded back by 90 degrees is a wall: its thickness points outwards.
  const tile = [0, half - thick, 0, -90 * DEG, 0, 0,
    -half, height, -half, -height, half, -height, half, height, 0, bow, 0, bow, thick, 1, 0];
  return {group: [spin * DEG, tilt * DEG, 0], tiles: Array.from({length: TILES}, () => [...tile])};
}

/*
 * The group also turns from step to step. Because the shapes repeat every 90 degrees this does not
 * change how they look at rest, but it gives every transition one common swirl.
 */
export const SHAPES = [
  // 01 Discover: loose pieces.
  flat({
    corners: [[-0.03, 1.06], [-0.22, 0.60], [0.29, 0.14], [0.575, 0.57]],
    turned: [10, 27, 0], bow: [0.03, 0.06, -0.02, -0.06], thick: 0.115, bend: 0.12, spin: 0, drift: 1,
    scatter: [[0, 0, 0.1, 0, 0, 0], [-0.02, 0, -0.05, -8, -14, 7], [0.02, 0.02, 0.05, -4, 6, -4], [0.03, 0.02, -0.05, 6, -12, 5]]
  }),
  // 02 Design: the pieces lean on each other.
  flat({
    corners: [[0.05, 1.01], [-0.135, 0.56], [0.375, 0.05], [0.93, 0.115]],
    turned: [8, 28, 0], bow: [0.05, 0.075, 0, -0.045], thick: 0.13, bend: 0.10, spin: -90
  }),
  // 03 Build: a precise volume.
  cube({half: 0.65, height: 0.51, thick: 0.08, spin: -135, tilt: -48.5, bow: -0.018}),
  // 04 Validation: everything interlocks.
  flat({
    corners: [[-0.025, 1.04], [-0.24, 0.625], [0.345, 0.04], [0.665, 0.33]],
    turned: [6, 27, 0], bow: [0, 0.03, 0, -0.025], thick: 0.13, bend: 0.06, spin: -180
  })
];

/*
 * Moves the tiles towards the chosen shape. Each number is a spring that follows a softened target,
 * so a transition starts and ends gently and can be redirected at any moment without a jump.
 */
export function createMotion(first = 0) {
  const flatten = shape => [...shape.group, ...shape.tiles.flat()];
  const goals = SHAPES.map(flatten);
  const count = goals[0].length;
  const value = Float64Array.from(goals[first]);
  const soft = Float64Array.from(goals[first]);
  const speed = new Float64Array(count);
  const wanted = new Int8Array(TILES + 1).fill(first);   // [group, ...tiles]
  let step = first, since = 10, time = 0, liquid = 0;

  const rotations = new Float32Array(TILES * 9);
  const positions = new Float32Array(TILES * 3);
  const corners = new Float32Array(TILES * 8);
  const bows = new Float32Array(TILES * 4);
  const forms = new Float32Array(TILES * 3);

  return {
    rotations, positions, corners, bows, forms,
    get step() { return step; },
    get liquid() { return liquid; },
    get time() { return time; },
    go(next, immediate = false) {
      if (next !== step) since = 0;
      step = next;
      if (!immediate) return;
      wanted.fill(next);
      value.set(goals[next]);
      soft.set(goals[next]);
      speed.fill(0);
      liquid = 0;
      since = 10;
    },
    tick(delta) {
      const steps = Math.max(1, Math.ceil(delta / 0.008));
      const dt = delta / steps;
      for (let n = 0; n < steps; n++) {
        time += dt;
        since += dt;
        wanted[0] = step;
        // The tiles leave one after the other.
        for (let i = 0; i < TILES; i++) if (since >= i * 0.075) wanted[i + 1] = step;
        let energy = 0;
        for (let k = 0; k < count; k++) {
          const owner = k < GROUP ? 0 : 1 + Math.floor((k - GROUP) / SIZE);
          soft[k] += (goals[wanted[owner]][k] - soft[k]) * (1 - Math.exp(-dt * 6.5));
          speed[k] += ((soft[k] - value[k]) * 58 - speed[k] * 12.6) * dt;
          value[k] += speed[k] * dt;
          energy += speed[k] * speed[k];
        }
        const melt = Math.min(1, Math.sqrt(energy) / 5);
        liquid += (melt - liquid) * (1 - Math.exp(-dt * (melt > liquid ? 9 : 5)));
      }
      if (liquid < 0.002) liquid = 0;
    },
    /* Fills the arrays for the shader. leanX and leanY turn the whole group, in radians. */
    pose(leanX, leanY, still) {
      const [spin, tilt, drift] = value;
      const view = multiply(turn([leanX, leanY, 0]), turn([tilt, 0, 0]));
      for (let i = 0; i < TILES; i++) {
        const t = value.subarray(GROUP + i * SIZE, GROUP + (i + 1) * SIZE);
        const wave = still ? 0 : drift;
        const phase = time * 0.9 + i * 1.7;
        const around = multiply(view, turn([0, 0, spin - i * 90 * DEG]));
        const angles = [t[TURN] + wave * 0.09 * Math.sin(phase), t[TURN + 1] + wave * 0.09 * Math.cos(phase * 0.8), t[TURN + 2] + wave * 0.04 * Math.sin(phase * 0.7)];
        const m = multiply(around, turn(angles));
        rotations.set(m, i * 9);   // rows here = columns for the shader: world -> tile
        const x = t[POS], y = t[POS + 1] + wave * 0.022 * Math.sin(phase * 1.1), z = t[POS + 2];
        for (let r = 0; r < 3; r++) positions[i * 3 + r] = around[r * 3] * x + around[r * 3 + 1] * y + around[r * 3 + 2] * z;
        corners.set(t.subarray(CORNERS, CORNERS + 8), i * 8);
        bows.set(t.subarray(BOW, BOW + 4), i * 4);
        forms.set([t[THICK], t[MITRE], t[BEND]], i * 3);
      }
    }
  };
}
