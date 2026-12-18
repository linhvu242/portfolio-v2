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
// Add each approved project here to extend the scroll sequence.
const baseProject = {
  title:'Lotus Expert',
  description:'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday',
  tags:['Case Study','Web Dashboard'],
  image:'/figma/789-1340.png',
  number:'01',
  total:'04',
  action:'project'
};
const projects = Array.from({length:4}, (_,index) => ({
  ...baseProject, number:String(index+1).padStart(2,'0')
}));

function WorkStory({project,onAction}) {
  const story = React.useRef(null);
  useLayoutEffect(() => {
    const el = story.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = motion.matches ? 1 : Math.max(0,Math.min(1,(vh - rect.top)/(vh * .55)));
      el.style.setProperty('--reveal',String(progress));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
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
  return <article className="work-story" ref={story}>
    <div className="work-sticky">
      <button className="work-reveal-image" type="button" onClick={()=>onAction(project.action)}
        aria-label={`Open ${project.title} project`}>
        <span className="work-image-mask"><img src={project.image} alt={`${project.title} web dashboard`}/></span>
      </button>
      <div className="work-details">
        <div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <div className="work-tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="work-count"><strong>{project.number}</strong><span>/{project.total}</span></div>
      </div>
    </div>
  </article>;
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
    {projects.map(project=><WorkStory key={project.number} project={project} onAction={onAction}/>)}
  </>;
}
