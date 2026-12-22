/*
 * Glass for the Process shapes, after the design: thick clear tiles with a smoky blue middle, a cut
 * rim of ice-blue glass, white polished edges and a blue glow around them.
 *
 * The tiles are a signed distance field. While they move (uLiquid) the rims melt, the tiles run
 * into each other, and then they set again with sharp edges.
 */
import {EDGE, TILES} from './processShapes';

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
  uniform vec4 uCorners[${TILES * 2}];  // A + B, C + D
  uniform vec4 uBow[${TILES}];          // how far each edge bulges
  uniform vec3 uForm[${TILES}];         // half thickness, mitre, bend

  const float FAR = 1.6;
  const float RIM = 0.076;              // width of the cut rim
  const float DROP = ${EDGE.toFixed(3)};   // and its height
  float gDrop = DROP;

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

  // Distance to the ends, to the long sides, height over the middle plane, half thickness.
  vec4 faces(int i, vec3 p) {
    vec3 q = uTurn[i] * (p - uPlace[i]);
    vec3 form = uForm[i];
    q.z += form.z * (q.x * q.x + 0.6 * q.y * q.y - 0.09);
    vec4 ab = uCorners[i * 2], cd = uCorners[i * 2 + 1];
    vec4 bow = uBow[i];
    float ends = max(side(q.xy, ab.xy, ab.zw, bow.x), side(q.xy, cd.xy, cd.zw, bow.z));
    // The walls of the cube meet at 45 degrees and overlap a little, so light passes from one to the next.
    ends = (ends - form.y * (q.z - form.x + 0.007)) / sqrt(1.0 + form.y * form.y);
    float sides = max(side(q.xy, ab.zw, cd.xy, bow.y), side(q.xy, cd.zw, ab.xy, bow.w));
    return vec4(ends, sides, q.z, form.x);
  }

  float tile(vec4 f, float soft) {
    float flat_ = max(f.x, f.y);
    float high = abs(f.z) - f.w;
    float s = gDrop / RIM;
    float cut = ((flat_ + RIM) * s + high) / sqrt(1.0 + s * s);
    vec3 v = vec3(f.xy, max(high, cut)) + soft;
    return length(max(v, 0.0)) + min(max(v.x, max(v.y, v.z)), 0.0) - soft;
  }

  float map(vec3 p) {
    float d = 1e3;
    float soft = mix(0.006, 0.075, pow(uLiquid, 1.4));
    float neck = 0.34 * uLiquid * smoothstep(0.0, 0.6, uLiquid);
    for (int i = 0; i < ${TILES}; i++) {
      float e = tile(faces(i, p), soft);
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

  vec4 nearest(vec3 p) {
    vec4 best = vec4(0.0);
    float d = 1e3;
    for (int i = 0; i < ${TILES}; i++) {
      vec4 f = faces(i, p);
      float e = tile(f, 0.0);
      if (e < d) { d = e; best = f; }
    }
    return best;
  }

  float through(vec3 q, vec3 d) {
    float s = 0.015;
    for (int i = 0; i < 32; i++) {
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

  // A polished edge: a thin white core with a soft blue shoulder.
  vec3 line(float x) {
    x = abs(x);
    float core = max(0.0062, 0.8 / uUnit);
    return vec3(0.96, 1.0, 1.0) * 1.1 * exp(-x * x / (core * core)) + vec3(0.30, 0.60, 0.95) * 0.30 * exp(-x / 0.014);
  }

  // All polished edges of a tile at the surface point with these face distances.
  vec3 edges(vec4 f, out float rim, out float wall, out float corner) {
    float flat_ = max(f.x, f.y), second = min(f.x, f.y);
    float ring = f.w - DROP - abs(f.z);                       // > 0 on the side of the tile
    wall = smoothstep(-0.004, 0.004, ring) * step(-0.02, flat_);
    rim = smoothstep(-RIM - 0.004, -RIM + 0.004, flat_);
    corner = smoothstep(-RIM - 0.004, -RIM + 0.004, second);
    vec3 c = line(mix(flat_, ring, wall));                    // outline of the face
    c += line(flat_ + RIM) * (1.0 - wall);                    // where the rim meets the middle
    c += line(flat_ + RIM + 0.020) * 0.22 * (1.0 - wall);     // its reflection
    c += line((f.x - f.y) * 0.7) * corner * 0.75 * (1.0 - wall);   // mitred corner
    c += line(second + RIM) * rim * 0.45;                     // facets next to the corner
    c += line(second) * wall;                                 // upright edges of the side
    return c;
  }

  // Shades the tile entered at p and returns where the light leaves it again.
  vec3 glass(vec3 p, vec3 n, vec3 rd, out vec3 leave, out float solid) {
    float set = 1.0 - smoothstep(0.03, 0.45, uLiquid);
    vec3 d = refract(rd, n, 1.0 / 1.3);
    vec3 start = p - n * 0.006;
    vec3 q = start + d * through(start, d);
    leave = q;

    float rim, wall, corner;
    vec4 f = nearest(p);
    vec3 cuts = edges(f, rim, wall, corner);
    float frame = max(rim, wall);
    vec3 r = reflect(rd, n);
    float c = max(0.0, -dot(n, rd));

    // The middle: smoky glass that fills with blue towards the bottom and the left.
    float deep = smoothstep(0.35, -1.0, p.y + 0.25 * p.x);
    vec3 body = mix(vec3(0.070, 0.108, 0.185), vec3(0.11, 0.34, 0.56), deep * deep);
    body += vec3(0.20, 0.38, 0.56) * 0.60 * exp(-dot(p.xy - vec2(-0.62, 0.02), p.xy - vec2(-0.62, 0.02)) * 9.0);
    body += vec3(0.21, 0.27, 0.40) * 0.9 * exp(-dot(p.xy - vec2(-0.05, 0.62), p.xy - vec2(-0.05, 0.62)) * 10.0);
    // Darker in the heart of the tile, lighter where the rim throws light into it.
    float inner = smoothstep(-0.34, -RIM, max(f.x, f.y));
    body *= 0.70 + 0.50 * inner;
    // The back edges of the tile, bent by the glass.
    float r2, w2, c2;
    vec3 far = edges(nearest(q), r2, w2, c2);
    body += far * vec3(0.55, 0.75, 1.0) * 0.17 * set;
    body += vec3(0.10, 0.17, 0.30) * max(r2, w2) * 0.25 * set;

    // The rim and the side: bright cut glass. Light comes from the lower left and from the right below.
    float lit = smoothstep(-0.75, 0.65, dot(n.xy, vec2(-0.75, -0.55)) + 0.45 * max(n.x - n.y, 0.0));
    float edge_ = max(f.x, f.y);
    // Bands run along the edge, as the faces of the cut mirror each other: dark, bright, dark.
    float across = mix(clamp((edge_ + RIM) / RIM, 0.0, 1.0), clamp((f.w - DROP - f.z) / (2.0 * (f.w - DROP)), 0.0, 1.0), wall);
    float along = p.x * 2.3 - p.y * 1.7 + p.z * 1.1 + n.x * 1.5 + n.y * 2.1;
    float swell = 0.5 + 0.5 * sin(along * 2.2 + 0.6);
    float at = 0.40 + 0.20 * sin(along * 1.4);
    float band = exp(-pow((across - at) / 0.26, 2.0));
    float thread = exp(-pow((across - at - 0.27) / 0.055, 2.0)) * smoothstep(0.25, 0.8, swell);
    lit = clamp(0.12 + 0.75 * lit + 0.18 * wall, 0.0, 1.0);
    vec3 ice = mix(vec3(0.15, 0.22, 0.36), vec3(0.38, 0.62, 0.86), lit);
    ice = mix(ice, mix(vec3(0.30, 0.42, 0.62), vec3(0.80, 0.95, 1.0), lit), band * (0.50 + 0.50 * swell));
    ice += vec3(0.80, 0.92, 1.0) * thread * (0.06 + 0.38 * lit);
    // A breath of pearl: rose and gold at one end of a band, violet at the other, as in cut crystal.
    vec3 pearl = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.16, 0.36) + along * 0.45 + across * 0.35));
    ice = mix(ice, ice * (0.70 + 0.60 * pearl) + 0.10 * pearl * lit, 0.40);
    // The corner facets catch the light one by one.
    vec3 facet = f.x > f.y ? mix(vec3(0.30, 0.45, 0.70), vec3(0.88, 0.97, 1.0), lit) : mix(vec3(0.14, 0.22, 0.38), vec3(0.42, 0.62, 0.90), lit);
    ice = mix(ice, facet, corner * 0.75);

    vec3 hard = mix(body, ice, frame);
    hard += (1.0 - min(hard, 1.0)) * min(cuts * mix(0.72, 1.0, lit), 1.0);   // white stays white on any colour
    hard += vec3(0.55, 0.75, 1.0) * window(r, vec3(-0.5, 0.45, 0.75), vec2(0.5, 0.16), 0.12) * 0.10 * (1.0 - frame);

    // Flowing glass has no rims. The same colours gather where the surface bends.
    float bend = 1.0 - c;
    vec3 flow = body * 0.80 + mix(vec3(0.16, 0.30, 0.58), vec3(0.50, 0.76, 1.0), lit) * smoothstep(0.30, 0.95, bend) * 0.95;
    float shine = window(r, vec3(-0.75, 0.5, 0.35), vec2(0.30, 0.9), 0.10) + window(r, vec3(0.85, 0.35, 0.2), vec2(0.24, 0.9), 0.10)
      + window(r, vec3(0.1, -0.9, 0.3), vec2(0.8, 0.24), 0.10) * 0.8;
    flow += vec3(0.66, 0.86, 1.0) * shine * (0.10 + 0.85 * smoothstep(0.05, 0.4, bend));
    flow += mix(vec3(0.6, 0.8, 1.0), pearl, 0.3) * pow(bend, 3.0) * 0.6;

    solid = mix(mix(0.95, 0.97, frame), 0.55 + 0.42 * bend, 1.0 - set);
    return mix(flow, hard, set);
  }

  void main() {
    vec2 xy = (gl_FragCoord.xy - 0.5 * uBuffer) / uUnit;
    float pixel = 1.0 / uUnit;
    vec3 rd = vec3(0.0, 0.0, -1.0);   // all rays are parallel
    vec3 ro = vec3(xy, FAR);
    vec3 rgb = vec3(0.0);
    float cut = 1.0 - smoothstep(0.0, 0.4, uLiquid);   // rims melt away
    gDrop = DROP * cut;
    float clear = 1.0, alpha = 0.0, halo = 0.0;

    // Up to five surfaces lie behind each other. Every one adds its light and lets some of the rest through.
    for (int layer = 0; layer < 5; layer++) {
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
        if (near < pixel * 1.2 && d > near + pixel * 0.4) break;   // only brushed past an edge
        z += max(d * 0.85, 0.0008);
      }
      if (layer == 0) halo = near;
      if (near > pixel * 1.2) break;
      float cover = 1.0 - smoothstep(0.0008, pixel * 1.2, near);
      vec3 p = ro + rd * nearZ;
      gDrop = 0.040 * cut;   // shaded as if the rim were cut deeper than it is, so its facets differ clearly
      vec3 n = normalAt(p, mix(0.022, 0.0025, cut));
      gDrop = DROP * cut;
      if (dot(n, rd) > -0.02) n = normalize(n - rd * (dot(n, rd) + 0.02));
      vec3 leave;
      float solid;
      rgb += glass(p, n, rd, leave, solid) * clear * cover;
      alpha += (1.0 - alpha) * cover;
      clear *= 1.0 - solid * cover;
      if (clear < 0.02) break;
      ro = cover < 0.6 ? vec3(xy, p.z - pixel) : vec3(mix(p.xy, leave.xy, 0.8), min(leave.z, p.z) - 0.01);
    }

    // Blue light around the glass, fading out before the canvas ends.
    vec2 rest = 0.5 * uBuffer / uUnit - abs(xy);
    float fade = smoothstep(0.0, 0.30, rest.x) * smoothstep(0.0, 0.22, rest.y);
    halo = max(halo, 0.0);
    vec3 glow = vec3(0.08, 0.42, 0.78) * 0.42 * exp(-halo / 0.022) + vec3(0.0, 0.13, 0.29) * 0.8 * exp(-halo / 0.15);
    glow *= 0.75 + 0.45 * smoothstep(0.4, -0.9, xy.y);
    rgb += glow * fade * (1.0 - alpha);

    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0), alpha);
  }
`;
