import React from 'react';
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

function WorkImage({index, onAction}) {
  const image = workImages[index];
  return <button type="button" className={`work-design-image work-design-image-${index + 1}`}
    onClick={()=>onAction(image.action)} aria-label={`Open ${image.label} project`}>
    <img src={image.src} width={image.width} height={image.height} alt={image.label} draggable="false"/>
  </button>;
}

export default function WorkSelection({scale, onAction}) {
  return <div className="work-design-wrap" style={{height:2254 * scale}}>
    <div className="work-design-board" style={{transform:`scale(${scale})`}}>
      <h2 className="work-design-title">Works</h2>
      <span className="work-design-count">(03)</span>
      <span className="work-design-index">[B]</span>
      <div className="work-design-rule work-design-rule-top" aria-hidden="true"/>
      <WorkImage index={0} onAction={onAction}/>
      <WorkImage index={1} onAction={onAction}/>
      <article className="work-design-info">
        <h3>Lotus Expert</h3>
        <p>Cantor8 builds enterprise-grade infrastructure for the Canton Network ecosystem, helping institutions access privacy-preserving blockchain technology designed for modern financial markets. The company also works on research and ecosystem development with academic partners, including Oxford and Cambridge.</p>
        <dl>{workDetails.map(([label, value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </article>
      <WorkImage index={2} onAction={onAction}/>
      <div className="work-design-rule work-design-rule-bottom" aria-hidden="true"/>
    </div>
  </div>;
}
