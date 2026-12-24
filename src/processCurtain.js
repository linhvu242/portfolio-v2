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

/* The inner edge of the draft orbit's disc, as that of a lens: veils of split light lie along it, soft as if out of focus.
   One gathering of light, a smaller one across from it, and a faint blue haze further in. How deep each veil hangs and how
   bright it is wanders along the rim and in time, so the light flows rather than turns. The middle stays black for the glass. */
const LENS = `
precision highp float;
uniform vec2 uMiddle;
uniform float uRadius, uOn, uTime, uGrain;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float apart(float a,float b){return abs(mod(a-b+3.14159265,6.2831853)-3.14159265);}
// Smooth noise, 0..1; its slope has no breaks.
float drift(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
// The same along the rim, without a seam: it is read on a circle that slides with time.
float along(float a,float size,vec2 from){
  vec2 p=vec2(cos(a),sin(a))*size+from;
  return .65*drift(p)+.35*drift(p*1.9+7.3);
}
// From the rim inwards: pale yellow, orange, red, magenta, violet, blue. As in the glass.
vec3 hue(float w){
  vec3 c=mix(vec3(1.,.80,.42),vec3(1.,.42,.08),smoothstep(0.,.24,w));
  c=mix(c,vec3(.98,.10,.12),smoothstep(.18,.42,w));
  c=mix(c,vec3(.66,.08,.62),smoothstep(.38,.60,w));
  c=mix(c,vec3(.24,.18,1.),smoothstep(.54,.76,w));
  return mix(c,vec3(.03,.42,1.),smoothstep(.72,1.,w));
}
float gather(float a,float at,float wide){float d=min(apart(a,at)/wide,1.);return .5+.5*cos(d*3.14159265);}
// A veil at one angle. x: how much light gathers there, y: how deep it hangs.
vec2 hang(float a,float turn,vec2 slide){
  float body=gather(a,turn,1.85)+.55*gather(a,turn+3.05,1.15);
  return vec2(body,body*(.45+1.25*along(a,1.05,slide)));
}
// The colours leave at angles of their own, so they part along the rim as well: from is the first one's, to the last one's.
// inset, split: how far in it lies at its deepest, and its colours after it. blur: how far out of focus.
float veil(float r,float w,vec2 from,vec2 to,float inset,float split,float blur){
  vec2 at=mix(from,to,w);
  float d=(r-.988+at.y*(inset+split*w))/(.004+at.y*(blur+split*(.10+.16*w)));
  d*=d>0.?1.2:.62;             // feathers inwards
  return exp(-d*d)*at.x*at.x;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uMiddle)/uRadius;
  float r=length(p);
  if(r>1.||r<.3)discard;
  float a=atan(p.y,p.x);
  float turn=.9-uTime*.10+.34*sin(uTime*.19)+.16*sin(uTime*.31+2.);
  vec3 c=vec3(0.);
  if(r>.45){
    vec2 slide=vec2(uTime*.055,-uTime*.041);
    vec2 s1=slide+vec2(11.7,5.3),s2=slide+vec2(23.4,10.6),s3=slide+vec2(35.1,15.9);
    float t2=turn-.45+.22*sin(uTime*.23),t3=turn+.50+.26*sin(uTime*.17+1.),b=a-.08,e=a+.08;
    vec2 b1=hang(b,turn,s1),e1=hang(e,turn,s1),b2=hang(b,t2,s2),e2=hang(e,t2,s2),b3=hang(b,t3,s3),e3=hang(e,t3,s3);
    vec3 glow=smoothstep(.02,.66,vec3(along(a+.4,1.3,s1.yx+3.1),along(a+.4,1.3,s2.yx+3.1),along(a+.4,1.3,s3.yx+3.1)))*vec3(2.5,1.25,1.5);
    for(int i=0;i<12;i++){
      float w=(float(i)+.5)/12.;
      c+=hue(w)*(1.25-.45*w)*(veil(r,w,b1,e1,.008,.150,.007)*glow.x+veil(r,w,b2,e2,.070,.105,.010)*glow.y+veil(r,w,b3,e3,.004,.050,.004)*glow.z);
    }
    c/=12.;
  }
  float main_=gather(a,turn,2.3),other=gather(a,turn+3.05,1.4);
  float in_=(1.-r)/.34;
  c+=vec3(.04,.12,.42)*(main_*.38+other*.18)*exp(-in_*in_*1.5);
  c*=smoothstep(1.,.970,r)*uOn;
  c=1.-exp(-c*1.05);
  // The grain of the titles: it lies in the light only.
  float grain=hash(floor(gl_FragCoord.xy/uGrain));
  c*=1.12-.42*grain;
  gl_FragColor=vec4(c,0.);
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
      edge = {program: made, at: Object.fromEntries(['uMiddle', 'uRadius', 'uOn', 'uTime', 'uGrain'].map(name => [name, gl.getUniformLocation(made, name)]))};
    }
    const x = canvas.width / 2, y = canvas.height / 2, reach = radius * scale;
    gl.useProgram(edge.program);
    gl.uniform2f(edge.at.uMiddle, x, y);
    gl.uniform1f(edge.at.uRadius, reach);
    gl.uniform1f(edge.at.uOn, on);
    gl.uniform1f(edge.at.uTime, time);
    gl.uniform1f(edge.at.uGrain, Math.max(1, Math.round(scale * .6)));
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
