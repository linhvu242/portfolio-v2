import React,{useEffect,useRef,useState} from 'react';

const image='/media/keychain/figma-footer.webp';
const charms=[
 {name:'Dây Linggvu',pivot:[420,660],angle:-12,path:'M342 604 L478 601 L486 737 L402 885 L176 1294 L15 1260 L217 826 Z'},
 {name:'Mèo đỏ',pivot:[466,706],angle:-14,path:'M432 673 L520 677 L530 868 L574 920 L535 1195 L250 1194 L262 906 L397 900 Z'},
 {name:'Logo Figma',pivot:[552,692],angle:13,path:'M513 671 L601 673 L600 1030 L706 1054 L696 1390 L436 1395 L436 1030 L511 1019 Z'},
 {name:'Cốc matcha',pivot:[626,679],angle:12,path:'M604 655 L671 661 L752 906 L901 961 L934 1333 L663 1383 L609 1077 Z'},
 {name:'Hộp đen',pivot:[686,611],angle:12,path:'M639 571 L742 550 L1070 733 L1061 970 L771 1000 L670 760 Z'}
];

export default function FooterKeychain(){
 const groups=useRef([]),targets=useRef(charms.map(()=>0)),resetTimer=useRef();
 const [active,setActive]=useState(-1);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const values=charms.map(()=>0),velocities=charms.map(()=>0);
  let id,last=performance.now();
  function frame(now){
   const dt=Math.min((now-last)/1000,.04);last=now;
   charms.forEach((c,i)=>{
    velocities[i]+=(targets.current[i]-values[i])*110*dt;
    velocities[i]*=Math.exp(-12*dt);values[i]+=velocities[i]*dt;
    groups.current[i]?.setAttribute('transform',`rotate(${values[i].toFixed(3)} ${c.pivot.join(' ')})`);
   });
   id=requestAnimationFrame(frame);
  }
  id=requestAnimationFrame(frame);return()=>cancelAnimationFrame(id);
 },[]);
 return <div className="keychain keychain-host" aria-label="Cụm móc khóa với năm charm tương tác">
  <svg className="keychain-art" viewBox="0 0 1086 1448" aria-hidden="true">
   <defs>
    {charms.map((c,i)=><clipPath id={`charm-region-${i}`} key={i}><path d={c.path}/></clipPath>)}
    <mask id="keychain-base-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1086" height="1448">
     <path fill="white" d="M0 0H1086V1448H0Z"/>
     {active>=0&&<path fill="black" d={charms[active].path}/>}
    </mask>
   </defs>
   <g className="keychain-sway">
    <image href={image} width="1086" height="1448" mask="url(#keychain-base-mask)"/>
    {charms.map((c,i)=><g key={i} ref={node=>groups.current[i]=node} opacity={active===i?1:0} clipPath={`url(#charm-region-${i})`}>
     <image href={image} width="1086" height="1448"/>
    </g>)}
    {charms.map((c,i)=><path key={i} d={c.path} fill="transparent" className="charm-hit"
     onPointerEnter={()=>{clearTimeout(resetTimer.current);setActive(i);targets.current[i]=c.angle}}
     onPointerLeave={()=>{targets.current[i]=0;resetTimer.current=setTimeout(()=>setActive(previous=>previous===i?-1:previous),1200)}}/>)}
   </g>
  </svg>
 </div>;
}
export function KeychainEditor(){return <main className="keychain-editor"><FooterKeychain/><p>Rê chuột vào từng charm để xem chuyển động quanh vòng móc.</p></main>}
