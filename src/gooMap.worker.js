/* Works out how far each point of a drawn title is from the outline of its letters, see gooText.js. Apart from the page, which goes on
   moving meanwhile. */

/** Squared distances to the nearest 0 of a line of `n` values (Felzenszwalb and Huttenlocher). */
function transform(grid, from, step, n, f, v, z) {
  for (let i = 0; i < n; i++) f[i] = grid[from + i * step];
  let k = 0;
  v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s;
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q; z[k] = s; z[k + 1] = Infinity;
  }
  for (let q = 0, i = 0; q < n; q++) {
    while (z[i + 1] < q) i++;
    grid[from + q * step] = f[v[i]] + (q - v[i]) ** 2;
  }
}

function distances(cover, wide, high) {
  const FAR = 1e10, size = wide * high, out = new Float32Array(size), into = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const a = cover[i * 4 + 3] / 255;
    out[i] = a === 1 ? 0 : a === 0 ? FAR : Math.max(0, .5 - a) ** 2;
    into[i] = a === 1 ? FAR : a === 0 ? 0 : Math.max(0, a - .5) ** 2;
  }
  const n = Math.max(wide, high), f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
  [out, into].forEach(grid => {
    for (let x = 0; x < wide; x++) transform(grid, x, wide, high, f, v, z);
    for (let y = 0; y < high; y++) transform(grid, y * wide, 1, wide, f, v, z);
  });
  return out.map((d, i) => Math.sqrt(d) - Math.sqrt(into[i]));
}

/** Three running means, close to a Gaussian. */
function soften(map, wide, high, radius) {
  let from = map.slice(), to = new Float32Array(map.length);
  const pass = (lines, n, line, step) => {
    for (let l = 0; l < lines; l++) {
      const start = l * line, at = i => from[start + Math.min(n - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < n; i++) { to[start + i * step] = sum / (2 * radius + 1); sum += at(i + radius + 1) - at(i - radius); }
    }
    [from, to] = [to, from];
  };
  for (let i = 0; i < 3; i++) { pass(high, wide, wide, 1); pass(wide, high, 1, wide); }
  return from;
}

self.onmessage = ({data: {id, cover, wide, high, zoom, radius}}) => {
  const sharp = distances(new Uint8ClampedArray(cover), wide, high), soft = soften(sharp, wide, high, radius);
  const map = new Float32Array(wide * high * 2);
  for (let i = 0; i < sharp.length; i++) { map[i * 2] = sharp[i] / zoom; map[i * 2 + 1] = soft[i] / zoom; }
  self.postMessage({id, map}, [map.buffer]);
};
