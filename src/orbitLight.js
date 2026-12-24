/* The light in the disc of the draft orbit, drawn by processCurtain.js. Two of them: SMOKE is shown, LENS with ?vien in the address. */

/* A thin luminous smoke that flows inside the disc as in a hollow glass ball: it keeps to the rim, in a few veils that have an
   edge on one side and dissolve on the other. Its colours are those of the glass: blue, with orange, red and pink in places.
   uFill lets it reach a little further in with the steps. The middle stays black for the glass. */
export const SMOKE = `
precision highp float;
uniform vec2 uMiddle;
uniform float uRadius, uOn, uTime, uGrain, uFill;

float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 slope(vec2 p){float a=6.2831853*hash(p);return vec2(cos(a),sin(a));}
// Smooth noise without a grid to be seen in it, about 0..1.
float drift(vec2 p){
  vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
  float a=dot(slope(i),f),b=dot(slope(i+vec2(1.,0.)),f-vec2(1.,0.));
  float c=dot(slope(i+vec2(0.,1.)),f-vec2(0.,1.)),d=dot(slope(i+1.),f-1.);
  return .5+.72*mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
void main(){
  vec2 p=(gl_FragCoord.xy-uMiddle)/uRadius;
  float r=length(p);
  if(r>1.||r<.2)discard;
  float t=uTime*1.6;
  // Read on the ball: what lies near the rim is seen from the side, drawn together.
  vec2 q=p*asin(min(r,.9995))/r;
  float turn=-t*.045+.25*sin(t*.11);
  q=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*q;
  // Bent by itself twice, so it folds as smoke does.
  vec2 w=vec2(drift(q*.80+vec2(t*.060,3.1)),drift(q*.80+vec2(7.7,-t*.052)))-.5;
  vec2 v=vec2(drift(q*1.05+w*1.9+vec2(1.7,t*.045)),drift(q*1.05+w*1.9+vec2(-t*.038,9.2)))-.5;
  float f=drift(q*.75+v*1.55+vec2(4.4,t*.03));
  float wisps=drift(q*2.4+v*4.2+w*2.);
  // A veil: from its edge it thins out to one side. The edge splits the light, as the wedges in the glass do.
  vec3 x=fract(f*2.5+.15+vec3(.075,0.,-.075));
  vec3 sheet=x*x*smoothstep(1.,.84,x);
  float thick=smoothstep(.30,.72,drift(q*.8+w*1.6+vec2(t*.04,21.)));

  // How far in it reaches.
  float hole=mix(.76,.64,uFill)+.30*(w.x+v.y);
  float near=smoothstep(hole,hole+.34,r);
  vec3 light=near*(sheet*(.25+.75*thick)*(.45+.9*wisps)*1.75+.34*thick*wisps);
  // The ball itself, seen at its rim.
  float a=atan(p.y,p.x);
  float lit=.5+.5*sin(a+t*.09+1.6*w.x);
  float rim=pow(r,16.)*(.16+.80*lit*lit*(.4+thick));
  light=(light*.62+rim*.85)*mix(.92,1.05,uFill);

  // The colours of the glass: blue all over, ice where it is brightest, and here and there a pool of red and one of pink.
  float all_=dot(light,vec3(.3,.4,.3));
  vec3 c=mix(vec3(.08,.31,1.),vec3(.50,.74,1.),smoothstep(.28,1.05,all_));
  float red=smoothstep(.62,.84,drift(q*1.1+v*1.4+vec2(31.,t*.035))),pink=smoothstep(.60,.84,drift(q*1.0+w*1.8+vec2(-t*.03,47.)));
  c=mix(c,vec3(.95,.22,.62),pink*.80);
  c=mix(c,vec3(1.,.30,.10),red*.85);
  c*=light;
  // At the rim the light splits once more: orange outside, pink next to it.
  float split=pow(lit,3.)*(.3+thick);
  c+=vec3(1.,.42,.12)*smoothstep(.945,.985,r)*split*.30+vec3(.72,.14,.50)*smoothstep(.88,.95,r)*smoothstep(1.,.95,r)*split*.20;
  c*=smoothstep(1.,.978,r)*uOn;
  c=1.-exp(-c*1.15);
  // The grain of the titles: it lies in the light only.
  c*=1.12-.42*hash(floor(gl_FragCoord.xy/uGrain));
  gl_FragColor=vec4(c,0.);
}`;

/* The inner edge of the draft orbit's disc, as that of a lens: veils of split light lie along it, soft as if out of focus.
   One gathering of light, a smaller one across from it, and a faint blue haze further in. How deep each veil hangs and how
   bright it is wanders along the rim and in time, so the light flows rather than turns. The middle stays black for the glass. */
export const LENS = `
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
