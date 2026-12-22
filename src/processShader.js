/*
 * Glass blocks for the Process section, in the colours of the Hero cube: black clear glass, white
 * light that breaks into a spectrum at its borders, blue from below, magenta at the side and a red
 * glow at the top.
 *
 * The blocks are real boxes. Every ray is followed through them - refracted, reflected inside, out
 * again - once per wavelength, until it reaches one of the light panels that stand around the set.
 */
import {BLOCKS} from './processShapes';

export const PROCESS_VERTEX = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const PROCESS_FRAGMENT = /* glsl */`
  precision highp float;
  uniform vec2 uBuffer;               // drawing buffer, px
  uniform float uUnit;                // buffer px per unit
  uniform mat3 uTurn[${BLOCKS}];      // view -> block
  uniform vec3 uPlace[${BLOCKS}];
  uniform vec3 uSize[${BLOCKS}];      // half sizes
  uniform vec3 uGlint[2];             // xy, strength

  const float BEVEL = 0.020;
  const vec3 SPREAD = vec3(1.613, 0.952, 1.613);   // makes the eight wavelengths add up to white
  const vec3 WHITE = vec3(0.93, 0.96, 1.0);
  const vec3 BLUE = vec3(0.07, 0.24, 0.62);
  const vec3 PINK = vec3(0.74, 0.17, 0.52);
  const vec3 RED = vec3(0.95, 0.19, 0.07);

  struct Hit { float t; int id; vec3 n; float edge; };   // edge: distance to the nearest edge of the face

  // Light panel at c, facing the middle of the set. Rays reach it at different places, which gives the gradients.
  float panel(vec3 p, vec3 d, vec3 c, vec2 size, float soft) {
    vec3 f = normalize(c);
    float along = dot(d, f);
    if (along <= 0.02) return 0.0;
    vec3 q = p + d * (dot(c - p, f) / along) - c;
    vec3 u = normalize(cross(vec3(0.02, 1.0, 0.0), f));
    vec2 a = abs(vec2(dot(q, u), dot(q, cross(f, u)))) - size;
    return smoothstep(soft, -soft, a.x) * smoothstep(soft, -soft, a.y);
  }

  // Where a point of a block lies among the coloured lights. Small blocks reach for more of them,
  // so a cube is as rich in colour as a slab.
  vec3 among(vec3 p, int i) {
    return (p - uPlace[i]) * mix(1.0, 0.8 / uSize[i].x, 0.6) + uPlace[i] * 0.55;
  }

  vec3 room(vec3 p, vec3 d, float blur) {
    vec3 c = WHITE * 1.25 * panel(p, d, vec3(-3.0, 0.5, -0.5), vec2(0.42, 1.7), 0.10 + blur);
    c += WHITE * 1.15 * panel(p, d, vec3(2.9, -0.3, -1.1), vec2(0.30, 1.5), 0.08 + blur);
    c += WHITE * 0.85 * panel(p, d, vec3(-0.9, -1.9, -2.4), vec2(0.20, 1.5), 0.08 + blur);
    c += WHITE * 0.75 * panel(p, d, vec3(1.0, 2.7, -1.0), vec2(1.3, 0.22), 0.10 + blur);
    // Wide soft panels low at both sides fill the facets with grey gradients.
    c += WHITE * 0.55 * panel(p, d, vec3(-2.5, -1.1, -1.7), vec2(0.7, 0.9), 0.55 + blur);
    c += WHITE * 0.55 * panel(p, d, vec3(2.6, -1.2, -1.2), vec2(0.6, 0.9), 0.55 + blur);
    c += BLUE * 1.25 * panel(p, d, vec3(-1.4, -2.7, -0.6), vec2(1.6, 1.0), 0.9 + blur);
    c += BLUE * 0.90 * panel(p, d, vec3(-2.4, 1.1, -1.9), vec2(0.7, 0.8), 0.8 + blur);
    c += PINK * 1.15 * panel(p, d, vec3(2.2, -1.5, -1.7), vec2(0.7, 0.9), 0.7 + blur);
    c += RED * 1.20 * panel(p, d, vec3(1.3, 1.8, -2.2), vec2(0.6, 0.5), 0.6 + blur);
    return c;
  }

  // A wedge of white light crossing the set, as in the Hero cube. Each wavelength sits a little beside
  // the others, so only its borders break into colour.
  float beam(vec2 q, vec2 a, float at, float width, float grow, float soft, float shift) {
    float w = width + grow * dot(q, vec2(-a.y, a.x));
    return smoothstep(w, w - soft, abs(dot(q, a) - at + shift)) * smoothstep(0.0, 0.05, w);
  }

  float beams(vec3 p, float shift, float blur) {
    vec2 q = p.xy + vec2(0.25, -0.20) * p.z;
    float c = 1.00 * beam(q, vec2(0.93, 0.37), -0.80, 0.110, -0.10, 0.05 + blur, shift * 1.3) * smoothstep(0.55, -0.1, q.y);
    c += 0.95 * beam(q, vec2(0.90, -0.43), 0.92, 0.080, -0.06, 0.04 + blur, shift);
    c += 0.80 * beam(q, vec2(0.84, -0.54), 0.36, 0.045, -0.07, 0.05 + blur, shift * 1.4);
    c += 0.75 * beam(q, vec2(0.66, 0.75), 0.80, 0.060, 0.05, 0.04 + blur, shift * 1.1);
    c += 0.70 * beam(q, vec2(-0.74, 0.67), 0.16, 0.040, 0.05, 0.05 + blur, shift * 1.2);
    return c;
  }

  float gauss(vec2 p, vec2 c, float s) { vec2 v = p - c; return exp(-dot(v, v) / (s * s)); }

  // Colour held in the dark glass. Between the pools it is black.
  vec3 pools(vec3 p) {
    vec2 q = p.xy;
    vec3 c = BLUE * 1.1 * (smoothstep(0.15, 1.3, dot(q, vec2(-0.62, -0.78))) + 0.8 * smoothstep(0.35, 1.3, dot(q, vec2(0.50, -0.87))));
    c += RED * 0.80 * gauss(q, vec2(0.34, 0.72), 0.30) + RED * 0.45 * gauss(q, vec2(-0.55, 0.02), 0.26);
    c += PINK * 1.0 * gauss(q, vec2(0.95, -0.12), 0.38) + PINK * 0.55 * gauss(q, vec2(0.14, -0.86), 0.30);
    c += BLUE * 0.9 * gauss(q, vec2(-0.75, 0.42), 0.42);
    return c;
  }

  // Slabs test in the space of the block. inside: look for the way out instead of the way in.
  bool box(int i, vec3 ro, vec3 rd, bool inside, inout Hit hit) {
    vec3 size = uSize[i];
    vec3 o = uTurn[i] * (ro - uPlace[i]);
    vec3 d = uTurn[i] * rd;
    d += vec3(1e-5) * (step(vec3(0.0), d) * 2.0 - 1.0);
    vec3 a = -o / d, b = abs(size / d);
    vec3 enter = a - b, leave = a + b;
    float t0 = max(enter.x, max(enter.y, enter.z)), t1 = min(leave.x, min(leave.y, leave.z));
    if (t1 < t0 || t1 < 1e-4) return false;
    float t = inside ? t1 : t0;
    if (t < 1e-4 || t > hit.t) return false;
    vec3 p = o + d * t;
    vec3 face = inside ? step(leave, vec3(t1)) : step(vec3(t0), enter);
    vec3 away = size - abs(p) + face * 9.0;          // distance to the sides that border this face
    vec3 side = step(vec3(0.0), p) * 2.0 - 1.0;
    // Polished edges: the normal rolls over to the next face within the bevel.
    vec3 roll = 1.0 - smoothstep(0.0, BEVEL, away);
    vec3 n = normalize(side * (face + roll * roll * 0.9));
    hit.t = t;
    hit.id = i;
    hit.n = n * uTurn[i];
    hit.edge = min(away.x, min(away.y, away.z));
    return true;
  }

  Hit scene(vec3 ro, vec3 rd, int skip) {
    Hit hit = Hit(1e3, -1, vec3(0.0), 1.0);
    for (int i = 0; i < ${BLOCKS}; i++) if (i != skip) box(i, ro, rd, false, hit);
    return hit;
  }

  float fresnel(float c) { return 0.04 + 0.96 * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }

  // Fine light along a polished edge.
  float thread(float edge) { return exp(-edge * edge / 0.00011); }

  // Dark satin: the lights of the room, spread out wide over its faces.
  vec3 satin(vec3 p, vec3 n, vec3 rd, float edge) {
    vec3 r = reflect(rd, n);
    vec3 c = vec3(0.010, 0.011, 0.015), q = among(p, 1);
    float left = max(dot(n, vec3(-0.80, 0.05, 0.60)), 0.0), right = max(dot(n, vec3(0.86, -0.12, 0.50)), 0.0);
    // Each side brightens towards its outer end, silver first and then in colour.
    float a = smoothstep(0.35, -1.10, q.x + q.y * 0.35), b = smoothstep(0.10, 1.20, q.x - q.y * 0.3);
    c += left * left * (WHITE * 0.40 * a * a * a + BLUE * 0.34 * (0.15 + a));
    c += right * right * (WHITE * 0.15 * b * b * b + PINK * 0.36 * b * b + BLUE * 0.08);
    c += (pools(q) * 0.20 + vec3(beams(q, -0.035, 0.05), beams(q, 0.0, 0.05), beams(q, 0.035, 0.05)) * 0.36) * (0.35 + left + right);
    c += room(p, r, 0.9) * 0.14;
    c += WHITE * thread(edge) * (0.22 + 0.75 * left + 0.35 * right);
    return c;
  }

  // What a mirror sees of another block: enough detail for a reflection.
  vec3 glimpse(vec3 p, vec3 rd, Hit h) {
    if (h.id == 1) return satin(p, h.n, rd, h.edge);
    vec3 r = reflect(rd, h.n);
    return room(p, r, 0.5) * 0.35 + room(p, rd, 0.4) * 0.5 + WHITE * thread(h.edge) * 0.5;
  }

  vec3 mirrored(vec3 p, vec3 n, vec3 rd, int id, float blur) {
    vec3 r = reflect(rd, n);
    Hit h = scene(p + n * 1e-3, r, id);
    if (h.id < 0) return room(p, r, blur);
    return glimpse(p + r * h.t, r, h) * 2.2 * exp(-h.t * 0.9);
  }

  vec3 spectrum(float w) {
    return vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
  }

  // Follows one wavelength from the surface of a glass block to the lights.
  vec3 follow(vec3 p, vec3 n, vec3 rd, int id, float w) {
    float ior = 1.47 + (w - 0.5) * 0.11;
    vec3 c = vec3(0.0);
    float left = 1.0;
    int inside = id;
    vec3 d = refract(rd, n, 1.0 / ior);
    for (int i = 0; i < 9; i++) {
      Hit h = Hit(1e3, -1, vec3(0.0), 1.0);
      if (inside >= 0) {
        if (!box(inside, p, d, true, h)) break;
        p += d * h.t;
        c += WHITE * left * thread(h.edge) * 0.34;       // the far edges, seen through the glass
        vec3 q = among(p, inside);
        if (i < 3) c += left * (vec3(beams(q, (w - 0.5) * 0.085, 0.0)) * 0.62 + pools(q) * 0.40) * (0.35 + 0.65 * abs(h.n.x + h.n.z * 0.4));
        vec3 e = refract(d, -h.n, ior);
        if (dot(e, e) < 0.01) {                          // total reflection: stays inside
          d = reflect(d, h.n);
          p -= h.n * 1e-4;
          left *= 0.93;
        } else {
          left *= 1.0 - fresnel(dot(e, h.n));
          d = e;
          p += h.n * 1e-3;
          inside = -1;
        }
      } else {
        h = scene(p, d, -1);
        if (h.id < 0) return c + left * room(p, d, 0.0);
        p += d * h.t;
        if (h.id == 1) return c + left * satin(p, h.n, d, h.edge);
        c += WHITE * left * thread(h.edge) * 0.4;
        left *= 1.0 - fresnel(-dot(d, h.n));
        d = refract(d, h.n, 1.0 / ior);
        p -= h.n * 1e-3;
        inside = h.id;
      }
    }
    return c + left * room(p, d, 0.5) * 0.5;
  }

  void main() {
    vec2 centre = 0.5 * uBuffer;
    vec3 rd = vec3(0.0, 0.0, -1.0);   // all rays are parallel
    vec3 sum = vec3(0.0);
    float alpha = 0.0;

    // Four rays per pixel. Each carries two wavelengths, together they cover the spectrum.
    for (int s = 0; s < 4; s++) {
      vec2 jitter = vec2(s == 0 ? -0.125 : s == 1 ? 0.375 : s == 2 ? 0.125 : -0.375, float(s) * 0.25 - 0.375);
      vec3 ro = vec3((gl_FragCoord.xy + jitter - centre) / uUnit, 4.0);
      Hit h = scene(ro, rd, -1);
      if (h.id < 0) continue;
      alpha += 0.25;
      vec3 p = ro + rd * h.t;
      float facing = max(-dot(rd, h.n), 0.0);
      vec3 c;
      if (h.id == 1) {
        c = satin(p, h.n, rd, h.edge) + mirrored(p, h.n, rd, 1, 0.6) * (0.10 + 0.75 * fresnel(facing)) * 1.6;
      } else {
        vec3 light = vec3(0.0);
        for (int k = 0; k < 2; k++) {
          float w = (float(s) + float(k) * 4.0 + 0.5) / 8.0;
          vec3 band = spectrum(w);
          light += follow(p - h.n * 1e-3, h.n, rd, h.id, w) * band;
        }
        c = light * SPREAD;
        c += mirrored(p, h.n, rd, h.id, 0.5) * (fresnel(facing) + 0.05);
        // The nearest edges catch most light: more towards the lights at the left and the right.
        c += WHITE * thread(h.edge) * (0.38 + 0.45 * smoothstep(0.2, 0.9, abs(p.x)));
      }
      sum += c * 0.25;
    }

    // Flares where a corner throws the light straight at the camera.
    vec2 xy = (gl_FragCoord.xy - centre) / uUnit;
    for (int i = 0; i < 2; i++) {
      vec2 q = xy - uGlint[i].xy;
      vec2 axis = vec2(0.80, -0.60);
      float along = dot(q, axis), across = abs(dot(q, vec2(-axis.y, axis.x)));
      float ray = exp(-abs(along) / 0.13) * exp(-across / (0.006 + 0.03 * exp(-abs(along) / 0.05)));
      vec3 tint = mix(WHITE, 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + along * 2.2 + 0.1)), smoothstep(0.03, 0.25, abs(along)) * 0.8);
      sum += tint * ray * uGlint[i].z * 0.85;
    }

    float peak = max(sum.r, max(sum.g, sum.b));
    sum /= 1.0 + max(peak - 0.85, 0.0);
    sum += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(sum, 0.0), alpha);
  }
`;
