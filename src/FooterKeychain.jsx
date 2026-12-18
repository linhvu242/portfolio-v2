import React, {useEffect, useRef} from 'react';

const charms = [
 {pivot:[204,269], fan:24},
 {pivot:[235,286], fan:12},
 {pivot:[273,295], fan:0},
 {pivot:[315,282], fan:-14},
 {pivot:[354,257], fan:-24}
];

export default function FooterKeychain(){
 const groups=useRef([]);
 const springs=useRef(charms.map(()=>({angle:0,velocity:0,target:0})));
 const frame=useRef(0);
 const hovering=useRef(false);
 const reduced=useRef(false);
 const lastX=useRef(null);
 function animate(){
   if(frame.current || reduced.current) return;
   let previous=0;
   const run=now=>{
     const dt=previous?Math.min((now-previous)/1000,.025):1/60;
     previous=now;
     let moving=false;
     springs.current.forEach((s,i)=>{
       s.velocity+=(85*(s.target-s.angle)-9*s.velocity)*dt;
       s.angle+=s.velocity*dt;
       if(Math.abs(s.target-s.angle)<.025 && Math.abs(s.velocity)<.04){
         s.angle=s.target;s.velocity=0;
       } else moving=true;
       const [x,y]=charms[i].pivot;
       groups.current[i]?.setAttribute('transform',`rotate(${s.angle} ${x} ${y})`);
     });
     frame.current=moving?requestAnimationFrame(run):0;
   };
   frame.current=requestAnimationFrame(run);
 }
 useEffect(()=>{
   const media=window.matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>{
     reduced.current=media.matches;
     if(media.matches){
       cancelAnimationFrame(frame.current);frame.current=0;
       springs.current.forEach((s,i)=>{s.angle=0;s.velocity=0;s.target=0;groups.current[i]?.removeAttribute('transform')});
     }
   };
   sync();media.addEventListener('change',sync);
   return ()=>{media.removeEventListener('change',sync);cancelAnimationFrame(frame.current)};
 },[]);
 function enter(e){
   if(e.pointerType==='touch' || reduced.current) return;
   hovering.current=true;lastX.current=e.clientX;
   springs.current.forEach((s,i)=>{
     s.target=charms[i].fan;
     s.velocity+=(i-2)*9;
   });
   animate();
 }
 function move(e){
   if(!hovering.current || reduced.current) return;
   const dx=e.clientX-(lastX.current??e.clientX);
   lastX.current=e.clientX;
   const impulse=Math.max(-25,Math.min(25,dx*1.8));
   springs.current.forEach((s,i)=>{
     s.target=charms[i].fan;
     s.velocity+=impulse*(.8+i*.1);
   });
   animate();
 }
 function leave(){
   hovering.current=false;lastX.current=null;
   springs.current.forEach(s=>{s.target=0});
   animate();
 }
 return <svg className="keychain" viewBox="0 0 552 590" preserveAspectRatio="xMidYMin meet"
   role="img" aria-label="Lingg Vu keychain"
   onPointerEnter={enter} onPointerMove={move} onPointerLeave={leave} onPointerCancel={leave}>
   <g pointerEvents="none">
     <image href="/media/keychain/base.webp" width="552" height="590"/>
     {charms.map((c,i)=><g key={i} ref={el=>{groups.current[i]=el}}>
       <image href={`/media/keychain/charm-${i}.webp`} width="552" height="590"/>
     </g>)}
   </g>
   <rect x="60" y="195" width="445" height="390" fill="transparent" pointerEvents="all"/>
 </svg>;
}
