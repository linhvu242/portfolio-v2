/*
 * Floating Morph material. A signed distance field (metaballs -> cube) is ray marched with
 * parallel rays and shaded by three materials that hand over to each other:
 *
 *   mercury(): liquid metal, shared with the mercury of the opening.
 *   liquid():  dark iridescent glass - black body, window reflections, and light that disperses
 *              into colour bands wherever the shape is thick or folded.
 *   crystal(): cube of the same dark glass - wedges of white light with spectral borders, blue
 *              along the lower edges, magenta at the side, a red glow at the top.
 *
 * Touching the cube sends a wave out from the finger (uTouch) that turns it back into metal.
 */

import {LOBES} from './morphTimeline';

export const MORPH_VERTEX = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/*
 * Liquid mercury in the colours of the glass. Used by the ray marched body and by mercury.js.
 * The hard black and white of metal stays, but the body lets the page through and every light
 * has spectral borders. Needs the uniforms uPage, uRegion, uCenter, uUnit, uScene, uChrome, uIris,
 * uRefraction, uClear, uBlue, uOrange, uPink.
 */
export const MERCURY = /* glsl */`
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

  vec3 mercury(vec3 p, vec3 n, vec3 rd) {
    vec3 r = reflect(rd, n);
    float c = max(0.0, -dot(n, rd));
    vec3 rgb;
    // One pass per colour channel: light and page are bent a little differently for each.
    for (int k = 0; k < 3; k++) {
      float shift = float(k - 1) * 0.038 * uIris;
      float y = r.y - r.x * 0.16 + shift;
      // A broad light overhead and a thinner one below, with black between them.
      float light = smoothstep(0.30, 0.40, y) * smoothstep(0.80, 0.62, y);
      light *= 1.0 - 0.9 * smoothstep(0.24, 0.12, abs(r.x - 0.24 - r.y * 0.15 + shift));
      light += 0.75 * smoothstep(-0.62, -0.70, y) * smoothstep(-0.90, -0.80, y);
      light += 0.8 * smoothstep(0.10, 0.05, abs(r.x + 0.72 + shift)) * smoothstep(0.45, 0.2, abs(r.y + 0.05));
      vec2 bend = -n.xy * (0.26 + float(k - 1) * 0.035 * uIris) * uRefraction;
      rgb[k] = light * 1.5 + page(p.xy + bend, 0.5)[k] * uClear * 0.85 * smoothstep(0.15, 0.6, c);
    }

    // The same coloured lights as in the cube: blue below, magenta at the side, red at the top. They
    // hang in the room, so a piece only lights up while it passes one and stays black elsewhere.
    float drift = p.x * 2.1 + p.y * 1.3;
    vec3 glow = mix(vec3(0.25), vec3(0.05, 0.22, 0.56), uBlue) * smoothstep(0.35, 0.9, -r.y - r.x * 0.35) * (0.6 + 0.5 * sin(drift));
    glow += mix(vec3(0.2), vec3(0.66, 0.15, 0.46), uPink) * smoothstep(0.55, 0.95, r.x) * (0.5 + 0.5 * sin(drift * 0.8 + 1.4));
    glow += mix(vec3(0.2), vec3(0.80, 0.17, 0.07), uOrange) * smoothstep(0.72, 0.98, r.y) * (0.35 + 0.35 * sin(drift * 0.9 + 3.6));
    rgb += glow * min(uIris, 1.5);

    // Light from behind wraps into a thin line, with a dark line just inside it.
    float outline = smoothstep(0.40, 0.22, c) * smoothstep(0.02, 0.10, c);
    rgb *= 1.0 - 0.7 * smoothstep(0.54, 0.40, c) * smoothstep(0.22, 0.34, c);
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + c * 2.2 + p.y * 0.45 + p.x * 0.3));
    rgb += mix(vec3(1.0), film * 1.3, min(0.38 * uIris, 1.0)) * outline;
    return rgb * uChrome;
  }
`;

export const MORPH_FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uPage;     // premultiplied raster of the Hero under the glass
  uniform vec2 uBuffer;        // drawing buffer, px
  uniform vec2 uRegion;        // artboard, px
  uniform vec2 uCenter;        // glass centre, artboard px, y down
  uniform float uUnit;         // artboard px per world unit
  uniform mat3 uRotation;      // world -> cube
  uniform vec4 uBalls[${LOBES}];   // xyz, radius
  uniform int uCount;
  uniform float uNeck;         // how far balls reach for each other
  uniform float uTime, uGlass, uMorph, uRipple, uRound, uScene, uChrome, uIris;
  uniform float uRefraction, uDispersion, uFrost, uLight, uBlue, uOrange, uPink, uClear;   // uClear: how well the page shows through
  uniform float uSplit;        // how far the liquid pulls the colours of the page apart
  uniform float uCrystal, uSweep, uSweepAt;   // uCrystal: 0 = organic, 1 = precise cube

  uniform vec3 uHover;         // light at the mouse: xy from the middle of the glass, strength
  uniform vec4 uTouch;         // break: xy of the touch, radius of the wave, 1 while breaking

  const float HALF = 0.6;      // cube half edge
  const float INNER_IOR = 1.2;   // low enough that the far edges stay readable through the front
  const float BOUND = 1.25;

  // Balls this pixel can touch. Rays are parallel, so far-away droplets are skipped entirely.
  int gNear[${LOBES}];
  int gCount = 0;

  float map(vec3 p) {
    float d = 1e3;
    if (uMorph < 1.0) {
      for (int i = 0; i < gCount; i++) {
        vec4 b = uBalls[gNear[i]];
        vec3 q = p - b.xyz;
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
      float solid = smoothstep(0.0, 1.0, uMorph * 1.7 - height * 0.7);
      // Touched: the cube lets go around the finger first and the wave runs outwards.
      if (uTouch.w > 0.0) solid *= smoothstep(-0.30, 0.50, distance(p.xy, uTouch.xy) - uTouch.z + 0.35);
      d = uMorph >= 1.0 ? cube : mix(d, cube, solid);
    }
    if (uTouch.w > 0.0) {
      float wave = distance(p.xy, uTouch.xy) - uTouch.z;
      d += 0.035 * sin(wave * 13.0) * exp(-wave * wave * 9.0) * uTouch.w;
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

  ${MERCURY}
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

  // Colour held inside the dark glass. Everything falls off to black between the pools.
  vec3 pools(vec3 q, vec3 n) {
    vec3 silver = vec3(0.80, 0.86, 0.90);
    vec3 blue = mix(silver * 0.3, vec3(0.06, 0.19, 0.42), uBlue);
    vec3 ice = mix(silver * 0.6, vec3(0.66, 0.78, 0.95), uBlue);
    vec3 red = mix(silver * 0.3, vec3(0.86, 0.17, 0.07), uOrange);
    vec3 pink = mix(silver * 0.3, vec3(0.66, 0.17, 0.46), uPink);
    float side = 0.35 + 0.65 * abs(dot(n, normalize(vec3(0.62, 0.38, -0.68))));
    float under = 0.3 + 0.7 * abs(dot(n, normalize(vec3(-0.2, -0.8, -0.55))));
    // Blue light seeps in along the two lower edges and turns icy right at the border.
    vec2 low = vec2(dot(q.xy, vec2(-0.55, -0.835)), dot(q.xy, vec2(0.60, -0.80)));
    vec3 c = blue * 1.5 * (smoothstep(0.30, 0.86, low.x) + smoothstep(0.36, 0.90, low.y)) * under;
    c += ice * 1.0 * (smoothstep(0.62, 0.95, low.x) + 0.7 * smoothstep(0.68, 0.98, low.y));
    c += red * 1.15 * gauss(q, vec3(0.26, 0.56, -0.35), 0.21) * side;
    c += red * 0.45 * gauss(q, vec3(-0.36, 0.20, -0.7), 0.22);
    c += pink * 1.15 * smoothstep(0.50, 0.74, q.x - q.y * 0.10) * smoothstep(0.75, 0.25, abs(q.y + 0.02));
    c += pink * 0.75 * gauss(q, vec3(0.22, -0.36, -0.6), 0.23) * under;
    c += blue * 0.9 * gauss(q, vec3(-0.50, 0.42, -0.3), 0.26);
    return c;
  }

  // A wedge of white light crossing the block: \`a\` points across it, \`b\` along it. It gets wider by
  // \`grow\` along b, and each wavelength is moved sideways, so only its borders break into colour.
  float beam(vec2 q, vec2 a, float at, float width, float grow, float soft, float shift) {
    vec2 b = vec2(-a.y, a.x);
    float w = width + grow * dot(q, b);
    return smoothstep(w, w - soft, abs(dot(q, a) - at + shift)) * smoothstep(0.0, 0.05, w);
  }

  float beams(vec3 q, float shift) {
    float c = 1.05 * beam(q.xy, vec2(0.985, 0.17), -0.74, 0.115, -0.17, 0.035, shift * 1.2)
        * smoothstep(0.34, 0.05, q.y);
    c += 0.95 * beam(q.xy, vec2(0.96, -0.28), 0.70, 0.045, -0.10, 0.03, shift) * smoothstep(0.32, 0.02, q.y);
    c += 0.60 * beam(q.xy, vec2(0.80, -0.60), 0.52, 0.035, -0.10, 0.04, shift * 1.3) * smoothstep(-0.18, -0.42, q.y);
    c += 0.55 * beam(q.xy, vec2(0.52, 0.854), 0.36, 0.022, 0.05, 0.03, shift * 1.1) * smoothstep(0.10, 0.3, q.y);
    c += 0.50 * beam(q.xy, vec2(-0.62, 0.785), 0.44, 0.022, 0.03, 0.03, shift * 1.1) * smoothstep(0.12, 0.34, q.y);
    return c;
  }

  vec3 spectrum(float w) {
    return vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
  }

  vec3 crystal(vec3 p, vec3 n, vec3 rd) {
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    vec3 ghost = vec3(0.0), seen = vec3(0.0);
    vec2 through = vec2(0.0);
    vec3 start = p - n * 0.008;
    for (int i = 0; i < 6; i++) {
      float w = float(i) / 5.0;
      vec3 d = refract(rd, n, 1.0 / (INNER_IOR + (w - 0.5) * 0.12 * uDispersion));
      vec3 q = start + d * cross_glass(start, d);
      vec3 m = normalAt(q, 0.02);
      float e = edge(q);
      vec3 c = pools(q, m);
      // Far edges: a dark shoulder and a thin line, as in a solid polished block.
      c *= 1.0 - 0.7 * smoothstep(0.76, 0.9, e) * uCrystal;
      c += vec3(0.80, 0.86, 0.90) * 0.42 * smoothstep(0.91, 0.985, e) * uCrystal;
      // One faint internal reflection adds depth behind the first set of edges.
      if (i == 3) {
        vec3 r = reflect(d, m);
        vec3 s = q - m * 0.01;
        vec3 q2 = s + r * cross_glass(s, r);
        ghost = pools(q2, normalAt(q2, 0.02)) * 0.22 + 0.14 * smoothstep(0.9, 0.99, edge(q2)) * uCrystal;
      }
      // The page is read where red, green and blue leave the block, so the text bends and its
      // borders split. Halving the distance between them keeps it readable.
      if (i >= 2 && i <= 4) {
        vec2 exit = q.xy + d.xy * uRefraction * 0.35;
        if (i == 2) through = exit;
        seen[i - 2] = frosted(mix(through, exit, 0.5), uFrost)[i - 2] * (1.0 - 0.6 * smoothstep(0.88, 0.96, e) * uCrystal);
      }

      // Tracing is the costly part, so the beams get three finer wavelengths per traced path.
      for (int j = -1; j <= 1; j++) {
        float v = clamp(w + float(j) / 15.0, 0.0, 1.0);
        vec3 band = spectrum(v);
        sum += (c + beams(q, (v - 0.5) * 0.075 * uDispersion)) * band;
        weight += band;
      }
    }
    vec3 rgb = sum / weight + ghost;

    // Extra saturation and contrast keep the body black between the lights.
    rgb = max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.0 + 0.10 * uIris), 0.0);
    rgb *= smoothstep(-0.06, 0.40, max(rgb.r, max(rgb.g, rgb.b)));

    // The Hero text is plainly visible through the block; the lights stay on top of it.
    rgb += seen * uClear * (1.0 - 0.6 * min(max(rgb.r, max(rgb.g, rgb.b)), 1.0));

    // Front surface: each bevel is a black band holding thin white lines that split at their borders.
    vec3 r = reflect(rd, n);
    float bevel = smoothstep(0.88, 0.97, edge(p));
    rgb *= 1.0 - 0.8 * bevel;
    vec3 lines;
    for (int k = 0; k < 3; k++) {
      vec3 s = r + vec3(0.7, 0.5, 0.0) * float(k - 1) * 0.10 * uDispersion;
      lines[k] = window(s, vec3(-0.75, 0.5, 0.35), vec2(0.26, 0.9), 0.09)
        + window(s, vec3(0.85, 0.35, 0.2), vec2(0.20, 0.9), 0.09)
        + window(s, vec3(0.1, -0.9, 0.3), vec2(0.8, 0.20), 0.09) * 0.8;
    }
    rgb += lines * bevel;
    // The outline catches light too: brightest at the top right and the bottom corner, as on polished glass.
    float outline = smoothstep(0.55, 0.25, -dot(n, rd)) * bevel;
    rgb += vec3(0.95, 0.97, 1.0) * outline * (0.25 + 0.75 * max(smoothstep(0.2, 0.9, dot(n.xy, vec2(0.6, 0.8))), smoothstep(0.5, 1.0, -n.y)));
    rgb += vec3(0.45, 0.55, 0.75) * 0.018 * (1.0 - bevel);
    return rgb;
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
      sum += (panels(e) + beams(q, (w - 0.5) * 0.22 * uIris) * 0.7) * band;
      weight += band;
    }
    vec3 rgb = sum / weight + pools(q, m) * 0.9 * uIris;
    // Dark glass: light gathers where the body bends and the flat centre stays almost black.
    rgb = max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.0 + 0.35 * uIris), 0.0);
    rgb *= smoothstep(-0.05, 0.36, max(rgb.r, max(rgb.g, rgb.b)));

    // The Hero text shows through the clear body, bent by it and split a little at the borders.
    vec2 way = (q.xy - p.xy + d.xy * 0.5) * uRefraction;
    vec3 seen = vec3(frosted(p.xy + way * (1.0 - uSplit * uIris), uFrost).r, frosted(p.xy + way, uFrost).g,
      frosted(p.xy + way * (1.0 + uSplit * uIris), uFrost).b);
    rgb += seen * uClear * smoothstep(0.1, 0.6, c);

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
    if (uTouch.w > 0.0) {
      front = (distance(p.xy, uTouch.xy) - uTouch.z) * 2.2;
      clear = smoothstep(-0.35, 0.35, front);
    }
    float solid = smoothstep(0.05, 0.75, uCrystal);
    vec3 rgb = vec3(0.0);
    if (clear < 1.0) rgb += mercury(p, n, rd) * (1.0 - clear);
    if (clear > 0.0 && solid < 1.0) rgb += liquid(p, n, rd) * clear * (1.0 - solid);
    if (solid > 0.0) rgb += crystal(p, n, rd) * clear * solid;
    vec3 fringe = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + front * 1.2));
    rgb += fringe * clear * (1.0 - clear) * 0.7 * uIris * (1.0 + dot(n, rd));

    // A single cold light passes through while the edges lock into place.
    float band = abs(p.x * 0.8 + p.y * 0.6 - uSweepAt);
    rgb += vec3(0.7, 0.88, 1.0) * uSweep * (0.10 + 0.9 * smoothstep(0.8, 0.97, edge(p))) * smoothstep(0.32, 0.0, band);

    // The glass catches a light held at the mouse, mostly along the edges that turn to it.
    vec2 to = uHover.xy - p.xy;
    vec3 glow = exp(-pow((vec3(length(to)) + vec3(-0.07, 0.0, 0.07)) / 0.6, vec3(2.0))) * uHover.z * solid * clear;
    glow *= 0.6 + 0.4 * dot(n.xy, to / (length(to) + 0.05));
    rgb += (rgb * 1.5 + vec3(0.07, 0.09, 0.12)) * glow;

    rgb *= uLight;
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));   // soft highlight shoulder
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0) * alpha, alpha);
  }
`;
