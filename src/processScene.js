import * as THREE from 'three';
import {PROCESS_FRAGMENT, PROCESS_VERTEX} from './processShader';
import {BLOCKS, createMotion} from './processShapes';

export const ARTWORK_UNIT = 150;   // artboard px per unit

/* Renderer of the Process glass. It draws only when told to; the component owns the frame loop. */
export function createProcessScene(canvas, first = 0, streak = 0, cool = 0) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: false, premultipliedAlpha: true});
  renderer.setClearColor(0x000000, 0);
  const motion = createMotion(first);
  const uniforms = {
    uBehind: {value: null}, uBuffer: {value: new THREE.Vector2()}, uUnit: {value: 1},
    uTurn: {value: new THREE.Matrix3()}, uPlace: {value: new THREE.Vector3()}, uSize: {value: new THREE.Vector3()},
    uReach: {value: new THREE.Vector2()}, uRound: {value: 0},
    uAboveTurn: {value: new THREE.Matrix3()}, uAbovePlace: {value: new THREE.Vector3()}, uAboveSize: {value: new THREE.Vector3()},
    uAboveReach: {value: new THREE.Vector2(1, 1)}, uGlint: {value: null}, uStreak: {value: streak}, uCool: {value: cool}, uLight: {value: 0}, uHover: {value: new THREE.Vector3()}
  };
  // What lies behind a block while it is drawn: nothing, the lowest block, the lowest two.
  const layers = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(1, 1, {depthBuffer: false}));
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
  const noGlints = new Float32Array(6);
  const load = (which, i) => {
    uniforms[`u${which}Turn`].value.fromArray(motion.rotations, i * 9);
    uniforms[`u${which}Place`].value.fromArray(motion.positions, i * 3);
    uniforms[`u${which}Size`].value.fromArray(motion.sizes, i * 3);
    uniforms[`u${which}Reach`].value.fromArray(motion.reaches, i * 2);
  };
  let failed = false;
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    failed = true;
    console.error('Process shader failed', gl.getShaderInfoLog(fragment) || gl.getProgramInfoLog(program));
  };

  return {
    motion,
    /* The light at the mouse: x and y in units from the middle, y up, and its strength. */
    hover: uniforms.uHover.value,
    get failed() { return failed; },
    compile: () => renderer.compileAsync(scene, camera),
    /* width and height in artboard px, ratio = buffer px per artboard px */
    resize(width, height, ratio) {
      renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
      renderer.getDrawingBufferSize(uniforms.uBuffer.value);
      uniforms.uUnit.value = ARTWORK_UNIT * ratio;
      layers.slice(1).forEach(layer => layer.setSize(uniforms.uBuffer.value.x, uniforms.uBuffer.value.y));
    },
    draw(leanX = 0, leanY = 0, still = false, light = 0) {
      uniforms.uLight.value = light;
      motion.pose(leanX, leanY, still);
      for (let i = BLOCKS - 1; i >= 0; i--) {
        const drawn = BLOCKS - 1 - i;
        uniforms.uBehind.value = layers[drawn].texture;
        load('', i);
        if (i) load('Above', i - 1);
        else uniforms.uAboveSize.value.setScalar(0);
        // The flares lie over everything, so only the last pass adds them.
        uniforms.uGlint.value = i ? noGlints : motion.glints;
        uniforms.uRound.value = motion.rounds[i];
        renderer.setRenderTarget(i ? layers[drawn + 1] : null);
        renderer.render(scene, camera);
      }
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      layers.forEach(layer => layer.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
