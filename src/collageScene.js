/*
 * The collage of the About page seen through the glass of the site, on one canvas.
 *   coming in  each piece starts as a flat streak of light and opens into the picture, split into colours and
 *              coloured on the way like the letters of the titles (soft-letter in reveal.css)
 *   the mouse  carries a drop of clear glass like those of the Hero: the middle only enlarges a little, so that the
 *              pictures stay readable, and the rim bends them and splits their light; the pieces lean and shift a
 *              little, the near ones more than the far ones
 *   at rest    now and then a slanted light runs over the pictures, also where there is no mouse
 * It only draws while something moves. Lengths are pixels of the artwork.
 */
const START = 0.2, OPEN = 1.6;          // seconds: before the first piece, and for each piece
const SWEEP = 1.9, REST = 7;            // seconds: one run of the light, and from one to the next
const REACH = 165;                      // radius of the drop at the mouse
const MARGIN = 0.14;                    // the canvas is larger than the artwork by this on each side, for the light

const VERTEX = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const fragment = count => `#version 300 es
precision highp float;
uniform sampler2D ${Array.from({length: count}, (_, i) => `uPicture${i}`).join(',')};
uniform vec4 uPlace[${count}];   // middle, width and height
uniform vec4 uPose[${count}];    // shift, angle, how far it has come in
uniform vec2 uCanvas, uFrom, uMouse, uPull;
uniform float uPixel, uDrop, uFlow, uSweep;
out vec4 result;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float bell(float d,float w){return exp(-d*d/(w*w));}
vec3 spectrum(float w){return vec3(smoothstep(.62,0.,w),1.-abs(2.*w-1.)*.95,smoothstep(.38,1.,w));}
vec4 look(int i,vec2 uv,float lod){
${Array.from({length: count}, (_, i) => `  ${i < count - 1 ? `if(i==${i})` : ''}return textureLod(uPicture${i},uv,lod);`).join('\n')}
}
// The colours of the titles while they open: blue, magenta, orange, then its own.
vec3 warm(float t){
  vec3 c=mix(vec3(.18,.42,1.),vec3(.78,.24,.77),smoothstep(0.,.25,t));
  c=mix(c,vec3(1.,.29,.12),smoothstep(.25,.5,t));
  return mix(c,vec3(1.,.75,.38),smoothstep(.5,.75,t));
}
// All pieces from back to front; w is the place in the spectrum, 0 red to 1 blue. Colours are premultiplied.
vec4 pieces(vec2 at,float w){
  vec4 sum=vec4(0.);
  for(int i=0;i<${count};i++){
    float t=uPose[i].w;
    if(t<=0.)continue;
    float open=1.-pow(1.-t,3.),shut=1.-open;
    vec2 size=uPlace[i].zw,d=at-uPlace[i].xy-uPose[i].xy;
    d.x+=(w-.5)*shut*300.;
    float c=cos(uPose[i].z),s=sin(uPose[i].z);
    d=vec2(c*d.x+s*d.y,c*d.y-s*d.x)/vec2(1.+.5*shut,mix(.035,1.,open));
    float soft=uPixel+shut*70.;
    vec2 over=abs(d)-size*.5;
    float cover=clamp(.5-over.x/soft,0.,1.)*clamp(.5-over.y/soft,0.,1.);
    if(cover<=0.)continue;
    vec4 c4=look(i,d/size+.5,log2(max(uPixel,1.)+shut*46.))*cover;
    float light=dot(c4.rgb,vec3(.2126,.7152,.0722)),own=smoothstep(.2,.85,t);
    c4.rgb=mix(warm(t)*(light*1.05+.06*c4.a),c4.rgb,.18+.82*own)*(1.+.25*shut);
    c4*=smoothstep(0.,.16,t);
    sum=c4+sum*(1.-min(c4.a,1.));
  }
  return sum;
}
void main(){
  vec2 frag=vec2(gl_FragCoord.x,uCanvas.y-gl_FragCoord.y),at=frag*uPixel+uFrom;
  float noise=hash(gl_FragCoord.xy);
  // the light that runs over: it bends what it passes a little
  vec2 slant=normalize(vec2(1.,.42));
  float line=dot(at,slant)-uSweep,pass=bell(line,95.);
  at-=slant*line/95.*pass*7.;
  // the drop of glass at the mouse, drawn out a little on its way and never quite round
  float size=${REACH}.*mix(.35,1.,uDrop);
  vec2 q=(at-uMouse)/size;
  q-=uPull*dot(q,uPull)*.3;
  float turn=atan(q.y,q.x),r=length(q)*(1.+.022*sin(turn*3.+uFlow*1.4)+.016*sin(turn*2.-uFlow*1.1));
  float drop=smoothstep(1.,1.-2.5*uPixel/size,r)*min(1.,uDrop*1.6);
  vec2 way=-q*size*(.13+.62*pow(min(r,1.),6.))*drop;
  bool split=drop>0.||pass>.02;
  for(int i=0;i<${count};i++)split=split||(uPose[i].w>0.&&uPose[i].w<1.);
  vec4 c;
  if(split){
    vec3 rgb=vec3(0.),whole=vec3(0.);float a=0.;
    for(int k=0;k<9;k++){
      float w=(float(k)+noise)/9.;vec3 band=spectrum(w);
      vec4 one=pieces(at+way*(1.+(w-.5)*.42)+slant*(w-.5)*pass*9.,w);
      rgb+=one.rgb*band;whole+=band;a+=one.a/9.;
    }
    c=vec4(rgb/whole,a);
  }else c=pieces(at,.5);
  // the light itself, white in the middle with a spectrum on either side
  float bright=dot(c.rgb,vec3(.2126,.7152,.0722));
  vec3 fan=vec3(bell(line+26.,60.),bell(line,60.),bell(line-26.,60.));
  c.rgb+=fan*(.10*c.a+.30*bright);
  // the drop: darker towards its rim, a thin coloured edge that is brightest up left, and the reflection of a lamp
  if(drop>0.){
    c.rgb*=1.-.35*drop*smoothstep(.72,1.,r);
    float lit=.35+.65*pow(.5+.5*cos(turn+2.3),2.);
    c.rgb+=mix(spectrum(.5+.5*sin(turn*1.5+uFlow*.35)),vec3(1.),.35)*bell(r-.965,.03)*lit*.75*drop;
    c.rgb+=vec3(.95,.97,1.)*bell(length((q-vec2(-.42,-.6))*vec2(1.,1.5)),.11)*.55*drop;
  }
  vec2 rim=min(frag,uCanvas-frag)/uCanvas;
  c*=smoothstep(0.,.07,min(rim.x,rim.y));   // nothing ends at the edge of the canvas
  result=vec4(c.rgb,clamp(max(c.a,max(c.r,max(c.g,c.b))),0.,1.));
}`;

/* Throws where there is no WebGL 2. `pieces` are {x, y, width, height, at, depth, angle, over}, `images` their loaded pictures. */
export function createCollage({host, canvas, pieces, images, width, height, onLost}) {
  const gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power'});
  if (!gl) throw new Error('no WebGL 2');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(pieces.length)]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getAttachedShaders(program).map(shader => gl.getShaderInfoLog(shader)).join('\n') || gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'p'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  const at = name => gl.getUniformLocation(program, name);
  const uniforms = Object.fromEntries(['uPose', 'uCanvas', 'uFrom', 'uMouse', 'uPull', 'uPixel', 'uDrop', 'uFlow', 'uSweep'].map(name => [name, at(name)]));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(at(`uPicture${i}`), i);
  });
  gl.uniform4fv(at('uPlace'), pieces.flatMap(({x, y, width: w, height: h}) => [x + w / 2, y + h / 2, w, h]));

  const last = Math.max(...pieces.map(piece => piece.at)) + START + OPEN;
  const poses = pieces.map(piece => ({x: 0, y: 0, angle: piece.angle}));
  const mouse = {x: width / 2, y: height / 2, toX: width / 2, toY: height / 2, drop: 0, on: false, leanX: 0, leanY: 0};
  let time = 0, flow = 0, sweepAt = last - 0.3, before = 0, frame = 0, timer = 0, visible = false, disposed = false;
  let quality = 1, slow = 0;

  const draw = () => {
    const sweep = (time - sweepAt) / SWEEP, far = width * 1.35 + 300;
    gl.uniform4fv(uniforms.uPose, pieces.flatMap((piece, i) =>
      [poses[i].x, poses[i].y, poses[i].angle, Math.min(1, Math.max(0, (time - START - piece.at) / OPEN))]));
    gl.uniform2f(uniforms.uMouse, mouse.x, mouse.y);
    gl.uniform2f(uniforms.uPull, Math.max(-1, Math.min(1, (mouse.toX - mouse.x) / REACH)), Math.max(-1, Math.min(1, (mouse.toY - mouse.y) / REACH)));
    gl.uniform1f(uniforms.uDrop, mouse.drop);
    gl.uniform1f(uniforms.uFlow, flow);
    gl.uniform1f(uniforms.uSweep, sweep > 0 && sweep < 1 ? -300 + far * sweep * sweep * (3 - 2 * sweep) : -9999);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resize = () => {
    const shown = host.clientWidth * Math.min(2, window.devicePixelRatio || 1) * quality;
    if (!shown) return;
    const pixel = width / shown;
    canvas.width = Math.round(width * (1 + 2 * MARGIN) / pixel);
    canvas.height = Math.round(height * (1 + 2 * MARGIN) / pixel);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uCanvas, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uFrom, -width * MARGIN, -height * MARGIN);
    gl.uniform1f(uniforms.uPixel, pixel);
    draw();
  };
  // The piece on top at a point of the artwork. The boxes are close enough: they hardly have empty corners.
  const under = (x, y) => {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const {x: left, y: top, width: w, height: h} = pieces[i];
      if (x > left && x < left + w && y > top && y < top + h) return i;
    }
    return -1;
  };
  const render = now => {
    frame = 0;
    if (!visible || disposed) return;
    const real = before ? (now - before) / 1000 : 1 / 60, delta = Math.min(real, 0.05);
    before = now;
    time += delta;
    const ease = rate => 1 - Math.exp(-delta * rate);
    mouse.x += (mouse.toX - mouse.x) * ease(11);
    mouse.y += (mouse.toY - mouse.y) * ease(11);
    mouse.drop += ((mouse.on && time > last - 0.4 ? 1 : 0) - mouse.drop) * ease(mouse.on ? 7 : 4);
    if (mouse.drop > 0.002) flow += delta;
    const over = mouse.on ? under(mouse.toX, mouse.toY) : -1;
    let moving = mouse.drop > 0.002 || mouse.on;
    pieces.forEach((piece, i) => {
      const pose = poses[i], x = -mouse.leanX * piece.depth * 42, y = -mouse.leanY * piece.depth * 42;
      const angle = i === over ? piece.over : piece.angle;
      if (Math.abs(x - pose.x) + Math.abs(y - pose.y) + Math.abs(angle - pose.angle) * 400 > 0.15) moving = true;
      pose.x += (x - pose.x) * ease(4);
      pose.y += (y - pose.y) * ease(4);
      pose.angle += (angle - pose.angle) * ease(5);
    });
    if (time > sweepAt + SWEEP) sweepAt += SWEEP + REST;
    draw();
    // Too slow for this GPU: fewer pixels.
    slow = real > 0.026 && real < 0.5 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 24 && quality > 0.55) { quality -= 0.15; slow = 0; resize(); }
    if (moving || time < last || time >= sweepAt) wake();
    else {
      before = 0;
      clearTimeout(timer);
      timer = setTimeout(() => { time = Math.max(time, sweepAt); wake(); }, (sweepAt - time) * 1000);
    }
  };
  const wake = () => { if (!frame && visible && !disposed) frame = requestAnimationFrame(render); };

  let pointer = null;   // where the mouse was last: scrolling moves the pictures under it
  const move = event => {
    if (event.pointerType !== 'mouse') return;
    pointer = {clientX: event.clientX, clientY: event.clientY, pointerType: 'mouse'};
    const box = host.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) { mouse.on = false; return; }
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    const was = mouse.on;
    mouse.on = x > 0 && x < 1 && y > 0 && y < 1;
    mouse.toX = x * width;
    mouse.toY = y * height;
    if (mouse.on && !was && mouse.drop < 0.05) { mouse.x = mouse.toX; mouse.y = mouse.toY; }   // it opens where the mouse comes in
    mouse.leanX = Math.max(-0.5, Math.min(0.5, event.clientX / window.innerWidth - 0.5));
    mouse.leanY = Math.max(-0.5, Math.min(0.5, event.clientY / window.innerHeight - 0.5));
    wake();
  };
  const scroll = () => { if (pointer) move(pointer); };
  const leave = () => { pointer = null; mouse.on = false; mouse.leanX = mouse.leanY = 0; wake(); };
  const lost = event => { event.preventDefault(); onLost(); };
  window.addEventListener('pointermove', move, {passive: true});
  window.addEventListener('scroll', scroll, {passive: true});
  document.documentElement.addEventListener('pointerleave', leave);
  canvas.addEventListener('webglcontextlost', lost);
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    before = 0;
    if (visible) wake(); else clearTimeout(timer);
  });
  views.observe(host);
  resize();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('scroll', scroll);
    document.documentElement.removeEventListener('pointerleave', leave);
    canvas.removeEventListener('webglcontextlost', lost);
    sizes.disconnect();
    views.disconnect();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
export const CANVAS_MARGIN = MARGIN;
