/* The light of the Process section: a level line that opens between two curved masses of dark,
   pinched in the middle where the glass stands. It then goes out, leaving one beam that goes into
   the glass and comes out on the far side split into a fan of colours. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uOpen, uFull, uOff, uBeam, uTime;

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
  float light=band*mix(.92*exp(-pow(u/.85,2.)),across,smoothstep(0.,.3,uOpen))*drawn*mix(1.,.6,uFull)*(1.-uOff);
  light*=1.-.55*uFull*exp(-pow((gl_FragCoord.y/uSize.y-.5)/.24,2.)-pow(u/.8,2.));   // darker behind the headline, in the middle
  vec3 c=vec3(.004)+vec3(.975,.985,1.)*light;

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

/* The inner edge of the draft orbit's disc, as that of a lens: thin crescents of split light lie along it, one over the
   other, thick in the middle and running out into the rim. One cluster, a small one across from it, and a faint blue
   haze further in. They go round slowly. The middle stays black for the glass. */
const LENS = `
precision highp float;
uniform vec2 uMiddle;
uniform float uRadius, uOn, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float apart(float a,float b){return abs(mod(a-b+3.14159265,6.2831853)-3.14159265);}
// From the rim inwards: pale yellow, orange, red, magenta, violet, blue. As in the glass.
vec3 hue(float w){
  vec3 c=mix(vec3(1.,.86,.50),vec3(1.,.46,.10),smoothstep(0.,.22,w));
  c=mix(c,vec3(1.,.13,.10),smoothstep(.18,.40,w));
  c=mix(c,vec3(.80,.12,.72),smoothstep(.38,.58,w));
  c=mix(c,vec3(.34,.22,1.),smoothstep(.55,.76,w));
  return mix(c,vec3(.10,.46,1.),smoothstep(.74,1.,w));
}
// at: its middle; wide: how far it reaches to either side; inset, split: how far in it lies there, and its colours after it.
vec3 crescent(float r,float a,float at,float wide,float inset,float split,float thin){
  float d=apart(a,at)/(wide*mix(.35,1.,uOn));
  if(d>1.)return vec3(0.);
  float body=pow(.5+.5*cos(d*3.14159265),1.15);
  vec3 sum=vec3(0.);
  for(int i=0;i<12;i++){
    float w=(float(i)+.5)/12.;
    float line=.982-body*(inset+split*w),soft=thin+split*body*.075;
    sum+=hue(w)*exp(-pow((r-line)/soft,2.));
  }
  return sum*body;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uMiddle)/uRadius;
  float r=length(p);
  if(r>1.||r<.42)discard;
  float a=atan(p.y,p.x),turn=.9-uTime*.13,sway=sin(uTime*.31),swell=sin(uTime*.23+1.);
  vec3 c=crescent(r,a,turn,1.35+.12*swell,.012,.100,.0035)*.50;
  c+=crescent(r,a,turn-.62+.10*sway,.80,.085,.050,.0030)*.30;
  c+=crescent(r,a,turn+.55-.12*sway,.95,.030,.150,.0030)*.20;
  c+=crescent(r,a,turn+3.05+.16*sway,.62+.08*swell,.010,.060,.0030)*.42;
  c+=crescent(r,a,turn+3.42+.10*swell,.42,.050,.035,.0028)*.22;
  float main_=pow(max(0.,1.-apart(a,turn)/2.1),1.5),other=pow(max(0.,1.-apart(a,turn+3.1)/1.1),1.5);
  float in_=(1.-r)/.30;
  c+=vec3(.07,.17,.60)*(main_*.42+other*.20)*exp(-in_*in_*1.6);
  // The hot edge itself, and a dark hair between it and the ring of the steps.
  c+=vec3(1.,.95,.88)*(main_*main_*.55+other*other*.35)*exp(-pow((r-.978)/.0035,2.));
  c*=smoothstep(.996,.980,r)*uOn;
  c=1.-exp(-c*1.25);
  c+=(hash(gl_FragCoord.xy)-.5)*.012*smoothstep(0.,.02,max(c.r,c.b));
  gl_FragColor=vec4(max(c,0.),0.);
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

export function createProcessCurtain(canvas) {
  const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false});
  if (!gl) throw new Error('WebGL is not available');
  const program = link(gl, FRAGMENT);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['uSize', 'uLine', 'uOpen', 'uFull', 'uOff', 'uBeam', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));
  let edge = null, scale = 1;   // the lens: made when it is first needed
  const drawLens = ({on, radius}, time) => {
    if (!edge) {
      const made = link(gl, LENS);
      edge = {program: made, at: Object.fromEntries(['uMiddle', 'uRadius', 'uOn', 'uTime'].map(name => [name, gl.getUniformLocation(made, name)]))};
    }
    const x = canvas.width / 2, y = canvas.height / 2, reach = radius * scale;
    gl.useProgram(edge.program);
    gl.uniform2f(edge.at.uMiddle, x, y);
    gl.uniform1f(edge.at.uRadius, reach);
    gl.uniform1f(edge.at.uOn, on);
    gl.uniform1f(edge.at.uTime, time);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(x - reach), Math.floor(y - reach), Math.ceil(2 * reach) + 1, Math.ceil(2 * reach) + 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(program);
  };

  return {
    resize(width, height, ratio) {
      scale = ratio;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* line: the line is drawn; open: the two masses part; full: they go on until the screen is all light; off: the light goes out; beam: how
       far the beam has travelled into the glass and out of it. All 0..1. lens: the lit edge of the disc, how much of it and its radius in px. */
    draw({line, open, full, off, beam, time, lens}) {
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uOpen, open);
      gl.uniform1f(at.uFull, full);
      gl.uniform1f(at.uOff, off);
      gl.uniform1f(at.uBeam, beam);
      gl.uniform1f(at.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (lens?.on > 0) drawLens(lens, time);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      if (edge) gl.deleteProgram(edge.program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
