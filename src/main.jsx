import React, {Suspense, lazy, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './closing.css';
import HeroSelection from './HeroSelection';
import HeroMotion from './HeroMotion';
import FooterKeychain, {KeychainEditor} from './FooterKeychain';
import WorkSelection, {WorkProject, projects} from './WorkSelection';
import usePortfolioScroll from './usePortfolioScroll';
import ProcessSection from './ProcessSection';
import './style.css';
import MotionPlayground from './MotionPlayground';

const HeroPreview = lazy(() => import('./hero-preview'));


const CURSOR_SQUARE_SIZE = 8;

function CursorLineTrail() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return undefined;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    if (coarseQuery.matches) {
      cursor.hidden = true;
      return undefined;
    }

    const target = {x:window.innerWidth / 2, y:window.innerHeight / 2};
    const position = {...target};
    let animationFrame;

    const move = event => {
      if (event.pointerType === 'touch' || event.pointerType === 'pen') return;
      target.x = event.clientX;
      target.y = event.clientY;
    };

    const render = () => {
      position.x += (target.x - position.x) * 0.08;
      position.y += (target.y - position.y) * 0.08;
      cursor.style.transform = `translate3d(${position.x}px,${position.y}px,0) translate(-50%,-50%)`;
      animationFrame = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', move, {passive:true});
    animationFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return <div
    ref={cursorRef}
    className="cursor-line-trail"
    style={{width:CURSOR_SQUARE_SIZE,height:CURSOR_SQUARE_SIZE}}
    aria-hidden="true"
  />;
}

const sections=[
  {id:'top',label:'Hero',y:0,h:900},
  {id:'work',label:'Works',y:900,h:1739},
  {id:'process',label:'Process'},
  {id:'contact',label:'Contact',h:900}
];
function FooterContent({onAction}){
 const clock=()=>new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Ho_Chi_Minh',hour:'numeric',minute:'2-digit'}).replace(/\s/g,'');
 const [time,setTime]=useState(clock);
 useEffect(()=>{const timer=setInterval(()=>setTime(clock()),10000);return ()=>clearInterval(timer)},[]);
 return <>
  <div className="footer-marks" aria-hidden="true"/>
  <FooterKeychain/>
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
   if(!el)return undefined;   // the Process section sizes itself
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
   <HeroSelection scale={scale} height={heroHeight} onAction={onAction} glass={<HeroMotion/>}/>
 </section>;
 if(section.id==='work')return <section ref={ref} id="work" className="viewport work-viewport" aria-label="Selected works">
   <WorkSelection scale={scale} onAction={onAction}/>
 </section>;
 if(section.id==='process')return <ProcessSection/>;
 const Tag=section.id==='contact'?'footer':'section';
 return <Tag ref={ref} id={section.id} className="viewport closing" style={{'--artboard-ratio': section.h / 1440}} aria-label={section.label}>
   <div className="artboard" style={{height:section.h,transform:`translate(-50%, -50%) scale(${scale})`}}>
    <FooterContent onAction={onAction}/>
   </div>
 </Tag>;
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
    <CursorLineTrail/>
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
const view = new URLSearchParams(window.location.search).get('view');
const standaloneWork = view === 'work-867';
createRoot(document.getElementById('root')).render(standaloneWork
  ? <main aria-label="Figma 867:1560"><WorkProject onAction={()=>window.location.assign('/#work')}/></main>
  : new URLSearchParams(location.search).get('view')==='keychain' ? <KeychainEditor/> : view === 'motion-playground' ? <MotionPlayground/> : view === 'hero-motion' ? <Suspense fallback={null}><HeroPreview/></Suspense> : <App/>);
