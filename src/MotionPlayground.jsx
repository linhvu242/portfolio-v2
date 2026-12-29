import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import HeroSelection from './HeroSelection';
import './motion-playground.css';

/* Only this page uses GSAP, so only this page loads it. */
const loadScript=src=>new Promise((done,fail)=>{const tag=document.createElement('script');tag.src=src;tag.onload=done;tag.onerror=fail;document.head.append(tag)});
const CDN='https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/';
const gsapReady=()=>window.SplitText?Promise.resolve():loadScript(`${CDN}gsap.min.js`).then(()=>loadScript(`${CDN}SplitText.min.js`));

const presets={
  smooth:{label:'Smooth reveal',lineDuration:1.8,lineDelay:.18,contentDelay:1.95,contentDuration:.75,stagger:.12,easing:'cubic-bezier(.16,1,.3,1)',textMode:'gsap-lines'},
  soft:{label:'Soft reveal',lineDuration:2.2,lineDelay:.22,contentDelay:2.35,contentDuration:1.05,stagger:.16,easing:'cubic-bezier(.22,.61,.36,1)',textMode:'characters'},
  quick:{label:'Quick reveal',lineDuration:1.2,lineDelay:.12,contentDelay:1.35,contentDuration:.5,stagger:.08,easing:'cubic-bezier(.4,0,.2,1)',textMode:'characters'}
};

function Range({label,value,min,max,step,onChange,unit='s'}){
  return <label className="motion-control">
    <span><b>{label}</b><output>{Number(value).toFixed(2)}{unit}</output></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/>
  </label>;
}

export default function MotionPlayground(){
  const [preset,setPreset]=useState('smooth');
  const [config,setConfig]=useState(presets.smooth);
  const [replay,setReplay]=useState(0);
  const [ready,setReady]=useState(false);
  useEffect(()=>{gsapReady().then(()=>setReady(true),()=>{})},[]);
  const previewRef=useRef(null);
  useLayoutEffect(()=>{
    if(config.textMode!=='gsap-lines')return;
    const root=previewRef.current;
    const gsap=window.gsap;
    const SplitText=window.SplitText;
    if(!root||!gsap||!SplitText)return;
    const splits=[];
    root.querySelectorAll('.hero-gsap-content').forEach(target=>{
      const split=SplitText.create(target,{
        type:'words,lines',
        linesClass:'hero-line',
        autoSplit:true,
        mask:'lines',
        onSplit:self=>{
          gsap.set(self.lines,{display:'block',width:'100%'});
          gsap.from(self.lines,{
            duration:config.contentDuration,
            yPercent:100,
            opacity:0,
            stagger:config.stagger,
            ease:config.easing,
            overwrite:'auto'
          });
        }
      });
      splits.push(split);
    });
    return ()=>splits.forEach(split=>split.revert());
  },[ready,replay,config.textMode,config.contentDuration,config.stagger,config.easing]);
  const update=(key,value)=>{setPreset('custom');setConfig(c=>({...c,[key]:value}));};
  const css=useMemo(()=>`line: ${config.lineDuration}s | content delay: ${config.contentDelay}s | content: ${config.contentDuration}s | stagger: ${config.stagger}s | easing: ${config.easing}`,[config]);
  return <main className="motion-playground">
    <header className="motion-playground-head">
      <div><span className="eyebrow">Hero motion playground</span><h1>Configure the entrance.</h1><p>Chỉnh motion ở đây trước khi áp dụng vào Hero chính.</p></div>
      <a href="/">Back to portfolio</a>
    </header>
    <section className="motion-playground-layout">
      <div className="motion-preview-shell">
        <div className="motion-preview-toolbar"><span>Live preview</span><button onClick={()=>setReplay(v=>v+1)}>Replay</button></div>
        <div ref={previewRef} className="motion-preview-stage"><HeroSelection key={replay} scale={.56} height={900} onAction={()=>{}} motionConfig={config} motionKey={replay}/></div>
      </div>
      <aside className="motion-controls">
        <label className="motion-control"><span><b>Preset</b></span><select value={preset} onChange={e=>{const p=e.target.value;setPreset(p);if(p!=='custom'){setConfig(presets[p]);setReplay(v=>v+1)}}}><option value="smooth">Smooth reveal</option><option value="soft">Soft reveal</option><option value="quick">Quick reveal</option><option value="custom">Custom</option></select></label>
        <Range label="Line duration" value={config.lineDuration} min={.6} max={4} step={.05} onChange={v=>update('lineDuration',v)}/>
        <Range label="Line delay" value={config.lineDelay} min={0} max={1} step={.05} onChange={v=>update('lineDelay',v)}/>
        <Range label="Content delay" value={config.contentDelay} min={.5} max={5} step={.05} onChange={v=>update('contentDelay',v)}/>
        <Range label="Content duration" value={config.contentDuration} min={.2} max={2} step={.05} onChange={v=>update('contentDuration',v)}/>
        <Range label="Stagger" value={config.stagger} min={0} max={.6} step={.02} onChange={v=>update('stagger',v)}/>
        <label className="motion-control"><span><b>Easing</b></span><select value={config.easing} onChange={e=>update('easing',e.target.value)}><option value="cubic-bezier(.16,1,.3,1)">Expo-like smooth</option><option value="cubic-bezier(.22,.61,.36,1)">Standard ease-out</option><option value="cubic-bezier(.4,0,.2,1)">Material ease</option><option value="linear">Linear</option></select></label>
        <label className="motion-control"><span><b>Text reveal</b></span><select value={config.textMode} onChange={e=>{update('textMode',e.target.value);setReplay(v=>v+1)}}><option value="gsap-lines">GSAP masked lines</option><option value="characters">Character by character</option><option value="block">Whole text block</option></select></label>
        <button className="motion-primary" onClick={()=>setReplay(v=>v+1)}>Replay motion</button>
        <code>{css} | text: {config.textMode}</code>
      </aside>
    </section>
  </main>;
}
