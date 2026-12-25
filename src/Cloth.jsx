/*
 * A picture of Works as a piece of silk: it hangs from its two upper corners, folds, gives way under the mouse and swings
 * when the row moves (clothSheet.js). Round the mouse it is seen through a drop of glass, which draws its edges apart
 * into the colours of the cube. It covers the plain <img> beside it, which stays where there is no WebGL.
 */
import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {createSheet, EYE, GRID} from './clothSheet';
import {lens} from './glassHover';
import {isStill} from './pageTransition';

const ROOM = .14;          // around the picture, of its height: the sheet hangs out of its frame there
const CANVAS = 1240;       // px across, at most
const THREADS = 240;       // of the weave, from side to side
const WIND = .5;           // how much of the way the page scrolls swings it to the side

/** The look and the movement; tuned in the panel of WorkSelection.jsx. */
export const SILK = {enabled: true, gravity: 1.2, slack: .022, damping: .022, wind: .35, depth: .13, radius: .36, sway: .3, folds: 1, shine: .22, weave: .05, prism: .055, prismSize: .56, prismBend: .12, prismGlow: .4};

const VERTEX = `
  varying vec2 vUv; varying vec3 vNormal; varying vec3 vPlace;
  void main(){
    vUv=uv;vNormal=normal;vPlace=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const FRAGMENT = `
  uniform sampler2D tex;uniform vec2 crop,threads;uniform float at;uniform float folds,shine,weave,eye,aspect;
  uniform vec4 drop;uniform vec4 glass;uniform vec2 pull;   // drop: place, reach, how much of it is there; glass: split, bend, time, tint
  varying vec2 vUv;varying vec3 vNormal;varying vec3 vPlace;
  vec3 picture(vec2 uv){return texture2D(tex,clamp(uv,.002,.998)*crop+(1.-crop)*vec2(.5,1.-at)).rgb;}   // fills its frame, as with object-fit:cover
  // The colours of the cube, each with a stretch of its own: orange, magenta, blue.
  vec3 tint(float t){
    vec3 a=mix(vec3(1.,.36,.05),vec3(.75,.16,.7),smoothstep(.27,.4,t));
    return mix(a,vec3(.04,.4,1.),smoothstep(.6,.73,t));
  }
  vec3 through(vec2 uv){
    vec2 at=vPlace.xy*eye/(eye-vPlace.z)-drop.xy;   // from the mouse, in heights of the picture
    float far=length(at),in_=1.-smoothstep(0.,1.,far/drop.z);
    if(drop.w<.004||in_<=0.)return picture(uv);
    in_*=drop.w;
    vec2 wave=vec2(sin(at.y*17.+glass.z*1.3),cos(at.x*15.-glass.z*1.1))*.16;
    vec2 way=at/(far+.09)+wave*smoothstep(0.,.1,far)+pull*.6,unit=vec2(1./aspect,1.);
    vec2 bent=uv-at*unit*in_*glass.y;
    vec2 apart=way*unit*in_*glass.x;
    vec3 sum=vec3(0.),all=vec3(0.),plain=vec3(0.);
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
    for(int i=0;i<18;i++){
      float t=clamp((float(i)+.5+grain*.8)/18.,0.,1.);
      vec3 w=tint(t);
      float x=t*2.-1.;
      vec3 seen=picture(bent+apart*(x-sin(6.2832*x)*.158));   // gathered in three, so that the copies stay sharp
      sum+=w*seen;all+=w;plain+=seen/18.;                 // even surfaces keep their colour, only edges come apart
    }
    vec3 c=max(plain+(sum/all-plain)*vec3(2.5,.7,2.6),0.);   // less green than a rainbow
    // Where there is no edge to draw apart, the glass itself has its colours: blue inside, then magenta, orange at the rim.
    float round_=far/drop.z+(wave.x+wave.y)*.5,light=dot(c,vec3(.25,.6,.15));
    vec3 film=mix(mix(vec3(.05,.35,1.),vec3(.8,.14,.75),smoothstep(0.,.55,round_)),vec3(1.,.4,.08),smoothstep(.4,1.,round_));film/=dot(film,vec3(.25,.6,.15));
    float much=glass.w*drop.w*smoothstep(1.,.3,far/drop.z);
    return mix(c,film*(light*.7+.035),much);
  }
  void main(){
    vec4 c=vec4(through(vUv),1.);
    vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
    vec3 light=normalize(vec3(-.55,.5,.75)),see=normalize(vec3(0.,0.,eye)-vPlace);
    float flat_=light.z,lit=dot(n,light)-flat_;               // 0 where it hangs flat: the picture keeps its own colours there
    c.rgb*=1.+folds*(max(lit,0.)*.3-min(max(-lit,0.)*1.25,.72));
    c.rgb+=shine*pow(max(dot(n,normalize(light+see)),0.),18.)*smoothstep(.02,.3,length(n.xy))*(.25+c.rgb);
    vec2 thread=sin(vUv*threads*3.14159);
    c.rgb*=1.+weave*thread.x*thread.y;
    gl_FragColor=vec4(c.rgb,1.);
    #include <colorspace_fragment>
  }`;

/** `at`: which part of the height of the picture is kept where it is cut, from 0, the top, to 1. */
export default function Cloth({src, at = .5, turn, settingsRef, enabled}) {
  const host = useRef(null);
  useEffect(() => {
    if (!enabled || !host.current) return undefined;
    const node = host.current, frame = node.parentElement, picture = node.previousElementSibling;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({alpha: true, antialias: true}); } catch { return undefined; }
    renderer.setClearColor(0, 0);
    Object.assign(renderer.domElement.style, {width: '100%', height: '100%', display: 'block'});
    node.append(renderer.domElement);

    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 20);
    camera.position.z = EYE;
    const geometry = new THREE.PlaneGeometry(1, 1, GRID.cols, GRID.rows);
    const uniforms = {tex: {value: null}, crop: {value: new THREE.Vector2(1, 1)}, at: {value: at}, threads: {value: new THREE.Vector2(THREADS, THREADS * .8)}, folds: {value: 1}, shine: {value: 0}, weave: {value: 0}, eye: {value: EYE},
      aspect: {value: 1}, drop: {value: new THREE.Vector4(0, 0, 1, 0)}, glass: {value: new THREE.Vector4()}, pull: {value: new THREE.Vector2()}};
    const material = new THREE.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let across = 0, raf = 0, dead = false, loaded = false, last = 0, sheet = null, place = null;
    const push = {x: 0, y: 0, on: 0};
    const texture = new THREE.TextureLoader().load(src, () => { loaded = true; });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    uniforms.tex.value = texture;

    const draw = time => {
      if (dead) return;
      raf = requestAnimationFrame(draw);
      const seconds = Math.min(.05, last ? (time - last) / 1000 : 0);
      last = time;
      if (!loaded || document.hidden || isStill()) return;
      const box = frame.getBoundingClientRect(), high = box.height;
      if (!high || box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) { place = null; return; }
      const settings = settingsRef.current, aspect = box.width / high;
      sheet ??= createSheet(aspect, turn);

      // How far the page took its nails, of its height; scrolling also swings it to the side. A jump of the page does not throw it about.
      const middle = box.left + box.width / 2, limit = value => Math.max(-.05, Math.min(.05, value * settings.sway));
      const slid = place ? (place.y - box.top) / high : 0;
      const drag = {x: limit((place ? (middle - place.x) / high : 0) + slid * WIND), y: limit(slid) * .3};
      const over = lens.media === frame;
      if (over) { push.x = (lens.x - middle) / high; push.y = .5 - (lens.y - box.top) / high; }
      push.on += ((over ? 1 : 0) - push.on) * (1 - Math.exp(-seconds * (over ? 7 : 4)));
      if (!sheet.move(seconds, aspect, settings, push, drag)) return;   // `place` stays, so no movement is lost
      place = {x: middle, y: box.top};

      geometry.attributes.position.array.set(sheet.points);
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
      const shape = aspect * texture.image.height / texture.image.width, tall = 1 + 2 * ROOM;
      uniforms.crop.value.set(Math.min(1, shape), Math.min(1, 1 / shape));
      uniforms.aspect.value = aspect;
      uniforms.drop.value.set(push.x, push.y, settings.prismSize, push.on);
      uniforms.glass.value.set(settings.prism, settings.prismBend, lens.time, settings.prismGlow);
      if (over) uniforms.pull.value.set(lens.pull.x, -lens.pull.y);
      uniforms.folds.value = settings.folds;
      uniforms.shine.value = settings.shine;
      uniforms.weave.value = settings.weave * Math.min(1, Math.max(0, box.width * devicePixelRatio / THREADS - 1.5));   // too fine for a small picture
      // As many px as are seen; not anew for every small change of its size.
      const want = Math.min(CANVAS, Math.round((aspect + 2 * ROOM) * high * Math.min(2, devicePixelRatio)));
      if (Math.abs(want - across) > across * .08) { across = want; renderer.setSize(want, Math.round(want * tall / (aspect + 2 * ROOM)), false); }
      camera.fov = 2 * Math.atan(tall / 2 / EYE) * 180 / Math.PI;
      camera.aspect = (aspect + 2 * ROOM) / tall;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      node.style.inset = `${(-ROOM * high / box.width * frame.offsetWidth).toFixed(1)}px`;
      node.style.opacity = '1';
      picture.style.visibility = 'hidden';
    };
    raf = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      [texture, geometry, material, renderer].forEach(part => part.dispose());
      renderer.forceContextLoss();
      renderer.domElement.remove();
      node.style.opacity = '0';
      picture.style.visibility = '';
    };
  }, [src, at, turn, enabled, settingsRef]);
  return <span ref={host} aria-hidden="true" style={{position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}}/>;
}
