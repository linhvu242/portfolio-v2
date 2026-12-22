/* The opening of the Process section: a line of light in the dark parts into two curved edges,
   and what lies behind the canvas shows between them. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLight, uPart, uLeave, uTop, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  // Heights of the viewport; x from the middle, d downwards from the point where the edges meet.
  float x=abs(gl_FragCoord.x-.5*uSize.x)/uSize.y;
  float aspect=uSize.x/uSize.y;
  float top=mix(uTop,-.9,uLeave);
  float d=1.-gl_FragCoord.y/uSize.y-top;
  float below=max(d,0.);

  float bend=mix(1.85,1.25,uLeave);
  float reach=uPart*mix(.62,.62+.75*aspect,uLeave);
  float edge=reach*pow(below,bend)+uLeave*uLeave*.12*aspect;
  float slope=reach*bend*pow(max(below,1e-3),bend-1.);
  float away=(x-edge)/sqrt(1.+slope*slope);   // below zero between the edges

  // The edge is a thread at the top and a band of light lower down.
  float grow=smoothstep(.02,.95,below);
  float thick=mix(.0007,.0095,grow*grow)*mix(.35,1.,smoothstep(0.,.25,uPart));
  float soft=1.3/uSize.y+thick*.3;
  // Crisp towards the opening, melting into the dark on the outer side.
  float band=away<0.?1.-smoothstep(thick*.6-soft*.5,thick*.6+soft,-away)
    :exp(-pow(away/(thick*1.25+soft),2.)*1.4);
  float shine=mix(.28,1.,smoothstep(.08,.55,below))*smoothstep(0.,.1,below);
  float drawn=smoothstep(0.,.18,uLight*1.25-below);          // the line runs down from the top
  float glow=exp(-abs(away)/(.004+.012*grow))*.34;

  float inside=max(-away,0.), outside=max(away,0.);
  float spread=.03+.17*below*min(1.,uPart*1.6);
  float haze=away<0.?exp(-inside/spread)*.40*mix(.35,1.,grow)*smoothstep(0.,.3,uPart):0.;
  float gap=.012+.045*below;
  float echo=away>0.?exp(-pow((outside-gap)/(gap*.62),2.))*.15*smoothstep(.0,.3,below)*(1.-.5*grow):0.;

  float fade=drawn*(1.-smoothstep(.72,1.,uLeave));
  vec3 light=mix(vec3(.62,.60,.82),vec3(.97,.97,1.),band*band)*band*shine*mix(1.,.86,smoothstep(.5,1.,below));
  light+=vec3(.62,.66,.95)*glow*shine;
  light+=vec3(.40,.45,.68)*haze;
  light+=vec3(.42,.38,.72)*echo;
  light*=fade;
  float level=max(light.r,max(light.g,light.b));
  light*=1.+(hash(gl_FragCoord.xy+floor(uTime*14.)*17.)-.5)*.34*(1.-band);
  light+=(hash(gl_FragCoord.yx+3.)-.5)/255.;

  // Outside the edges the dark covers everything; between them only the light is added.
  float cover=smoothstep(-soft,soft,away);
  float open=smoothstep(0.,.02,uPart);
  float alpha=max(mix(1.,cover,open),clamp(level*.6+band*shine*fade,0.,1.));
  gl_FragColor=vec4(max(light,0.)+vec3(.004)*alpha*cover*(1.-uLeave),alpha);
}`;

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => value * value * (3 - 2 * value);

/* The stages of the opening at progress 0..1: the line appears, the edges part, then they leave the screen. */
export const doorStages = progress => ({
  light: smooth(clamp(progress / 0.26)),
  part: smooth(clamp((progress - 0.2) / 0.42)),
  leave: Math.pow(clamp((progress - 0.5) / 0.5), 1.7)
});

export function createProcessDoor(canvas) {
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
  const at = Object.fromEntries(['uSize', 'uLight', 'uPart', 'uLeave', 'uTop', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* top: where the edges meet at first, in viewport heights from the upper side */
    draw(progress, time = 0, top = 0.06) {
      const {light, part, leave} = doorStages(progress);
      gl.uniform1f(at.uLight, light);
      gl.uniform1f(at.uPart, part);
      gl.uniform1f(at.uLeave, leave);
      gl.uniform1f(at.uTop, top);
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
