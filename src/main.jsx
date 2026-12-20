import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './closing.css';
import HeroSelection from './HeroSelection';
import FooterKeychain, {KeychainEditor} from './FooterKeychain';
import WorkSelection, {WorkProject, projects} from './WorkSelection';
import usePortfolioScroll from './usePortfolioScroll';
import './style.css';
import MotionPlayground from './MotionPlayground';


const CURSOR_INTERACTIVE_SELECTOR = 'a, button, [role="button"], input, select, textarea';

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
    let hoveringInteractive = false;

    document.documentElement.classList.add('has-custom-cursor');

    const setHoverState = event => {
      const next = Boolean(event.target?.closest?.(CURSOR_INTERACTIVE_SELECTOR));
      if (next === hoveringInteractive) return;
      hoveringInteractive = next;
      cursor.dataset.state = next ? 'hover' : 'default';
    };

    const move = event => {
      target.x = event.clientX;
      target.y = event.clientY;
      setHoverState(event);
    };

    const render = () => {
      position.x += (target.x - position.x) * 0.22;
      position.y += (target.y - position.y) * 0.22;
      cursor.style.transform = `translate3d(${position.x}px,${position.y}px,0) translate(-50%,-50%)`;
      animationFrame = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', move, {passive:true});
    window.addEventListener('pointerover', setHoverState, {passive:true});
    animationFrame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', setHoverState);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  return <div ref={cursorRef} className="cursor-line-trail" data-state="default" aria-hidden="true"/>;
}

const processArtwork=['assembled','separated','expanded','closed'];
const sections=[
  {id:'top',label:'Hero',y:0,h:900},
  {id:'work',label:'Works',y:900,h:1739},
  {id:'process',label:'Process',h:900},
  {id:'process-steps',label:'Process steps',h:725},
  {id:'contact',label:'Contact',h:900}
];
const steps=[
 ['Discover','I map user needs and business goals, then review the current experience to identify where people get stuck and which problems are worth solving first.'],
 ['Design','I turn research into clear user flows, explore different interface directions, and refine the strongest option into a consistent design that supports the task.'],
 ['Build','I create interactive prototypes to test how the experience works. I define key states and document design decisions so developers can build with confidence.'],
 ['Validation','I test the experience with users, look for friction in key tasks, and use what I learn to refine the design before it ships.']
];

const processScrollStops=[0,.333333,.666667,1];

function ProcessSteps(){
 const [active,setActive]=useState(0);
 const trackRef=useRef(null);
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
   if(travel>0)window.scrollTo({top:window.scrollY+track.getBoundingClientRect().top+travel*processScrollStops[index],behavior:'smooth'});
   setActive(index);
 };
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
  <div className="process-ring"
   onPointerEnter={event=>{
     if(event.pointerType==='mouse') selectStep((active+1)%steps.length);
   }}>
   <div key={active} className="process-artwork"
     onPointerMove={event=>{
       if(event.pointerType!=='mouse')return;
       const panel=event.currentTarget;
       const bounds=panel.getBoundingClientRect();
       const x=(event.clientX-bounds.left)/bounds.width-.5;
       const y=(event.clientY-bounds.top)/bounds.height-.5;
       panel.style.setProperty('--tilt-x',`${-y*24}deg`);
       panel.style.setProperty('--tilt-y',`${x*24}deg`);
     }}
     onPointerLeave={event=>{
       event.currentTarget.style.removeProperty('--tilt-x');
       event.currentTarget.style.removeProperty('--tilt-y');
     }}>
     <div className="process-artwork-tilt">
      <img src={`/media/process-${processArtwork[active]}.webp`} alt=""/>
     </div>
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
 return <>\n   <CursorLineTrail/>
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
  : new URLSearchParams(location.search).get('view')==='keychain' ? <KeychainEditor/> : view === 'motion-playground' ? <MotionPlayground/> : <App/>);
