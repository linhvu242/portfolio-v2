import React, {useEffect, useRef, useState} from 'react';
import './work.css';

export const projects = [{
  title:'Lotus Expert',
  description:'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday',
  tags:['Case Study','Web Dashboard'],
  image:'/figma/work-2026-02.webp', width:1886, height:1300,
  number:'01',
  total:'04',
  action:'project'
}, {
  title:'Fimar', description:'Mobile product experience.',
  tags:['Product Design','Mobile App'], image:'/figma/work-2026-01.webp', width:1652, height:1136,
  number:'02', total:'04'
}, {
  title:'OOTD', description:'Mobile experience for vehicle rental.',
  tags:['Product Design','Mobile App'], image:'/figma/work-2026-03.webp', width:936, height:644,
  number:'03', total:'04'
}, {
  title:'Mandala PMS', description:'Reservation management dashboard.',
  tags:['Product Design','Web Dashboard'], image:'/figma/mandala.webp', width:1842, height:1308,
  number:'04', total:'04'
}];

export function WorkProject({onAction, index=0}) {
  const project = projects[index];
  return <div className="work-project-frame">
    <button className="work-project-image" type="button"
      onClick={()=>onAction(project.action || `work-${index}`)} aria-label={`Open ${project.title} project`}>
      <img src={project.image} width={project.width || 943} height={project.height || 839} alt={`${project.title} web dashboard`} draggable="false"/>
    </button>
    <article className="work-project-info">
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <div className="work-project-tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
      <div className="work-project-count"><strong>{project.number}</strong><span>/{project.total}</span></div>
    </article>
  </div>;
}


const workImages = [
  {src:'/figma/work-2026-01.webp', width:1652, height:1136, action:'work-1', label:'Fimar'},
  {src:'/figma/work-2026-02.webp', width:1886, height:1300, action:'work-0', label:'Lotus Expert'},
  {src:'/figma/work-2026-03.webp', width:936, height:644, action:'work-2', label:'OOTD'}
];

const workDetails = [
  ['RELEASE', '2025'],
  ['INDUSTRY', 'Web Dashboard'],
  ['SERVICE', '2025'],
  ['TYPE', 'Web Dashboard']
];


export default function WorkSelection({scale,onAction}) {
  const root=useRef(null), images=useRef([]), info=useRef(null), waves=useRef(null);
  const [active,setActive]=useState(0);
  const defaults={enabled:true,strength:3,speed:1,frequencyX:.008,frequencyY:.014,variation:.15};
  const [settings,setSettings]=useState(()=>{try{return {...defaults,...JSON.parse(localStorage.getItem('work-silk-settings')||'{}')}}catch{return defaults}});
  const settingsRef=useRef(settings), displacement=useRef(null);
  const [panel,setPanel]=useState(false), [visible,setVisible]=useState(false);
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;try{localStorage.setItem('work-silk-settings',JSON.stringify(settings))}catch{}},[settings]);
  useEffect(()=>{
    let raf, p=0, last=-1, phase=0, previous=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(t){
      if(!root.current)return;
      const rect=root.current.getBoundingClientRect();
      if(rect.top>=window.innerHeight || rect.bottom<=0 || document.hidden){raf=requestAnimationFrame(tick);return;}
      const target=Math.max(0,Math.min(2,(window.innerHeight*.68-rect.top-374*scale)/(540*scale)));
      p=reduced?target:p+(target-p)*.12;
      const a=Math.round(p);
      const s=settingsRef.current;
      phase+=Math.min(50,previous?t-previous:0)*.001*s.speed;previous=t;
      if(a!==last){last=a;setActive(a);}
      let y=374;
      images.current.forEach((el,i)=>{
        if(!el)return;
        const d=Math.abs(i-p);
        const maxWidth=936;
        const w=maxWidth*(d<=1?1-.20*d:.80-.34*Math.min(1,d-1));
        const h=w*workImages[i].height/workImages[i].width;
        Object.assign(el.style,{top:y+'px',width:w+'px',height:h+'px'});
        el.firstElementChild.style.filter=!reduced&&s.enabled&&i===a?'url(#work-silk-wave)':'none';
        
        y+=h+24;
      });
      if(info.current){
        const panelHeight=info.current.offsetHeight;
        const imageBottom=y-24;
        const top=Math.max(374,Math.min(imageBottom-panelHeight,(window.innerHeight-rect.top)/scale-panelHeight-24));
        info.current.style.top=top+'px';
      }
      if(window.innerWidth>700){
        root.current.style.height=(y+1)*scale+'px';
        const rule=root.current.querySelector('.work-design-rule-bottom');
        if(rule)rule.style.top=y+'px';
      }
      if(waves.current)waves.current.setAttribute('baseFrequency',(s.frequencyX*(1+s.variation*Math.sin(phase)))+' '+(s.frequencyY*(1+s.variation*Math.cos(phase*.87))));
      if(displacement.current)displacement.current.setAttribute('scale',s.strength);
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(raf);
  },[scale]);
  const project=projects[[1,0,2][active]];
  const descriptions=['A mobile product experience focused on clear navigation, intuitive interactions and a cohesive visual language, bringing everyday tasks together in a simple and accessible interface.','A web dashboard focused on organizing complex information into a clear, accessible workspace, with a cohesive visual language that supports navigation and everyday tasks.','A mobile vehicle rental experience focused on clear navigation, intuitive interactions and accessible information, bringing the rental journey together in a cohesive digital interface.'];
  return <div ref={root} className="work-design-wrap" style={{height:1650*scale}}>
    <style>{`
      .work-design-image img{object-fit:contain!important}
      .work-design-info{bottom:auto;transition:none;box-sizing:border-box;min-height:0;padding-bottom:0}
      .work-design-info p{height:5.2em;flex:none}\n      @media(max-width:700px){.work-design-info p{height:auto;min-height:5.2em}.work-design-image{top:auto!important;height:auto!important;width:100%!important;margin:0 0 12px}.work-design-info{top:auto!important}}
    `}</style>
    <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true"><defs>
      <filter id="work-silk-wave" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
        <feTurbulence ref={waves} type="fractalNoise" baseFrequency=".008 .014" numOctaves="2" seed="4" result="noise"/>
        <feDisplacementMap ref={displacement} in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs></svg>
    <aside data-lenis-prevent style={{position:'fixed',right:16,top:80,zIndex:10000,width:panel?260:'auto',maxHeight:'75vh',overflow:'auto',background:'#171717',color:'#fff',border:'1px solid #444',borderRadius:8,padding:10,font:'12px Arial',display:visible?'flex':'none',flexDirection:'column',gap:10}}>
      <button type="button" onClick={()=>setPanel(v=>!v)} style={{color:'white',background:'#333',padding:8,border:0,borderRadius:4}}>Silk Motion {panel?'−':'+'}</button>
      {panel&&<><span>Active: {project.title}</span><label><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/> Enable ripple</label>
      {[['strength','Strength',0,30,.1],['speed','Speed',0,4,.05],['frequencyX','Wave frequency X',.001,.04,.001],['frequencyY','Wave frequency Y',.001,.04,.001],['variation','Wave variation',0,.8,.01]].map(([key,label,min,max,step])=><label key={key} style={{display:'grid',gap:4}}><span>{label}: {settings[key]}</span><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}
      <button type="button" onClick={()=>setSettings(defaults)}>Reset defaults</button><button type="button" onClick={()=>navigator.clipboard.writeText(JSON.stringify(settings,null,2))}>Copy settings</button><small>Saved locally in this browser.</small></>}
    </aside>
    <div className="work-design-board" style={{transform:`scale(${scale})`}}>
      <h2 className="work-design-title">Works</h2><span className="work-design-count">(03)</span><span className="work-design-index">[B]</span>
      <div className="work-design-rule work-design-rule-top"/>
      {workImages.map((image,i)=><button key={image.src} ref={el=>images.current[i]=el} type="button" className={`work-design-image work-design-image-${i+1}`} onClick={()=>onAction(image.action)} aria-label={`Open ${image.label} project`}><img src={image.src} width={image.width} height={image.height} alt={image.label} draggable="false"/></button>)}
      <article ref={info} className="work-design-info" style={{top:1396}}><h3>{project.title}</h3><p>{descriptions[active]}</p><dl>{[['RELEASE','2025'],['INDUSTRY',project.tags[1]],['SERVICE',project.tags[0]],['TYPE',project.tags[1]]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>
      <div className="work-design-rule work-design-rule-bottom" style={{top:1600}}/>
    </div>
  </div>;
}
