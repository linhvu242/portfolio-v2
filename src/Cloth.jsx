/*
 * A picture of Works as a piece of silk: it hangs from its two upper corners, folds, gives way under the mouse and swings
 * when the row moves (clothSheet.js). It covers the plain <img> beside it, which stays where there is no WebGL.
 */
import React, {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {createSheet, GRID} from './clothSheet';
import {lens} from './glassHover';
import {isStill} from './pageTransition';

const ROOM = .14;          // around the picture, of its height: the sheet hangs out of its frame there
const CANVAS = 1240;       // px across
const THREADS = 240;       // of the weave, from side to side
const EYE = 2.6;           // how far the eye is from it, in heights

/** The look and the movement; tuned in the panel of WorkSelection.jsx. */
export const SILK = {enabled: true, gravity: 1.2, slack: .035, damping: .022, wind: .35, depth: .13, radius: .36, sway: .22, folds: 1, shine: .22, weave: .05};

const VERTEX = `
  varying vec2 vUv; varying vec3 vNormal; varying vec3 vPlace;
  void main(){
    vUv=uv;vNormal=normal;vPlace=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const FRAGMENT = `
  uniform sampler2D tex;uniform vec2 crop,threads;uniform float folds,shine,weave,eye;
  varying vec2 vUv;varying vec3 vNormal;varying vec3 vPlace;
  void main(){
    vec4 c=texture2D(tex,(vUv-.5)*crop+.5);   // fills its frame, as with object-fit:cover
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
    renderer.setSize(CANVAS, CANVAS * .82, false);
    Object.assign(renderer.domElement.style, {width: '100%', height: '100%', display: 'block'});
    node.append(renderer.domElement);

    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 20);
    camera.position.z = EYE;
    const geometry = new THREE.PlaneGeometry(1, 1, GRID.cols, GRID.rows);
    const uniforms = {tex: {value: null}, crop: {value: new THREE.Vector2(1, 1)}, threads: {value: new THREE.Vector2(THREADS, THREADS * .8)}, folds: {value: 1}, shine: {value: 0}, weave: {value: 0}, eye: {value: EYE}};
    const material = new THREE.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide});
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let raf = 0, dead = false, loaded = false, last = 0, sheet = null, place = null;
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

      // How far the row and the page took its nails, of its height. A jump of the page does not throw it about.
      const middle = box.left + box.width / 2, limit = value => Math.max(-.05, Math.min(.05, value * settings.sway));
      const drag = place ? {x: limit((middle - place.x) / high), y: limit((place.y - box.top) / high) * .3} : {x: 0, y: 0};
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
      uniforms.folds.value = settings.folds;
      uniforms.shine.value = settings.shine;
      uniforms.weave.value = settings.weave * Math.min(1, Math.max(0, box.width * devicePixelRatio / THREADS - 1.5));   // too fine for a small picture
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
  }, [src, turn, enabled, settingsRef]);
  return <span ref={host} aria-hidden="true" style={{position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}}/>;
}
