import React, {useEffect, useLayoutEffect, useRef, useState, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import layers from './layers.json';
import HeroSelection from './HeroSelection';
import WorkSelection, {WorkProject, projects} from './WorkSelection';
import usePortfolioScroll from './usePortfolioScroll';
import './style.css';

const Ring=lazy(()=>import('./Ring'));
const sections=[
  {id:'top',label:'Hero',y:0,h:900},
  {id:'work',label:'Works',y:900,h:1739},
  {id:'process',label:'Process',y:2639,h:1772},
  {id:'contact',label:'Contact',y:4411,h:900}
];
const actions={
 '789:1219':'contact','789:1229':'about','789:1230':'work','789:1231':'process',
 '789:1232':'language','789:1246':'work',
 '776:1186':'about','776:1187':'work','776:1188':'process',
 '776:1176':'phone','776:1179':'email','776:1193':'linkedin',
 '774:1168':'top','789:1340':'project','757:671':'project',
 '789:1392':'step0','789:1393':'step0','789:1398':'step1','789:1399':'step1',
 '789:1401':'step2','789:1402':'step2','789:1404':'step3','789:1405':'step3',
 '774:1144':'email'
};
const labels={'789:1340':'Lotus Expert project','789:1232':'VN / EN','774:1144':'Email Lingg Vu'};
const steps=[
 ['Discovery','We map user needs and business goals to uncover the core problems behind each project.'],
 ['Design','We turn insights into clear flows and interfaces, exploring the right direction for the product.'],
 ['Build','We create interactive prototypes to bring design ideas to life.'],
 ['Validation','We gather feedback and refine the experience before delivery.']
];

function Stage({section,onAction}) {
 const ref=useRef(null);
 const [layout,setLayout]=useState({scale:1,heroHeight:900});
 const [dragging,setDragging]=useState(false);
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
         : Math.min(width/1440,height/section.h);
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
 const relevant=layers.filter(n=>n.y>=section.y-.01&&n.y<section.y+section.h-.01);
 return <section ref={ref} id={section.id} className={section.id==='top'?'viewport hero-viewport':'viewport'} aria-label={section.label}>
   <div className="artboard" style={{height:isHero?heroHeight:section.h,transform:`translate(-50%, -50%) scale(${scale})`}}>
    {section.id!=='contact'&&<div className="section-border" aria-hidden="true"/>}
    {section.id==='work'&&<><div className="frame-fill" style={{left:969,top:1679,width:106,height:36}}/><div className="frame-fill" style={{left:1083,top:1679,width:142,height:36}}/></>}
    {section.id==='process'&&[4036,4161,4286].map(y=><div key={y} className="step-border" style={{left:4,top:y-section.y,width:469,height:125}}/>)}
    {relevant.map(n=>{
      const dim=['789:1398','789:1399','789:1401','789:1402','789:1404','789:1405'].includes(n.id);
      const bottomInfo=isHero&&['789:1246','789:1247','789:1249','789:1250'].includes(n.id);
      const heroGrid=isHero&&n.id==='789:1222';
      const pos={
        left:heroGrid?934.65:n.x,
        top:n.y-section.y+(bottomInfo?heroHeight-900:0),
        width:n.w,
        height:heroGrid?heroHeight:n.h,
        opacity:dim ? 0.6 : 1
      };
      if(heroGrid)return <div key={n.id} className="hero-grid-line" style={pos} aria-hidden="true"/>;
      if(n.id==='802:1477')return <div key={n.id} className="ring-layer" style={pos}
        onPointerDown={()=>setDragging(true)} onPointerUp={()=>setDragging(false)} onPointerCancel={()=>setDragging(false)} onPointerLeave={()=>setDragging(false)}>
        <img className="poster" src={n.src} alt="Polished chrome ring with blue and orange reflections" draggable="false"/>
        {dragging&&<div className="webgl"><Suspense fallback={null}><Ring step={0}/></Suspense></div>}
      </div>;
      if(!n.src)return <div key={n.id} aria-hidden="true" className="solid-layer" style={pos}/>;
      const action=actions[n.id];
      const label=labels[n.id]||n.label;
      const src=n.id==='789:1226'?'/figma/hero-portrait-3x.png':n.src;
      const img=<img src={src} alt={action?'':label} draggable="false"/>;
      return action
        ? <button key={n.id} type="button" className="layer hit" style={pos} aria-label={label} onClick={()=>onAction(action)}>{img}</button>
        : <div key={n.id} className="layer" style={pos}>{img}</div>;
    })}
   </div>
 </section>;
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
    {modal?.startsWith('step')&&<><h2>{steps[Number(modal.slice(4))][0]}</h2><p>{steps[Number(modal.slice(4))][1]}</p></>}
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
