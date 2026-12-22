/*
 * Floating Morph material. A signed distance field (metaballs -> cube) is ray marched with
 * parallel rays and shaded by three materials that hand over to each other:
 *
 *   chrome():  liquid metal - soft boxes above, black below, a thin bright rim.
 *   liquid():  dark iridescent glass - clear body, window reflections, and light panels at the
 *              side that disperse into colour bands wherever the shape is thick or folded.
 *   crystal(): cube - every wavelength is traced to the back on its own path, so the far edges
 *              and the colour pools inside split into a real spectrum.
 */

import {MAX_BALLS} from './morphTimeline';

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
  uniform vec4 uBalls[${MAX_BALLS}];   // xyz, radius
  uniform int uCount;
  uniform float uNeck, uStretch;       // how far balls reach for each other; vertical stretch
  uniform float uTime, uGlass, uMorph, uRipple, uRound, uScene, uChrome, uIris;
  uniform float uRefraction, uDispersion, uFrost, uLight, uBlue, uOrange;
  uniform float uCrystal, uSweep, uSweepAt;   // uCrystal: 0 = organic, 1 = precise cube

  const float HALF = 0.6;      // cube half edge
  const float INNER_IOR = 1.2;   // low enough that the far edges stay readable through the front
  const float BOUND = 1.25;

  // Balls this pixel can touch. Rays are parallel, so far-away droplets are skipped entirely.
  int gNear[${MAX_BALLS}];
  int gCount = 0;

  float map(vec3 p) {
    float d = 1e3;
    if (uMorph < 1.0) {
      for (int i = 0; i < gCount; i++) {
        vec4 b = uBalls[gNear[i]];
        vec3 q = p - b.xyz;
        q.y /= uStretch;
        float e = length(q) - b.w;
        float h = max(uNeck - abs(d - e), 0.0) / uNeck;
        d = min(d, e) - h * h * uNeck * 0.25;
      }
    }
    if (uMorph > 0.0) {
      vec3 b = abs(uRotation * p) - (HALF - uRound);
      float cube = length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - uRound;
      // The cube grows upwards through the liquid instead of fading in everywhere at once.
      float height = clamp(p.y / 1.8 + 0.5, 0.0, 1.0);
      d = uMorph >= 1.0 ? cube : mix(d, cube, smoothstep(0.0, 1.0, uMorph * 1.7 - height * 0.7));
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

  vec3 chrome(vec3 p, vec3 n, vec3 rd) {
    vec3 r = reflect(rd, n);
    float c = max(0.0, -dot(n, rd));
    vec3 white = vec3(0.97, 0.98, 1.0);
    vec3 steel = vec3(0.30, 0.33, 0.42);

    // Studio: grey-blue sky fading to a hard black floor, one large and one narrow soft box.
    vec3 rgb = steel * 0.95 * smoothstep(-0.05, 0.75, r.y + r.x * 0.12);
    rgb += white * 1.05 * window(r, vec3(-0.46, 0.66, 0.60), vec2(0.60, 0.50), 0.24);
    rgb += white * 0.90 * window(r, vec3(0.80, 0.50, 0.34), vec2(0.30, 0.62), 0.16);
    rgb += steel * 0.35 * window(r, vec3(0.2, -0.85, 0.5), vec2(0.7, 0.10), 0.10);
    // Light from behind wraps into a thin line, with a dark line just inside it.
    float outline = smoothstep(0.40, 0.24, c) * smoothstep(0.02, 0.14, c);
    rgb *= 1.0 - 0.75 * smoothstep(0.52, 0.40, c) * smoothstep(0.24, 0.36, c);
    rgb += white * outline * (0.80 + 0.25 * n.y);
    return rgb * uChrome;
  }

  // Light strips around the dark set. Only rays bent far off axis reach them, and because each
  // strip has two borders the spectrum opens on both sides: blue-violet on one, yellow-red on the other.
  float strip(vec3 d, vec3 dir, float from, float to, float soft) {
    float k = dot(d, normalize(dir));
    return smoothstep(from - soft, from + soft, k) * smoothstep(to + soft, to - soft, k);
  }

  vec3 panels(vec3 d) {
    vec3 c = vec3(0.95, 0.96, 1.0) * strip(d, vec3(0.55, -0.80, -0.12), 0.74, 0.93, 0.08) * 0.85;
    c += vec3(0.80, 0.88, 1.0) * strip(d, vec3(-0.30, 0.94, -0.04), 0.80, 0.94, 0.07) * 0.8;
    c += vec3(1.0, 0.95, 0.88) * strip(d, vec3(-0.97, -0.20, -0.06), 0.84, 0.95, 0.05) * 0.7;
    c += vec3(1.0, 0.93, 0.84) * 0.8 * strip(d, vec3(0.94, 0.32, 0.02), 0.88, 0.97, 0.04);
    return c;
  }

  vec3 liquid(vec3 p, vec3 n, vec3 rd) {
    float c = max(0.0, -dot(n, rd));
    vec3 r = reflect(rd, n);
    vec3 d = refract(rd, n, 1.0 / 1.38);
    vec3 q = p - n * 0.01;
    q += d * cross_glass(q, d);
    vec3 m = normalAt(q, 0.03);

    // Total internal reflection sends the ray round once more: the source of the folded bands.
    if (1.38 * 1.38 * (1.0 - pow(dot(d, m), 2.0)) > 1.0) {
      d = reflect(d, m);
      q -= m * 0.012;
      q += d * cross_glass(q, d);
      m = normalAt(q, 0.03);
    }
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(41.3, 289.1))) * 4378.5) - 0.5;   // hides the steps between samples
    for (int i = 0; i < 9; i++) {
      float w = clamp((float(i) + jitter * 0.9) / 8.0, 0.0, 1.0);
      vec3 band = spectrum(w);
      vec3 e = refract(d, -m, 1.38 + (w - 0.5) * 0.24 * uIris);
      if (dot(e, e) < 0.01) e = normalize(d - m * dot(d, m) + m * 0.15);
      sum += panels(e) * band;
      weight += band;
    }
    // A trace of milky volume, so the clear body still reads as a solid form.
    vec3 rgb = sum / weight + vec3(0.10, 0.12, 0.16) * smoothstep(0.9, 0.2, c) * smoothstep(-0.9, 0.9, n.y - n.x * 0.5);
    rgb = max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.0 + 0.15 * uIris), 0.0);

    // The Hero text drifts through the clear body.
    rgb += frosted(p.xy + (q.xy - p.xy + d.xy * 0.5) * uRefraction, uFrost + 0.8) * 0.22 * smoothstep(0.1, 0.6, c);

    // A daylight window with bars, bent by the surface.
    vec3 facing = vec3(-0.50, 0.42, 0.75);
    vec3 sky = mix(vec3(0.95, 0.97, 1.0), vec3(0.45, 0.62, 0.86), smoothstep(-0.2, 0.7, r.y));
    vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), facing));
    float bars = smoothstep(0.012, 0.03, abs(abs(dot(r, u)) - 0.13));
    rgb += sky * window(r, facing, vec2(0.40, 0.17), 0.03) * bars * 0.80;

    // Thin film along the outline.
    float rim = pow(1.0 - c, 3.0);
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + c * 1.6 + p.y * 0.35 + p.x * 0.2 + uTime * 0.05));
    rgb += rim * mix(vec3(0.62), film, min(0.8 * uIris, 1.0)) * 0.55;
    return rgb;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy / uBuffer * uRegion;
    vec2 xy = (frag - vec2(uCenter.x, uRegion.y - uCenter.y)) / uUnit;

    for (int i = 0; i < uCount; i++) {
      vec4 b = uBalls[i];
      vec2 q = xy - b.xy;
      q.y /= uStretch;
      if (b.w > 0.001 && length(q) < b.w + uNeck + 0.05) gNear[gCount++] = i;
    }
    bool inCube = uMorph > 0.0 && dot(xy, xy) < BOUND * BOUND;
    if (gCount == 0 && !inCube) discard;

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

    // Rays inside the glass can travel to any part of the body.
    if (uGlass > 0.0) {
      gCount = uCount;
      for (int i = 0; i < uCount; i++) gNear[i] = i;
    }

    // Glass spreads across the metal from one side, with a colour fringe on the moving border.
    float front = uGlass * 3.4 - 1.7 - (p.x * 0.55 - p.y * 0.75);
    float clear = uGlass <= 0.0 ? 0.0 : uGlass >= 1.0 ? 1.0 : smoothstep(-0.35, 0.35, front);
    float solid = smoothstep(0.05, 0.75, uCrystal);
    vec3 rgb = vec3(0.0);
    if (clear < 1.0) rgb += chrome(p, n, rd) * (1.0 - clear);
    if (clear > 0.0 && solid < 1.0) rgb += liquid(p, n, rd) * clear * (1.0 - solid);
    if (solid > 0.0) rgb += crystal(p, n, rd) * solid;
    vec3 fringe = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + front * 1.2));
    rgb += fringe * clear * (1.0 - clear) * 0.7 * uIris * (1.0 + dot(n, rd));

    // A single cold light passes through while the edges lock into place.
    float band = abs(p.x * 0.8 + p.y * 0.6 - uSweepAt);
    rgb += vec3(0.7, 0.88, 1.0) * uSweep * (0.10 + 0.9 * smoothstep(0.8, 0.97, edge(p))) * smoothstep(0.32, 0.0, band);

    rgb *= uLight;
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));   // soft highlight shoulder
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0) * alpha, alpha);
  }
`;
