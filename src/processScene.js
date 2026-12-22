import * as THREE from 'three';
import {PROCESS_FRAGMENT, PROCESS_VERTEX} from './processShader';
import {createMotion} from './processShapes';

export const ARTWORK_UNIT = 214;   // artboard px per world unit

/* Renderer of the Process glass. It draws only when told to; the component owns the frame loop. */
export function createProcessScene(canvas, first = 0) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, premultipliedAlpha: true});
  renderer.setClearColor(0x000000, 0);
  const motion = createMotion(first);
  const uniforms = {
    uBuffer: {value: new THREE.Vector2()}, uUnit: {value: 1}, uTime: {value: 0}, uLiquid: {value: 0},
    uTurn: {value: motion.rotations}, uPlace: {value: motion.positions}, uCorners: {value: motion.corners},
    uBow: {value: motion.bows}, uForm: {value: motion.forms}
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: PROCESS_VERTEX, fragmentShader: PROCESS_FRAGMENT, uniforms,
    transparent: true, blending: THREE.NoBlending, depthTest: false, depthWrite: false
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.Camera();
  let failed = false;
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    failed = true;
    console.error('Process shader failed', gl.getShaderInfoLog(fragment) || gl.getProgramInfoLog(program));
  };

  return {
    motion,
    get failed() { return failed; },
    compile: () => renderer.compileAsync(scene, camera),
    /* width and height in artboard px, ratio = buffer px per artboard px */
    resize(width, height, ratio) {
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
      renderer.getDrawingBufferSize(uniforms.uBuffer.value);
      uniforms.uUnit.value = ARTWORK_UNIT * ratio;
    },
    draw(leanX = 0, leanY = 0, still = false) {
      motion.pose(leanX, leanY, still);
      uniforms.uTime.value = motion.time;
      uniforms.uLiquid.value = motion.liquid;
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    }
  };
}
