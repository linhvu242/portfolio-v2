/*
 * A picture of Works as a piece of silk: it hangs from its two upper corners, folds and swings
 * when the row moves (clothSheet.js). The mouse
 * leaves a wake in it, which bends it and splits its colours (wake.js), and as it comes in a round wave runs through it. It covers the plain <img> beside it, which stays where there is no WebGL.
 */
import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {createSheet, EYE, GRID} from './clothSheet';
import {lens} from './glassHover';
import {isStill} from './pageTransition';
import {createWake, drawSigns, SIGNS} from './wake';

const ROOM = .14;          // around the picture, of its height: the sheet hangs out of its frame there
const CANVAS = 1240;       // px across, at most
const THREADS = 240;       // of the weave, from side to side
const WIND = .5;           // how much of the way the page scrolls swings it to the side

const VERTEX = `
  varying vec2 vUv; varying vec3 vNormal; varying vec3 vPlace;
  void main(){
    vUv=uv;vNormal=normal;vPlace=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const FRAGMENT = `
  uniform sampler2D tex;uniform vec2 crop,threads;uniform float folds,shine,weave,eye,aspect;
  uniform sampler2D wake,signs;uniform vec4 stir;uniform vec4 ring;uniform float front,kinds,high,signSize;
  // stir: bend, split, signs, how much of it all; ring: bend, split, light, how much of it; high: px of the picture
  varying vec2 vUv;varying vec3 vNormal;varying vec3 vPlace;
  vec3 picture(vec2 uv){return texture2D(tex,clamp(uv,.002,.998)*crop+(1.-crop)*.5).rgb;}   // fills its frame, as with object-fit:cover
  // Each part of the spectrum is seen a little further along, so that edges come apart into colours.
  vec3 spread(vec2 uv,vec2 apart){
    if(dot(apart,apart)<1e-8)return picture(uv);
    vec3 c=vec3(0.),all=vec3(0.);
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    for(int i=0;i<9;i++){
      float t=(float(i)+grain)/9.;
      vec3 w=max(1.-abs(t-vec3(.1,.5,.9))*3.2,0.);
      c+=w*picture(uv+apart*(t*2.-1.));all+=w;
    }
    return c/all;
  }
  /* Two things move the picture. When the mouse comes in, one round wave runs from the middle to the corners (and back when
     it leaves); and the mouse draws a wake (wake.js), which drags the picture along and shows faint signs where it is stirred. */
  vec3 through(vec2 uv){
    if(stir.w<=0.&&ring.w<=0.)return picture(uv);
    vec2 unit=vec2(1./aspect,1.),at=vPlace.xy*eye/(eye-vPlace.z);   // as the eye sees it, in heights from the middle
    vec2 bent=uv,apart=vec2(0.);
    float glow=0.;
    if(ring.w>0.){
      float far=length(at)/(.5*length(vec2(aspect,1.))),off=far-front;   // 1 in the corners
      float crest=exp(-off*off*10.)*ring.w*(1.-smoothstep(.65,.95,far));   // gone before the corners, so the edges stay straight
      vec2 away=at/(length(at)+1e-4)*unit;
      bent+=away*crest*sin(off*12.)*ring.x;
      apart-=away*crest*ring.y;
      glow=crest*ring.z;
    }
    vec4 here=vec4(0.);
    if(stir.w>0.){
      here=texture2D(wake,at*unit+.5)*stir.w;
      bent-=here.xy*unit*stir.x;
      apart+=here.xy*unit*stir.y;
    }
    vec3 c=spread(bent,apart);
    if(stir.z>0.&&here.z>.02){
      vec2 box=vec2(.625,1.)*signSize/high,cell=floor(at/box),part=at/box-cell;
      vec3 tone=picture(bent+((cell+.5)*box-at)*unit);
      float kind=floor(clamp(pow(dot(tone,vec3(.3,.59,.11)),.45),0.,.999)*(kinds-1.)+1.);
      float ink=textureGrad(signs,vec2((kind+part.x)/kinds,part.y),dFdx(at/box)/vec2(kinds,1.),dFdy(at/box)).r;
      c=mix(c,vec3(1.),ink*smoothstep(.1,.7,here.z)*stir.z);
    }
    return c*(1.+glow);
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

export default function Cloth({src, turn, settingsRef, enabled}) {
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
    const uniforms = {tex: {value: null}, crop: {value: new THREE.Vector2(1, 1)}, threads: {value: new THREE.Vector2(THREADS, THREADS * .8)}, folds: {value: 1}, shine: {value: 0}, weave: {value: 0}, eye: {value: EYE},
      aspect: {value: 1}, wake: {value: null}, signs: {value: null}, stir: {value: new THREE.Vector4()}, ring: {value: new THREE.Vector4()}, front: {value: 0}, kinds: {value: SIGNS.length}, high: {value: 1}, signSize: {value: 10}};
    const material = new THREE.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let across = 0, raf = 0, dead = false, loaded = false, last = 0, sheet = null, place = null;
    const wake = createWake(renderer), signs = drawSigns();
    uniforms.signs.value = signs;
    let felt = 0, ring = 0;    // how much of the wake shows; where the round wave is, 1 when it has run out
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
      const over = settings.hover && lens.media === frame, turned = time * .0022;
      // While the panel is in use the mouse is there: something else has to stir the picture then.
      const mouse = !over ? null : lens.shown ? {x: Math.cos(turned) * .3 * aspect, y: Math.sin(turned * 2) * .2}
        : {x: (lens.x - middle) / high, y: .5 - (lens.y - box.top) / high};
      const stirred = wake?.move(seconds, aspect, mouse, settings);
      felt += ((settings.hover ? 1 : 0) - felt) * (1 - Math.exp(-seconds * 6));
      if (!sheet.move(seconds, aspect, settings, drag)) return;   // `place` stays, so no movement is lost
      place = {x: middle, y: box.top};

      geometry.attributes.position.array.set(sheet.points);
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
      const shape = aspect * texture.image.height / texture.image.width, tall = 1 + 2 * ROOM;
      uniforms.crop.value.set(Math.min(1, shape), Math.min(1, 1 / shape));
      uniforms.aspect.value = aspect;
      ring = Math.max(0, Math.min(1, ring + seconds / settings.ringTime * (over ? 1 : -1.5)));   // back a little faster
      const eased = 1 - (1 - ring) ** 2;
      uniforms.front.value = eased * 1.4;
      uniforms.ring.value.set(settings.ringBend, settings.ringSplit, settings.ringLight, ring > 0 && ring < 1 ? Math.sin(Math.PI * eased) : 0);
      if (stirred) uniforms.wake.value = wake.texture;
      uniforms.stir.value.set(settings.wakeBend, settings.wakeSplit, settings.signs, stirred ? felt : 0);
      uniforms.signSize.value = settings.signSize;
      uniforms.high.value = high;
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
      wake?.dispose();
      [texture, signs, geometry, material, renderer].forEach(part => part.dispose());
      renderer.forceContextLoss();
      renderer.domElement.remove();
      node.style.opacity = '0';
      picture.style.visibility = '';
    };
  }, [src, turn, enabled, settingsRef]);
  return <span ref={host} aria-hidden="true" style={{position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}}/>;
}
