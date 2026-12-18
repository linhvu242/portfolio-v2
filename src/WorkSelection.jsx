import React, {useLayoutEffect, useState} from 'react';
import texts from './work-text.json';
import './work.css';

const find = id => texts.find(t => t.id === id);
const bounds = t => ({left:t.x, top:t.y, width:t.w, minHeight:t.h});
function WorkText({id}) {
  const t = find(id);
  const font = t.font.family === 'Arimo' ? 'Arimo Variable' : 'Google Sans Flex Variable';
  const style = {...bounds(t), fontFamily:`"${font}", Arial, sans-serif`,
    fontSize:t.size, fontWeight:t.font.variationSettings?.wght ?? 400,
    lineHeight:t.line.value/100, letterSpacing:t.spacing.value};
  return <div className={'work-text' + (id === '789:1320' ? ' work-description' : '')}
    style={style}>{t.text.trimEnd()}</div>;
}
function WorkTitle() {
  const t = find('789:1316');
  const [position,setPosition] = useState(null);
  useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      if (!live) return;
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return;
      ctx.font = `700 ${t.size}px "Arimo Variable", Arial, sans-serif`;
      ctx.letterSpacing = t.spacing.value + 'px';
      const m = ctx.measureText(t.text);
      const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      if (!ink) return;
      const sx = t.render.w / ink;
      const ascent = m.fontBoundingBoxAscent || t.size * .9;
      const descent = m.fontBoundingBoxDescent || t.size * .2;
      const baseline = (t.size - ascent - descent)/2 + ascent;
      setPosition({left:t.render.x + m.actualBoundingBoxLeft*sx,
        top:t.render.y + m.actualBoundingBoxAscent - baseline, transform:`scaleX(${sx})`});
    };
    measure();
    document.fonts.load(`700 ${t.size}px "Arimo Variable"`).then(measure);
    return () => { live = false; };
  }, [t]);
  return <h2 className="work-title" style={{fontSize:t.size, letterSpacing:t.spacing.value,
    left:t.x,top:t.y,...position}}>{t.text}</h2>;
}
export const projects = [{
  title:'Lotus Expert',
  description:'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday',
  tags:['Case Study','Web Dashboard'],
  image:'/figma/work-01.webp', width:1042, height:1003,
  number:'01',
  total:'04',
  action:'project'
}, {
  title:'Fimar', description:'Mobile product experience.',
  tags:['Product Design','Mobile App'], image:'/figma/work-02.webp', width:1045, height:1048,
  number:'02', total:'04'
}, {
  title:'OOTD', description:'Mobile experience for vehicle rental.',
  tags:['Product Design','Mobile App'], image:'/figma/work-03.webp', width:1041, height:1003,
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

function WorkScroll({onAction}) {
  const track = React.useRef(null);
  const [base,setBase] = useState(0);
  const [active,setActive] = useState(0);
  useLayoutEffect(() => {
    const el = track.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, rect.height - el.querySelector('.work-scroll-viewport').clientHeight);
      const progress = Math.max(0,Math.min(1,-rect.top/travel)) * (projects.length-1);
      const index = Math.min(projects.length-1, Math.floor(progress));
      const reveal = Math.min(1,(progress-index)/.8);
      el.style.setProperty('--mask-inset', `${(1-reveal)*100}%`);
      setBase(motion.matches ? Math.round(progress) : index);
      setActive(motion.matches ? Math.round(progress) : Math.min(projects.length-1,index+(reveal>=.5 ? 1 : 0)));
    };
    const schedule = () => { if (!frame) frame=requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    motion.addEventListener('change',schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      motion.removeEventListener('change',schedule);
    };
  },[]);
  const project = projects[active];
  return <div className="work-scroll-track" ref={track}>
    <div className="work-scroll-viewport">
    <div className="work-scroll-panel">
      <button className="work-scroll-image" type="button" aria-label={`Open ${project.title} project`}
        onClick={()=>onAction(project.action || `work-${active}`)}>
        <span className="work-scroll-media-area">
          <span className="work-scroll-media" style={{'--image-ratio': (projects[base].width || 943) / (projects[base].height || 839)}}>
            <img src={projects[base].image} alt="" draggable="false"/>
          </span>
          {base < projects.length-1 && <span className="work-scroll-media work-scroll-next"
            style={{'--image-ratio': projects[base+1].width / projects[base+1].height}}>
            <img src={projects[base+1].image} alt="" draggable="false"/>
          </span>}
        </span>
      </button>
      <article className="work-project-info" key={project.number}>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="work-project-tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
        <div className="work-project-count"><strong>{project.number}</strong><span>/{project.total}</span></div>
      </article>
    </div>
    </div>
  </div>;
}

export default function WorkSelection({scale,onAction}) {
  return <>
    <div className="work-intro">
      <div className="artboard work-artboard" style={{height:900,transform:`scale(${scale})`}}>
        <div className="work-rule" style={{top:350}} aria-hidden="true"/>
        <WorkTitle/>
        <WorkText id="789:1318"/>
        <span className="work-dot" aria-hidden="true"/>
        <WorkText id="789:1320"/>
      </div>
    </div>
    <WorkScroll onAction={onAction}/>
  </>;
}
