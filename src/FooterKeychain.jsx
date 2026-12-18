import React, {useEffect, useRef, useState} from 'react';

export default function FooterKeychain(){
 const host=useRef(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
   const element=host.current;
   let cancelled=false,dispose;
   let observer;
   const start=async()=>{
     try{
       const {createKeychain}=await import('./keychainScene');
       if(cancelled)return;
       const cleanup=await createKeychain(element,{modelUrl:import.meta.env.VITE_KEYCHAIN_GLB_URL,onReady:()=>{if(!cancelled)setReady(true)}});
       if(cancelled)cleanup();else dispose=cleanup;
     }catch(error){console.warn('Keychain 3D unavailable, using static artwork.',error)}
   };
   observer=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.isIntersecting)){observer.disconnect();start()}
   },{rootMargin:'200px'});
   observer.observe(element);
   return ()=>{cancelled=true;observer.disconnect();dispose?.()};
 },[]);
 return <div ref={host} className={'keychain keychain-host'+(ready?' is-ready':'')} role="img" aria-label="Lingg Vu keychain">
   {!ready && <svg className="keychain-fallback" viewBox="0 0 552 590" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <defs><clipPath id="footer-clean"><path d="M0 0H552V500H462V543H552V590H0Z"/></clipPath></defs>
    <image href="/figma/819-1519.png" width="552" height="590" clipPath="url(#footer-clean)"/>
   </svg>}
 </div>;
}
