/* The opening of the Process section: a line of light comes down to the text and flares open like a funnel,
   its light lands on the text, and then the two edges part and leave. The canvas only adds light. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uFlare, uLand, uDrift, uLeave, uFoot, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

void main(){
  // In heights of the viewport: x from the middle, up from the foot of the light, just above the text.
  float x=abs(gl_FragCoord.x-.5*uSize.x)/uSize.y;
  float aspect=uSize.x/uSize.y;
  float high=1.-uFoot;
  float up=gl_FragCoord.y/uSize.y-uFoot;

  // Each edge is a quarter of an ellipse. Very tall at first, so it is the straight line in the middle.
  float wide=.5*aspect+.12;
  float tall=exp(mix(log(14.),log(high*1.04),uFlare))*mix(1.,.6,uLeave);
  float stem=mix(.0006,.034*min(aspect,1.4),uFlare*uFlare)+.13*aspect*uDrift+(.5*aspect+.1)*uLeave*uLeave;
  vec2 q=vec2(min(x-stem-wide,0.)/wide,max(up,0.)/tall);
  float size=max(length(q),1e-4);
  float away=(1.-size)*size/max(length(q/vec2(wide,tall)),1e-4);   // below zero in the light

  // The edge is a thread at the foot and a band of light further up.
  float along=clamp(up/high,0.,1.);
  float grow=smoothstep(.02,.95,along);
  float thick=mix(.0007,.0095,grow*grow)*mix(.35,1.,smoothstep(0.,.5,uFlare));
  float soft=1.3/uSize.y+thick*.3;
  // Crisp towards the light, melting into the dark on the outer side.
  float band=away<0.?1.-smoothstep(thick*.6-soft*.5,thick*.6+soft,-away)
    :exp(-pow(away/(thick*1.25+soft),2.)*1.4);
  float ends=smoothstep(-.005,mix(.03,.20,uFlare),up);      // the edges dissolve before they reach the text
  float shine=mix(.45,1.,smoothstep(.05,.5,along))*ends;
  float drawn=smoothstep(0.,.25,uLine*(high+.3)-(high-up));  // the line runs down from the top
  float glow=exp(-abs(away)/(.004+.012*grow))*.34;

  float inside=max(-away,0.), outside=max(away,0.);
  float spread=mix(.03,.15,uFlare)*(.5+.5*along);
  float within=smoothstep(.02,-.02,away)*smoothstep(-.02,.10,up);
  float haze=exp(-inside/spread)*.40*smoothstep(0.,.3,uFlare)*within;
  float gap=.012+.045*along;
  float echo=away>0.?exp(-pow((outside-gap)/(gap*.62),2.))*.15*smoothstep(0.,.3,along)*(1.-.5*grow):0.;

  // The light gathers on its way down the funnel and spreads again where it lands.
  float throat=stem+.035+.30*max(up,0.)*max(up,0.)/high;
  float core=exp(-pow(x/throat,2.))*mix(.50,.16,smoothstep(0.,high,up))*smoothstep(-.10,.10,up)*mix(1.,.5,uDrift);
  float drop=max(-up+.05,0.);
  float fan=.05+stem+1.75*drop*(1.-.35*min(drop/.3,1.));
  float spill=exp(-pow(x/fan,2.))*exp(-pow(drop/.21,2.))*(.62*.09/(.05+fan)+.07)*smoothstep(.16,-.04,up);
  float pour=smoothstep(0.,.4,uLand*(high+.75)-(high-up));   // it runs down as the line opens

  vec3 light=mix(vec3(.62,.60,.82),vec3(.97,.97,1.),band*band)*band*shine;
  light+=vec3(.62,.66,.95)*glow*shine;
  light+=vec3(.36,.44,.80)*haze;
  light+=vec3(.42,.38,.72)*echo*ends;
  light*=drawn;
  light+=mix(vec3(.50,.58,.94),vec3(.90,.93,1.),clamp((core+spill)*1.9,0.,1.))*(core+spill)*pour*uLand*(1.-uLeave);
  light*=1.-smoothstep(.45,1.,uLeave);

  float level=max(light.r,max(light.g,light.b));
  light*=1.+(hash(gl_FragCoord.xy+floor(uTime*14.)*17.)-.5)*.07*(1.-band);
  light+=(hash(gl_FragCoord.yx+3.)-.5)/255.*step(.002,level);
  gl_FragColor=vec4(max(light,0.),clamp(level*.75,0.,1.));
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
  const at = Object.fromEntries(['uSize', 'uLine', 'uFlare', 'uLand', 'uDrift', 'uLeave', 'uFoot', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* foot: where the light ends, in viewport heights from the bottom. The others run 0..1:
       the line comes down, it flares open, its light lands on the text, the edges draw slowly apart, then they leave. */
    draw({line, flare, land, drift, leave, foot, time}) {
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uFlare, flare);
      gl.uniform1f(at.uLand, land);
      gl.uniform1f(at.uDrift, drift);
      gl.uniform1f(at.uLeave, leave);
      gl.uniform1f(at.uFoot, foot);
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
