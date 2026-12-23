/*
 * How glass that is not seen itself bends what lies under the mouse: the large titles (glassText.js) and
 * the work pictures (WorkSelection.jsx) use the same bend, in the shape of the liquid glass of the Hero.
 */
export const BEND = /* glsl */`
  // q: from the mouse, in units of the reach. 1 in the middle, 0 at the edge and flat there.
  float bendAt(vec2 q) { float f = max(1.0 - dot(q, q), 0.0); return f * f; }

  // Where to look instead of q, as a way from it. Enlarged in the middle and pressed together towards the
  // edge, as through a lens; slow waves make it lopsided and keep it flowing. pull: the mouse is ahead by this.
  vec2 bendWay(vec2 q, float time, vec2 pull) {
    vec2 wave = vec2(sin(q.y * 5.0 + time * 1.3) + 0.6 * sin(q.x * 3.1 - time * 0.9 + 1.7),
                     sin(q.x * 4.4 - time * 1.1) + 0.6 * sin(q.y * 3.3 + time * 0.8 + 0.6));
    return (-q * 0.5 + wave * 0.19 - pull * 0.5) * bendAt(q);
  }
`;
