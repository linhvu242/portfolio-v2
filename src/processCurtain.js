/* The light of the Process section: a level line that opens between two curved masses of dark,
   pinched in the middle where the glass stands. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uOpen, uCenter, uPinch, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  float u=abs(gl_FragCoord.x/uSize.x*2.-1.);                     // 0 middle, 1 sides
  float v=abs(gl_FragCoord.y/uSize.y-(1.-uCenter));              // from the line, in stage heights
  float breath=1.+.025*sin(uTime*.55);
  float high=(.004+uOpen*(.014+.215*pow(u,2.1)))*breath*(1.-.42*uPinch);
  float soft=.003+uOpen*(.055+.075*u);
  // A wide, soft border: bright inside, a long tail into the dark.
  float d=(v-high)/soft;
  float band=d<0.?1.-.5*exp(d*2.2):.5*exp(-pow(d*1.05,1.45));
  band=mix(band,exp(-pow(v/.0022,2.))+.30*exp(-v/.016),1.-smoothstep(0.,.22,uOpen));
  float across=mix(.30,.60,smoothstep(0.,.95,u));
  float drawn=smoothstep(uLine*1.25,uLine*1.25-.25,u);
  float light=band*mix(.92*exp(-pow(u/.85,2.)),across,smoothstep(0.,.3,uOpen))*drawn;
  vec3 c=vec3(.004)+vec3(.975,.985,1.)*light;
  c+=(hash(gl_FragCoord.xy)-.5)*(.012+.020*light);
  gl_FragColor=vec4(max(c,0.),1.);
}`;

export function createProcessCurtain(canvas) {
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false});
  if (!gl) throw new Error('WebGL is not available');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Program failed');
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['uSize', 'uLine', 'uOpen', 'uCenter', 'uPinch', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* line and open run 0..1; center: height of the line from the top, as a share of the stage;
       pinch: 0..1, narrows the light while the step changes. */
    draw({line, open, center, pinch, time}) {
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uOpen, open);
      gl.uniform1f(at.uCenter, center);
      gl.uniform1f(at.uPinch, pinch);
      gl.uniform1f(at.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
