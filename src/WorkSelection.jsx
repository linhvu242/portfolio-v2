import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import Cloth, {SILK} from './Cloth';
import {useLanguage} from './i18n';
import {TUNING} from './tuning';
import {revealed} from './revealSound';
import {enterOnScreen} from './enterOnScreen';
import {attachSideways} from './sideways';
import './work.css';

export const projects = [{
  title:'Lotus Expert',
  tags:['Case Study','Web Dashboard'],
  image:'/figma/works-lotus.webp', width:1600, height:1200,
  number:'01',
  total:'04',
  action:'project'
}, {
  title:'Fimar',
  tags:['Product Design','Mobile App'], image:'/figma/works-fimar.webp', width:768, height:512,
  number:'02', total:'04'
}, {
  title:'OOTD',
  tags:['Product Design','Mobile App'], image:'/figma/works-ootd.webp', width:1024, height:683,
  number:'03', total:'04'
}, {
  title:'Mandala PMS',
  tags:['Product Design','Web Dashboard'], image:'/figma/mandala.webp', width:1842, height:1308,
  number:'04', total:'04'
}];

export function WorkProject({onAction, index=0}) {
  const project = projects[index];
  const {text} = useLanguage();
  return <div className="work-project-frame">
    <button className="work-project-image" type="button"
      onClick={()=>onAction(project.action || `work-${index}`)} aria-label={text.openProject(project.title)}>
      <img src={project.image} width={project.width || 943} height={project.height || 839} alt={`${project.title} web dashboard`} draggable="false"/>
    </button>
    <article className="work-project-info">
      <h3>{project.title}</h3>
      <p>{text.projects[index].short}</p>
      <div className="work-project-tags">{project.tags.map(tag=><span key={tag}>{text.tags[tag]??tag}</span>)}</div>
      <div className="work-project-count"><strong>{project.number}</strong><span>/{project.total}</span></div>
    </article>
  </div>;
}


/* The row of pictures. The first and the last only stand at the side: beside the first project is the third, beside the third the first. */
const CARDS = [2, 0, 1, 2, 0];
const STEP = 354;   // px of the drawing: a small picture and the gap after it


const TITLE_SWEEP=1.4;   // five letters, a turn of 1 each, .1 apart
const COUNT_SWEEP=1.3;   // (03): four of them
const COUNT_TIME=1.4;    // seconds

export default function WorkSelection({scale,compact=false,onAction,lenisRef}) {
  const {text}=useLanguage();
  const root=useRef(null), track=useRef(null), title=useRef(null), count=useRef(null), gallery=useRef(null);
  const [active,setActive]=useState(0);
  const [settings,setSettings]=useState(()=>{if(!TUNING)return SILK;try{return {...SILK,...JSON.parse(localStorage.getItem('work-cloth-settings-v3')||'{}')}}catch{return SILK}});
  const settingsRef=useRef(settings);
  const [panel,setPanel]=useState(false), [visible,setVisible]=useState(false);
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"-1px"});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;if(TUNING)try{localStorage.setItem('work-cloth-settings-v3',JSON.stringify(settings))}catch{}},[settings]);
  useEffect(()=>{
    let raf, p=0, last=-1, sweep=-1, tail=-1, stamp=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now){
      if(!root.current || !track.current)return;
      const rect=root.current.getBoundingClientRect();
      if(!compact){
        const stageHeight=track.current.closest('.work-design-stage').offsetHeight;
        const stickyTop=Math.min(0,window.innerHeight-stageHeight);
        const travel=Math.max(1,rect.height-stageHeight);
        const target=Math.max(0,Math.min(2,2*(stickyTop-rect.top)/travel));
        p=reduced?target:p+(target-p)*(gallery.current.classList.contains('is-pulled')?.22:.07);   // close to the hand that pulls it
        // The picture in the middle is the large one: on the way there it grows while the one before it shrinks.
        track.current.style.transform='translate3d('+(-STEP*p)+'px,0,0)';
        [...track.current.children].forEach((card,i)=>card.style.setProperty('--grow',Math.max(0,1-Math.abs(i-1-p)).toFixed(4)));
        const next=Math.round(p);
        if(next!==last){last=next;setActive(next);}
      }
      // The title follows the scroll, a little softened: done with the title in the upper third.
      const box=title.current.getBoundingClientRect();
      const want=Math.max(0,Math.min(1,(window.innerHeight-box.top)/(window.innerHeight*.7)));
      if(want!==sweep){
        const ease=1-Math.exp(-Math.min(.05,(now-stamp)/1000)*3), before=sweep;
        sweep=reduced||sweep<0||Math.abs(want-sweep)<.002?want:sweep+(want-sweep)*ease;
        title.current.style.setProperty('--sweep',(sweep*TITLE_SWEEP).toFixed(3));
        if(before>=0)revealed(sweep-before);
      }
      // The number runs through the same movement on its own clock, once the title is done; back, it leaves first.
      const goal=sweep>=.97||(tail>0&&sweep>=.85)?1:0, gone=Math.min(.05,(now-stamp)/1000);
      if(goal!==tail){
        tail=reduced||tail<0?goal:goal>tail?Math.min(1,tail+gone/COUNT_TIME):Math.max(0,tail-2*gone/COUNT_TIME);
        count.current.style.setProperty('--sweep',(tail*COUNT_SWEEP).toFixed(3));
      }
      // Then the projects open. Whoever is already scrolling through them does not wait; they close again off screen.
      if(tail>=.95||rect.top<-.35*window.innerHeight)root.current.classList.add('is-open');
      else if(rect.top>=window.innerHeight)root.current.classList.remove('is-open');
      stamp=now;
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(raf);
  },[scale,compact]);
  // The row can also be moved sideways, with the trackpad or by hand. On a phone it is swiped as it is.
  useEffect(()=>compact?undefined:attachSideways({area:gallery.current,lenisRef,steps:CARDS.length-3,stride:440*scale,range(){
    const stage=root.current.querySelector('.work-design-stage').offsetHeight, top=root.current.getBoundingClientRect().top+window.scrollY;
    const start=top-Math.min(0,window.innerHeight-stage);
    return [start,start+root.current.offsetHeight-stage];
  }}),[scale,compact,lenisRef]);
  // Once the section is open, each part comes in when it is well on the screen, and waits again when it is back below it.
  useEffect(()=>enterOnScreen([...root.current.querySelectorAll('.work-enter')],'25%'),[]);
  const handleGalleryScroll=event=>{
    if(!compact)return;
    const el=event.currentTarget;
    const [first,second]=el.querySelectorAll('.work-design-card:not(.work-design-preview)');
    const step=second.offsetLeft-first.offsetLeft||1;
    const p=Math.max(0,Math.min(2,el.scrollLeft/step));
    setActive(Math.round(p));
  };
  const project=projects[active];
  return <div ref={root} className="work-design-wrap" style={compact?undefined:{'--board-scale':scale}}>
    {TUNING&&<aside data-lenis-prevent style={{position:'fixed',right:16,top:80,zIndex:10000,width:panel?260:'auto',maxHeight:'75vh',overflow:'auto',background:'#171717',color:'#fff',border:'1px solid #444',borderRadius:8,padding:10,font:'12px Arial',display:visible?'flex':'none',flexDirection:'column',gap:10}}>
      <button type="button" onClick={()=>setPanel(v=>!v)} style={{color:'white',background:'#333',padding:8,border:0,borderRadius:4}}>Hiệu ứng lụa {panel?'−':'+'}</button>
      {panel&&<><span>Đang ở: {project.title}</span><label><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/> Bật hiệu ứng lụa</label>
      {[['slack','Độ rộng phía dưới (nhiều nếp gấp)',0,.12,.005],['gravity','Độ nặng',.3,6,.1],['damping','Độ lì (cao thì đứng lại nhanh)',.002,.1,.002],['wind','Gió nhẹ khi đứng yên',0,1.5,.05],['depth','Chuột ấn sâu',0,.5,.01],['radius','Vùng chuột ấn',.1,.9,.02],['sway','Đung đưa khi cuộn',0,1.5,.05],['folds','Độ đậm nếp gấp',0,2,.05],['shine','Độ bóng lụa',0,.8,.02],['weave','Thớ vải',0,.2,.01],['prism','Kính ở chuột: tách màu',0,.2,.005],['prismGlow','Kính ở chuột: ánh màu',0,1,.05],['prismSize','Kính ở chuột: độ rộng',.1,1,.02],['prismBend','Kính ở chuột: độ cong',0,.5,.02]].map(([key,label,min,max,step])=><label key={key} style={{display:'grid',gap:4,marginBottom:8}}><span>{label}: {settings[key]}</span><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}
      <button type="button" onClick={()=>setSettings(SILK)}>Về mặc định</button><button type="button" onClick={()=>navigator.clipboard.writeText(JSON.stringify(settings,null,2))}>Sao chép thông số</button><small>Chỉ lưu trên trình duyệt này.</small></>}
    </aside>}
    <div className="work-design-stage">
    <div className="work-design-board" style={compact?undefined:{transform:'scale('+scale+')'}}>
      <div className="work-design-line">
        <h2 ref={title} data-text="work-title" className="work-design-title is-soft-scrubbed" aria-label={text.works}><SoftText key={text.works} text={text.works}/></h2>
        <p ref={count} data-text="work-count" className="work-design-count is-soft-scrubbed"><span className="sr-only">(03)</span><SoftText text="(03)"/></p>
      </div>
      <div className="work-enter work-design-heads"><p data-text="work-mark" className="work-design-index">[B]</p></div>
      <div className="work-design-rule work-design-rule-top work-enter"/>
      <div ref={gallery} className="work-design-gallery work-enter" onScroll={handleGalleryScroll}>
        <div className="work-design-track" ref={track}>
          {CARDS.map((id,i)=>{const {title,tags,image,width,height}=projects[id],beside=i===0||i===CARDS.length-1;return <article key={i} className={"work-design-card"+(beside?" work-design-preview":"")} aria-hidden={beside||undefined}>
            <button type="button" className="work-design-media" tabIndex={beside?-1:undefined} onClick={()=>onAction(`work-${id}`)} aria-label={text.openProject(title)}>
              <img src={image} width={width} height={height} alt="" draggable="false"/>
              <Cloth src={image} turn={i} settingsRef={settingsRef} enabled={settings.enabled&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>
            </button>
            <h3 data-text="work-caption">{title}</h3>
            <p data-text="work-type">{text.tags[tags[1]]??tags[1]}</p>
          </article>})}
        </div>
      </div>
      <div className="work-design-rule work-design-rule-bottom work-enter"/>
    </div>
    </div>
  </div>;
}
