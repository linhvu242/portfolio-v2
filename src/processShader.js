/*
 * Glass for the Process shapes: the dark iridescent glass of the Hero cube, for four thin tiles.
 * The tiles are a signed distance field, so while they move (uLiquid) their edges soften and they
 * run into each other like the mercury of the Hero, then set again as polished glass.
 *
 * The coloured lights hang in the room. A tile lights up where it passes through one of them.
 */
import {TILES} from './processShapes';

export const PROCESS_VERTEX = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const PROCESS_FRAGMENT = /* glsl */`
  precision highp float;
  uniform vec2 uBuffer;                 // drawing buffer, px
  uniform float uUnit;                  // buffer px per world unit
  uniform float uTime, uLiquid;         // uLiquid: 0 = set glass, 1 = flowing
  uniform mat3 uTurn[${TILES}];         // world -> tile
  uniform vec3 uPlace[${TILES}];
  uniform vec4 uCorners[${TILES * 2}];  // apex + inner left, inner right + outer right
  uniform vec4 uBow[${TILES}];          // how far each edge bulges
  uniform vec3 uForm[${TILES}];         // half thickness, mitre, bend

  const float FAR = 1.6;
  int gNear[${TILES}];
  int gCount = 0;

  // Signed distance to one curved edge of a tile, in the plane of the tile.
  float side(vec2 p, vec2 a, vec2 b, float bow) {
    vec2 e = b - a;
    float size = length(e);
    e /= size;
    vec2 v = p - a;
    float t = clamp(dot(v, e) / size, -0.15, 1.15);
    float slope = 4.0 * bow / size * (1.0 - 2.0 * t);
    return (dot(v, vec2(e.y, -e.x)) - bow * 4.0 * t * (1.0 - t)) / sqrt(1.0 + slope * slope);
  }

  // Distances to the three pairs of faces of a tile: ends, long sides, front and back.
  vec3 faces(int i, vec3 p) {
    vec3 q = uTurn[i] * (p - uPlace[i]);
    vec3 form = uForm[i];
    q.z += form.z * (q.x * q.x + 0.6 * q.y * q.y - 0.09);
    vec4 ab = uCorners[i * 2], cd = uCorners[i * 2 + 1];
    vec4 bow = uBow[i];
    float ends = max(side(q.xy, ab.xy, ab.zw, bow.x), side(q.xy, cd.xy, cd.zw, bow.z));
    // The walls of the cube meet at 45 degrees and overlap a little, so light passes from one to the next.
    ends = (ends - form.y * (q.z - form.x + 0.014)) / sqrt(1.0 + form.y * form.y);
    float sides = max(side(q.xy, ab.zw, cd.xy, bow.y), side(q.xy, cd.zw, ab.xy, bow.w));
    return vec3(ends, sides, abs(q.z) - form.x);
  }

  float map(vec3 p) {
    float d = 1e3;
    float round_ = mix(0.014, 0.075, uLiquid);
    float neck = 0.30 * uLiquid;
    for (int n = 0; n < gCount; n++) {
      vec3 f = faces(gNear[n], p) + round_;
      float e = length(max(f, 0.0)) + min(max(f.x, max(f.y, f.z)), 0.0) - round_;
      float h = neck > 0.001 ? max(neck - abs(d - e), 0.0) / neck : 0.0;
      d = min(d, e) - h * h * neck * 0.25;
    }
    if (uLiquid > 0.0) d += 0.022 * uLiquid * sin(p.x * 5.1 + uTime * 2.3) * sin(p.y * 4.7 - uTime * 1.9) * sin(p.z * 4.3 + uTime * 1.6);
    return d;
  }

  vec3 normalAt(vec3 p, float h) {
    const vec2 k = vec2(1.0, -1.0);
    return normalize(k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h)
      + k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h));
  }

  // How far a surface point is from the nearest edge of its tile: 0 on the edge, negative on a face.
  float edge(vec3 p) {
    float best = 1e3, e = -1.0;
    for (int n = 0; n < gCount; n++) {
      vec3 f = faces(gNear[n], p);
      float d = max(f.x, max(f.y, f.z));
      if (d < best) { best = d; e = max(min(f.x, f.y), min(max(f.x, f.y), f.z)); }
    }
    return e;
  }

  float through(vec3 q, vec3 d) {
    float s = 0.015;
    for (int i = 0; i < 40; i++) {
      float h = -map(q + d * s);
      if (h < 0.001) break;
      s += max(h * 0.95, 0.006);
    }
    return s;
  }

  float window(vec3 d, vec3 dir, vec2 size, float soft) {
    vec3 f = normalize(dir);
    float facing = dot(d, f);
    if (facing <= 0.0) return 0.0;
    vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), f));
    vec2 q = abs(vec2(dot(d, u), dot(d, cross(f, u))) / facing) - size;
    return smoothstep(soft, -soft, max(q.x, q.y));
  }

  float gauss(vec2 p, vec2 c, float s) { vec2 v = p - c; return exp(-dot(v, v) / (s * s)); }

  // Same colours as in the Hero cube: blue from below, magenta at the side, a red glow at the top.
  vec3 pools(vec3 q, vec3 n) {
    float under = 0.35 + 0.65 * abs(dot(n, normalize(vec3(-0.2, -0.8, -0.55))));
    float beside = 0.35 + 0.65 * abs(dot(n, normalize(vec3(0.62, 0.38, -0.68))));
    vec3 c = vec3(0.06, 0.20, 0.48) * 1.5 * (smoothstep(0.10, 0.95, dot(q.xy, vec2(-0.55, -0.835))) + smoothstep(0.2, 0.95, dot(q.xy, vec2(0.60, -0.80)))) * under;
    c += vec3(0.62, 0.76, 0.98) * 0.7 * (smoothstep(0.55, 1.0, dot(q.xy, vec2(-0.75, -0.66))) + 0.7 * smoothstep(0.62, 1.0, dot(q.xy, vec2(0.45, -0.89))));
    c += vec3(0.88, 0.17, 0.07) * 1.1 * gauss(q.xy, vec2(0.20, 0.66), 0.26) * beside;
    c += vec3(0.88, 0.17, 0.07) * 0.4 * gauss(q.xy, vec2(-0.52, 0.10), 0.22);
    c += vec3(0.68, 0.16, 0.50) * 1.15 * gauss(q.xy, vec2(0.76, 0.02), 0.30) * beside;
    c += vec3(0.68, 0.16, 0.50) * 0.7 * gauss(q.xy, vec2(0.12, -0.60), 0.22) * under;
    c += vec3(0.06, 0.20, 0.48) * 1.1 * gauss(q.xy, vec2(-0.55, 0.45), 0.34);
    return c;
  }

  // A wedge of white light. Each wavelength is moved sideways, so its borders break into colour.
  float beam(vec2 q, vec2 a, float at, float width, float grow, float soft, float shift) {
    float w = width + grow * dot(q, vec2(-a.y, a.x));
    return smoothstep(w, w - soft, abs(dot(q, a) - at + shift)) * smoothstep(0.0, 0.05, w);
  }

  float beams(vec3 q, float shift) {
    // Depth moves the beams, so they slide over a tile when it turns.
    vec2 p = q.xy + vec2(0.35, -0.25) * q.z;
    float c = 0.95 * beam(p, vec2(0.93, 0.37), -0.66, 0.100, -0.12, 0.035, shift * 1.2) * smoothstep(0.42, 0.0, p.y);
    c += 0.90 * beam(p, vec2(0.90, -0.43), 0.68, 0.060, -0.08, 0.03, shift);
    c += 0.65 * beam(p, vec2(0.80, -0.60), 0.24, 0.032, -0.08, 0.04, shift * 1.3) * smoothstep(-0.05, -0.40, p.y);
    c += 0.75 * beam(p, vec2(0.62, 0.785), 0.64, 0.050, 0.06, 0.03, shift * 1.1) * smoothstep(0.05, 0.3, p.y);
    c += 0.55 * beam(p, vec2(-0.72, 0.69), 0.52, 0.032, 0.04, 0.03, shift * 1.1) * smoothstep(-0.05, 0.3, p.y);
    return c;
  }

  vec3 spectrum(float w) {
    return vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
  }

  // Shades the tile entered at p and returns where the light leaves it again.
  vec3 glass(vec3 p, vec3 n, vec3 rd, bool first, out vec3 leave) {
    float set = 1.0 - smoothstep(0.05, 0.6, uLiquid);
    vec3 start = p - n * 0.006;
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    int paths = first ? 3 : 1;   // tiles seen through another tile need less detail
    for (int i = 0; i < paths; i++) {
      float w = first ? float(i) * 0.5 : 0.5;
      vec3 d = refract(rd, n, 1.0 / (1.24 + (w - 0.5) * 0.14));
      vec3 q = start + d * through(start, d);
      vec3 m = normalAt(q, 0.012);
      float e = edge(q);
      vec3 c = pools(q, m);
      // The back edges of the tile: a dark shoulder, then a fine line.
      c *= 1.0 - 0.6 * smoothstep(-0.07, -0.03, e) * set;
      c += vec3(0.78, 0.86, 0.96) * 0.50 * smoothstep(-0.026, -0.008, e) * set;
      if (first ? i == 1 : true) leave = q;
      for (int j = -2; j <= 2; j++) {
        float v = clamp(w + float(j) * (first ? 0.1 : 0.2), 0.0, 1.0);
        vec3 band = spectrum(v);
        sum += (c + beams(q + m * 0.05, (v - 0.5) * 0.062)) * band;
        weight += band;
      }
    }
    vec3 rgb = sum / weight;
    // Black between the lights, as in the Hero cube.
    rgb = max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.15), 0.0);
    rgb *= smoothstep(-0.06, 0.38, max(rgb.r, max(rgb.g, rgb.b)));

    vec3 r = reflect(rd, n);
    float c = max(0.0, -dot(n, rd));
    float e = edge(p);
    float bevel = smoothstep(-0.040, -0.016, e) * set;
    rgb *= 1.0 - 0.75 * bevel;

    // Light panels of the room. On flat faces they are a soft sheen, on bevels and liquid they are hard lines.
    vec3 lines;
    for (int k = 0; k < 3; k++) {
      vec3 s = r + vec3(0.7, 0.5, 0.0) * float(k - 1) * 0.10;
      lines[k] = window(s, vec3(-0.75, 0.5, 0.35), vec2(0.30, 0.9), 0.10)
        + window(s, vec3(0.85, 0.35, 0.2), vec2(0.24, 0.9), 0.10)
        + window(s, vec3(0.1, -0.9, 0.3), vec2(0.8, 0.24), 0.10) * 0.8;
    }
    float rim = pow(1.0 - c, 3.0);
    float flank = smoothstep(0.75, 0.35, c) * set;   // the thickness of the tile glows, as in a cut block
    rgb += vec3(0.36, 0.50, 0.68) * flank * (0.28 + 0.30 * smoothstep(-0.6, 0.8, sin(p.x * 5.0 - p.y * 4.0 + 1.0)));
    rgb += lines * (0.10 + 0.95 * max(bevel, (1.0 - set) * 0.75));
    vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + c * 1.7 + p.y * 0.45 + p.x * 0.3));
    rgb += mix(vec3(0.75, 0.85, 1.0), film * 1.2, 0.45) * rim * 0.55;
    // The polished edge itself, and its reflection just inside the face.
    rgb += vec3(0.90, 0.95, 1.0) * smoothstep(-0.018, -0.005, e) * set * (0.35 + 0.45 * smoothstep(-0.3, 0.9, dot(n.xy, vec2(0.6, 0.8))));
    rgb += vec3(0.45, 0.60, 0.90) * 0.10 * smoothstep(0.012, 0.0, abs(e + 0.075)) * set;
    rgb += vec3(0.30, 0.45, 0.80) * 0.035;
    return rgb;
  }

  void main() {
    vec2 xy = (gl_FragCoord.xy - 0.5 * uBuffer) / uUnit;
    // Rays are parallel, so tiles this pixel cannot touch are left out. Flowing tiles reach further.
    for (int i = 0; i < ${TILES}; i++) {
      float size = 0.0;
      for (int k = 0; k < 2; k++) {
        vec4 c = uCorners[i * 2 + k];
        size = max(size, max(length(c.xy), length(c.zw)));
      }
      if (distance(xy, uPlace[i].xy) < size + uForm[i].x + 0.12 + 0.3 * uLiquid) gNear[gCount++] = i;
    }
    if (gCount == 0) discard;

    float pixel = 1.0 / uUnit;
    vec3 rd = vec3(0.0, 0.0, -1.0);
    vec3 ro = vec3(xy, FAR);
    vec3 rgb = vec3(0.0), clear = vec3(1.0);
    float alpha = 0.0;

    // Up to three tiles lie behind each other. Every one adds its light and lets the rest through.
    for (int layer = 0; layer < 3; layer++) {
      float z = 0.0, near = 1e3, nearZ = 0.0;
      bool outside = layer == 0;   // the ray first has to get clear of the tile it just left
      for (int i = 0; i < 80; i++) {
        float d = map(ro + rd * z);
        if (!outside) {
          if (d > pixel * 2.0) outside = true;
          else { z += max(abs(d), 0.005); continue; }
        }
        if (d < near) { near = d; nearZ = z; }
        if (d < 0.0008 || ro.z - z < -FAR) break;
        z += max(d * 0.8, 0.0008);
      }
      if (near > pixel * 1.2) break;
      float cover = 1.0 - smoothstep(0.0008, pixel * 1.2, near);
      vec3 p = ro + rd * nearZ;
      vec3 n = normalAt(p, 0.003);
      if (dot(n, rd) > -0.02) n = normalize(n - rd * (dot(n, rd) + 0.02));
      vec3 leave;
      vec3 light = glass(p, n, rd, layer == 0, leave);
      rgb += light * clear * cover;
      alpha = max(alpha, cover);
      if (cover < 0.5) break;
      clear *= vec3(0.62, 0.68, 0.76) * (1.0 - 0.7 * min(max(light.r, max(light.g, light.b)), 1.0));
      // Go on behind the tile, moved aside by its refraction.
      ro = vec3(mix(p.xy, leave.xy, 0.8), min(leave.z, p.z) - 0.01);
    }
    if (alpha <= 0.0) discard;

    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0), alpha);
  }
`;
