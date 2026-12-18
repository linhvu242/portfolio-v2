import processCenters from './process-centers.json';
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './closing.css';
import HeroSelection from './HeroSelection';
import WorkSelection, {WorkProject, projects} from './WorkSelection';
import usePortfolioScroll from './usePortfolioScroll';
import './style.css';

const processArtwork=['assembled','separated','expanded','closed'];
const processVideoTimes=[1.5,3.5,9,15.5];
const sections=[
  {id:'top',label:'Hero',y:0,h:900},
  {id:'work',label:'Works',y:900,h:1739},
  {id:'process',label:'Process',h:900},
  {id:'process-steps',label:'Process steps',h:707},
  {id:'contact',label:'Contact',h:900}
];
const steps=[
 ['Design','We map user needs and business goals to uncover the core problems behind each project.'],
 ['Design','We turn insights into clear flows and interfaces, exploring the right direction for the product.'],
 ['Build','We create interactive prototypes to bring design ideas to life.'],
 ['Validation','We gather feedback and refine the experience before delivery.']
];

function centerProcessVideo(video, time) {
 const sample=Math.min(processCenters.length-1,Math.max(0,time*10));
 const index=Math.floor(sample);
 const from=processCenters[index];
 const to=processCenters[Math.min(index+1,processCenters.length-1)];
 const offset=from.map((value,axis)=>value+(to[axis]-value)*(sample-index));
 video.style.transform=`translate(${offset[0]}%, ${offset[1]}%)`;
}

const processScrollStops=[0,.333333,.666667,1];

function ProcessSteps(){
 const [active,setActive]=useState(0);
 const trackRef=useRef(null);
 const videoRef=useRef(null);
 useEffect(()=>{
   const track=trackRef.current.closest('.process-scroll-track');
   const panel=track.firstElementChild;
   const update=()=>{
     const travel=track.offsetHeight-panel.offsetHeight;
     if(travel<=0)return;
     const progress=Math.min(1,Math.max(0,-track.getBoundingClientRect().top/travel));
     setActive(Math.round(progress*(processScrollStops.length-1)));
   };
   update();
   window.addEventListener('scroll',update,{passive:true});
   window.addEventListener('resize',update);
   return ()=>{
     window.removeEventListener('scroll',update);
     window.removeEventListener('resize',update);
   };
 },[]);
 const selectStep=index=>{
   const track=trackRef.current.closest('.process-scroll-track');
   const travel=track.offsetHeight-track.firstElementChild.offsetHeight;
   if(travel>0)window.scrollTo({top:window.scrollY+track.getBoundingClientRect().top+travel*processScrollStops[index],behavior:'instant'});
   setActive(index);
 };
 const artworkRef=useRef(null);
 const [shown,setShown]=useState(0);
 const targetTime=processVideoTimes[active];
 useEffect(()=>{
   const video=videoRef.current;
   const artwork=artworkRef.current;
   const start=video.currentTime;
   const distance=Math.abs(targetTime-start);
   const showStill=()=>{
     setShown(active);
     artwork.style.opacity=1;
   };
   if(video.readyState<2 || distance<.04 || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     if(video.readyState>=1)video.currentTime=targetTime;
     centerProcessVideo(video,targetTime);
     showStill();
     return;
   }

   const duration=Math.max(900,distance*235);
   const initialOpacity=Number(artwork.style.opacity || 1);
   const smooth=value=>value*value*(3-2*value);
   let frame;
   let switched=false;
   let nativePlayback=targetTime>start;
   const started=performance.now();
   if(nativePlayback){
     video.playbackRate=distance/(duration/1000);
     video.play().catch(()=>{nativePlayback=false;});
   }
   const animate=now=>{
     const elapsed=Math.min(1,(now-started)/duration);
     const progress=nativePlayback
       ? Math.min(1,Math.max(0,(video.currentTime-start)/distance))
       : elapsed;
     if(!nativePlayback && !video.seeking){
       const time=start+(targetTime-start)*smooth(progress);
       if(Math.abs(video.currentTime-time)>=1/30)video.currentTime=time;
     }
     centerProcessVideo(video,video.currentTime);
     if(progress>=.5&&!switched){switched=true;setShown(active);}
     artwork.style.opacity=progress<.5
       ? initialOpacity*(1-smooth(Math.min(1,progress/.32)))
       : smooth(Math.max(0,(progress-.68)/.32));

     if(progress<.995 && now-started<duration+1800){
       frame=requestAnimationFrame(animate);
     }else{
       video.pause();
       video.currentTime=targetTime;
       centerProcessVideo(video,targetTime);
       showStill();
     }
   };
   frame=requestAnimationFrame(animate);
   return ()=>{
     cancelAnimationFrame(frame);
     video.pause();
   };
 },[active,targetTime]);
 return <>
  <div ref={trackRef} className="process-list">
   {steps.map(([title,copy],i)=>
    <button key={i} aria-expanded={active===i} onClick={()=>selectStep(i)}>
     {active===i ? <>
      <span className="step-label">0{i+1}</span>
      <span><strong className="step-title">{title}</strong>{copy}</span>
     </> : <><span>0{i+1}.</span><span className="step-title">{title}</span></>}
    </button>
   )}
  </div>
  <div className="process-ring">
   <video ref={videoRef} src="/media/process-chrome-polished.mp4" muted playsInline preload="auto"
     poster="/figma/802-1477.png" aria-label="Chrome ring animation"
     onLoadedMetadata={event=>{event.currentTarget.currentTime=targetTime;centerProcessVideo(event.currentTarget,targetTime)}}/>
   <div ref={artworkRef} className="process-artwork" data-step={shown}>
     {processArtwork.map(name=>
      <img key={name} src={`/media/process-${name}.webp`} alt="" hidden={name!==processArtwork[shown]}/>
     )}
   </div>
  </div>
 </>;
}

function FooterContent({onAction}){
 const clock=()=>new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Ho_Chi_Minh',hour:'numeric',minute:'2-digit'}).replace(/\s/g,'');
 const [time,setTime]=useState(clock);
 useEffect(()=>{const timer=setInterval(()=>setTime(clock()),10000);return ()=>clearInterval(timer)},[]);
 return <>
  <div className="footer-marks" aria-hidden="true"/>
  <img className="keychain" src="/figma/819-1519.png" alt="Lingg Vu keychain"/>
  <nav className="foot-links" aria-label="Navigation"><small>(Navigation)</small>
    <button onClick={()=>onAction('about')}>About</button>
    <button onClick={()=>onAction('work')}>Work</button>
    <button onClick={()=>onAction('process')}>Process</button>
  </nav>
  <div className="foot-links reach"><small>(Contact)</small>
   <a href="tel:+84369286896">+84 369286896</a>
   <a href="mailto:Hi.linhvu@gmail.com">Hi.linhvu@gmail.com</a>
   <button onClick={()=>onAction('linkedin')}>LinkedIn</button>
  </div>
  <div className="foot-row"><span>{time} GMT+7</span><button onClick={()=>onAction('top')}>Back to top</button></div>
  <a className="foot-call" href="mailto:Hi.linhvu@gmail.com">LET’S WORK  TOGETHER</a>
  <div className="foot-row credits"><span>All rights reserved 2026</span><span>Design by Linggvu</span></div>
 </>;
}

function Stage({section,onAction}) {
 const ref=useRef(null);
 const [layout,setLayout]=useState({scale:1,heroHeight:900});

 useLayoutEffect(()=>{
   const el=ref.current;
   const resize=()=>{
     const width=el.clientWidth, height=el.clientHeight;
     if(!width || !height)return;
     // Keep all artwork uniformly scaled. On shorter screens, only the
     // empty space below the hero content contracts.
     const scale=section.id==='work'
       ? width/1440
       : section.id==='top'
         ? Math.min(width/1440,height/620)
         : width/1440;
     setLayout({scale,heroHeight:section.id==='top'?height/scale:900});
   };
   resize();
   const obs=new ResizeObserver(resize);obs.observe(el);
   return ()=>obs.disconnect();
 },[section.id,section.h]);
 const {scale,heroHeight}=layout;
 const isHero=section.id==='top';
 if(isHero)return <section ref={ref} id="top" className="viewport hero-viewport" aria-label="Hero">
   <HeroSelection scale={scale} height={heroHeight} onAction={onAction}/>
 </section>;
 if(section.id==='work')return <section ref={ref} id="work" className="viewport work-viewport" aria-label="Selected works">
   <WorkSelection scale={scale} onAction={onAction}/>
 </section>;
 const Tag=section.id==='contact'?'footer':'section';
 const isProcessSteps=section.id==='process-steps';
 const panel=<Tag ref={ref} id={isProcessSteps?undefined:section.id} className="viewport closing" style={{'--artboard-ratio': section.h / 1440}} aria-label={section.label}>
   <div className="artboard" style={{height:section.h,transform:`translate(-50%, -50%) scale(${scale})`}}>
    {section.id==='process' ? <>
      <div className="process-heading"><h2>Process</h2><span>[C]</span></div>
      <p className="process-copy">My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback. Each step helps shape a more useful and intuitive experience.</p>
    </> : section.id==='process-steps' ? <ProcessSteps/> : <FooterContent onAction={onAction}/>}
   </div>
 </Tag>;
 return isProcessSteps ? <div id="process-steps" className="process-scroll-track">{panel}</div> : panel;
}

function App(){
 const [modal,setModal]=useState(null);
 const [language,setLanguage]=useState('en');
 const lenisRef=usePortfolioScroll(Boolean(modal));
 const dialog=useRef(null),lastFocus=useRef(null);
 const act=action=>{
   if(sections.some(s=>s.id===action)){
     const target=document.getElementById(action);
     if(target && lenisRef.current)lenisRef.current.scrollTo(target, {immediate:matchMedia('(prefers-reduced-motion: reduce)').matches});
     else target?.scrollIntoView({behavior:'auto'});
     return;
   }
   if(action==='phone'){location.href='tel:+84369286896';return}
   if(action==='email'){location.href='mailto:Hi.linhvu@gmail.com';return}
   setModal(action);
 };
 useEffect(()=>{
   const d=dialog.current;
   if(modal&&!d.open){lastFocus.current=document.activeElement;d.showModal()}
   if(!modal&&d.open){d.close();lastFocus.current?.focus()}
 },[modal]);
 return <>
   <main>{sections.map(section=><Stage key={section.id} section={section} onAction={act}/>)}</main>
   <dialog ref={dialog} data-lenis-prevent onCancel={()=>setModal(null)} onClick={e=>{if(e.target===dialog.current)setModal(null)}}>
    <button className="close" onClick={()=>setModal(null)} aria-label="Close">×</button>
    {modal==='about'&&<><h2>About</h2><p>I’m Lingg Vu, a Product Designer with 5 years of experience. I turn complex workflows into clear, intuitive digital experiences.</p></>}
    {modal?.startsWith('work-') && projects[Number(modal.slice(5))] && <>
      <h2>{projects[Number(modal.slice(5))].title}</h2>
      <img className="project-preview" src={projects[Number(modal.slice(5))].image} alt=""/>
      <p>{projects[Number(modal.slice(5))].description}</p>
    </>}
    {modal==='project'&&<><h2>Lotus Expert</h2><img className="project-preview" src="/figma/lotus-expert-full.webp" alt="Lotus Expert"/><p>A web dashboard designed to organize complex information into a clear, accessible workspace for everyday.</p></>}
    {modal==='language'&&<><h2>Language</h2><div className="choices"><button onClick={()=>{setLanguage('en');setModal(null)}}>English</button><button onClick={()=>{setLanguage('vi');setModal(null)}}>Tiếng Việt</button></div></>}
    {modal==='linkedin'&&<><h2>LinkedIn</h2><p>Contact me at <a href="mailto:Hi.linhvu@gmail.com">Hi.linhvu@gmail.com</a>.</p></>}
   </dialog>
   <div className="sr-only" lang={language}>{language==='vi'?'Lingg Vu — Nhà thiết kế sản phẩm':'Lingg Vu — Product Designer'}</div>
 </>;
}
const standaloneWork = new URLSearchParams(window.location.search).get('view') === 'work-867';
createRoot(document.getElementById('root')).render(standaloneWork
  ? <main aria-label="Figma 867:1560"><WorkProject onAction={()=>window.location.assign('/#work')}/></main>
  : <App/>);
