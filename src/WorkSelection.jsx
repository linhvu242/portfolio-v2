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
  useEffect(()=>{
    let raf, p=0, last=-1;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(t){
      if(!root.current)return;
      const rect=root.current.getBoundingClientRect();
      if(rect.top>=window.innerHeight || rect.bottom<=0 || document.hidden){raf=requestAnimationFrame(tick);return;}
      const target=Math.max(0,Math.min(2,(window.innerHeight*.68-rect.top-374*scale)/(540*scale)));
      p=reduced?target:p+(target-p)*.12;
      const a=Math.round(p);
      if(a!==last){last=a;setActive(a);}
      let y=374;
      images.current.forEach((el,i)=>{
        if(!el)return;
        const d=Math.abs(i-p);
        const maxWidth=936;
        const w=maxWidth*(d<=1?1-.20*d:.80-.34*Math.min(1,d-1));
        const h=w*workImages[i].height/workImages[i].width;
        Object.assign(el.style,{top:y+'px',width:w+'px',height:h+'px'});
        el.firstElementChild.style.filter=!reduced&&i===a?'url(#work-silk-wave)':'none';
        
        y+=h+24;
      });
      if(info.current){
        const panelHeight=info.current.offsetHeight;
        const imageBottom=y-24;
        const top=Math.max(374,Math.min(imageBottom-panelHeight,(window.innerHeight-rect.top)/scale-panelHeight-24));
        info.current.style.top=top+'px';
      }
      if(window.innerWidth>700){
        root.current.style.height=(y-23)*scale+'px';
        const rule=root.current.querySelector('.work-design-rule-bottom');
        if(rule)rule.style.top=(y-24)+'px';
      }
      if(waves.current)waves.current.setAttribute('baseFrequency',(.008+.001*Math.sin(t*.0008))+' '+(.014+.002*Math.cos(t*.0007)));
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
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs></svg>
    <div className="work-design-board" style={{transform:`scale(${scale})`}}>
      <h2 className="work-design-title">Works</h2><span className="work-design-count">(03)</span><span className="work-design-index">[B]</span>
      <div className="work-design-rule work-design-rule-top"/>
      {workImages.map((image,i)=><button key={image.src} ref={el=>images.current[i]=el} type="button" className={`work-design-image work-design-image-${i+1}`} onClick={()=>onAction(image.action)} aria-label={`Open ${image.label} project`}><img src={image.src} width={image.width} height={image.height} alt={image.label} draggable="false"/></button>)}
      <article ref={info} className="work-design-info" style={{top:1396}}><h3>{project.title}</h3><p>{descriptions[active]}</p><dl>{[['RELEASE','2025'],['INDUSTRY',project.tags[1]],['SERVICE',project.tags[0]],['TYPE',project.tags[1]]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></article>
      <div className="work-design-rule work-design-rule-bottom" style={{top:1600}}/>
    </div>
  </div>;
}
