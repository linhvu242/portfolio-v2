import React,{useEffect,useRef,useState} from 'react';

export default function FooterKeychain(){
 const host=useRef(null);
 const [live,setLive]=useState(false);

 useEffect(()=>{
   let cancelled=false,dispose=null;
   (async()=>{
     try{
       // Loaded on demand so the footer scene never blocks the first paint.
       const {createKeychain}=await import('./keychainScene.js');
       if(cancelled||!host.current)return;
       const cleanup=await createKeychain(host.current,{onReady:()=>{if(!cancelled)setLive(true)}});
       if(cancelled)cleanup?.();else dispose=cleanup;
     }catch(error){
       // No WebGL or a missing asset: the static image below stays in place.
       console.warn('Keychain animation unavailable, showing the static image.',error);
     }
   })();
   return ()=>{cancelled=true;dispose?.()};
 },[]);

 return <div ref={host} className={'keychain keychain-host'+(live?' is-live':'')} role="img" aria-label="Lingg Vu keychain">
   <svg className="keychain-fallback" viewBox="0 0 552 590" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
     <defs><clipPath id="footer-clean"><path d="M0 0H552V500H462V543H552V590H0Z"/></clipPath></defs>
     <image href="/figma/819-1519.png" width="552" height="590" clipPath="url(#footer-clean)"/>
   </svg>
 </div>;
}
