/* The light that lets the visitor into the Process section: a slit that opens like a door onto a
   glossy floor, its borders split into colours, and then goes out altogether. */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uLine, uOpen, uGlow, uTime;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec3 spectrum(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
float bell(float d,float w){return exp(-d*d/(w*w));}

/* One upright border of the door: a hot core, red on one side and blue on the other. */
vec3 upright(vec2 p,float x,float top,float foot,float w){
  float d=p.x-x;
  float span=smoothstep(top,top+.12,p.y)*smoothstep(foot+.006,foot-.006,p.y);
  float rise=smoothstep(foot-(foot-top)*uLine*1.15,foot-(foot-top)*uLine*1.15+.1,p.y);
  vec3 core=vec3(bell(d+w*.8,w),bell(d,w),bell(d-w*.8,w));
  float hue=p.y*2.3+.04*sin(p.y*23.+uTime*.7);
  vec3 tint=mix(vec3(1.,.74,.2),spectrum(hue),smoothstep(.12,.34,abs(p.y-.47)));
  float hot=bell(p.y-.52,.1);
  vec3 c=core*tint*1.2+vec3(1.,.97,.86)*bell(d,w*.55)*(.35+1.3*hot);
  c+=tint*.13*exp(-abs(d)/(w*6.));
  return c*span*rise;
}

/* A streak lying on the floor, from a point towards a direction, with colours across its width. */
vec3 streak(vec2 p,vec2 from,vec2 to,float w,float spread,float reach){
  vec2 a=normalize(to),q=p-from;
  float t=dot(q,a),d=dot(q,vec2(-a.y,a.x));
  if(t<0.)return vec3(0.);
  float wide=w+t*spread;
  float s=d/wide;
  vec3 c=vec3(bell(s+.55,.75),bell(s,.65),bell(s-.55,.75));
  float grain=.82+.18*sin(d/wide*5.+t*9.);
  return c*grain*exp(-t/reach)*smoothstep(0.,.02,t);
}

void main(){
  if(uGlow<=0.){gl_FragColor=vec4(vec3(.004),1.);return;}
  float unit=min(uSize.y,uSize.x*1.55);
  vec2 p=vec2(gl_FragCoord.x-uSize.x*.5,uSize.y*.5-gl_FragCoord.y)/unit;
  p.y+=.5;
  float o=uOpen;
  float xl=-.13*o,xr=.002+.15*o;
  float tl=.07,fl=.72,tr=.17,fr=.645;
  float w=.0032;

  vec3 c=upright(p,xl,tl,fl,w*1.35);
  c+=upright(p,xr,tr,fr,w*.6)*.85*smoothstep(0.,.25,o);

  /* what stands behind the door: faint bands of split light */
  float k=clamp((p.x-xl)/max(xr-xl,.001),0.,1.);
  float inside=smoothstep(xl,xl+.006,p.x)*smoothstep(xr,xr-.006,p.x);
  float top=mix(tl,tr,k),foot=mix(fl,fr,k);
  inside*=smoothstep(top,top+.2,p.y)*smoothstep(foot+.004,foot-.004,p.y);
  float v=p.y-.11*k;
  float bands=pow(.5+.5*sin(v*58.+sin(v*17.)*2.+uTime*.5),3.);
  vec3 pane=mix(vec3(.78,.74,.64),spectrum(v*4.2),.4)*(.14+.52*bands)*(.45+.75*bell(p.y-.45,.2));
  c+=pane*inside*o;

  /* the light at the hinge */
  vec2 hinge=vec2(xl,.52);
  c+=vec3(1.,.82,.55)*(1.1*bell(length((p-hinge)*vec2(1.,.38)),.024)+.20*bell(length(p-hinge),.12))*uLine;

  /* the floor */
  vec2 j=vec2(xl,fl);
  float lit=smoothstep(.15,.9,uLine);
  vec3 ground=streak(p,j,vec2(-.62,.38),.004,.075,.55)*1.15;
  ground+=vec3(1.,.97,.88)*streak(p,j,vec2(-.62,.38),.0016,.018,.34).g*.9;
  ground+=streak(p,j,vec2(-1.,.13),.003,.05,.3)*.28;
  ground+=streak(p,j,vec2(.95,.33),.008,.17,.34)*.5*o;
  ground+=streak(p,j,vec2(.99,.08),.004,.09,.34)*.28*o;
  float ripple=.75+.25*sin(p.y*260.+sin(p.x*90.)*2.);
  float down=smoothstep(fl,fl+.012,p.y)*exp(-(p.y-fl)/.19)*ripple;
  float dx=p.x-xl;
  ground+=vec3(bell(dx+.006,.011),bell(dx,.01),bell(dx-.006,.011))*down*.75;
  ground+=vec3(.55,.55,.52)*bell(p.x-mix(xl,xr,.6),(xr-xl)*.32+.004)*down*.28*o;
  c+=ground*lit;
  /* the sill, from one border to the other */
  float sill=mix(fl,fr,k);
  float along=smoothstep(xl-.004,xl,p.x)*smoothstep(xr+.004,xr,p.x);
  c+=mix(vec3(1.3,1.1,.8),spectrum(k*1.4),.4)*bell(p.y-sill,.0026)*along*o;

  c*=uGlow;
  c=c/(1.+max(max(c.r,max(c.g,c.b))-.85,0.));
  c+=vec3(.004)+(hash(gl_FragCoord.xy)-.5)*.014*uGlow;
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
  const at = Object.fromEntries(['uSize', 'uLine', 'uOpen', 'uGlow', 'uTime'].map(name => [name, gl.getUniformLocation(program, name)]));

  return {
    resize(width, height, ratio) {
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.uSize, canvas.width, canvas.height);
    },
    /* line: the slit is drawn; open: the door swings; glow: brightness of it all, 0 = gone out. */
    draw({line, open, glow, time}) {
      gl.uniform1f(at.uLine, line);
      gl.uniform1f(at.uOpen, open);
      gl.uniform1f(at.uGlow, glow);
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
