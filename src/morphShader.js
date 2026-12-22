/*
 * Floating Morph glass. A signed distance field (drop -> rounded cube) is ray marched with
 * parallel rays. Each ray refracts in, follows up to three internal bounces, then leaves as
 * a small spectrum that picks up the page behind the glass and a studio light set-up.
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
  uniform float uRefraction, uDispersion, uFrost, uLight, uBlue, uOrange;

  const float HALF = 0.6;      // cube half edge
  const float RADIUS = 0.73;   // drop radius: about the same volume as the cube
  const float IOR = 1.46;
  const float PAGE_Z = -1.15;  // the page plane behind the glass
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
      d = mix(d, cube, uMorph);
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

  // Soft light panel facing direction c: width controls how large it is, soft its falloff.
  float panel(vec3 d, vec3 c, float width, float soft) {
    return smoothstep(1.0 - width - soft, 1.0 - width, dot(d, normalize(c)));
  }

  // The lights stand close to the glass: shifting the direction by the position turns what
  // would be one flat colour per facet into a gradient.
  vec3 studio(vec3 dir, vec3 at) {
    vec3 d = normalize(dir + at * 0.55);
    vec3 silver = vec3(0.86, 0.9, 0.94);
    vec3 blue = mix(silver, vec3(0.2, 0.52, 0.95), uBlue);
    vec3 paleBlue = mix(silver, vec3(0.55, 0.74, 0.9), uBlue);
    vec3 orange = mix(silver * 0.8, vec3(1.0, 0.36, 0.09), uOrange);
    vec3 amber = mix(silver * 0.8, vec3(1.0, 0.66, 0.34), uOrange);

    vec3 c = mix(amber, paleBlue, smoothstep(-0.8, 0.8, d.y)) * 0.05;
    c += silver * 0.9 * panel(d, vec3(-0.75, 0.55, 0.5), 0.05, 0.22);
    c += paleBlue * 0.75 * panel(d, vec3(0.8, 0.62, 0.15), 0.06, 0.34);
    c += blue * 0.7 * panel(d, vec3(-0.35, 0.25, -0.95), 0.015, 0.16);
    c += orange * 1.15 * panel(d, vec3(0.3, -0.72, -0.6), 0.05, 0.34);
    c += amber * 0.8 * panel(d, vec3(-0.25, -0.95, 0.25), 0.04, 0.3);
    c += silver * 0.35 * panel(d, vec3(-0.9, -0.3, -0.35), 0.03, 0.2);
    // Thin strip lights give the crisp lines along the edges.
    c += silver * 1.5 * smoothstep(0.045, 0.0, abs(d.x + d.y * 0.35 - 0.42)) * smoothstep(-0.2, 0.5, d.y);
    c += amber * 1.1 * smoothstep(0.04, 0.0, abs(d.x - d.y * 0.3 + 0.38)) * smoothstep(0.1, -0.6, d.y);
    return c;
  }

  // One wavelength leaving the glass: the page where the ray lands on it, plus the lights.
  vec3 leave(vec3 p, vec3 d, vec2 from) {
    vec3 page = vec3(0.0);
    if (d.z < -0.05) {
      vec2 hit = p.xy + d.xy * (p.z - PAGE_Z) / -d.z;
      vec2 px = uCenter + vec2(1.0, -1.0) * (from + (hit - from) * uRefraction) * uUnit;
      vec2 uv = vec2(px.x, uRegion.y - px.y) / uRegion;
      vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
      page = textureLod(uPage, uv, uFrost).rgb * inside.x * inside.y * smoothstep(-0.05, -0.35, d.z);
    }
    // Glass turns the image upside down, so the set-up is flipped back: blue above, orange below.
    vec3 lights = studio(vec3(d.x, -d.y, d.z), p) * uLight;
    return page * uScene * 0.72 + lights;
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
    for (int i = 0; i < 72; i++) {
      float d = map(ro + rd * z);
      if (d < near) { near = d; nearZ = z; }
      if (d < 0.0008 || z > 2.0 * BOUND) break;
      z += max(d * 0.85, 0.0008);
    }
    if (near > pixel * 1.2) discard;
    float alpha = 1.0 - smoothstep(0.0008, pixel * 1.2, near);

    vec3 p = ro + rd * nearZ;
    vec3 n = normalAt(p, 0.0025);
    if (dot(n, rd) > -0.02) n = normalize(n - rd * (dot(n, rd) + 0.02));
    float cosine = max(0.0, -dot(n, rd));
    float fresnel = 0.035 + 0.965 * pow(1.0 - cosine, 5.0);
    vec3 mirrored = studio(reflect(rd, n), p) * uLight;

    // Inside: refract once, then bounce while the exit angle is too shallow to leave.
    vec3 d = refract(rd, n, 1.0 / IOR);
    vec3 q = p - n * 0.006;
    vec3 out_n = n;
    float travelled = 0.0;
    for (int b = 0; b < 3; b++) {
      float s = 0.0;
      for (int i = 0; i < 36; i++) {
        float h = -map(q + d * s);
        if (h < 0.001 && s > 0.01) break;
        s += max(h * 0.9, 0.003);
        if (s > 3.0) break;
      }
      q += d * s;
      travelled += s;
      out_n = normalAt(q, 0.03);
      float c = dot(d, out_n);
      bool trapped = IOR * IOR * (1.0 - c * c) > 0.985;
      if (!trapped || b == 2) break;
      d = reflect(d, out_n);
      q -= out_n * 0.006;
    }

    // Leave as a spectrum of seven wavelengths, red to blue.
    vec3 sum = vec3(0.0), weight = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float w = float(i) / 6.0;
      vec3 band = vec3(smoothstep(0.6, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.4, 1.0, w));
      float ior = IOR + (w - 0.5) * 0.22 * uDispersion;
      vec3 e = refract(d, -out_n, ior);
      if (dot(e, e) < 0.01) e = normalize(d - out_n * dot(d, out_n));
      sum += leave(q, e, xy) * band;
      weight += band;
    }
    vec3 light = sum / weight * exp(-travelled * vec3(0.17, 0.14, 0.12));

    vec3 rgb = mix(light, mirrored, fresnel) + mirrored * 0.10;
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.75, 0.0));   // soft highlight shoulder
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(max(rgb, 0.0) * alpha, alpha);
  }
`;
