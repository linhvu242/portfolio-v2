/*
 * The four shapes of the Process section. Every shape is made of the same four glass tiles, so one
 * can always flow into the next. Tile 0 is described here and the others are the same tile turned
 * by 90, 180 and 270 degrees around the axis of the group, with small differences of its own.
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

/*
 * A flat shape, traced from the design. For each tile in the order top, right, bottom, left:
 * [apex, B, C, D, back, bow]. The corners are the outline of its front face in pixels of the tracing
 * (y down), `back` is how far the back face sits from it on screen, and `bow` how far each edge
 * bulges (AB, BC, CD, DA).
 */
const TRACE = 640;   // tracing pixels per world unit
export const EDGE = 0.012;   // how much lower the rim of the front face is than its middle

function flat({centre, slots, thick, bend = 0, spin, drift = 0}) {
  const depth = 2 * (thick - EDGE);
  const tiles = Array.from({length: TILES}, (_, i) => {
    const angle = spin * DEG - i * 90 * DEG;   // where the group puts this tile
    const [A, B, C, D, back, bow] = slots[(((i - spin / 90) % TILES) + TILES) % TILES];
    const unturn = (x, y) => [x * Math.cos(angle) + y * Math.sin(angle), y * Math.cos(angle) - x * Math.sin(angle)];
    const corners = [A, B, C, D].map(([x, y]) => unturn((x - centre[0]) / TRACE, (centre[1] - y) / TRACE));
    // The tile leans just enough to show its side as far as in the design.
    const [ex, ey] = unturn(back[0] / TRACE, -back[1] / TRACE);
    const ry = Math.asin(-ex / depth);
    const rx = Math.asin(ey / depth / Math.cos(ry));
    const m = turn([rx, ry, 0]);
    const middle = [0, 1].map(k => corners.reduce((sum, corner) => sum + corner[k], 0) / 4);
    const det = m[0] * m[4] - m[1] * m[3];
    // Undo the foreshortening, so the tile covers exactly these corners on screen.
    const local = corners.flatMap(([x, y]) => {
      const dx = x - middle[0], dy = y - middle[1];
      return [(dx * m[4] - dy * m[1]) / det, (dy * m[0] - dx * m[3]) / det];
    });
    return [middle[0] + ex / 2, middle[1] + ey / 2, 0, rx, ry, 0, ...local, ...bow, thick, 0, bend];
  });
  return {group: [spin * DEG, 0, drift], tiles};
}

/* `back`: depth of the two far walls. They are shorter, which opens the view through the cube as in the design. */
function cube({half, height, back, taper, thick, spin, tilt, bow}) {
  // A tile folded back by a little over 90 degrees is a wall: its thickness points outwards.
  const wall = depth => [0, half - thick - taper / 2, 0, (-90 - Math.atan(taper / height / 2) / DEG) * DEG, 0, 0,
    -half + taper * depth, 2 * height * depth - height, -half, -height, half, -height, half - taper * depth, 2 * height * depth - height, 0, bow, 0, bow, thick, 1, 0];
  return {group: [spin * DEG, tilt * DEG, 0], tiles: [wall(1), wall(1), wall(back), wall(back)]};
}

/*
 * The group also turns from step to step. Because the shapes repeat every 90 degrees this does not
 * change how they look at rest, but it gives every transition one common swirl.
 */
export const SHAPES = [
  // 01 Discover: loose pieces.
  flat({
    centre: [800, 765], thick: 0.13, spin: 0, drift: 1, slots: [
      [[785, 68], [680, 360], [1022, 652], [1180, 385], [-48, 28], [0.055, 0.055, -0.015, -0.05]],
      [[1510, 598], [1280, 550], [918, 888], [1200, 1030], [24, 58], [0.03, 0.065, 0, -0.05]],
      [[890, 1462], [985, 1155], [615, 852], [447, 1113], [40, -14], [0.045, 0.06, 0, -0.05]],
      [[50, 628], [230, 876], [688, 642], [485, 390], [2, 62], [-0.03, 0.04, -0.01, -0.005]]
    ]
  }),
  // 02 Design: the pieces lean on each other.
  flat({
    centre: [805, 748], thick: 0.14, spin: -90, slots: [
      [[840, 85], [716, 372], [1045, 705], [1352, 604], [-90, 20], [0.055, 0.055, 0, -0.05]],
      [[1455, 730], [1165, 642], [882, 975], [942, 1296], [-22, -64], [0.05, 0.05, 0, -0.03]],
      [[790, 1410], [893, 1125], [602, 812], [292, 922], [68, -24], [0.055, 0.05, 0, -0.03]],
      [[155, 770], [425, 850], [740, 598], [612, 318], [22, 64], [0.05, 0.05, 0, -0.01]]
    ]
  }),
  // 03 Build: a precise volume.
  cube({half: 0.624, height: 0.50, back: 0.52, taper: 0.03, thick: 0.078, spin: -135, tilt: -47.3, bow: -0.014}),
  // 04 Validation: everything interlocks.
  flat({
    centre: [790, 745], thick: 0.14, spin: -180, slots: [
      [[772, 75], [625, 335], [1035, 720], [1238, 545], [-100, 14], [0, 0.022, 0, -0.03]],
      [[1488, 708], [1268, 565], [852, 970], [1000, 1168], [-48, -12], [-0.01, 0.022, 0, -0.02]],
      [[770, 1418], [950, 1192], [600, 790], [345, 945], [38, -18], [0, 0.012, 0, -0.012]],
      [[180, 775], [385, 912], [755, 560], [612, 360], [-88, 0], [0, 0.018, -0.01, -0.015]]
    ]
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
        liquid += (melt - liquid) * (1 - Math.exp(-dt * (melt > liquid ? 9 : 7.5)));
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
