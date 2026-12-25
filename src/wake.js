/*
 * The wake the mouse leaves in a picture of Works, as if it were drawn through a thin layer of liquid: rg = how fast the
 * liquid moves there, in heights of the picture per second, b = how much it was stirred. It flows on by itself, curls and
 * comes to rest. One pass a frame on a small field, and none at all while it rests.
 */
import * as THREE from 'three';

const ROWS = 160;          // cells from top to bottom
const FASTEST = 2;       // heights per second
const REST = 1.8;          // it is drawn until this many times `wakeLast`

const VERTEX = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FRAGMENT = `
  precision highp float;
  uniform sampler2D past;uniform vec2 cell;uniform vec4 way;   // way: from and to, in heights from the middle
  uniform vec2 speed;uniform float aspect,wide,keep,seconds,force;
  varying vec2 vUv;
  vec4 at(vec2 uv){return texture2D(past,uv);}
  void main(){
    vec2 unit=vec2(1./aspect,1.);
    vec2 from=vUv-at(vUv).xy*unit*seconds;      // carried along by itself
    vec2 x=vec2(cell.x,0.),y=vec2(0.,cell.y);
    vec4 now=at(from);
    vec2 me=now.xy,e=at(from+x).xy,w=at(from-x).xy,n=at(from+y).xy,s=at(from-y).xy;
    vec2 ne=at(from+cell).xy,sw=at(from-cell).xy,nw=at(from-x+y).xy,se=at(from+x-y).xy;
    // It cannot be pressed together: what piles up in front gives way to the sides, which is what makes it curl.
    vec2 heap=vec2(e.x+w.x-2.*me.x+.25*(ne.y+sw.y-nw.y-se.y),n.y+s.y-2.*me.y+.25*(ne.x+sw.x-nw.x-se.x));
    now.xy+=heap*.22+((e+w+n+s)*.25-me)*.06;
    now*=keep;
    vec2 here=(vUv-.5)/unit,line=way.zw-way.xy,off=here-way.xy;
    float d=length(off-line*clamp(dot(off,line)/max(dot(line,line),1e-6),0.,1.))/wide,near=exp(-d*d)*force;
    now.xy+=(speed-now.xy)*near;
    now.z+=(1.-now.z)*near;
    vec2 rim=smoothstep(vec2(0.),cell*3.,min(vUv,1.-vUv));   // still along the edges, so that they stay straight
    gl_FragColor=vec4(now.xy*rim.x*rim.y,now.z,1.);
  }`;

/** null where the browser cannot draw into such a field. */
export function createWake(renderer) {
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) return null;
  const field = () => new THREE.WebGLRenderTarget(8, ROWS, {type: THREE.HalfFloatType, depthBuffer: false});
  let past = field(), next = field();
  const uniforms = {past: {value: null}, cell: {value: new THREE.Vector2()}, way: {value: new THREE.Vector4()}, speed: {value: new THREE.Vector2()},
    aspect: {value: 1}, wide: {value: .1}, keep: {value: 1}, seconds: {value: 0}, force: {value: 0}};
  const material = new THREE.ShaderMaterial({uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, blending: THREE.NoBlending, depthTest: false, depthWrite: false});
  const plane = new THREE.PlaneGeometry(2, 2), mesh = new THREE.Mesh(plane, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene().add(mesh), camera = new THREE.Camera();
  let left = 0, hand = null, clean = true;   // clean: nothing is left of the last time
  const flow = {x: 0, y: 0};   // how fast the mouse moves, evened out: its steps are not all the same
  const fit = aspect => {
    const cols = Math.round(ROWS * aspect);
    if (Math.abs(cols - past.width) > 2) { past.setSize(cols, ROWS); next.setSize(cols, ROWS); }
  };

  return {
    get texture() { return past.texture; },
    /** Has everything made before the mouse comes, which would otherwise stumble over it. */
    prepare(aspect) {
      fit(aspect);
      [past, next].forEach(target => renderer.initRenderTarget(target));
      renderer.compile(scene, camera);
    },
    /** `mouse` = where it is, in heights from the middle of the picture, or null. Returns whether there is something to see. */
    move(seconds, aspect, mouse, {wakeSize, wakeLast}) {
      if (!seconds) return left > 0;
      const from = hand ?? mouse, ease = 1 - Math.exp(-seconds * 12);
      if (!hand) flow.x = flow.y = 0;
      flow.x += ((mouse ? (mouse.x - from.x) / seconds : 0) - flow.x) * ease;
      flow.y += ((mouse ? (mouse.y - from.y) / seconds : 0) - flow.y) * ease;
      const {x, y} = flow;
      const pace = Math.hypot(x, y), slower = Math.min(1, FASTEST / (pace || 1));
      hand = mouse && {x: mouse.x, y: mouse.y};
      if (mouse && pace > .02) left = wakeLast * REST;
      else left -= seconds;
      if (left <= 0) return false;
      clean = false;
      fit(aspect);
      uniforms.cell.value.set(1 / past.width, 1 / ROWS);
      if (mouse) uniforms.way.value.set(from.x, from.y, mouse.x, mouse.y);
      uniforms.speed.value.set(x * slower, y * slower);
      uniforms.force.value = mouse ? Math.min(1, pace / .8) * .4 : 0;
      uniforms.aspect.value = aspect;
      uniforms.wide.value = wakeSize;
      uniforms.keep.value = Math.exp(-3 * seconds / wakeLast);
      uniforms.seconds.value = seconds;
      uniforms.past.value = past.texture;
      renderer.setRenderTarget(next);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      [past, next] = [next, past];
      return true;
    },
    /** Takes all of it away. */
    still() {
      left = 0;
      hand = null;
      if (clean) return;
      clean = true;
      renderer.setRenderTarget(past);
      renderer.clear();
      renderer.setRenderTarget(null);
    },
    dispose() { [past, next, plane, material].forEach(part => part.dispose()); }
  };
}

export const SIGNS = ' .:-=+*#%@';   // from dark to light

/** The signs side by side, white on black. */
export function drawSigns() {
  const canvas = document.createElement('canvas'), wide = 40, high = 64;
  canvas.width = wide * SIGNS.length;
  canvas.height = high;
  const pen = canvas.getContext('2d');
  pen.fillRect(0, 0, canvas.width, high);
  pen.fillStyle = '#fff';
  pen.font = `600 ${high * .86}px ui-monospace, Menlo, Consolas, monospace`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  [...SIGNS].forEach((sign, i) => pen.fillText(sign, (i + .5) * wide, high * .52));
  return new THREE.CanvasTexture(canvas);
}
