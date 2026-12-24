import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import {lens, VIEW} from './glassHover';
import {BEND} from './glassBend';
import {useLanguage} from './i18n';
import {TUNING} from './tuning';
import {revealed} from './revealSound';
import {enterOnScreen} from './enterOnScreen';
import './work.css';
import * as THREE from 'three';
import {isStill} from './pageTransition';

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
const CARD_RATIO = 552/684;   // of the large picture; the canvas keeps it while the picture is small and square
const STEP = 354;   // px of the drawing: a small picture and the gap after it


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
    const uniforms={tex:{value:null},crop:{value:new THREE.Vector2(1,1)},time:{value:0},amp:{value:.035},freq:{value:2},direction:{value:0},light:{value:.25},shadow:{value:.25},edge:{value:0},perspective:{value:.15},grain:{value:.03},roughness:{value:.65},specular:{value:.15},contrast:{value:1},ambient:{value:1},angle:{value:.785},exposure:{value:1},mouse:{value:new THREE.Vector2(.5,.5)},pull:{value:new THREE.Vector2()},reach:{value:new THREE.Vector2(.3,.4)},bend:{value:0},flow:{value:0}};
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
      uniform sampler2D tex;uniform vec2 crop;uniform float light,shadow,grain,roughness,specular,contrast,ambient,angle,exposure,bend,flow;uniform vec2 mouse,reach,pull;varying vec2 vUv;varying float slope;varying vec3 vNormal;
      ${BEND}
      vec2 cut(vec2 at){return (at-.5)*crop+.5;}   // the picture fills its frame, as with object-fit:cover
      void main(){vec4 c=texture2D(tex,cut(vUv));
      // Inside the ring at the mouse the picture bends like the letters of the titles, but here in the colours of the
      // glass: split, a little soft and grainy. The gradients are taken out here, or the edge would show as a dashed line.
      vec2 q=(vUv-mouse)/reach,dx=dFdx(vUv),dy=dFdy(vUv);float field=max(1.-dot(q,q),0.)*bend;
      if(field>0.){
        vec2 way=bendWay(q,flow,pull)*bend;vec3 sum=vec3(0.);
        float turn=6.2832*fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*4378.5);
        for(int i=0;i<6;i++){float k=(float(i)+.5)/6.,a=turn+float(i)*2.4;vec2 soft=vec2(cos(a),sin(a))*sqrt(k)*.006*field;
          for(int j=0;j<3;j++)sum[j]+=textureGrad(tex,cut(vUv+(way*(1.+(float(j)-1.+(k-.5)*.45)*.26)+soft)*reach),dx*crop,dy*crop)[j]/6.;}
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
    const resize=()=>{const w=936,h=936*CARD_RATIO;if(node.clientWidth&&node.clientHeight&&!renderer.domElement.dataset.sized){renderer.setSize(w,Math.round(h),false);renderer.domElement.dataset.sized='1';}};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    function frame(t){if(dead)return;if(isStill()){last=t;raf=requestAnimationFrame(frame);return}const s=settingsRef.current;const dt=Math.min(50,last?t-last:0);last=t;
      const place=node.getBoundingClientRect();
      if(loaded&&!document.hidden&&place.bottom>0&&place.top<innerHeight&&place.right>0&&place.left<innerWidth){
      const shape=place.width/place.height*texture.image.height/texture.image.width;uniforms.crop.value.set(Math.min(1,shape),Math.min(1,1/shape));
      const distance=Math.min(1,Math.abs(index-progressRef.current));const focus=1-distance*distance*(3-2*distance);weight+=(focus-weight)*(1-Math.exp(-dt/Math.max(16,s.blendMs)));uniforms.time.value=t*.001*s.speed*s.idleSpeed;uniforms.amp.value=s.amplitude*(s.idleStrength+(1-s.idleStrength)*weight);uniforms.freq.value=s.frequency;uniforms.direction.value=s.direction*Math.PI/180;uniforms.light.value=s.light;uniforms.shadow.value=s.shadow;uniforms.edge.value=s.edge;for(const k of ['perspective','grain','roughness','specular','contrast','ambient','exposure'])uniforms[k].value=s[k];uniforms.angle.value=s.angle*Math.PI/180;
      const over=lens.media===node.parentElement;
      if(over){const box=node.getBoundingClientRect(),far=box.height*VIEW;uniforms.mouse.value.set((lens.x-box.left)/box.width,1-(lens.y-box.top)/box.height);uniforms.reach.value.set(far/box.width,far/box.height);uniforms.pull.value.set(lens.pull.x,-lens.pull.y);}
      uniforms.flow.value=lens.time;uniforms.bend.value+=((over?1:0)-uniforms.bend.value)*(1-Math.exp(-dt/(over?100:200)));
      renderer.render(scene,camera);node.style.opacity='1';const original=node.previousElementSibling;if(original)original.style.visibility='hidden';}
      raf=requestAnimationFrame(frame);}
    raf=requestAnimationFrame(frame);
    return()=>{dead=true;cancelAnimationFrame(raf);observer.disconnect();texture.dispose();geometry.dispose();material.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();node.style.opacity='0';const original=node.previousElementSibling;if(original)original.style.visibility='';};
  },[src,enabled,settingsRef,progressRef,index]);
  return <span ref={host} aria-hidden="true" style={{position:'absolute',inset:0,opacity:0,pointerEvents:'none',background:'#010101',border:0,outline:'none',boxShadow:'none'}}/>;
}

const TITLE_SWEEP=1.4;   // five letters, a turn of 1 each, .1 apart
const COUNT_SWEEP=1.3;   // (03): four of them
const COUNT_TIME=1.4;    // seconds

export default function WorkSelection({scale,compact=false,onAction}) {
  const {text}=useLanguage();
  const root=useRef(null), track=useRef(null), title=useRef(null), count=useRef(null);
  const [active,setActive]=useState(0);const progressRef=useRef(0);
  const defaults={enabled:true,amplitude:.035,speed:1,frequency:2,direction:35,light:.25,shadow:.25,edge:0,perspective:.15,grain:.03,roughness:.65,specular:.15,contrast:1,ambient:1,angle:45,exposure:1,idleStrength:.18,idleSpeed:.55,blendMs:220};
  const [settings,setSettings]=useState(()=>{if(!TUNING)return defaults;try{return {...defaults,...JSON.parse(localStorage.getItem('work-cloth-settings-v2')||'{}')}}catch{return defaults}});
  const settingsRef=useRef(settings), displacement=useRef(null);
  const [panel,setPanel]=useState(false), [visible,setVisible]=useState(false);
  useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"-1px"});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{settingsRef.current=settings;if(TUNING)try{localStorage.setItem('work-cloth-settings-v2',JSON.stringify(settings))}catch{}},[settings]);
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
        p=reduced?target:p+(target-p)*.07;
        progressRef.current=p;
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
  // Once the section is open, each part comes in when it is well on the screen, and waits again when it is back below it.
  useEffect(()=>enterOnScreen([...root.current.querySelectorAll('.work-enter')],'25%'),[]);
  const handleGalleryScroll=event=>{
    if(!compact)return;
    const el=event.currentTarget;
    const [first,second]=el.querySelectorAll('.work-design-card:not(.work-design-preview)');
    const step=second.offsetLeft-first.offsetLeft||1;
    const p=Math.max(0,Math.min(2,el.scrollLeft/step));
    progressRef.current=p;
    setActive(Math.round(p));
  };
  const project=projects[active];
  return <div ref={root} className="work-design-wrap" style={compact?undefined:{'--board-scale':scale}}>
    {TUNING&&<aside data-lenis-prevent style={{position:'fixed',right:16,top:80,zIndex:10000,width:panel?260:'auto',maxHeight:'75vh',overflow:'auto',background:'#171717',color:'#fff',border:'1px solid #444',borderRadius:8,padding:10,font:'12px Arial',display:visible?'flex':'none',flexDirection:'column',gap:10}}>
      <button type="button" onClick={()=>setPanel(v=>!v)} style={{color:'white',background:'#333',padding:8,border:0,borderRadius:4}}>Silk Motion {panel?'−':'+'}</button>
      {panel&&<><span>Active: {project.title}</span><label><input type="checkbox" checked={settings.enabled} onChange={e=>setSettings(s=>({...s,enabled:e.target.checked}))}/> Enable ripple</label>
      {[['Geometry & Motion',[['amplitude','Amplitude',0,.15,.001],['speed','Speed',0,4,.05],['frequency','Frequency',.5,6,.1],['direction','Direction',0,360,1],['perspective','Perspective',0,1,.01],['edge','Edge lock',0,1,.01],['idleStrength','Idle wave strength',0,1,.01],['idleSpeed','Idle wave speed',0,1,.01],['blendMs','Focus blend (ms)',50,1000,10]]],['Material & Texture',[['grain','Grain',0,.2,.005],['roughness','Roughness',0,1,.01],['specular','Specular',0,1,.01],['contrast','Texture contrast',.5,1.5,.01]]],['Lighting & Shadow',[['ambient','Ambient light',.3,1.5,.01],['light','Directional light',0,2,.01],['angle','Light angle',0,360,1],['shadow','Shadow',0,2,.01],['exposure','Exposure',.5,1.5,.01]]]].map(([group,controls])=><details key={group} open><summary style={{fontWeight:700,cursor:'pointer',marginBottom:8}}>{group}</summary>{controls.map(([key,label,min,max,step])=><label key={key} style={{display:'grid',gap:4,marginBottom:8}}><span>{label}: {settings[key]}</span><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:Number(e.target.value)}))}/></label>)}</details>)}
      <button type="button" onClick={()=>setSettings(defaults)}>Reset defaults</button><button type="button" onClick={()=>navigator.clipboard.writeText(JSON.stringify(settings,null,2))}>Copy settings</button><small>Saved locally in this browser.</small></>}
    </aside>}
    <div className="work-design-stage">
    <div className="work-design-board" style={compact?undefined:{transform:'scale('+scale+')'}}>
      <div className="work-design-line">
        <h2 ref={title} data-text="work-title" className="work-design-title is-soft-scrubbed" aria-label={text.works}><SoftText key={text.works} text={text.works}/></h2>
        <p ref={count} data-text="work-count" className="work-design-count is-soft-scrubbed"><span className="sr-only">(03)</span><SoftText text="(03)"/></p>
      </div>
      <div className="work-enter work-design-heads"><p data-text="work-mark" className="work-design-index">[B]</p></div>
      <div className="work-design-rule work-design-rule-top work-enter"/>
      <div className="work-design-gallery work-enter" onScroll={handleGalleryScroll}>
        <div className="work-design-track" ref={track}>
          {CARDS.map((id,i)=>{const {title,tags,image,width,height}=projects[id],beside=i===0||i===CARDS.length-1;return <article key={i} className={"work-design-card"+(beside?" work-design-preview":"")} aria-hidden={beside||undefined}>
            <button type="button" className="work-design-media" tabIndex={beside?-1:undefined} onClick={()=>onAction(`work-${id}`)} aria-label={text.openProject(title)}>
              <img src={image} width={width} height={height} alt="" draggable="false"/>
              <Cloth src={image} settingsRef={settingsRef} progressRef={progressRef} index={i-1} enabled={settings.enabled&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}/>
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
