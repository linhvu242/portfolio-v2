import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

// `fan` is how far each charm swings out (degrees) when the keychain is hovered.
// Negative values swing to the left, positive to the right.
const charms=[
 {pivot:[204,269],fan:24},
 {pivot:[235,286],fan:12},
 {pivot:[273,295],fan:0},
 {pivot:[315,282],fan:-14},
 {pivot:[354,257],fan:-24}
];
const point=(x,y)=>new THREE.Vector3(x-276,295-y,0);

// Motion tuning.
const STEP=1/120;        // fixed physics step: same feel on 60, 120 and 144 Hz screens
const MAX_STEPS=5;       // never simulate more than this per frame after a stall
const FAN_SCALE=1.15;    // multiplier on each charm's `fan` angle while hovered
const HOVER_HOLD=1.1;    // seconds the charms stay fanned out after the pointer last touched one
const HOVER_LEAVE=.2;    // ...and after the pointer leaves the keychain
// The base art still holds faint edge slivers of every charm (the strap's red edge and the
// rims of the logo, cat and tags). They hide behind the charms at rest but would ghost once
// the charms swing away, so only the carabiner and rings above this row (in px) are drawn.
const BASE_CUT=310;
const amplitudes=[3.1,2.5,1.8,2.8,2.2];
const phases=[.3,1.1,1.8,2.6,3.4];
const deg=THREE.MathUtils.degToRad;
const clamp=THREE.MathUtils.clamp;

// Optional GLB convention: five named pivot nodes Charm_0 ... Charm_4.
export async function loadKeychainGLB(url){
 const gltf=await new GLTFLoader().loadAsync(url);
 const pivots=charms.map((_,i)=>gltf.scene.getObjectByName('Charm_'+i));
 if(pivots.some(p=>!p)) throw new Error('GLB requires Charm_0 through Charm_4 pivot nodes');
 return {root:gltf.scene,pivots};
}
export function exportKeychainGLB(root){
 return new GLTFExporter().parseAsync(root,{binary:true});
}

export async function createKeychain(host,{modelUrl,onReady}={}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x010101,0);
 const canvas=renderer.domElement;
 canvas.className='keychain-canvas';
 canvas.setAttribute('aria-hidden','true');
 host.appendChild(canvas);
 const scene=new THREE.Scene();
 const camera=new THREE.OrthographicCamera(-276,276,295,-295,0.1,2000);
 camera.position.z=1000;
 const root=new THREE.Group();
 const suspension=new THREE.Group();
 scene.add(suspension);
 suspension.position.y=295;
 const content=new THREE.Group();
 suspension.add(content);
 content.position.y=-295;
 content.add(root);
 const textures=[], geometries=[], materials=[];
 let pivots=[],pickables=[],disposed=false,ready=false,frame=0,last=0,active=-1,previous=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');

 // Physics state. Angles are radians about the hanging point (whole keychain) or
 // about each charm's own ring (charms).
 const swing={a:0,v:0,acc:0};
 const fan={a:0,v:0};
 const springs=charms.map(()=>({a:0,v:0,target:0}));
 let visible=true,t=0,accumulator=0,hoverHold=0;

 const raycaster=new THREE.Raycaster();
 const pointer=new THREE.Vector2();
 const imageLoader=new THREE.ImageLoader();
 const artScale=renderer.getPixelRatio()>1.25?2:1;
 const maxAnisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 // The art is only 552x590, so on a 2x screen it would be stretched by the GPU and look soft
 // as soon as it rotates. Each layer is redrawn once at the screen's density with
 // high-quality resampling, and the 1px dark matte on the charms' outlines is dropped so
 // edges stay clean where a charm overlaps another one or the carabiner.
 const loadLayer=async(name,trim)=>{
   const image=await imageLoader.loadAsync('/media/keychain/'+name+'.webp');
   const source=document.createElement('canvas');source.width=552;source.height=590;
   const sourceContext=source.getContext('2d',{willReadFrequently:true});
   sourceContext.drawImage(image,0,0,552,590);
   if(trim){
     const frame=sourceContext.getImageData(0,0,552,590),d=frame.data;
     const clear=(x,y)=>x<0||y<0||x>=552||y>=590||d[(y*552+x)*4+3]===0;
     const dropped=[];
     for(let y=0;y<590;y++)for(let x=0;x<552;x++){
       const o=(y*552+x)*4,a=d[o+3];
       if(a===0||a===255||Math.max(d[o],d[o+1],d[o+2])>45)continue;
       if(clear(x-1,y)||clear(x+1,y)||clear(x,y-1)||clear(x,y+1))dropped.push(o+3);
     }
     dropped.forEach(i=>{d[i]=0});
     sourceContext.putImageData(frame,0,0);
   }
   let canvas=source;
   if(artScale>1){
     canvas=document.createElement('canvas');
     canvas.width=552*artScale;canvas.height=590*artScale;
     const context=canvas.getContext('2d');
     context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';
     context.drawImage(source,0,0,canvas.width,canvas.height);
   }
   const tex=new THREE.CanvasTexture(canvas);
   tex.colorSpace=THREE.SRGBColorSpace;
   // Premultiplied alpha: edge pixels blend with their neighbours instead of picking up
   // the stray colour stored under transparent pixels, which showed up as halos.
   tex.premultiplyAlpha=true;
   tex.anisotropy=maxAnisotropy;
   textures.push(tex);
   return tex;
 };
 const plane=(tex,z,height=590)=>{
   const geo=new THREE.PlaneGeometry(552,height);
   // Premultiplied blending, no alpha cut-off: the soft edge pixels are what keep outlines smooth.
   const mat=new THREE.MeshBasicMaterial({
     map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide,
     blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,
     blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
     blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor
   });
   geometries.push(geo);materials.push(mat);
   const mesh=new THREE.Mesh(geo,mat);
   mesh.position.z=z;
   return mesh;
 };
 const render=()=>renderer.render(scene,camera);
 function resize(){
   const w=host.clientWidth,h=host.clientHeight;
   if(!w||!h)return;
   renderer.setSize(w,h,false);
   const aspect=w/h, ratio=552/590;
   let width=552,height=590;
   if(aspect>ratio)width=590*aspect;
   else height=552/aspect;
   // Match the static image's xMidYMid meet so the swap to the live scene is seamless.
   const top=295+(height-590)/2;
   camera.left=-width/2;camera.right=width/2;
   camera.top=top;camera.bottom=top-height;
   camera.updateProjectionMatrix();render();
 }
 const observer=new ResizeObserver(resize);
 observer.observe(host);

 // One fixed physics step.
 function simulate(dt){
   t+=dt;
   hoverHold=Math.max(0,hoverHold-dt);
   // Fan amount is an underdamped spring, so the charms overshoot a little and
   // then settle, instead of sliding to a stop.
   fan.v+=(70*((hoverHold>0?1:0)-fan.a)-8.5*fan.v)*dt;
   fan.a+=fan.v*dt;
   // The whole keychain is a damped pendulum following a slow, irregular drift.
   const drift=Math.sin(t*1.65)*.045+Math.sin(t*.83)*.012;
   swing.acc=26*(drift-swing.a)-2.2*swing.v;
   swing.v+=swing.acc*dt;
   swing.a+=swing.v*dt;
   // Each charm rests at its own sway plus the hover fan, lags behind the swing
   // (inertia) and is lightly pulled along by its neighbours.
   for(let i=0;i<springs.length;i++){
     springs[i].target=deg(
       amplitudes[i]*Math.sin(t*(1.8+i*.07)-phases[i])+
       .55*Math.sin(t*.91+phases[i])
     )-deg(charms[i].fan*FAN_SCALE)*fan.a;
   }
   const offset=springs.map(s=>s.a-s.target);
   for(let i=0;i<springs.length;i++){
     const s=springs[i];
     let torque=-44*offset[i]-5*s.v-.6*swing.acc;
     if(i>0)torque+=14*(offset[i-1]-offset[i]);
     if(i<springs.length-1)torque+=14*(offset[i+1]-offset[i]);
     s.v+=torque*dt;
     s.a+=s.v*dt;
   }
 }
 function apply(){
   suspension.rotation.z=swing.a;
   springs.forEach((s,i)=>{if(pivots[i])pivots[i].rotation.z=s.a});
 }
 function settle(){
   swing.a=swing.v=swing.acc=0;fan.a=fan.v=0;hoverHold=0;accumulator=0;
   springs.forEach(s=>{s.a=s.v=s.target=0});
   apply();
 }
 function tick(time){
   frame=0;
   if(disposed||!visible||document.hidden)return;
   if(reduced.matches){settle();render();return}
   const dt=last?Math.min((time-last)/1000,.05):STEP;
   last=time;
   accumulator+=dt;
   let steps=0;
   while(accumulator>=STEP&&steps<MAX_STEPS){simulate(STEP);accumulator-=STEP;steps++}
   if(steps===MAX_STEPS)accumulator=0;
   apply();
   render();
   frame=requestAnimationFrame(tick);
 }
 const invalidate=()=>{if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(tick)};
 function hit(e){
   const r=canvas.getBoundingClientRect();
   pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
   scene.updateMatrixWorld(true);
   raycaster.setFromCamera(pointer,camera);
   for(const intersection of raycaster.intersectObjects(pickables,true)){
     const mesh=intersection.object;
     if(mesh.userData.alpha && intersection.uv){
       const {data,width,height}=mesh.userData.alpha;
       const x=Math.min(width-1,Math.max(0,Math.floor(intersection.uv.x*width)));
       const y=Math.min(height-1,Math.max(0,Math.floor((1-intersection.uv.y)*height)));
       if(data[(y*width+x)*4+3]<35)continue;
     }
     return mesh.userData.charm??mesh.parent?.userData.charm??-1;
   }
   return -1;
 }
 // Knock a charm, nudge its neighbours and set the whole keychain swaying.
 function poke(i,vx){
   const push=clamp(vx*.0009,-2.2,2.2)||(i<2?-.6:.6);
   springs[i].v+=push;
   if(springs[i-1])springs[i-1].v+=push*.35;
   if(springs[i+1])springs[i+1].v+=push*.35;
   swing.v+=clamp(vx*.00025,-.45,.45);
 }
 function pointerMove(e){
   if(e.pointerType==='touch'||reduced.matches||!ready)return;
   const i=hit(e);
   let vx=0,seconds=0;
   if(previous&&e.timeStamp>previous.time){
     seconds=Math.min((e.timeStamp-previous.time)/1000,.05);
     vx=(e.clientX-previous.x)/Math.max(e.timeStamp-previous.time,1)*1000;
   }
   previous={x:e.clientX,time:e.timeStamp};
   if(i<0){active=-1;return}
   hoverHold=HOVER_HOLD;
   if(i!==active)poke(i,vx);
   // While the pointer drags across a charm it keeps pushing it, like a hand brushing past.
   springs[i].v+=clamp(vx,-2500,2500)*.0016*seconds;
   active=i;invalidate();
 }
 function pointerDown(e){
   if(e.pointerType!=='touch'||reduced.matches||!ready)return;
   const i=hit(e);
   if(i<0)return;
   hoverHold=HOVER_HOLD*1.4;
   poke(i,(i<2?-1:1)*600);
   invalidate();
 }
 function leave(){active=-1;previous=null;hoverHold=Math.min(hoverHold,HOVER_LEAVE)}
 const visibilityObserver=new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting;
   if(!visible){cancelAnimationFrame(frame);frame=0;last=0}
   else {last=0;invalidate()}
 });
 visibilityObserver.observe(host);
 function visibilityChange(){
   cancelAnimationFrame(frame);frame=0;last=0;
   if(!document.hidden)invalidate();
 }
 document.addEventListener('visibilitychange',visibilityChange);
 reduced.addEventListener('change',visibilityChange);
 host.addEventListener('pointermove',pointerMove);
 host.addEventListener('pointerdown',pointerDown);
 host.addEventListener('pointerleave',leave);
 host.addEventListener('pointercancel',leave);
 function cleanup(){
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();visibilityObserver.disconnect();
   document.removeEventListener('visibilitychange',visibilityChange);
   reduced.removeEventListener('change',visibilityChange);
   host.removeEventListener('pointermove',pointerMove);
   host.removeEventListener('pointerdown',pointerDown);
   host.removeEventListener('pointerleave',leave);
   host.removeEventListener('pointercancel',leave);
   geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
   renderer.dispose();canvas.remove();
 }
 try{
   if(modelUrl){
     const model=await loadKeychainGLB(modelUrl);
     if(disposed)return cleanup;
     root.add(model.root);pivots=model.pivots;
     const bounds=new THREE.Box3().setFromObject(model.root);
     const size=bounds.getSize(new THREE.Vector3());
     const center=bounds.getCenter(new THREE.Vector3());
     const scale=Math.min(500/Math.max(size.x,1e-6),540/Math.max(size.y,1e-6));
     root.scale.setScalar(scale);
     root.position.copy(center).multiplyScalar(-scale);
     scene.add(new THREE.AmbientLight(0xffffff,2));
     const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(200,300,500);scene.add(light);
     pivots.forEach((p,i)=>p.traverse(o=>{if(o.isMesh){o.userData.charm=i;pickables.push(o)}}));
   }else{
     const [base,...layers]=await Promise.all(['base',...charms.map((_,i)=>'charm-'+i)].map(name=>loadLayer(name,name!=='base')));
     if(disposed){textures.forEach(t=>t.dispose());return cleanup}
     base.repeat.set(1,BASE_CUT/590);
     base.offset.set(0,1-BASE_CUT/590);
     const baseMesh=plane(base,0,BASE_CUT);
     baseMesh.position.y=295-BASE_CUT/2;
     root.add(baseMesh);
     layers.forEach((tex,i)=>{
       const pivot=new THREE.Group();
       pivot.position.copy(point(...charms[i].pivot));
       const mesh=plane(tex,i+1);
       mesh.position.x=-pivot.position.x;mesh.position.y=-pivot.position.y;
       mesh.userData.charm=i;
       const img=tex.image;
       const scratch=document.createElement('canvas');scratch.width=552;scratch.height=590;
       const ctx=scratch.getContext('2d',{willReadFrequently:true});
       ctx.drawImage(img,0,0,552,590);
       mesh.userData.alpha={data:ctx.getImageData(0,0,552,590).data,width:552,height:590};
       pivot.add(mesh);root.add(pivot);pivots.push(pivot);pickables.push(mesh);
     });
   }
   ready=true;resize();render();onReady?.();invalidate();
 }catch(error){cleanup();throw error}
 return cleanup;
}
