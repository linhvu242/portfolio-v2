import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import Cloth, {SILK} from './Cloth';
import {useLanguage} from './i18n';
import {TUNING} from './tuning';
import {revealed} from './revealSound';
import {enterOnScreen} from './enterOnScreen';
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


/* The pictures as they stand in the design: two large ones, then three of different widths. Each is one of `projects`.
   They are wide and low on most screens, so what has to be seen whole stands above, and Lotus Expert has a picture
   with more of its background at the sides. `at`: which part of the height is kept, from 0, the top, to 1.
   The last place waits for its project: until then it shows the first one, as the design does. `tags`: only these there. */
const LOTUS = {id: 0, image: '/figma/works-lotus-wide.webp', width: 2640, height: 1200};
const ROWS = [
  [LOTUS, {id: 3, at: .3}],
  [{id: 1}, {id: 2}, {...LOTUS, tags: ['Case Study']}]
];
const COUNT = `(0${ROWS.flat().length})`;

const TITLE_SWEEP=1.4;   // five letters, a turn of 1 each, .1 apart
const COUNT_SWEEP=1.3;   // (05): four of them
const COUNT_TIME=1.4;    // seconds

export default function WorkSelection({scale,onAction}) {
  const {text}=useLanguage();
  const root=useRef(null), title=useRef(null), count=useRef(null);
  const [settings,setSettings]=useState(()=>{if(!TUNING)return SILK;try{return {...SILK,...JSON.parse(localStorage.getItem('work-cloth-settings-v3')||'{}')}}catch{return SILK}});
  const settingsRef=useRef(settings);
  const [panel,setPanel]=useState(false), [visible,setVisible]=useState(false);
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"-1px"});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;if(TUNING)try{localStorage.setItem('work-cloth-settings-v3',JSON.stringify(settings))}catch{}},[settings]);
  useEffect(()=>{
    let raf, sweep=-1, tail=-1, stamp=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now){
      if(!root.current)return;
      const rect=root.current.getBoundingClientRect();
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
  },[]);
  // Once the section is open, each part comes in when it is well on the screen, and waits again when it is back below it.
  // The lines belong to their row and all open with it: the last one would wait too long by itself, at the foot of the screen.
  useEffect(()=>{
    const all=query=>[...root.current.querySelectorAll(query)];
    const stop=[enterOnScreen(all('.work-design-heads'),'25%'),enterOnScreen(all('.work-design-band,.work-design-card'),'12%')];
    return ()=>stop.forEach(run=>run());
  },[]);
  return <div ref={root} className="work-design-wrap" style={{'--u':`${scale}px`}}>
    {TUNING&&<aside data-lenis-prevent style={{position:'fixed',right:16,top:80,zIndex:10000,width:panel?260:'auto',maxHeight:'75vh',overflow:'auto',background:'#171717',color:'#fff',border:'1px solid #444',borderRadius:8,padding:10,font:'12px Arial',display:visible?'flex':'none',flexDirection:'column',gap:10}}>
      <button type="button" onClick={()=>setPanel(v=>!v)} style={{color:'white',background:'#333',padding:8,border:0,borderRadius:4}}>Hiệu ứng lụa {panel?'−':'+'}</button>
      {panel&&<><label><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/> Bật hiệu ứng lụa</label>
      {[['slack','Độ rộng phía dưới (nhiều nếp gấp)',0,.12,.005],['gravity','Độ nặng',.3,6,.1],['damping','Độ lì (cao thì đứng lại nhanh)',.002,.1,.002],['wind','Gió nhẹ khi đứng yên',0,1.5,.05],['depth','Chuột ấn sâu',0,.5,.01],['radius','Vùng chuột ấn',.1,.9,.02],['sway','Đung đưa khi cuộn',0,1.5,.05],['folds','Độ đậm nếp gấp',0,2,.05],['shine','Độ bóng lụa',0,.8,.02],['weave','Thớ vải',0,.2,.01],['prism','Kính ở chuột: tách màu',0,.2,.005],['prismGlow','Kính ở chuột: ánh màu',0,1,.05],['prismSize','Kính ở chuột: độ rộng',.1,1,.02],['prismBend','Kính ở chuột: độ cong',0,.5,.02]].map(([key,label,min,max,step])=><label key={key} style={{display:'grid',gap:4,marginBottom:8}}><span>{label}: {settings[key]}</span><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}
      <button type="button" onClick={()=>setSettings(SILK)}>Về mặc định</button><button type="button" onClick={()=>navigator.clipboard.writeText(JSON.stringify(settings,null,2))}>Sao chép thông số</button><small>Chỉ lưu trên trình duyệt này.</small></>}
    </aside>}
    <div className="work-design-head">
      <div className="work-design-line">
        <h2 ref={title} data-text="work-title" className="work-design-title is-soft-scrubbed" aria-label={text.works}><SoftText key={text.works} text={text.works}/></h2>
        <p ref={count} data-text="work-count" className="work-design-count is-soft-scrubbed"><span className="sr-only">{COUNT}</span><SoftText text={COUNT}/></p>
      </div>
      <div className="work-enter work-design-heads"><p data-text="work-mark" className="work-design-index">[B]</p></div>
    </div>
    <div className="work-design-grid">
      {ROWS.map((row,line)=><div key={line} className="work-design-band">
        <div className="work-design-rule"/>
        <div className={`work-design-row work-design-row-${row.length}`}>
          {row.map(({id,tags,at=.5,...own},i)=>{const {title:name,tags:all,image,width,height}={...projects[id],...own};return <article key={i} className="work-design-card work-enter">
            <button type="button" className="work-design-media" onClick={()=>onAction(`work-${id}`)} aria-label={text.openProject(name)}>
              <img src={image} width={width} height={height} alt="" draggable="false" style={{objectPosition:`50% ${at*100}%`}}/>
              <Cloth src={image} at={at} turn={line*2+i} settingsRef={settingsRef} enabled={settings.enabled&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>
            </button>
            <div className="work-design-caption">
              <h3 data-text="work-caption">{name}</h3>
              <div className="work-design-tags">{(tags??[...all].reverse()).map(tag=><span key={tag} data-text="work-type">{text.tags[tag]??tag}</span>)}</div>
            </div>
          </article>})}
        </div>
        {line===ROWS.length-1&&<div className="work-design-rule"/>}
      </div>)}
      <div className="work-design-end"/>
    </div>
  </div>;
}
