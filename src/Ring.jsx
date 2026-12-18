import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function makeEnvironment(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x101319);
  const panels = [];
  const panel = (color, intensity, x, y, z, w, h, rx=0, ry=0, rz=0) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h), mat);
    mesh.position.set(x,y,z); mesh.rotation.set(rx,ry,rz); room.add(mesh); panels.push(mesh);
  };
  panel(0xffffff, 4, -3, 2, 3, 1.1, 8, 0, .6, -.45);
  panel(0xffffff, 3, 2, 4, 1, 5, .7, -.9, 0, .2);
  panel(0xb8d2ff, 2, 3, -1, -2, .5, 6, 0, -1, .4);
  panel(0x168cff, 5, -4, -.4, 0, .35, 3, 0, 1.4, 0);
  panel(0xff9a32, 5, 1, 2, -4, .6, 4, 0, 0, .5);
  panel(0xffffff, 2, 0, -4, 1, 4, .4, 1.2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, .03);
  panels.forEach(p=>{p.geometry.dispose();p.material.dispose()}); pmrem.dispose();
  return target;
}

export default function Ring({ step }) {
  const host = useRef(null);
  const stepRef = useRef(step);
  const [fallback,setFallback] = useState(false);
  useEffect(()=>{stepRef.current=step},[step]);
  useEffect(()=>{
    const el=host.current;
    let renderer;
    try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); }
    catch { setFallback(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.25;
    el.appendChild(renderer.domElement);
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(36,1,.1,50);
    camera.position.z=5.4;
    const env=makeEnvironment(renderer); scene.environment=env.texture;
    const profile=[];
    // Rounded rectangular cross section gives the band its polished flat face.
    const corners=[[1.03,.13,0],[.87,.13,Math.PI/2],[.87,-.13,Math.PI],[1.03,-.13,Math.PI*1.5]];
    for(const [cx,cy,start] of corners) {
      for(let j=0;j<=8;j++){
        const a=start+j*Math.PI/16;
        profile.push(new THREE.Vector2(cx+.045*Math.cos(a),cy+.045*Math.sin(a)));
      }
    }
    profile.push(profile[0].clone());
    const geometry=new THREE.LatheGeometry(profile,160);
    const material=new THREE.MeshStandardMaterial({color:0xd1d5dd,metalness:1,roughness:.15,side:THREE.DoubleSide});
    const ring=new THREE.Mesh(geometry,material);
    scene.add(ring);
    const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(2,4,4);scene.add(light);
    const resize=()=>{
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      renderer.setSize(w,h); camera.aspect=w/h;
      camera.position.z=camera.aspect<.85?7:4.45;camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(el);resize();
    let drag=false,lastX=0,lastY=0,offsetX=0,offsetY=0,frame=0;
    const down=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)};
    const move=e=>{if(!drag)return;offsetY+=(e.clientX-lastX)*.009;offsetX+=(e.clientY-lastY)*.009;lastX=e.clientX;lastY=e.clientY};
    const up=()=>{drag=false};
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible=true;
    const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting});visibility.observe(el);
    const clock=new THREE.Clock(); let phase=stepRef.current;
    function render(){
      frame=requestAnimationFrame(render);
      const t=clock.getElapsedTime();
      if(!visible)return;
      const motion=reduced.matches?0:Math.sin(t*.65)*.12;
      phase += (stepRef.current-phase)*(reduced.matches?1:.07);
      ring.rotation.set(.74+offsetX+motion+phase*.11, -.45+offsetY+motion, -.55+phase*.18);
      renderer.render(scene,camera);
    }
    render();
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();
      el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
      geometry.dispose();material.dispose();env.dispose();renderer.dispose();renderer.domElement.remove();
    };
  },[]);
  return <div ref={host} className="ring-canvas" role="img" aria-label="Interactive chrome ring. Drag to rotate.">
    {fallback&&<img src="/figma/802-1477.png" alt="Chrome ring"/>}
  </div>;
}
