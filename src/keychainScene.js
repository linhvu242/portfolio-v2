import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

const charms=[
 {pivot:[204,269],fan:24,url:'individual/charm-figma.webp',w:150,h:178,cx:145,cy:315},
 {pivot:[235,286],fan:12,url:'individual/charm-product-design.webp',w:138,h:331,cx:182,cy:425},
 {pivot:[273,295],fan:0,url:'individual/charm-plate.webp',w:82,h:350,cx:267,cy:405},
 {pivot:[315,282],fan:-14,url:'individual/charm-matcha.webp',w:122,h:208,cx:315,cy:350},
 {pivot:[354,257],fan:-24,url:'individual/charm-cat.webp',w:190,h:188,cx:390,cy:270}
];
const point=(x,y)=>new THREE.Vector3(x-276,295-y,0);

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
 let pivots=[],pickables=[],disposed=false,ready=false,frame=0,last=0,hovered=false,active=-1,previousX=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const springs=charms.map(()=>({angle:0,velocity:0}));
 let visible=true,elapsed=0;
 const amplitudes=[3.1,2.5,1.8,2.8,2.2];
 const phases=[.3,1.1,1.8,2.6,3.4];
 const raycaster=new THREE.Raycaster();
 const pointer=new THREE.Vector2();
 const loader=new THREE.TextureLoader();
 const loadTexture=async name=>{
   const tex=await loader.loadAsync('/media/keychain/'+name+'.webp');
   tex.colorSpace=THREE.SRGBColorSpace;
   textures.push(tex);
   return tex;
 };
 const plane=(tex,z)=>{
   const geo=new THREE.PlaneGeometry(552,590);
   const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.025,depthWrite:false,side:THREE.DoubleSide});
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
   // Match SVG xMidYMin meet.
   let width=552,height=590;
   if(aspect>ratio)width=590*aspect;
   else height=552/aspect;
   camera.left=-width/2;camera.right=width/2;
   camera.top=295;camera.bottom=295-height;
   camera.updateProjectionMatrix();render();
 }
 const observer=new ResizeObserver(resize);
 observer.observe(host);
 function tick(time){
   frame=0;
   if(disposed||!visible||document.hidden)return;
   const dt=last?Math.min((time-last)/1000,.032):1/60;
   last=time;
   if(!reduced.matches)elapsed+=dt;
   const t=elapsed;
   // A slow, slightly irregular pendulum about the hanging point.
   const swing=reduced.matches?0:Math.sin(t*1.65)*.045+Math.sin(t*.83)*.012;
   suspension.rotation.z=swing;
   springs.forEach((s,i)=>{
     const target=reduced.matches?0:THREE.MathUtils.degToRad(
       amplitudes[i]*Math.sin(t*(1.8+i*.07)-phases[i])+
       .55*Math.sin(t*.91+phases[i])
     );
     // Spring follows the moving equilibrium and damps pointer impulses.
     s.velocity+=(48*(target-s.angle)-7.5*s.velocity)*dt;
     s.angle+=s.velocity*dt;
     if(reduced.matches){s.angle=0;s.velocity=0}
     if(pivots[i])pivots[i].rotation.z=s.angle;
   });
   render();
   if(!reduced.matches)frame=requestAnimationFrame(tick);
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
 function pointerMove(e){
   if(e.pointerType==='touch'||reduced.matches||!ready)return;
   const i=hit(e);
   if(i>=0 && i!==active) springs[i].velocity+=.24;
   if(i>=0 && previousX!==null){
     const impulse=THREE.MathUtils.clamp((e.clientX-previousX)*.018,-.8,.8);
     springs[i].velocity+=impulse;
   }
   active=i;previousX=e.clientX;invalidate();
 }
 function leave(){active=-1;previousX=null}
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
 host.addEventListener('pointerleave',leave);
 host.addEventListener('pointercancel',leave);
 function cleanup(){
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();visibilityObserver.disconnect();
   document.removeEventListener('visibilitychange',visibilityChange);
   reduced.removeEventListener('change',visibilityChange);
   host.removeEventListener('pointermove',pointerMove);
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
     const [base,...layers]=await Promise.all([
       loadTexture('base'),
       ...charms.map(async charm=>{
         const tex=await loader.loadAsync('/media/keychain/'+charm.url);
         tex.colorSpace=THREE.SRGBColorSpace;textures.push(tex);return tex;
       })
     ]);
     if(disposed){textures.forEach(t=>t.dispose());return cleanup}
     root.add(plane(base,0));
     layers.forEach((tex,i)=>{
       const pivot=new THREE.Group();
       pivot.position.copy(point(...charms[i].pivot));
       const charm=charms[i];
       const geo=new THREE.PlaneGeometry(charm.w,charm.h);
       const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.01,depthWrite:false,side:THREE.DoubleSide});
       geometries.push(geo);materials.push(mat);
       const mesh=new THREE.Mesh(geo,mat);
       mesh.position.copy(point(charm.cx,charm.cy)).sub(pivot.position);
       mesh.userData.charm=i;
       pivot.add(mesh);root.add(pivot);pivots.push(pivot);pickables.push(mesh);
     });
   }
   ready=true;resize();render();onReady?.();invalidate();
 }catch(error){cleanup();throw error}
 return cleanup;
}
