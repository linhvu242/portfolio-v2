/* The opening of the Process section: a line of light flares upwards and outwards between two dark domes,
   light falls into the opening, and what lies behind the canvas shows there. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uFlare, uLeave, uSpot, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  // In heights of the viewport: x from the middle, up from the bottom, down from the top.
  float x=abs(gl_FragCoord.x-.5*uSize.x)/uSize.y;
  float aspect=uSize.x/uSize.y;
  float up=gl_FragCoord.y/uSize.y, down=1.-up;

  // Each dome is a quarter of an ellipse. Very tall at first, so its side is the straight line in the middle.
  float wide=.5*aspect+.12;
  float tall=exp(mix(log(14.),log(.46),uFlare))*(1.-.999*uLeave);
  float stem=mix(.0006,.095*min(aspect,1.4),uFlare*uFlare)+.3*uLeave;
  vec2 q=vec2(min(x-stem-wide,0.)/wide,up/tall);
  float size=max(length(q),1e-4);
  float away=(1.-size)*size/max(length(q/vec2(wide,tall)),1e-4);   // above zero in the dome

  // The edge is a thread at the bottom and a band of light further up.
  float along=clamp(up/min(tall,1.),0.,1.);
  float grow=smoothstep(.02,.95,along);
  float thick=mix(.0007,.0095,grow*grow)*mix(.35,1.,smoothstep(0.,.5,uFlare));
  float soft=1.3/uSize.y+thick*.3;
  // Crisp towards the opening, melting into the dark on the outer side.
  float band=away<0.?1.-smoothstep(thick*.6-soft*.5,thick*.6+soft,-away)
    :exp(-pow(away/(thick*1.25+soft),2.)*1.4);
  float shine=mix(.4,1.,smoothstep(.05,.5,along));
  float drawn=smoothstep(0.,.25,uLine*1.3-down);          // the line runs down from the top
  float glow=exp(-abs(away)/(.004+.012*grow))*.34;

  float inside=max(-away,0.), outside=max(away,0.);
  float spread=mix(.03,.17,uFlare)*(.5+.5*along);
  float haze=away<0.?exp(-inside/spread)*.42*smoothstep(0.,.3,uFlare):0.;
  haze*=1.+.9*exp(-up/.22);                               // the narrow foot of the opening holds more light
  float gap=.012+.045*along;
  float echo=away>0.?exp(-pow((outside-gap)/(gap*.62),2.))*.15*smoothstep(0.,.3,along)*(1.-.5*grow):0.;

  float fade=drawn*(1.-smoothstep(.55,1.,uLeave));
  vec3 light=mix(vec3(.62,.60,.82),vec3(.97,.97,1.),band*band)*band*shine;
  light+=vec3(.62,.66,.95)*glow*shine;
  light+=vec3(.36,.44,.80)*haze;
  light+=vec3(.42,.38,.72)*echo;
  light*=fade;

  // Light from above, falling through the opening onto the text.
  // It starts as thin as the line and widens with the opening. Every border is a bell curve, so none shows.
  float width=(.085+.15*down+.10*down*down)*mix(.06,1.,uSpot);
  float side=x/width;
  float beam=exp(-pow(side,2.3));
  float fall=down/mix(.30,.56,uSpot);
  float shaft=beam*(.62*exp(-fall*fall*1.15)+.05*exp(-down*1.6));
  shaft+=exp(-pow(x/(.16+.42*down),2.))*exp(-pow(down/.8,2.))*.05;
  float pool=exp(-pow(x/.42,2.)-pow((down-.55)/.13,2.))*.05;   // where the light lands, around the text
  shaft=(shaft+pool)*uSpot*smoothstep(.05,-.12,away-.05*(1.-uSpot));
  light+=mix(vec3(.95,.96,1.),vec3(.66,.76,1.),clamp(side*side*.55+down*.45,0.,1.))*shaft;

  float level=max(light.r,max(light.g,light.b));
  light*=1.+(hash(gl_FragCoord.xy+floor(uTime*14.)*17.)-.5)*mix(.22,.03,uSpot)*(1.-band);
  light+=(hash(gl_FragCoord.yx+3.)-.5)/255.;

  // The domes cover what lies behind; in the opening the light is only added to it.
  float cover=smoothstep(-soft,soft,away)*(1.-smoothstep(.8,1.,uLeave));
  float alpha=max(max(cover,1.-smoothstep(0.,.05,uFlare)),clamp(level*.6+band*shine*fade,0.,1.));
  gl_FragColor=vec4(max(light,0.),alpha);
}`;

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
  const at = Object.fromEntries(['uSize', 'uLine', 'uFlare', 'uLeave', 'uSpot', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* All run 0..1: the line appears, it flares into the opening, the domes sink away, light falls from above. */
    draw({line, flare, leave, spot, time}) {
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uFlare, flare);
      gl.uniform1f(at.uLeave, leave);
      gl.uniform1f(at.uSpot, spot);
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
