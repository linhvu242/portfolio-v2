import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

const charms=[
 {pivot:[204,269],fan:24},
 {pivot:[235,286],fan:12},
 {pivot:[273,295],fan:0},
 {pivot:[315,282],fan:-14},
 {pivot:[354,257],fan:-24}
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
 scene.add(root);
 const textures=[], geometries=[], materials=[];
 let pivots=[],pickables=[],disposed=false,ready=false,frame=0,last=0,hovered=false,active=-1,previousX=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const springs=charms.map(()=>({angle:0,velocity:0,target:0}));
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
   if(disposed)return;
   const dt=last?Math.min((time-last)/1000,.032):1/60;
   last=time;
   let moving=false;
   springs.forEach((s,i)=>{
     s.target=hovered?charms[i].fan+(active===i?2:0):0;
     if(reduced.matches){s.angle=0;s.velocity=0}
     else {
       s.velocity+=(85*(s.target-s.angle)-10*s.velocity)*dt;
       s.angle+=s.velocity*dt;
       if(Math.abs(s.target-s.angle)<.02&&Math.abs(s.velocity)<.03){s.angle=s.target;s.velocity=0}
       else moving=true;
     }
     if(pivots[i])pivots[i].rotation.z=-THREE.MathUtils.degToRad(s.angle);
   });
   render();
   if(moving) frame=requestAnimationFrame(tick);
   else last=0;
 }
 const invalidate=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(tick)};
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
 function move(e){
   if(e.pointerType==='touch'||reduced.matches||!ready)return;
   const i=hit(e);
   if(i<0&&!hovered)return;
   if(!hovered){
     hovered=true;
     springs.forEach((s,j)=>{s.velocity+=(j-2)*9});
   }
   active=i;
   if(previousX!==null){
     const impulse=THREE.MathUtils.clamp((e.clientX-previousX)*1.4,-20,20);
     springs.forEach((s,j)=>{s.velocity+=impulse*(j===i?1:.18)});
   }
   previousX=e.clientX;invalidate();
 }
 function leave(){hovered=false;active=-1;previousX=null;invalidate()}
 function pointerMove(e){
   // Keep the fan open over the keychain's interactive area, including gaps.
   const r=canvas.getBoundingClientRect();
   const y=(e.clientY-r.top)/r.height;
   if(y<.33||y>1){leave();return}
   move(e);
 }
 host.addEventListener('pointermove',pointerMove);
 host.addEventListener('pointerleave',leave);
 host.addEventListener('pointercancel',leave);
 function cleanup(){
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();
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
     const [base,...layers]=await Promise.all(['base',...charms.map((_,i)=>'charm-'+i)].map(loadTexture));
     if(disposed){textures.forEach(t=>t.dispose());return cleanup}
     root.add(plane(base,0));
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
   ready=true;resize();render();onReady?.();
 }catch(error){cleanup();throw error}
 return cleanup;
}
