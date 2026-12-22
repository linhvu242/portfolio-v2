/*
 * Floating Morph glass. A signed distance field (drop -> cube) is ray marched with parallel rays
 * and lit like glass in a dark-field photo studio: the body stays dark and clear, light collects
 * on the rims and edges.
 *
 *   water():   dewdrop - thin rim, one window reflection, a warm caustic opposite the light.
 *   crystal(): cube - every wavelength is traced to the back on its own path, so the far edges
 *              and the colour pools inside split into a real spectrum.
 */

export const MORPH_VERTEX = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const MORPH_FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uPage;     // premultiplied raster of the Hero under the glass
  uniform vec2 uBuffer;        // drawing buffer, px
  uniform vec2 uRegion;        // artboard, px
  uniform vec2 uCenter;        // glass centre, artboard px, y down
  uniform float uUnit;         // artboard px per world unit
  uniform mat3 uRotation;      // world -> cube
  uniform float uTime, uMorph, uStretch, uTaper, uRipple, uRound, uScene;
  uniform float uRefraction, uDispersion, uFrost, uLight, uDawn, uBlue, uOrange;
  uniform float uCrystal, uSweep, uSweepAt;   // 0 = organic water, 1 = precise crystal

  const float HALF = 0.6;      // cube half edge
  const float RADIUS = 0.73;   // drop radius: about the same volume as the cube
  const float INNER_IOR = 1.2;   // low enough that the far edges stay readable through the front
  const float BOUND = 1.25;

  float map(vec3 p) {
    float grow = 1.0 + uStretch;
    vec3 q = p;
    q.y /= grow;
    q.xz *= sqrt(grow) * (1.0 + uTaper * smoothstep(-0.5, 0.9, q.y));
    float d = (length(q) - RADIUS) / max(1.0, sqrt(grow) * (1.0 + uTaper));
    if (uMorph > 0.0) {
      vec3 b = abs(uRotation * p) - (HALF - uRound);
      float cube = length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - uRound;
      // The cube grows upwards through the drop instead of fading in everywhere at once.
      float height = clamp(p.y / 1.8 + 0.5, 0.0, 1.0);
      d = mix(d, cube, smoothstep(0.0, 1.0, uMorph * 1.7 - height * 0.7));
    }
    if (uRipple > 0.0001) {
      d += uRipple * sin(p.x * 3.1 + uTime * 1.9) * sin(p.y * 3.4 - uTime * 1.5) * sin(p.z * 2.8 + uTime * 1.2 + 1.0);
    }
    return d;
  }

  // A wider h averages the surface, which keeps the inner edges soft instead of noisy.
  vec3 normalAt(vec3 p, float h) {
    const vec2 k = vec2(1.0, -1.0);
    return normalize(k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h)
      + k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h));
  }

  float gauss(vec3 p, vec3 c, float s) { vec3 v = p - c; return exp(-dot(v, v) / (s * s)); }

  // Soft-edged rectangular light, seen in direction d.
  float window(vec3 d, vec3 dir, vec2 size, float soft) {
    vec3 f = normalize(dir);
    float facing = dot(d, f);
    if (facing <= 0.0) return 0.0;
    vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), f));
    vec2 q = abs(vec2(dot(d, u), dot(d, cross(f, u))) / facing) - size;
    return smoothstep(soft, -soft, max(q.x, q.y));
  }

  vec3 page(vec2 xy, float blur) {
    vec2 px = uCenter + vec2(1.0, -1.0) * xy * uUnit;
    vec2 uv = vec2(px.x, uRegion.y - px.y) / uRegion;
    vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
    return textureLod(uPage, uv, blur).rgb * inside.x * inside.y * uScene;
  }

  // A mip level looks blocky when enlarged; four taps half a texel apart smooth it out.
  vec3 frosted(vec2 xy, float lod) {
    float h = 0.6 * exp2(lod) * uRegion.x / float(textureSize(uPage, 0).x) / uUnit;
    return 0.25 * (page(xy + vec2(h, h), lod) + page(xy + vec2(-h, h), lod)
      + page(xy + vec2(h, -h), lod) + page(xy - vec2(h, h), lod));
  }

  // Distance along the ray to the far side of the glass.
  float cross_glass(vec3 q, vec3 d) {
    float s = 0.02;
    for (int i = 0; i < 26; i++) {
      float h = -map(q + d * s);
      if (h < 0.0015) break;
      s += max(h * 0.9, 0.004);
      if (s > 3.0) break;
    }
    return s;
  }

  // How close a surface point is to an edge of the cube: 0 on a face, 1 on the edge itself.
  float edge(vec3 p) {
    vec3 a = abs(uRotation * p) / HALF;
    return max(min(a.x, a.y), min(max(a.x, a.y), a.z));
  }

  // Pools of light held inside the cube. Each falls off to black, so faces read as gradients.
  vec3 pools(vec3 q, vec3 n) {
    vec3 silver = vec3(0.80, 0.86, 0.90);
    vec3 steel = mix(silver * 0.6, vec3(0.20, 0.41, 0.64), uBlue);
    vec3 azure = mix(silver * 0.4, vec3(0.09, 0.40, 0.80), uBlue);
    vec3 orange = mix(silver * 0.5, vec3(1.0, 0.27, 0.05), uOrange);
    vec3 amber = mix(silver * 0.7, vec3(1.0, 0.66, 0.36), uOrange);
    float side = 0.35 + 0.65 * abs(dot(n, normalize(vec3(0.62, 0.38, -0.68))));
    float under = 0.3 + 0.7 * abs(dot(n, normalize(vec3(-0.2, -0.8, -0.55))));
    vec3 c = steel * 1.35 * gauss(q, vec3(0.62, 0.72, -0.15), 0.72) * side;
    c += azure * 0.8 * gauss(q, vec3(-0.22, -0.18, -0.95), 0.34) * under;
    c += orange * 1.1 * gauss(q, vec3(0.26, -0.42, -0.62), 0.44) * under;
    c += amber * 0.55 * gauss(q, vec3(0.34, -0.52, -0.55), 0.22) * under;   // hot core, so the orange is not one flat tone
    c += amber * 1.0 * gauss(q, vec3(0.42, -0.98, 0.1), 0.44) * under;
    c += silver * 0.85 * gauss(q, vec3(-0.78, -0.5, 0.0), 0.46) * side;
    c += orange * 0.7 * gauss(q, vec3(-0.55, 0.78, 0.05), 0.24);
    return c;
  }

  vec3 spectrum(float w) {
    return vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
  }

  vec3 crystal(vec3 p, vec3 n, vec3 rd) {
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    vec3 ghost = vec3(0.0);
    vec3 start = p - n * 0.008;
    for (int i = 0; i < 6; i++) {
      float w = float(i) / 5.0;
      vec3 d = refract(rd, n, 1.0 / (INNER_IOR + (w - 0.5) * 0.12 * uDispersion));
      vec3 q = start + d * cross_glass(start, d);
      vec3 m = normalAt(q, 0.02);
      float e = edge(q);
      vec3 c = pools(q, m);
      // Far edges: a soft bright line with a darker shoulder, as in a solid polished block.
      c *= 1.0 - 0.55 * smoothstep(0.72, 0.9, e) * uCrystal;
      c += vec3(0.80, 0.86, 0.90) * 0.62 * smoothstep(0.86, 0.985, e) * uCrystal;
      // One faint internal reflection adds depth behind the first set of edges.
      if (i == 3) {
        vec3 r = reflect(d, m);
        vec3 s = q - m * 0.01;
        vec3 q2 = s + r * cross_glass(s, r);
        ghost = pools(q2, normalAt(q2, 0.02)) * 0.28 + 0.22 * smoothstep(0.86, 0.99, edge(q2)) * uCrystal;
      }
      vec3 band = spectrum(w);
      sum += c * band;
      weight += band;
    }
    vec3 rgb = sum / weight + ghost;

    // A little extra saturation and contrast keeps the darks deep between the pools of light.
    rgb = max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.22), 0.0);
    rgb *= smoothstep(-0.12, 0.42, max(rgb.r, max(rgb.g, rgb.b)));

    // The Hero text stays a quiet, frosted presence: it must not compete with the light.
    vec3 mid = refract(rd, n, 1.0 / INNER_IOR);
    rgb += frosted(p.xy + mid.xy * uRefraction * 1.5, uFrost + 0.6) * 0.17 * (1.0 - smoothstep(0.8, 0.95, edge(p)));

    // Front surface: strip lights catch the bevels, the faces only pick up a faint sheen.
    vec3 r = reflect(rd, n);
    float bevel = smoothstep(0.88, 0.97, edge(p));
    float lines = window(r, vec3(-0.75, 0.5, 0.35), vec2(0.30, 0.9), 0.12)
      + window(r, vec3(0.85, 0.35, 0.2), vec2(0.22, 0.9), 0.12) * 0.9
      + window(r, vec3(0.1, -0.9, 0.3), vec2(0.8, 0.22), 0.12) * 0.7;
    rgb *= 1.0 - 0.45 * bevel;
    vec3 tint = mix(vec3(0.95, 0.98, 1.0), vec3(1.0, 0.82, 0.62), smoothstep(0.1, -0.8, p.y) * uOrange);
    rgb += tint * lines * bevel * 0.95;
    rgb += vec3(0.5, 0.62, 0.75) * 0.05 * smoothstep(-0.8, 0.9, p.y + p.x * 0.4) * (1.0 - bevel);
    return rgb;
  }

  vec3 water(vec3 p, vec3 n, vec3 rd) {
    float c = max(0.0, -dot(n, rd));
    vec3 cool = vec3(0.80, 0.88, 0.95);
    vec3 warm = mix(cool, vec3(1.0, 0.68, 0.38), min(uDawn, 1.0));
    vec3 r = reflect(rd, n);

    // The page, turned upside down and pinched towards the rim like a real drop.
    vec3 rgb = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      float w = float(i) / 2.0;
      float bend = 1.0 - (0.62 + (w - 0.5) * 0.08 * uDispersion) * uRefraction * 1.25 * (1.0 - 0.45 * c);
      vec3 mask = vec3(i == 0, i == 1, i == 2);
      rgb += frosted(p.xy * bend * 1.35, uFrost) * mask * 0.32 * smoothstep(0.05, 0.6, c);
    }

    // Warm caustic: light from the upper left is focused on the opposite wall of the drop.
    float focus = max(0.0, dot(n, normalize(vec3(0.46, -0.66, 0.42))));
    rgb += warm * (0.42 * pow(focus, 5.0) + 0.55 * pow(focus, 26.0)) * smoothstep(0.02, 0.45, c);
    rgb += cool * 0.10 * pow(max(0.0, dot(n, normalize(vec3(-0.5, 0.6, 0.5)))), 3.0);

    // Thin rim, strongest towards the lights, with a hint of thin-film colour.
    float rim = pow(1.0 - c, 3.2);
    float towards = 0.35 + 0.65 * smoothstep(-0.6, 0.9, dot(n.xy, normalize(vec2(-0.6, 0.8))));
    float away = smoothstep(0.1, 1.0, dot(n.xy, normalize(vec2(0.6, -0.8))));
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + c * 1.7 + p.y * 0.25));
    rgb += rim * (cool * towards + warm * away * 0.9) * 0.95;
    rgb += film * rim * (1.0 - rim) * 0.30 * (0.4 + uDispersion);

    // One tall window and its small counterpart, the highlight people recognise as wet.
    float glow = smoothstep(-0.1, 0.75, dot(n, normalize(vec3(-0.45, 0.7, 0.55))));
    rgb += cool * 0.85 * glow * window(r, vec3(-0.62, 0.62, 0.55), vec2(0.17, 0.5), 0.13);
    rgb += warm * 0.22 * window(r, vec3(0.75, -0.45, 0.35), vec2(0.07, 0.4), 0.14);
    return rgb;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy / uBuffer * uRegion;
    vec2 xy = (frag - vec2(uCenter.x, uRegion.y - uCenter.y)) / uUnit;
    float reach = BOUND * (1.0 + max(uStretch, 0.0));
    if (dot(xy, xy) > reach * reach) discard;

    float pixel = uRegion.x / uBuffer.x / uUnit;
    vec3 rd = vec3(0.0, 0.0, -1.0);
    vec3 ro = vec3(xy, BOUND);

    // March to the surface and keep the closest approach, which gives an anti-aliased rim.
    float z = 0.0, near = 1e3, nearZ = 0.0;
    for (int i = 0; i < 84; i++) {
      float d = map(ro + rd * z);
      if (d < near) { near = d; nearZ = z; }
      if (d < 0.0008 || z > 2.0 * BOUND) break;
      z += max(d * 0.75, 0.0008);
    }
    if (near > pixel * 1.2) discard;
    float alpha = 1.0 - smoothstep(0.0008, pixel * 1.2, near);

    vec3 p = ro + rd * nearZ;
    vec3 n = normalAt(p, 0.0025);
    if (dot(n, rd) > -0.02) n = normalize(n - rd * (dot(n, rd) + 0.02));

    float solid = smoothstep(0.05, 0.75, uCrystal);
    vec3 rgb = vec3(0.0);
    if (solid < 1.0) rgb += water(p, n, rd) * (1.0 - solid);
    if (solid > 0.0) rgb += crystal(p, n, rd) * solid;

    // A single cold light passes through while the edges lock into place.
    float band = abs(p.x * 0.8 + p.y * 0.6 - uSweepAt);
    rgb += vec3(0.7, 0.88, 1.0) * uSweep * (0.10 + 0.9 * smoothstep(0.8, 0.97, edge(p))) * smoothstep(0.32, 0.0, band);

    rgb *= uLight;
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));   // soft highlight shoulder
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0) * alpha, alpha);
  }
`;
