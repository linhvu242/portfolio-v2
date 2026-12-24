/*
 * Glass blocks for the Process section, made of the same glass as the cube of the Hero: see
 * crystal(), pools() and beams() in morphShader.js. The numbers of the light and of the edges are
 * those of the cube; they are laid over each block so that a wide slab is lit like the cube.
 *
 * One pass draws one block, from the lowest to the highest. A block reads what was drawn before it
 * from a texture, bent and split, the way the cube reads the Hero text behind it.
 */
export const PROCESS_VERTEX = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const PROCESS_FRAGMENT = /* glsl */`
  precision highp float;
  uniform sampler2D uBehind;     // the blocks below this one, premultiplied
  uniform vec2 uBuffer;          // drawing buffer, px
  uniform float uUnit;           // buffer px per unit
  uniform mat3 uTurn;            // view -> block
  uniform vec3 uPlace;
  uniform vec3 uSize;            // half sizes, rounding included
  uniform vec2 uReach;           // half width and half height of the block as seen on screen
  uniform float uRound;
  uniform mat3 uAboveTurn;       // the block above, which this one mirrors; no size = none
  uniform vec3 uAbovePlace, uAboveSize;
  uniform vec2 uAboveReach;
  uniform vec3 uGlint[2];        // xy, strength
  uniform float uStreak;         // 1 = dark glass crossed by long streaks of split light; 0 = the glass of the cube

  uniform float uCool;           // 1 = lit by the blue and violet smoke around it, 0 = the colours of the cube of the Hero

  uniform vec3 uHover;           // xy of the mouse in units, strength 0..1
  uniform float uLight;          // strength of the beam that comes in level from the left, 0..1

  const float IOR = 1.2;         // as the cube: low enough that the far edges stay readable
  const float CUBE_ROUND = 0.055;
  // The cube shows its underside, the blocks show their top. This matrix lays the visible corner of a
  // resting block over the visible corner of the cube, so the lines along its edges are the same.
  const mat3 AS_CUBE = mat3(0.9924, -0.0959, 0.0771, -0.0959, -0.9954, -0.0030, -0.0770, 0.0044, 0.9970);
  const vec2 CUBE_REACH = vec2(0.86, 0.96);

  float sd(vec3 q) {
    vec3 b = abs(q) - (uSize - uRound);
    return length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - uRound;
  }

  // soft > 0 lets the normal roll over a little before the edge, which keeps the far edges calm.
  vec3 normalAt(vec3 q, float soft) {
    vec3 b = max(abs(q) - (uSize - uRound - soft), 0.0);
    if (dot(b, b) < 1e-9) {
      vec3 a = abs(q) - uSize;
      b = step(vec3(max(a.x, max(a.y, a.z))), a);
    }
    return normalize(b * (step(vec3(0.0), q) * 2.0 - 1.0));
  }

  // 0 on a face, 1 on the edge itself. Measured in roundings, so every block has the edges of the cube.
  float edge(vec3 q) {
    vec3 a = uSize - abs(q);
    float next = max(min(a.x, a.y), min(max(a.x, a.y), a.z));
    return 1.0 - next / (0.6 * uRound / CUBE_ROUND);
  }

  vec3 safe(vec3 d) { return d + 1e-5 * (step(vec3(0.0), d) * 2.0 - 1.0); }

  // From inside to the far side: the plain box first, then back onto its rounded skin.
  vec3 leave(vec3 q, vec3 d) {
    vec3 t = (uSize * sign(safe(d)) - q) / safe(d);
    float s = min(t.x, min(t.y, t.z));
    for (int i = 0; i < 5; i++) s -= max(sd(q + d * s), 0.0);
    return q + d * max(s, 0.0);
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

  // From here on q is a point of the block in the space of the cube.
  vec3 pools(vec3 q, vec3 n) {
    const vec3 ice = vec3(0.66, 0.78, 0.95);
    vec3 blue = mix(vec3(0.06, 0.19, 0.42), vec3(0.09, 0.18, 0.43), uCool);
    vec3 red = mix(vec3(0.86, 0.17, 0.07), vec3(0.38, 0.17, 0.52), uCool), pink = mix(vec3(0.66, 0.17, 0.46), vec3(0.33, 0.21, 0.60), uCool);
    float side = 0.35 + 0.65 * abs(dot(n, normalize(vec3(0.62, 0.38, -0.68))));
    float under = 0.3 + 0.7 * abs(dot(n, normalize(vec3(-0.2, -0.8, -0.55))));
    vec2 low = vec2(dot(q.xy, vec2(-0.55, -0.835)), dot(q.xy, vec2(0.60, -0.80)));
    vec3 c = blue * 1.5 * (smoothstep(0.30, 0.86, low.x) + smoothstep(0.36, 0.90, low.y)) * under;
    c += ice * (smoothstep(0.62, 0.95, low.x) + 0.7 * smoothstep(0.68, 0.98, low.y));
    c += red * 1.15 * gauss(q, vec3(0.26, 0.56, -0.35), 0.21) * side;
    c += red * 0.45 * gauss(q, vec3(-0.36, 0.20, -0.7), 0.22);
    c += pink * 1.15 * smoothstep(0.50, 0.74, q.x - q.y * 0.10) * smoothstep(0.75, 0.25, abs(q.y + 0.02));
    c += pink * 0.75 * gauss(q, vec3(0.22, -0.36, -0.6), 0.23) * under;
    c += blue * 0.9 * gauss(q, vec3(-0.50, 0.42, -0.3), 0.26);
    return c;
  }

  float beam(vec2 q, vec2 a, float at, float width, float grow, float soft, float shift) {
    float w = width + grow * dot(q, vec2(-a.y, a.x));
    return smoothstep(w, w - soft, abs(dot(q, a) - at + shift)) * smoothstep(0.0, 0.05, w);
  }

  // Wedges of white light. Each wavelength is moved sideways, so only their borders break into colour.
  float beams(vec2 q, float shift) {
    float c = 1.05 * beam(q, vec2(0.985, 0.17), -0.74, 0.115, -0.17, 0.035, shift * 1.2) * smoothstep(0.34, 0.05, q.y);
    c += 0.95 * beam(q, vec2(0.96, -0.28), 0.70, 0.045, -0.10, 0.03, shift) * smoothstep(0.32, 0.02, q.y);
    c += 0.60 * beam(q, vec2(0.80, -0.60), 0.52, 0.035, -0.10, 0.04, shift * 1.3) * smoothstep(-0.18, -0.42, q.y);
    c += 0.55 * beam(q, vec2(0.52, 0.854), 0.36, 0.022, 0.05, 0.03, shift * 1.1) * smoothstep(0.10, 0.3, q.y);
    c += 0.50 * beam(q, vec2(-0.62, 0.785), 0.44, 0.022, 0.03, 0.03, shift * 1.1) * smoothstep(0.12, 0.34, q.y);
    return c;
  }

  vec3 spectrum(float w) {
    return vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
  }

  // Takes the split light towards the smoke: red and orange turn to a quiet rose and violet, yellow to ice, green to blue.
  vec3 cooled(vec3 c) {
    float warm = max(c.r - c.b, 0.0), leaf = max(c.g - max(c.b, c.r * 0.6), 0.0);
    return mix(c, vec3(c.r - 0.42 * warm, c.g - 0.45 * leaf - 0.08 * warm, c.b + 0.26 * warm + 0.35 * leaf), uCool);
  }

  vec3 behind(vec2 xy) {
    vec2 uv = (xy * uUnit) / uBuffer + 0.5, h = 0.004 * uUnit / uBuffer;
    return 0.25 * (texture2D(uBehind, uv + h).rgb + texture2D(uBehind, uv - h).rgb
      + texture2D(uBehind, uv + vec2(h.x, -h.y)).rgb + texture2D(uBehind, uv + vec2(-h.x, h.y)).rgb);
  }

  // The block above, as a faint image in the polished top. p and r in the space of the camera.
  vec3 mirrored(vec3 p, vec3 r) {
    if (min(uAboveSize.x, uAboveSize.y) < 0.03) return vec3(0.0);
    vec3 o = uAboveTurn * (p - uAbovePlace), d = safe(uAboveTurn * r);
    vec3 a = -o / d, b = abs(uAboveSize / d);
    vec3 enter = a - b, exit = a + b;
    float t = max(enter.x, max(enter.y, enter.z)), end = min(exit.x, min(exit.y, exit.z));
    if (t < 0.0 || t > end) return vec3(0.0);
    vec3 near = o + d * t, far = o + d * end;
    vec3 away = abs(uAboveSize - abs(near));
    float next = max(min(away.x, away.y), min(max(away.x, away.y), away.z));
    vec2 at = (far * uAboveTurn).xy * vec2(1.0, -1.0) * CUBE_REACH / uAboveReach;
    vec3 c = pools(vec3(at, -0.35), vec3(0.0, 0.0, 1.0));
    c += vec3(beams(at, -0.03), beams(at, 0.0), beams(at, 0.03));
    c = cooled(c) * 0.45 + vec3(0.80, 0.86, 0.90) * 0.6 * smoothstep(0.03, 0.0, next);
    return c * smoothstep(0.0, 0.05, end - t) * exp(-t * 1.6);
  }

  // Each edge is a black band (alpha) holding thin white lines that split at their borders. The lines
  // are thinner than a pixel on small screens, so they are read at four places within it.
  vec4 edges(vec3 p, vec3 n, vec3 rd) {
    float pixel = 1.0 / uUnit, soft = 0.09 + 0.5 * pixel / uRound;
    if (edge(p) < 0.88 - pixel * 2.0 / uRound) return vec4(0.0);
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 o = vec2(i == 0 ? -0.125 : i == 1 ? 0.375 : i == 2 ? 0.125 : -0.375, float(i) * 0.25 - 0.375) * pixel;
      vec3 shift = uTurn * vec3(o, 0.0);
      vec3 q = p + shift - rd * dot(shift, n) / min(dot(rd, n), -0.25);
      vec3 up = normalAt(q, 0.0) * uTurn;
      vec3 r = reflect(vec3(0.0, 0.0, -1.0), AS_CUBE * up);
      float bevel = smoothstep(0.88, 0.97, edge(q));
      vec3 lines;
      for (int k = 0; k < 3; k++) {
        vec3 s = r + vec3(0.7, 0.5, 0.0) * float(k - 1) * 0.10;
        lines[k] = window(s, vec3(-0.75, 0.5, 0.35), vec2(0.26, 0.9), soft)
          + window(s, vec3(0.85, 0.35, 0.2), vec2(0.20, 0.9), soft)
          + window(s, vec3(0.1, -0.9, 0.3), vec2(0.8, 0.20), soft) * 0.8;
      }
      // The outline is brightest at the top right and the bottom corner.
      float outline = smoothstep(0.55, 0.25, up.z) * (0.25 + 0.75 * max(smoothstep(0.2, 0.9, dot(up.xy, vec2(0.6, 0.8))), smoothstep(0.5, 1.0, -up.y)));
      sum += vec4(min(lines + vec3(0.95, 0.97, 1.0) * outline, 1.2), 1.0) * bevel * 0.25;
    }
    return sum;
  }

  // Dark studio glass: on each face a soft pool of colour and long thin streaks whose borders split.
  vec3 streaks(vec3 p, vec3 n) {
    vec3 a = abs(n), at = p / uSize;
    vec2 uv = a.y > max(a.x, a.z) ? at.xz : a.x > a.z ? at.zy : at.xy;
    float turn = a.y > max(a.x, a.z) ? 0.0 : a.x > a.z ? 1.0 : 2.0;
    float along = dot(uv, vec2(0.93, 0.37)), across = dot(uv, vec2(-0.37, 0.93));
    float wide = turn == 0.0 ? 0.030 : 0.060;
    vec3 split = vec3(-0.045, 0.0, 0.045);
    vec3 first = exp(-pow((vec3(across - 0.34 + 0.22 * turn) + split) / wide, vec3(2.0)));
    vec3 second = exp(-pow((vec3(across + 0.52 - 0.12 * turn) + split * 1.8) / (wide * 2.4), vec3(2.0)));
    vec3 c = first * smoothstep(1.05, 0.1, abs(along + 0.12)) * 1.15;
    c += second * smoothstep(0.95, 0.0, abs(along - 0.3)) * 0.55;
    vec3 tint = mix(vec3(0.03, 0.14, 0.62), vec3(1.0, 0.82, 0.55), smoothstep(-0.25, 0.45, along));
    tint = mix(tint, vec3(0.78, 0.12, 0.04), smoothstep(0.45, 0.95, along));
    float pool = exp(-dot(vec2(along - 0.1 + 0.3 * turn, across * 1.7), vec2(along - 0.1 + 0.3 * turn, across * 1.7)) * 2.6);
    return c + tint * pool * (turn == 1.0 ? 0.45 : 0.85);
  }

  // p, n: surface in the space of the block.
  vec3 crystal(vec3 p, vec3 n, vec3 rd) {
    vec3 fit = vec3(CUBE_REACH / uReach, 0.0);
    fit.z = 0.5 * (fit.x + fit.y);
    vec3 drift = vec3(0.13, 0.0, 0.0) * uPlace.y;   // the light crosses the stack at a slight angle
    vec3 sum = vec3(0.0), weight = vec3(0.0), ghost = vec3(0.0), seen = vec3(0.0);
    vec3 start = p - n * 0.004;
    for (int i = 0; i < 6; i++) {
      float w = float(i) / 5.0;
      vec3 d = refract(rd, n, 1.0 / (IOR + (w - 0.5) * 0.12));
      vec3 far = leave(start, d);
      vec3 m = normalAt(far, 0.01);
      vec3 q = far * uTurn;               // back to the camera, seen from the middle of the block
      float e = edge(far);
      vec3 lit = q * fit + drift;
      vec3 c = pools(lit, m * uTurn);
      c *= 1.0 - 0.7 * smoothstep(0.76, 0.9, e);
      c += vec3(0.80, 0.86, 0.90) * 0.42 * smoothstep(0.91, 0.985, e);
      if (i == 3) {
        vec3 r = reflect(d, m);
        vec3 last = leave(far - m * 0.006, r);
        ghost = pools((last * uTurn) * fit + drift, normalAt(last, 0.01) * uTurn) * 0.22 + 0.14 * smoothstep(0.9, 0.99, edge(last));
      }
      if (i >= 2 && i <= 4) {
        vec2 at = q.xy + uPlace.xy + (d * uTurn).xy * 0.12;
        seen[i - 2] = behind(at)[i - 2] * (1.0 - 0.6 * smoothstep(0.88, 0.96, e));
      }
      // The light needs finer steps than the paths do.
      for (int j = -1; j <= 1; j++) {
        float v = clamp(w + float(j) / 15.0, 0.0, 1.0);
        vec3 band = spectrum(v);
        sum += (c + beams(lit.xy, (v - 0.5) * 0.075)) * band;
        weight += band;
      }
    }
    vec3 rgb = sum / weight + ghost;
    rgb = cooled(max(mix(vec3(dot(rgb, vec3(0.2126, 0.7152, 0.0722))), rgb, 1.1), 0.0));
    rgb *= smoothstep(-0.06, 0.40, max(rgb.r, max(rgb.g, rgb.b)));   // black between the lights
    rgb += seen * 0.75 * (1.0 - 0.6 * min(max(rgb.r, max(rgb.g, rgb.b)), 1.0));

    rgb += mirrored(p * uTurn + uPlace, reflect(vec3(0.0, 0.0, -1.0), n * uTurn)) * 0.5;

    if (uCool > 0.0) {
      // The smoke shines on the glass from all around: on its outer parts, more where a face turns outwards.
      vec2 out_ = (p * uTurn + uPlace).xy;
      float far = length(out_), facing = 0.5 + 0.5 * dot((n * uTurn).xy, out_ / (far + 0.05));
      rgb += uCool * mix(vec3(0.05, 0.09, 0.34), vec3(0.13, 0.08, 0.32), smoothstep(-0.5, 0.7, out_.x + out_.y)) * smoothstep(0.15, 1.25, far) * facing * 0.45;
    }

    if (uStreak > 0.0) rgb = mix(rgb, rgb * 0.28 + streaks(p, n), uStreak);

    if (uLight > 0.0) {
      // The beam enters white on the left, bends at every face and leaves split into its colours.
      vec3 at = p * uTurn + uPlace, f = n * uTurn;
      float travel = clamp((at.x + 1.1) / 2.2, 0.0, 1.0);
      float y = at.y + 0.30 * f.x - 0.16 * f.y + 0.10 * at.x;
      float w = 0.5 - y / (0.10 + 0.75 * travel);
      vec3 hue = vec3(smoothstep(0.62, 0.0, w), 1.0 - abs(2.0 * w - 1.0) * 0.95, smoothstep(0.38, 1.0, w));
      vec3 fan = hue * smoothstep(-0.12, 0.2, w) * smoothstep(1.12, 0.8, w) * smoothstep(0.05, 0.6, travel);
      vec3 core = vec3(1.0, 0.95, 0.84) * exp(-pow(y / 0.075, 2.0)) * (1.0 - smoothstep(0.1, 0.7, travel));
      float left = pow(max(-f.x, 0.0), 1.5) * exp(-pow(at.y / 0.8, 2.0));
      rgb += uLight * (fan * 0.75 + core * 0.95 + vec3(1.0, 0.82, 0.55) * left * 0.22);
    }

    vec4 front = edges(p, n, rd);
    if (uHover.z > 0.0) {
      // The glass catches a light held at the mouse: faces and edges near it, more where they turn to it.
      vec2 to = uHover.xy - (p * uTurn + uPlace).xy;
      vec3 glow = exp(-pow((vec3(length(to)) + vec3(-0.07, 0.0, 0.07)) / 0.8, vec3(2.0)));
      glow *= uHover.z * (0.6 + 0.4 * dot((n * uTurn).xy, to / (length(to) + 0.05)));
      rgb += (rgb * 2.4 + vec3(0.12, 0.15, 0.20)) * glow;
      front.rgb *= 1.0 + 2.0 * glow;
    }
    rgb = rgb * (1.0 - 0.8 * front.a) + front.rgb;
    return rgb + vec3(0.45, 0.55, 0.75) * 0.018 * (1.0 - front.a);
  }

  // Flares where a corner throws the light straight at the camera.
  vec3 flares(vec2 xy) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 2; i++) {
      vec2 q = xy - uGlint[i].xy;
      vec2 axis = vec2(0.80, -0.60);
      float along = dot(q, axis), across = abs(dot(q, vec2(-axis.y, axis.x)));
      float ray = exp(-abs(along) / 0.13) * exp(-across / (0.006 + 0.03 * exp(-abs(along) / 0.05)));
      vec3 tint = mix(vec3(0.95, 0.97, 1.0), 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + along * 2.2 + 0.1)), smoothstep(0.03, 0.25, abs(along)) * 0.8);
      sum += tint * ray * uGlint[i].z * 0.7;
    }
    return sum;
  }

  void main() {
    vec4 below = texture2D(uBehind, gl_FragCoord.xy / uBuffer);
    vec2 xy = (gl_FragCoord.xy - 0.5 * uBuffer) / uUnit;
    below.rgb += flares(xy);
    gl_FragColor = below;
    if (min(uSize.x, uSize.y) < 0.03) return;   // this block has sunk into the cube
    float pixel = 1.0 / uUnit;

    // All rays are parallel. The plain box, a pixel larger, tells where the march can start.
    vec3 rd = uTurn * vec3(0.0, 0.0, -1.0);
    vec3 ro = uTurn * (vec3(xy, 4.0) - uPlace);
    vec3 a = -ro / safe(rd), b = abs((uSize + pixel * 1.5) / safe(rd));
    vec3 enter = a - b, exit = a + b;
    float z = max(enter.x, max(enter.y, enter.z)), end = min(exit.x, min(exit.y, exit.z));
    if (z > end) return;

    // The closest approach gives a smooth outline.
    float near = 1e3, nearZ = z;
    for (int i = 0; i < 40; i++) {
      float d = sd(ro + rd * z);
      if (d < near) { near = d; nearZ = z; }
      if (d < 0.0004 || z > end) break;
      z += max(d, 0.0004);
    }
    float alpha = 1.0 - smoothstep(0.0004, pixel * 1.2, near);
    if (alpha <= 0.0) return;

    vec3 p = ro + rd * nearZ;
    vec3 n = normalAt(p, 0.0);
    if (dot(n, rd) > -0.02) n = normalize(n - rd * (dot(n, rd) + 0.02));
    vec3 rgb = crystal(p, n, rd);
    rgb = rgb / (1.0 + max(max(rgb.r, max(rgb.g, rgb.b)) - 0.8, 0.0));   // soft highlight shoulder
    rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4((max(rgb, 0.0) + flares(xy)) * alpha + below.rgb * (1.0 - alpha), alpha + below.a * (1.0 - alpha));
  }
`;
