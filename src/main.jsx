import React, {Suspense, lazy, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './type.css';
import './closing.css';
import HeroSelection from './HeroSelection';
import HeroMotion from './HeroMotion';
import WorkSelection, {WorkProject, projects} from './WorkSelection';
import useCompact from './useCompact';
import usePortfolioScroll from './usePortfolioScroll';
import ProcessSection from './ProcessSection';
import SiteFooter from './SiteFooter';
import {scrollPlaceOf} from './footerReveal';
import SoundToggle from './SoundToggle';
import './style.css';
import {attachGlassHover} from './glassHover';
import {attachGooText} from './gooText';
import {LanguageProvider, useLanguage} from './i18n';
import AboutPage from './AboutPage';
import CasePage from './CasePage';
import {STUDIES, caseAt, studyAt} from './caseStudies';
import {loadCollage} from './AboutCollage';
import PageCurtain from './PageCurtain';
import Intro from './Intro';
import {introRuns} from './intro';
import {TUNE_PAGE, asked} from './tuning';
import {startType} from './typeSettings';
import {navigate, usePage} from './pageTransition';
import './bua';
import {inject} from '@vercel/analytics';

// Vercel Web Analytics: sends page views to the project's Analytics tab.
inject();

const HeroPreview = lazy(() => import('./hero-preview'));
const ClickSoundPicker = lazy(() => import('./ClickSoundPicker'));
const MotionPlayground = lazy(() => import('./MotionPlayground'));
const KeychainEditor = lazy(() => import('./FooterKeychain').then(module => ({default: module.KeychainEditor})));
const TypeSettingsPanel = lazy(() => import('./TypeSettingsPanel'));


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

function GlassHover() {
  const labelRef = useRef(null);
  useEffect(() => attachGlassHover(labelRef.current), []);
  useEffect(attachGooText, []);
  return <div ref={labelRef} className="glass-view" aria-hidden="true"/>;
}

const sections=[
  {id:'top',label:'Hero',y:0,h:900},
  {id:'work',label:'Works',y:900,h:1739},
  {id:'process',label:'Process'},
  {id:'contact',label:'Contact'}
];
function Stage({section,onAction}) {
 const ref=useRef(null);
 const {text}=useLanguage();
 const compact=useCompact();
 const [layout,setLayout]=useState({scale:1,heroHeight:900});

 useLayoutEffect(()=>{
   const el=ref.current;
   if(!el)return undefined;   // the Process section and the footer size themselves
   const resize=()=>{
     const width=el.clientWidth, height=el.clientHeight;
     if(!width || !height)return;
     // Keep all artwork uniformly scaled. On shorter screens, only the
     // empty space below the hero content contracts.
     const scale=compact ? 1 : section.id==='work'
       ? width/1440
       : section.id==='top'
         ? Math.min(width/1440,height/620)
         : width/1440;
     setLayout({scale,heroHeight:section.id==='top'?height/scale:900});
   };
   resize();
   const obs=new ResizeObserver(resize);obs.observe(el);
   return ()=>obs.disconnect();
 },[section.id,section.h,compact]);
 const {scale,heroHeight}=layout;
 const isHero=section.id==='top';
 if(isHero)return <section ref={ref} id="top" className="viewport hero-viewport" aria-label={text.sections.top}>
   <HeroSelection compact={compact} scale={scale} height={heroHeight} onAction={onAction} glass={<HeroMotion/>}/>
 </section>;
 if(section.id==='work')return <section ref={ref} id="work" className="viewport work-viewport" aria-label={text.sections.work}>
   <WorkSelection scale={scale} onAction={onAction}/>
 </section>;
 if(section.id==='process')return <ProcessSection/>;
 return <SiteFooter onAction={onAction}/>;
}

function App(){
 const [modal,setModal]=useState(null);
 const {text}=useLanguage();
 const lenisRef=usePortfolioScroll(Boolean(modal));
 const dialog=useRef(null),lastFocus=useRef(null);
 const act=action=>{
   if(sections.some(s=>s.id===action)){
     const target=document.getElementById(action);
     if(target && lenisRef.current)lenisRef.current.scrollTo(scrollPlaceOf(target), {userData:{travels:true},immediate:matchMedia('(prefers-reduced-motion: reduce)').matches});
     else target?.scrollIntoView({behavior:'auto'});
     return;
   }
   if(action==='about'){navigate('/about');return}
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
    <button className="close" onClick={()=>setModal(null)} aria-label={text.close}>×</button>
    {modal?.startsWith('work-') && projects[Number(modal.slice(5))] && <>
      <h2 data-text="dialog-name">{projects[Number(modal.slice(5))].title}</h2>
      <img className="project-preview" src={projects[Number(modal.slice(5))].image} alt=""/>
      <p data-text="dialog-text">{text.projects[Number(modal.slice(5))].short}</p>
    </>}
    {modal==='project'&&<><h2 data-text="dialog-name">Lotus Xpert</h2><img className="project-preview" src="/figma/lotus-expert-full.webp" alt="Lotus Xpert"/><p data-text="dialog-text">{text.projects[0].short}</p></>}
    {modal==='linkedin'&&<><h2 data-text="dialog-name">LinkedIn</h2><p data-text="dialog-text">{text.linkedin} <a href="mailto:Hi.linhvu@gmail.com">Hi.linhvu@gmail.com</a>.</p></>}
   </dialog>
   <div className="sr-only">{text.pageTitle}</div>
 </>;
}
/* The pages. What stays while they change: the music, the cursor and the curtain between them. */
function Site(){
 const page=usePage();
 const [intro,setIntro]=useState(introRuns);
 useEffect(()=>{const timer=setTimeout(loadCollage,4000);return ()=>clearTimeout(timer)},[]);
 return <>
   <CursorLineTrail/>
   <GlassHover/>
   <SoundToggle page={page}/>
   {page==='about' ? <AboutPage/> : caseAt(page)>=0 ? <CasePage key={page} index={caseAt(page)}/> : studyAt(page)>=0 ? <CasePage key={page} study={STUDIES[studyAt(page)]}/> : <App/>}
   <PageCurtain/>
   {intro&&<Intro onEnd={()=>setIntro(false)}/>}
   {TUNE_PAGE&&<Suspense fallback={null}><TypeSettingsPanel/></Suspense>}
 </>;
}
const view = asked('view');
if(TUNE_PAGE)startType();
const standaloneWork = view === 'work-867';
createRoot(document.getElementById('root')).render(<LanguageProvider>{standaloneWork
  ? <main aria-label="Figma 867:1560"><WorkProject onAction={()=>window.location.assign('/#work')}/></main>
  : view === 'keychain' ? <Suspense fallback={null}><KeychainEditor/></Suspense> : view === 'motion-playground' ? <Suspense fallback={null}><MotionPlayground/></Suspense> : view === 'hero-motion' ? <Suspense fallback={null}><HeroPreview/></Suspense> : view === 'click-sounds' ? <Suspense fallback={null}><ClickSoundPicker/></Suspense> : <Site/>}</LanguageProvider>);
