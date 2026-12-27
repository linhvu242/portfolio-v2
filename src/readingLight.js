/*
 * The light that reads the page before its summary opens (CasePage.jsx): an arch of light with a trail of fine dots goes
 * down the screen, then all of it is drawn into the button. It is added to what is on the screen, so text and pictures
 * light up under it. The colours are those of the glass cube on the button.
 */
const SHADER = `
precision highp float;
uniform vec2 size, target;
uniform float scale, sweep, gather, life, time;

vec3 hue(float t) {   // blue, violet, pink, orange and back
  t = fract(t) * 4.;
  vec3 blue = vec3(.16, .38, 1.), violet = vec3(.5, .22, 1.), pink = vec3(1., .2, .56), orange = vec3(1., .43, .16);
  float k = smoothstep(0., 1., fract(t));
  return t < 1. ? mix(blue, violet, k) : t < 2. ? mix(violet, pink, k) : t < 3. ? mix(pink, orange, k) : mix(orange, blue, k);
}
float bell(float x) { return exp(-x * x); }

void main() {
  vec2 p = gl_FragCoord.xy / scale; p.y = size.y - p.y;
  // The dots stand in rows set off by half; each takes the light of its middle, so that it stays round.
  float cell = 6., row = floor(p.y / cell), shift = mod(row, 2.) * .5;
  vec2 dot_ = vec2((floor(p.x / cell - shift) + .5 + shift) * cell, (row + .5) * cell);
  float light[2];
  for (int i = 0; i < 2; i++) {
    vec2 q = i == 0 ? p : dot_, uv = q / size;
    float side = uv.x * 2. - 1., wave = .035 * sin(uv.x * 5. + time * 2.3) + .02 * sin(uv.x * 11. - time * 3.1);
    float d = uv.y - (mix(-.3, 1.3, sweep) + .2 * side * side - .1 + wave);   // below the arch: more than 0
    float trail = i == 0 ? .17 : .3;
    float band = bell(d / (d > 0. ? .075 : trail)) * (1. - smoothstep(.35, 1., gather));
    float far = length((q - target) / vec2(max(size.x * .5, 320.), size.y)), ring = 1.15 * (1. - gather);
    float pull = bell((far - ring) / (.1 + .22 * ring)) * smoothstep(0., .3, gather);
    light[i] = max(band, pull * .85);
  }
  vec2 rim = min(p, size - p);
  float edge = exp(-min(rim.x, rim.y) / 22.) * .55 * smoothstep(0., .25, sweep) * (1. - smoothstep(.2, .9, gather));
  float core = exp(-length((p - target) * vec2(.55, 1.)) / 46.) * smoothstep(.45, 1., gather);
  float radius = 2.5 * sqrt(light[1]);
  float dots = smoothstep(radius + .7, radius - .7, length(p - dot_)) * smoothstep(.02, .25, light[1]);
  float soft = light[0] * light[0] * .5 + edge + core * .8;
  vec3 color = hue(p.x / size.x * .62 + p.y / size.y * .3 - time * .16);
  vec3 lit = (color * soft + mix(color, vec3(1.), .22) * dots * light[1] * .62) * life;
  // Some of what lies under it is held back, or nothing would be seen over a white screenshot.
  gl_FragColor = vec4(lit, clamp((soft * .75 + dots * light[1] * .45) * life, 0., .8));
}`;

const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

function program(gl) {
  const made = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, 'attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}'], [gl.FRAGMENT_SHADER, SHADER]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
}

/** Plays once, for `seconds`, before `button` and into it. `onGathered` is called when the light has reached the button, at once where there is no WebGL. Returns what stops it. */
export function readingLight(button, seconds, onGathered) {
  const canvas = document.createElement('canvas');
  canvas.className = 'case-light';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false});
  const shader = gl && program(gl);
  if (!shader) { onGathered(); return () => {}; }
  const box = button.parentElement;
  box.before(canvas);
  gl.useProgram(shader);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(shader, 'at'));
  gl.vertexAttribPointer(gl.getAttribLocation(shader, 'at'), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['size', 'target', 'scale', 'sweep', 'gather', 'life', 'time'].map(name => [name, gl.getUniformLocation(shader, name)]));

  let frame, start, last, slow = 0, gathered = false, scale = Math.min(window.devicePixelRatio || 1, 1.5);
  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  const draw = now => {
    start ??= now;
    // A device that cannot keep up gets fewer pixels, once.
    if (last && now - last > 30 && ++slow === 4) scale *= .6;
    last = now;
    const done = (now - start) / 1000 / seconds, width = canvas.clientWidth, height = canvas.clientHeight;
    if (done >= 1) { stop(); return; }
    const w = Math.round(width * scale), h = Math.round(height * scale);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const place = button.getBoundingClientRect();
    gl.uniform2f(at.size, width, height);
    gl.uniform2f(at.target, place.left + place.width / 2, place.top + place.height / 2);
    gl.uniform1f(at.scale, scale);
    gl.uniform1f(at.sweep, clamp(done / .62) ** 1.15);
    gl.uniform1f(at.gather, smooth((done - .44) / .36));
    gl.uniform1f(at.life, smooth(done / .08) * (1 - smooth((done - .8) / .2)));
    gl.uniform1f(at.time, (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!gathered && done > .78) { gathered = true; onGathered(); }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return stop;
}
