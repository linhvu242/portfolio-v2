import React, {useState} from 'react';

export default function FooterKeychain(){
 return <div className="keychain keychain-host"><iframe title="Keychain tương tác" src="/charm-hover.html?embed" loading="lazy" style={{width:"100%",height:"100%",border:0,display:"block"}}/></div>;
}

function AdjustableKeychain({angle=5,period=5,paused=false}){
 return <div className="keychain keychain-host" role="img" aria-label="Lingg Vu keychain">
   <svg style={{"--sway-angle":angle+"deg","--sway-half":period/2+"s","--sway-play":paused?"paused":"running"}} className="keychain-fallback" viewBox="0 0 552 590" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
     <defs><clipPath id="footer-clean"><path d="M0 0H552V500H462V543H552V590H0Z"/></clipPath></defs>
     <g className="keychain-sway"><image href="/media/keychain/original.webp" width="552" height="590" clipPath="url(#footer-clean)"/></g>
   </svg>
 </div>;
}

export function KeychainEditor(){
 const [angle,setAngle]=useState(5);
 const [period,setPeriod]=useState(5);
 const [paused,setPaused]=useState(false);
 return <main className="keychain-editor">
   <AdjustableKeychain angle={angle} period={period} paused={paused}/>
   <section><h1>Chỉnh chuyển động keychain</h1>
   <label>Góc lắc mỗi bên · {angle}°<input type="range" min="0" max="12" step=".5" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
   <label>Thời gian một chu kỳ · {period} giây<input type="range" min="2" max="10" step=".5" value={period} onChange={e=>setPeriod(Number(e.target.value))}/></label>
   <button onClick={()=>setPaused(!paused)}>{paused?'Tiếp tục':'Tạm dừng'}</button>
   </section></main>;
}
