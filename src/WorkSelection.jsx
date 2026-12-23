import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import {lens, VIEW} from './glassHover';
import {BEND} from './glassBend';
import './work.css';
import * as THREE from 'three';

export const projects = [{
  title:'Lotus Expert',
  description:'A web dashboard designed to organize complex information into a clear, accessible workspace for everyday',
  tags:['Case Study','Web Dashboard'],
  image:'/figma/work-2026-01.webp', width:1652, height:1136,
  number:'01',
  total:'04',
  action:'project'
}, {
  title:'Fimar', description:'Mobile product experience.',
  tags:['Product Design','Mobile App'], image:'/figma/work-2026-02.webp', width:1886, height:1300,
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
  {src:'/figma/work-2026-01.webp', width:1652, height:1136, action:'work-0', label:'Lotus Expert'},
  {src:'/figma/work-2026-02.webp', width:1886, height:1300, action:'work-1', label:'Fimar'},
  {src:'/figma/work-2026-03.webp', width:936, height:644, action:'work-2', label:'OOTD'}
];

const workDetails = [
  ['RELEASE', '2025'],
  ['INDUSTRY', 'Web Dashboard'],
  ['SERVICE', '2025'],
  ['TYPE', 'Web Dashboard']
];


function Cloth({src,settingsRef,enabled,progressRef,index}){
  const host=useRef(null);
  useEffect(()=>{
    if(!enabled||!host.current)return;
    const node=host.current;let renderer;
    try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
    renderer.setClearColor(0,0);node.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style,{width:'100%',height:'100%',display:'block'});
    const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);
    camera.position.z=5;
    const geometry=new THREE.PlaneGeometry(2,2,96,64);
    const uniforms={tex:{value:null},time:{value:0},amp:{value:.035},freq:{value:2},direction:{value:0},light:{value:.25},shadow:{value:.25},edge:{value:0},perspective:{value:.15},grain:{value:.03},roughness:{value:.65},specular:{value:.15},contrast:{value:1},ambient:{value:1},angle:{value:.785},exposure:{value:1},mouse:{value:new THREE.Vector2(.5,.5)},pull:{value:new THREE.Vector2()},reach:{value:new THREE.Vector2(.3,.4)},bend:{value:0},flow:{value:0}};
    const material=new THREE.ShaderMaterial({uniforms,transparent:true,vertexShader:`
      uniform float time,amp,freq,direction,edge,perspective;
      varying vec2 vUv; varying float slope; varying vec3 vNormal;
      void main(){vUv=uv;vec3 p=position;
      vec2 dir=vec2(cos(direction),sin(direction));
      float q=dot(uv,dir)*freq*6.283185-time;
      float q2=dot(uv,vec2(-dir.y,dir.x))*freq*3.14159+time*.7;
      float envelope=mix(1.,sin(uv.x*3.14159)*sin(uv.y*3.14159),edge);
      float wave=(sin(q)+.35*sin(q2))*amp*envelope;
      p.z+=wave; p.xy+=dir*wave*.45; p.y+=wave*.65;
      slope=(cos(q)+.35*cos(q2))*envelope;
      vec2 grad=(dir*cos(q)*6.283185+vec2(-dir.y,dir.x)*.35*cos(q2)*3.14159)*freq*amp*envelope*.5;
      vNormal=normalize(vec3(-grad,1.));
      p.xy*=1.+p.z*perspective;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      uniform sampler2D tex;uniform float light,shadow,grain,roughness,specular,contrast,ambient,angle,exposure,bend,flow;uniform vec2 mouse,reach,pull;varying vec2 vUv;varying float slope;varying vec3 vNormal;
      ${BEND}
      void main(){vec4 c=texture2D(tex,vUv);
      // Inside the ring at the mouse the picture bends like the letters of the titles, but here in the colours of the
      // glass: split, a little soft and grainy. The gradients are taken out here, or the edge would show as a dashed line.
      vec2 q=(vUv-mouse)/reach,dx=dFdx(vUv),dy=dFdy(vUv);float field=max(1.-dot(q,q),0.)*bend;
      if(field>0.){
        vec2 way=bendWay(q,flow,pull)*bend;vec3 sum=vec3(0.);
        float turn=6.2832*fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*4378.5);
        for(int i=0;i<6;i++){float k=(float(i)+.5)/6.,a=turn+float(i)*2.4;vec2 soft=vec2(cos(a),sin(a))*sqrt(k)*.006*field;
          for(int j=0;j<3;j++)sum[j]+=textureGrad(tex,vUv+(way*(1.+(float(j)-1.+(k-.5)*.45)*.26)+soft)*reach,dx,dy)[j]/6.;}
        float r=length(q);
        vec3 tint=mix(vec3(.10,.26,1.),vec3(.72,.12,.66),smoothstep(.15,.45,r));tint=mix(tint,vec3(1.,.17,.06),smoothstep(.45,.66,r));tint=mix(tint,vec3(1.,.62,.24),smoothstep(.66,.85,r));
        float light=dot(sum,vec3(.2126,.7152,.0722));
        c.rgb=mix(sum,tint*(light*1.5+.03),.3*smoothstep(0.,.5,field));
        c.rgb*=1.-.22*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*smoothstep(0.,.5,field);
      }
      vec3 n=normalize(vNormal);vec3 l=normalize(vec3(cos(angle),sin(angle),1.));float diffuse=dot(n,l)-l.z;float shine=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),mix(100.,4.,roughness));float noise=fract(sin(dot(floor(vUv*1200.),vec2(12.9898,78.233)))*43758.5453)-.5;c.rgb=(c.rgb-.5)*contrast+.5;c.rgb=c.rgb*(ambient+max(diffuse,0.)*light-min(max(-diffuse,0.)*shadow,.8))+shine*specular*.2+noise*grain;c.rgb*=exposure;gl_FragColor=c;
      #include <colorspace_fragment>
      }
      `});
    const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);
    let raf=0,dead=false,loaded=false,last=0,phase=0,weight=0;
    const texture=new THREE.TextureLoader().load(src,()=>{if(dead)return;loaded=true;},undefined,()=>{node.style.opacity='0'});
    texture.colorSpace=THREE.SRGBColorSpace;uniforms.tex.value=texture;
    const resize=()=>{const w=936,h=936*(node.clientHeight/Math.max(1,node.clientWidth));if(node.clientWidth&&node.clientHeight&&!renderer.domElement.dataset.sized){renderer.setSize(w,Math.round(h),false);renderer.domElement.dataset.sized='1';}};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    function frame(t){if(dead)return;const s=settingsRef.current;const dt=Math.min(50,last?t-last:0);last=t;
      if(loaded&&!document.hidden&&node.getBoundingClientRect().bottom>0&&node.getBoundingClientRect().top<innerHeight){
      const distance=Math.min(1,Math.abs(index-progressRef.current));const focus=1-distance*distance*(3-2*distance);weight+=(focus-weight)*(1-Math.exp(-dt/Math.max(16,s.blendMs)));uniforms.time.value=t*.001*s.speed*s.idleSpeed;uniforms.amp.value=s.amplitude*(s.idleStrength+(1-s.idleStrength)*weight);uniforms.freq.value=s.frequency;uniforms.direction.value=s.direction*Math.PI/180;uniforms.light.value=s.light;uniforms.shadow.value=s.shadow;uniforms.edge.value=s.edge;for(const k of ['perspective','grain','roughness','specular','contrast','ambient','exposure'])uniforms[k].value=s[k];uniforms.angle.value=s.angle*Math.PI/180;
      const over=lens.media===node.parentElement;
      if(over){const box=node.getBoundingClientRect(),far=box.height*VIEW;uniforms.mouse.value.set((lens.x-box.left)/box.width,1-(lens.y-box.top)/box.height);uniforms.reach.value.set(far/box.width,far/box.height);uniforms.pull.value.set(lens.pull.x,-lens.pull.y);}
      uniforms.flow.value=lens.time;uniforms.bend.value+=((over?1:0)-uniforms.bend.value)*(1-Math.exp(-dt/(over?100:200)));
      renderer.render(scene,camera);node.style.opacity='1';const original=node.previousElementSibling;if(original)original.style.visibility='hidden';}
      raf=requestAnimationFrame(frame);}
    raf=requestAnimationFrame(frame);
    return()=>{dead=true;cancelAnimationFrame(raf);observer.disconnect();texture.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();node.style.opacity='0';const original=node.previousElementSibling;if(original)original.style.visibility='';};
  },[src,enabled,settingsRef,progressRef,index]);
  return <span ref={host} aria-hidden="true" style={{position:'absolute',inset:0,opacity:0,pointerEvents:'none',background:'#010101',border:0,outline:'none',boxShadow:'none'}}/>;
}

const TITLE_SWEEP=1.4;   // five letters, a turn of 1 each, .1 apart
const COUNT_SWEEP=1.3;   // (03): four of them
const COUNT_TIME=1.4;    // seconds

export default function WorkSelection({scale,onAction}) {
  const root=useRef(null), track=useRef(null), title=useRef(null), count=useRef(null);
  const [swapped,setSwapped]=useState(false);
  const [active,setActive]=useState(0);const progressRef=useRef(0);
  const defaults={enabled:true,amplitude:.035,speed:1,frequency:2,direction:35,light:.25,shadow:.25,edge:0,perspective:.15,grain:.03,roughness:.65,specular:.15,contrast:1,ambient:1,angle:45,exposure:1,idleStrength:.18,idleSpeed:.55,blendMs:220};
  const [settings,setSettings]=useState(()=>{try{return {...defaults,...JSON.parse(localStorage.getItem('work-cloth-settings-v2')||'{}')}}catch{return defaults}});
  const settingsRef=useRef(settings), displacement=useRef(null);
  const [panel,setPanel]=useState(false), [visible,setVisible]=useState(false);
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"-1px"});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;try{localStorage.setItem('work-cloth-settings-v2',JSON.stringify(settings))}catch{}},[settings]);
  useEffect(()=>{
    let raf, p=0, last=-1, sweep=-1, tail=-1, stamp=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now){
      if(!root.current || !track.current)return;
      const rect=root.current.getBoundingClientRect();
      if(window.innerWidth>480){
        const stageHeight=1050*scale;
        const stickyTop=Math.min(0,window.innerHeight-stageHeight);
        const travel=Math.max(1,rect.height-stageHeight-stickyTop);
        const target=Math.max(0,Math.min(2,2*(stickyTop-rect.top)/travel));
        p=reduced?target:p+(target-p)*.07;
        progressRef.current=p;
        track.current.style.transform='translate3d('+(-826*p)+'px,0,0)';
        const next=Math.round(p);
        if(next!==last){if(last>=0)setSwapped(true);last=next;setActive(next);}
      }
      // The title follows the scroll, a little softened: done with the title in the upper third.
      const box=title.current.getBoundingClientRect();
      const want=Math.max(0,Math.min(1,(window.innerHeight-box.top)/(window.innerHeight*.7)));
      if(want!==sweep){
        const ease=1-Math.exp(-Math.min(.05,(now-stamp)/1000)*3);
        sweep=reduced||sweep<0||Math.abs(want-sweep)<.002?want:sweep+(want-sweep)*ease;
        title.current.style.setProperty('--sweep',(sweep*TITLE_SWEEP).toFixed(3));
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
  },[scale]);
  // Once the section is open, each part comes in when it is well on the screen, and waits again when it is back below it.
  useEffect(()=>{
    const parts=[...root.current.querySelectorAll('.work-enter')];
    const enter=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(isIntersecting)target.classList.add('is-in');
    }),{rootMargin:'0px 0px -25% 0px'});
    const leave=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect})=>{
      if(!isIntersecting&&boundingClientRect.top>0)target.classList.remove('is-in');
    }));
    parts.forEach(part=>{enter.observe(part);leave.observe(part)});
    return()=>{enter.disconnect();leave.disconnect()};
  },[]);
  const handleGalleryScroll=event=>{
    if(window.innerWidth>480)return;
    const el=event.currentTarget;
    const step=el.querySelector('.work-design-card:not(.work-design-preview)')?.getBoundingClientRect().width||1;
    const p=Math.max(0,Math.min(2,el.scrollLeft/step));
    progressRef.current=p;
    if(Math.round(p)!==active)setSwapped(true);
    setActive(Math.round(p));
  };
  const project=projects[[0,1,2][active]];
  const descriptions=[
    'A web dashboard focused on organizing complex information into a clear, accessible workspace, with a cohesive visual language that supports navigation and everyday tasks.',
    'A mobile product experience focused on clear navigation, intuitive interactions and a cohesive visual language, bringing everyday tasks together in a simple and accessible interface.',
    'A mobile vehicle rental experience focused on clear navigation, intuitive interactions and accessible information, bringing the rental journey together in a cohesive digital interface.'
  ];
  return <div ref={root} className="work-design-wrap" style={{height:2254*scale,'--work-scale':scale}}>
    <aside data-lenis-prevent style={{position:'fixed',right:16,top:80,zIndex:10000,width:panel?260:'auto',maxHeight:'75vh',overflow:'auto',background:'#171717',color:'#fff',border:'1px solid #444',borderRadius:8,padding:10,font:'12px Arial',display:visible?'flex':'none',flexDirection:'column',gap:10}}>
      <button type="button" onClick={()=>setPanel(v=>!v)} style={{color:'white',background:'#333',padding:8,border:0,borderRadius:4}}>Silk Motion {panel?'−':'+'}</button>
      {panel&&<><span>Active: {project.title}</span><label><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/> Enable ripple</label>
      {[['Geometry & Motion',[['amplitude','Amplitude',0,.15,.001],['speed','Speed',0,4,.05],['frequency','Frequency',.5,6,.1],['direction','Direction',0,360,1],['perspective','Perspective',0,1,.01],['edge','Edge lock',0,1,.01],['idleStrength','Idle wave strength',0,1,.01],['idleSpeed','Idle wave speed',0,1,.01],['blendMs','Focus blend (ms)',50,1000,10]]],['Material & Texture',[['grain','Grain',0,.2,.005],['roughness','Roughness',0,1,.01],['specular','Specular',0,1,.01],['contrast','Texture contrast',.5,1.5,.01]]],['Lighting & Shadow',[['ambient','Ambient light',.3,1.5,.01],['light','Directional light',0,2,.01],['angle','Light angle',0,360,1],['shadow','Shadow',0,2,.01],['exposure','Exposure',.5,1.5,.01]]]].map(([group,controls])=><details key={group} open><summary style={{fontWeight:700,cursor:'pointer',marginBottom:8}}>{group}</summary>{controls.map(([key,label,min,max,step])=><label key={key} style={{display:'grid',gap:4,marginBottom:8}}><span>{label}: {settings[key]}</span><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}</details>)}
      <button type="button" onClick={()=>setSettings(defaults)}>Reset defaults</button><button type="button" onClick={()=>navigator.clipboard.writeText(JSON.stringify(settings,null,2))}>Copy settings</button><small>Saved locally in this browser.</small></>}
    </aside>
    <div className="work-design-stage">
    <div className="work-design-board" style={{transform:'scale('+scale+')'}}>
      <h2 ref={title} className="work-design-title is-soft-scrubbed" aria-label="Works"><SoftText text="Works"/></h2>
      <div className="work-enter work-design-heads"><span ref={count} className="work-design-count is-soft-scrubbed" role="img" aria-label="(03)"><SoftText text="(03)"/></span><span className="work-design-index">[B]</span></div>
      <div className="work-design-rule work-design-rule-top work-enter"/>
      <article className="work-design-info work-enter" style={swapped?{'--first':'0s'}:undefined}>
        <div className="work-design-corners" aria-hidden="true"><i/><i/></div>
        <div className="work-design-info-content">
          <h3 key={`title-${active}`}>{project.title}</h3><p key={`text-${active}`}>{descriptions[active]}</p>
          <dl>{[['RELEASE','2025'],['INDUSTRY',project.tags[1]],['SERVICE',project.tags[0]],['TYPE',project.tags[1]]].map(([label,value])=><div key={label}><dt>{label}</dt><dd key={active}>{value}</dd></div>)}</dl>
        </div>
      </article>
      <div className="work-design-gallery work-enter" onScroll={handleGalleryScroll}>
        <div className="work-design-track" ref={track}>
          {[workImages[1],...workImages].map((image,i)=><button key={i} type="button" className={"work-design-card"+(i===0?" work-design-preview":"")} tabIndex={i===0?-1:undefined} aria-hidden={i===0?true:undefined} onClick={()=>onAction(image.action)} aria-label={'Open '+image.label+' project'}>
            <span className="work-design-media">
              <img src={image.src} width={image.width} height={image.height} alt={image.label} draggable="false"/>
              <Cloth src={image.src} settingsRef={settingsRef} progressRef={progressRef} index={i-1} enabled={settings.enabled&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>
            </span>
          </button>)}
        </div>
      </div>
      <div className="work-design-rule work-design-rule-bottom work-enter"/>

    </div>
    </div>
  </div>;
}
