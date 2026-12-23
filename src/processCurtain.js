/* The curtain of the Process section: upright streaks of blue light over the whole stage.
   A dark gap opens in the middle and pushes them out to both sides. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uOpen, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
// Bars of one brightness each, changing slowly; soft is how much two neighbours melt together.
float bars(float x,float seed,float soft,float pace){
  float i=floor(x), f=smoothstep(.5-.5*soft,.5+.5*soft,fract(x));
  float t=uTime*pace+hash(vec2(i,seed+7.))*6., t1=uTime*pace+hash(vec2(i+1.,seed+7.))*6.;
  float a=mix(hash(vec2(i,seed+floor(t))),hash(vec2(i,seed+floor(t)+1.)),smoothstep(0.,1.,fract(t)));
  float b=mix(hash(vec2(i+1.,seed+floor(t1))),hash(vec2(i+1.,seed+floor(t1)+1.)),smoothstep(0.,1.,fract(t1)));
  return mix(a,b,f);
}
vec3 blue(float v){
  vec3 c=mix(vec3(0.),vec3(.0,.06,.30),smoothstep(.10,.30,v));
  c=mix(c,vec3(.0,.21,.68),smoothstep(.28,.48,v));
  c=mix(c,vec3(.07,.47,.98),smoothstep(.46,.66,v));
  c=mix(c,vec3(.18,.62,1.),smoothstep(.66,.84,v));
  return mix(c,vec3(.36,.78,1.),smoothstep(.86,1.,v));
}

void main(){
  // In heights of the viewport, from the middle.
  float x=(gl_FragCoord.x-.5*uSize.x)/uSize.y;
  float reach=.5*uSize.x/uSize.y;
  float side=x<0.?-1.:1.;
  float soft=mix(.10,.26,uOpen)*min(1.,.45+reach*.6);
  float gap=mix(-soft,reach+soft*1.3,uOpen);
  float shade=smoothstep(gap-soft,gap+soft*.7,abs(x));

  // The streaks are carried outwards by the border of the gap.
  float s=x-side*max(gap,0.)*.8+uTime*.018;
  float v=bars(s*2.6+3.,1.,1.,.32)*.95+bars(s*9.,2.,.35,.25)*.34+bars(s*34.,3.,.25,.2)*.16+bars(s*110.,4.,.6,.0)*.06;
  v-=.50*exp(-pow((s+.22*reach)/(.34*reach),2.));   // a darker stretch left of the middle
  v=smoothstep(.26,1.16,v)*1.02;

  // Light gathers along the border: cream on the left, a cool teal on the right.
  float opened=smoothstep(.02,.22,uOpen);
  float rim=exp(-pow((abs(x)-gap-soft*.75)/(soft*.85),2.))*opened;
  v=mix(v,max(v,side<0.?.80:.56),rim);
  vec3 c=blue(v);
  float cream=exp(-pow((abs(x)-gap-soft*.12)/(soft*.42),2.))*opened;
  c=mix(c,side<0.?vec3(.78,.70,.64):vec3(.10,.34,.46),cream*(side<0.?.72:.55));

  c*=shade;
  c+=(hash(gl_FragCoord.xy)-.5)/255.*step(.004,shade);
  gl_FragColor=vec4(max(c,0.),shade);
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
  const at = Object.fromEntries(['uSize', 'uOpen', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* open: 0 the curtain covers the stage, 1 it has left it. time: seconds, moves the streaks. */
    draw(open, time) {
      gl.uniform1f(at.uOpen, open);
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
