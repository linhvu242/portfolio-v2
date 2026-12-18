import React, {useEffect, useRef} from 'react';

const charms = [
  {name:'Figma', pivot:[204,269], path:'M205 252 L222 244 L230 238 L233 242 L216 263 Q225 271 218 293 Q214 307 199 312 Q209 324 194 351 Q181 369 144 360 Q137 390 116 398 Q94 406 81 386 Q69 368 91 343 Q82 320 108 299 Q103 278 118 255 Q132 235 158 245 Z'},
  {name:'Product Design', pivot:[235,286], path:'M229 278 Q241 272 249 285 L242 316 L232 398 L217 502 Q203 562 183 578 Q170 585 139 570 Q115 557 127 515 L165 422 L208 319 Z'},
  {name:'Lingg Vu', pivot:[273,295], path:'M263 284 Q274 279 285 294 Q298 300 300 321 L326 546 Q327 560 310 559 L266 553 Q257 551 255 535 L246 330 Q241 304 261 296 Z'},
  {name:'Matcha', pivot:[315,282], path:'M308 276 Q317 271 322 284 L331 302 L335 268 L342 269 L351 303 Q369 306 372 320 L400 409 Q405 421 391 425 L357 436 Q344 438 340 425 L303 346 Q290 335 295 318 L311 306 Z'},
  {name:'Cat', pivot:[354,257], path:'M338 238 L351 246 L370 247 Q366 223 372 213 Q382 204 409 222 Q451 205 478 246 Q507 282 490 321 Q479 354 445 369 Q410 380 383 356 L365 320 L355 285 L350 269 Q334 258 338 250 Z'}
];

export default function FooterKeychain(){
 const groups=useRef([]);
 const motion=useRef(charms.map(()=>({angle:0,velocity:0,target:0})));
 const frame=useRef(0);
 const reduced=useRef(false);
 function tick(){
   if(frame.current) return;
   let last=0;
   const run=(now)=>{
     const dt=last?Math.min((now-last)/1000,.032):1/60; last=now;
     let moving=false;
     motion.current.forEach((m,i)=>{
       m.velocity+=(95*(m.target-m.angle)-12*m.velocity)*dt;
       m.angle+=m.velocity*dt;
       if(Math.abs(m.angle-m.target)<.015 && Math.abs(m.velocity)<.03){m.angle=m.target;m.velocity=0}
       else moving=true;
       const [x,y]=charms[i].pivot;
       groups.current[i]?.setAttribute('transform',`rotate(${m.angle} ${x} ${y})`);
     });
     frame.current=moving?requestAnimationFrame(run):0;
   };
   frame.current=requestAnimationFrame(run);
 }
 useEffect(()=>{
   const media=window.matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>{reduced.current=media.matches;if(media.matches){cancelAnimationFrame(frame.current);frame.current=0;motion.current.forEach((m,i)=>{m.angle=0;m.velocity=0;m.target=0;groups.current[i]?.removeAttribute('transform')})}};
   sync();media.addEventListener('change',sync);
   return ()=>{media.removeEventListener('change',sync);cancelAnimationFrame(frame.current);frame.current=0};
 },[]);
 function move(i,e){
   if(reduced.current || e.pointerType==='touch') return;
   const m=motion.current[i];
   const svg=e.currentTarget.ownerSVGElement;
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   const [x]=charms[i].pivot;
   m.target=Math.max(-12,Math.min(12,(pt.x-x)*.16));
   m.velocity+=Math.max(-18,Math.min(18,e.movementX*.5));
   tick();
 }
 function leave(i){motion.current[i].target=0;if(!reduced.current)tick()}
 return <svg className="keychain" viewBox="0 0 552 590" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Lingg Vu keychain">
  <defs>
   <image id="keychain-source" href="/figma/819-1519.png" width="552" height="590"/>
   <clipPath id="keychain-clean"><path d="M0 0H552V500H462V543H552V590H0Z"/></clipPath>
   <mask id="keychain-base" maskUnits="userSpaceOnUse" x="0" y="0" width="552" height="590">
    <rect width="552" height="590" fill="white"/>
    {charms.map(c=><path key={c.name} d={c.path} fill="black"/>)}
   </mask>
   {charms.map((c,i)=><clipPath key={c.name} id={'charm-clip-'+i}><path d={c.path}/></clipPath>)}
  </defs>
  <g clipPath="url(#keychain-clean)">
   <use href="#keychain-source" mask="url(#keychain-base)"/>
   {charms.map((c,i)=><g key={c.name} ref={el=>{groups.current[i]=el}}>
    <g clipPath={`url(#charm-clip-${i})`}><use href="#keychain-source"/></g>
    <path d={c.path} fill="transparent" onPointerEnter={e=>move(i,e)} onPointerMove={e=>move(i,e)} onPointerLeave={()=>leave(i)} onPointerCancel={()=>leave(i)}/>
   </g>)}
  </g>
 </svg>;
}
