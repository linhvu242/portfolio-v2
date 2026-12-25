/*
 * What the mouse does to a picture of Works. The picture itself is the plain <img> beside this and stands still; as the mouse
 * comes in, a round wave runs through it, and the mouse leaves a wake in it, which bends it and splits its colours (wake.js).
 * As the mouse goes, it comes to rest at once, so that only the picture under the mouse ever moves.
 * The canvas lies over the picture only while something moves. Without WebGL the picture just stays as it is.
 */
import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {lens} from './glassHover';
import {isStill} from './pageTransition';
import {createWake, drawSigns, SIGNS} from './wake';

const CANVAS = 1240;       // px across, at most
const CALM = .15;          // seconds in which a picture comes to rest when the mouse has left it

const VERTEX = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FRAGMENT = `
  precision highp float;
  uniform sampler2D tex,wake,signs;uniform vec2 crop;uniform vec4 stir,ring;uniform float aspect,front,kinds,high,signSize;
  // stir: bend, split, signs, how much of it all; ring: bend, split, light, how much of it; high: px of the picture
  varying vec2 vUv;
  /* Fills its frame, as with object-fit:cover. How sharp a copy of it is read follows from the size of the frame alone (.7: a little
     sharper). Left to the graphics card, it is guessed from the pixel next door, and wherever that one took another
     branch, the guess is wrong: thin broken lines, like the edge of a bubble. */
  vec3 picture(vec2 uv){return textureGrad(tex,clamp(uv,0.,1.)*crop+(1.-crop)*.5,vec2(dFdx(vUv.x)*crop.x*.7,0.),vec2(0.,dFdy(vUv.y)*crop.y*.7)).rgb;}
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
  /* Two things move the picture. When the mouse comes in, one round wave runs from the middle to the corners;
     and the mouse draws a wake (wake.js), which drags the picture along and shows faint signs where it is stirred. */
  vec3 through(vec2 uv){
    vec2 unit=vec2(1./aspect,1.),at=(uv-.5)/unit;   // in heights from the middle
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
  void main(){gl_FragColor=vec4(through(vUv),1.);}`;

export default function Ripple({src, settingsRef, enabled}) {
  const host = useRef(null);
  useEffect(() => {
    if (!enabled || !host.current) return undefined;
    const node = host.current, frame = node.parentElement;
    let renderer;
    try { renderer = new THREE.WebGLRenderer(); } catch { return undefined; }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // the colours pass through as they are, like those of the <img>
    Object.assign(renderer.domElement.style, {width: '100%', height: '100%', display: 'block'});
    node.append(renderer.domElement);

    const scene = new THREE.Scene(), camera = new THREE.Camera(), plane = new THREE.PlaneGeometry(2, 2);
    const uniforms = {tex: {value: null}, crop: {value: new THREE.Vector2(1, 1)}, aspect: {value: 1}, wake: {value: null}, signs: {value: null},
      stir: {value: new THREE.Vector4()}, ring: {value: new THREE.Vector4()}, front: {value: 0}, kinds: {value: SIGNS.length}, high: {value: 1}, signSize: {value: 10}};
    const material = new THREE.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false});
    const mesh = new THREE.Mesh(plane, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const wake = createWake(renderer), signs = drawSigns();
    uniforms.signs.value = signs;
    let across = 0, raf = 0, dead = false, loaded = false, last = 0;
    let ring = 0, much = 0;    // where the round wave is, 1 when it has run out; how much of it all is seen
    const texture = new THREE.TextureLoader().load(src, () => {
      if (dead) return;
      loaded = true;
      renderer.initTexture(texture);   // now, or the first wave would wait for it
      renderer.compile(scene, camera);
      wake?.prepare(frame.offsetWidth / frame.offsetHeight || 1);
      measure(frame.getBoundingClientRect());
    });
    uniforms.tex.value = texture;

    // As many px as are seen; not anew for every small change of its size.
    const measure = ({width, height}) => {
      const want = Math.min(CANVAS, Math.round(width * Math.min(2, devicePixelRatio)));
      if (height && Math.abs(want - across) > across * .02) { across = want; renderer.setSize(want, Math.round(want * height / width), false); }
    };
    const draw = time => {
      if (dead) return;
      raf = requestAnimationFrame(draw);
      const seconds = Math.min(.05, last ? (time - last) / 1000 : 0);
      last = time;
      if (!loaded || document.hidden || isStill()) return;
      const settings = settingsRef.current, over = settings.hover && lens.media === frame;
      much = Math.max(0, Math.min(1, much + seconds / CALM * (over ? 1 : -1)));
      if (!over && !much) {
        ring = 0;
        wake?.still();
        node.style.opacity = '0';
        return;
      }
      ring = Math.min(1, ring + seconds / settings.ringTime);
      const running = ring > 0 && ring < 1;

      const box = frame.getBoundingClientRect(), high = box.height, aspect = box.width / high, turned = time * .0022;
      if (!high) return;
      // While the panel is in use the mouse is there: something else has to stir the picture then.
      const mouse = !over ? null : lens.shown ? {x: Math.cos(turned) * .3 * aspect, y: Math.sin(turned * 2) * .2}
        : {x: (lens.x - box.left) / high - aspect / 2, y: .5 - (lens.y - box.top) / high};
      const stirred = wake?.move(seconds, aspect, mouse, settings);
      if (!running && !stirred) { node.style.opacity = '0'; return; }

      const shape = aspect * texture.image.height / texture.image.width, eased = ring * ring * (3 - 2 * ring);   // sets off and arrives softly
      uniforms.crop.value.set(Math.min(1, shape), Math.min(1, 1 / shape));
      uniforms.aspect.value = aspect;
      uniforms.high.value = high;
      uniforms.front.value = eased * 1.4;
      uniforms.ring.value.set(settings.ringBend, settings.ringSplit, settings.ringLight, running ? Math.sin(Math.PI * eased) * much : 0);
      if (stirred) uniforms.wake.value = wake.texture;
      uniforms.stir.value.set(settings.wakeBend, settings.wakeSplit, settings.signs, stirred ? much : 0);
      uniforms.signSize.value = settings.signSize;
      measure(box);
      renderer.render(scene, camera);
      node.style.opacity = '1';
    };
    raf = requestAnimationFrame(draw);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      wake?.dispose();
      [texture, signs, plane, material, renderer].forEach(part => part.dispose());
      renderer.forceContextLoss();
      renderer.domElement.remove();
      node.style.opacity = '0';
    };
  }, [src, enabled, settingsRef]);
  return <span ref={host} aria-hidden="true" style={{position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}}/>;
}
