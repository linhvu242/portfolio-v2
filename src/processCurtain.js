import {LENS, SMOKE} from './orbitLight';

/* The light of the Process section: a level line that opens between two curved masses of dark,
   pinched in the middle where the glass stands. It then goes out, leaving one beam that goes into
   the glass and comes out on the far side split into a fan of colours. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uOpen, uFull, uOff, uBeam, uTime, uStudio, uWords;

float bell(float d,float w){return exp(-d*d/(w*w));}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  float u=abs(gl_FragCoord.x/uSize.x*2.-1.);                     // 0 middle, 1 sides
  float v=abs(gl_FragCoord.y/uSize.y-.5);              // from the line, in stage heights
  float breath=1.+.025*sin(uTime*.55);
  float high=(.004+uOpen*(.014+.215*pow(u,2.1)))*breath;
  float soft=.003+uOpen*(.055+.075*u);
  // The two masses keep parting, keeping their curve, until they have left the screen.
  high=mix(high,.72+.36*pow(u,2.1),uFull);
  soft=mix(soft,.16,uFull);
  // A wide, soft border: bright inside, a long tail into the dark.
  float d=(v-high)/soft;
  float band=d<0.?1.-.5*exp(d*2.2):.5*exp(-pow(d*1.05,1.45));
  band=mix(band,exp(-pow(v/.0022,2.))+.30*exp(-v/.016),1.-smoothstep(0.,.22,uOpen));
  float across=mix(.30,.60,smoothstep(0.,.95,u));
  float drawn=smoothstep(uLine*1.25,uLine*1.25-.25,u);
  float field=across*mix(1.,.6,uFull)*(1.-.55*uFull*exp(-pow((gl_FragCoord.y/uSize.y-.5)/.24,2.)-pow(u/.8,2.)));   // darker behind the headline, in the middle
  if(uStudio>0.){
    // Two soft lamps out at the sides, the left one higher and brighter: from pale grey over many steps down to nearly black.
    vec2 p=vec2(gl_FragCoord.x/uSize.x*2.-1.,gl_FragCoord.y/uSize.y-.5);
    float sway=.03*sin(uTime*.21);
    // Where the headline reaches out to the sides, they stand above and below it instead, slantwise.
    float narrow=smoothstep(.52,.74,uWords);
    vec4 left=mix(vec4(-1.12,.13,.58,.62),vec4(-.75,.46,1.05,.27),narrow),right=mix(vec4(1.12,-.12,.56,.60),vec4(.85,-.48,1.,.24),narrow);   // xy, reach
    vec2 l=(p-left.xy-vec2(0.,sway))/left.zw,q=(p-right.xy-vec2(0.,sway))/right.zw;
    float lamps=.80*exp(-dot(l,l))+.62*exp(-dot(q,q));
    field=mix(across*1.12,.012+lamps,uFull);
  }
  float light=band*mix(.92*exp(-pow(u/.85,2.)),field,smoothstep(0.,.3,uOpen))*drawn*(1.-uOff);
  vec3 c=vec3(.004)+mix(vec3(.975,.985,1.),vec3(1.),uStudio)*light;

  /* the beam: white on its way in, a fan of colours on its way out */
  if(uBeam>0.){
    float unit=min(uSize.y,uSize.x*1.55);
    vec2 p=vec2(gl_FragCoord.x-uSize.x*.5,uSize.y*.5-gl_FragCoord.y)/unit;
    p.y+=.5;
    vec2 from=vec2(-uSize.x*.5/unit,.47),into=vec2(0.,.505),ray=into-from;
    float head=uBeam*2.;
    float t=clamp(dot(p-from,ray)/dot(ray,ray),0.,1.);
    float d=length(p-from-ray*t);
    float in_=smoothstep(t-.12,t,min(head,1.12));
    c+=(vec3(1.,.96,.88)*bell(d,.0018+.0022*t)+vec3(.9,.92,1.)*.14*bell(d,.02))*in_*(.35+.65*t);
    float x=p.x-into.x;
    if(x>0.){
      float slope=(p.y-into.y)/(x+.03);
      float w=(slope+.035)/.30;                                  // red above, blue below
      vec3 hue=vec3(smoothstep(.62,0.,w),1.-abs(2.*w-1.)*.95,smoothstep(.38,1.,w));
      float shape=smoothstep(-.12,.14,w)*smoothstep(1.12,.86,w);
      float rays=.62+.38*pow(.5+.5*sin(w*31.+sin(w*11.)*2.+uTime*.6),2.);
      float out_=smoothstep(x-.1,x,(head-1.)*uSize.x/unit*.65);
      c+=hue*shape*rays*out_*.8*exp(-x/.75);
    }
  }
  c+=(hash(gl_FragCoord.xy)-.5)*(.012+.020*light);
  gl_FragColor=vec4(max(c,0.),1.);
}`;

function link(gl, fragment) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Program failed');
  return program;
}

/** studio: the light of the orbit, with more contrast than that of the dial */
export function createProcessCurtain(canvas, studio = false) {
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false});
  if (!gl) throw new Error('WebGL is not available');
  const program = link(gl, FRAGMENT);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['uSize', 'uLine', 'uOpen', 'uFull', 'uOff', 'uBeam', 'uTime', 'uStudio', 'uWords'].map(name => [name, gl.getUniformLocation(program, name)]));
  gl.uniform1f(at.uStudio, studio ? 1 : 0);
  let edge = null, scale = 1;   // the light in the disc: made when it is first needed
  const drawLens = ({on, radius, fill, rim}, time, high) => {
    if (!edge) {
      const made = link(gl, rim ? LENS : SMOKE);
      edge = {program: made, at: Object.fromEntries(['uMiddle', 'uRadius', 'uOn', 'uTime', 'uGrain', 'uFill'].map(name => [name, gl.getUniformLocation(made, name)]))};
    }
    const x = canvas.width / 2, y = canvas.height / 2, reach = radius * scale;
    gl.useProgram(edge.program);
    gl.uniform2f(edge.at.uMiddle, x, y);
    gl.uniform1f(edge.at.uRadius, reach);
    gl.uniform1f(edge.at.uOn, on);
    gl.uniform1f(edge.at.uTime, time);
    gl.uniform1f(edge.at.uFill, fill);
    gl.uniform1f(edge.at.uGrain, Math.max(1, Math.round(scale * .6)));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.scissor(Math.floor(x - reach), Math.floor(y - reach), Math.ceil(2 * reach) + 1, Math.max(0, Math.min(Math.ceil(2 * reach) + 1, high - Math.floor(y - reach))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    gl.useProgram(program);
  };

  return {
    /* words: how much of the width the headline takes, 0..1 */
    resize(width, height, ratio, words = 0) {
      scale = ratio;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
      gl.uniform1f(at.uWords, words);
    },
    /* line: the line is drawn; open: the two masses part; full: they go on until the screen is all light; off: the light goes out; beam: how
       far the beam has travelled into the glass and out of it. All 0..1. lens: the light in the disc of the orbit, how much of it, its
       radius in px, how far the steps have filled it, and whether it is the rim or the smoke. above: how many px at the top nobody sees. */
    draw({line, open, full, off, beam, time, lens, above = 0}) {
      const high = Math.max(0, canvas.height - Math.max(0, Math.floor(above * scale)));
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uOpen, open);
      gl.uniform1f(at.uFull, full);
      gl.uniform1f(at.uOff, off);
      gl.uniform1f(at.uBeam, beam);
      gl.uniform1f(at.uTime, time);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, canvas.width, high);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (lens?.on > 0) drawLens(lens, time, high);
      gl.disable(gl.SCISSOR_TEST);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      if (edge) gl.deleteProgram(edge.program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
