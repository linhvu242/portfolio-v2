import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import Ripple from './Ripple';
import PictureSettingsPanel from './PictureSettingsPanel';
import {loadPictures, savePictures, styleView} from './pictureSettings';
import {useLanguage} from './i18n';
import {TUNE_PAGE} from './tuning';
import {revealed} from './revealSound';
import {CASES, caseAddress} from './caseStudies';
import './work.css';

/* `href`: where a project can be seen that has no case study here, on a site of its own. */
/* `tags`: as in the design, in English in both languages. */
/* `soon`: the project is only announced. Its picture answers the mouse like the others but leads nowhere, and its last tag, which says so, is always shown. */
/* `widths`: the sizes a picture is there in, of which the browser takes the one that fits the screen; the largest is `width`. */
const picture=(name,widths,height)=>({image:`${name}-${widths.at(-1)}.webp`,srcSet:widths.map(width=>`${name}-${width}.webp ${width}w`).join(', '),width:widths.at(-1),height});
export const projects = [{
  title:'Lotus Xpert',
  tags:['Case Study','Web Dashboard'], ...picture('/work/covers/lotus-xpert',[1280,1920,2880],2152),
  number:'01', total:'05',
  action:'project'
}, {
  title:'Mandala Hotel Booking',
  tags:['Case Study','Web','Mobile First'], ...picture('/work/covers/mandala-booking',[1280,1920,2880],2157),
  number:'02', total:'05'
}, {
  title:'The Parc One', href:'https://theparcone.com.vn/',
  tags:['Real Estate','Web'], ...picture('/work/covers/the-parc-one',[960,1440,2160],1618),
  number:'03', total:'05'
}, {
  title:'Fimar App', href:'https://apps.apple.com/vn/app/fimar/id6739691793',
  tags:['Personal Finance','Mobile'], ...picture('/work/covers/fimar-app',[960,1440,2160],1618),
  number:'04', total:'05'
}, {
  title:'OTOD App', href:'https://apps.apple.com/vn/app/otod/id6740602600',
  tags:['Car Rental','Mobile'], ...picture('/work/covers/otod-app',[960,1440,2160],1618),
  number:'05', total:'05'
}];

export function WorkProject({onAction, index=0}) {
  const project = projects[index];
  const {text} = useLanguage();
  return <div className="work-project-frame">
    <link rel="stylesheet" href="/work-project.css" precedence="default"/>
    <button className="work-project-image" type="button"
      onClick={()=>onAction(project.action || `work-${index}`)} aria-label={text.openProject(project.title)}>
      <img src={project.image} width={project.width || 943} height={project.height || 839} alt={`${project.title} web dashboard`} draggable="false"/>
    </button>
    <article className="work-project-info">
      <h3>{project.title}</h3>
      <p>{text.projects[index].short}</p>
      <div className="work-project-tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
      <div className="work-project-count"><strong>{project.number}</strong><span>/{project.total}</span></div>
    </article>
  </div>;
}


/* The pictures as they stand in the design, Figma frame 1247:17548: two large ones, then three. Each is one of `projects`. */
const ROWS = [[0, 1], [2, 3, 4]];
const COUNT = `(0${ROWS.flat().length})`;
/* How wide a picture is drawn, which fills a frame of `frame` by `high` px of the design (work.css) and is cut to it. */
const FRAMES = [[[672,541],[672,541]],[[517,361],[390,361],[389,361]]], PHONE = 672/541;
const sizesOf = ({width,height},[frame,high]) => `(max-width: 959px) ${Math.ceil(100*Math.max(1,width/height/PHONE))}vw, ${Math.ceil(Math.max(frame,high*width/height)/14.4)}vw`;


const TITLE_SWEEP=1.4;   // five letters, a turn of 1 each, .1 apart, see reveal.css
const COUNT_TIME=1.4;    // seconds
const OPEN_AT=.92;       // where the top of the projects is when they open, in heights of the screen

export default function WorkSelection({scale,onAction}) {
  const {text}=useLanguage();
  const root=useRef(null), grid=useRef(null), title=useRef(null), count=useRef(null);
  const [settings,setSettings]=useState(loadPictures);
  const settingsRef=useRef(settings);
  const [visible,setVisible]=useState(false);   // the middle of the screen shows Works
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'-40% 0px'});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;savePictures(settings);styleView(settings)},[settings]);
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
        count.current.style.setProperty('--sweep',tail.toFixed(3));
      }
      // All the projects open at once, also those further down, as soon as the first of them comes up into the screen: first the
      // lines, then the pictures, see work.css. They do not wait for the title; they close again off screen.
      if(grid.current.getBoundingClientRect().top<OPEN_AT*window.innerHeight)root.current.classList.add('is-open');
      else if(rect.top>=window.innerHeight)root.current.classList.remove('is-open');
      stamp=now;
      raf=requestAnimationFrame(tick);
    }
    raf=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(raf);
  },[]);
  return <div ref={root} className="work-design-wrap" style={{'--u':`${scale}px`}}>
    {TUNE_PAGE&&visible&&<PictureSettingsPanel settings={settings} onChange={setSettings}/>}
    <div className="work-design-head">
      <div className="work-design-line">
        <h2 ref={title} data-text="work-title" className="work-design-title is-soft-scrubbed" aria-label={text.works}><SoftText key={text.works} text={text.works}/></h2>
        <p ref={count} data-text="work-count" className="work-design-count is-soft-scrubbed"><span className="sr-only">{COUNT}</span><SoftText text={COUNT}/></p>
      </div>
    </div>
    <div ref={grid} className="work-design-grid">
      {ROWS.map((row,line)=><div key={line} className="work-design-band">
        <div className="work-design-rule"/>
        <div className={`work-design-row work-design-row-${row.length}`}>
          {row.map((id,i)=>{const {title:name,href,soon,tags,image,srcSet,width,height}=projects[id],turn=line*2+i,written=Boolean(CASES[id].content),Media=soon?'div':written||href?'a':'button';return <article key={i} className="work-design-card" style={{'--turn':`${turn*.06}s`}}>
            {/* a project without a case study leads to its own site, and without one of these either it opens as a picture */}
            <Media {...(soon?{}:written?{href:caseAddress(id),draggable:false}:href?{href,target:'_blank',rel:'noreferrer',draggable:false}:{type:'button',onClick:()=>onAction(`work-${id}`)})} className={`work-design-media${soon?' is-soon':''}`} aria-label={soon?undefined:!written&&href?text.openSite(name):text.openProject(name)}>
              <img loading="lazy" decoding="async" sizes={sizesOf(projects[id],FRAMES[line][i])} srcSet={srcSet} src={image} width={width} height={height} alt="" draggable="false"/>
              <Ripple settingsRef={settingsRef} enabled={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>
            </Media>
            <div className="work-design-caption">
              <h3 data-text="work-caption">{name}</h3>
              <div className={`work-design-tags${soon?' is-soon':''}`}>{tags.map((tag,at)=><span key={tag} style={soon?{order:-at}:undefined} data-text="work-type"><span className="framed-words">{tag}</span></span>)}</div>
            </div>
          </article>})}
        </div>
        {line===ROWS.length-1&&<div className="work-design-rule"/>}
      </div>)}
    </div>
  </div>;
}
