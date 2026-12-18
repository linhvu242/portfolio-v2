import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Ring from './Ring';
import './style.css';

const copy = {
  en: {
    hero:'PRODUCT DESIGNER WITH 5 YEARS OF EXPERIENCE. I TURN COMPLEX WORKFLOWS INTO CLEAR, INTUITIVE DIGITAL EXPERIENCES.',
    work:'I turn complex problems into intuitive digital experiences. Explore selected projects across product design, from research and strategy to interfaces and design systems. Each project reflects a focus on people, clarity and craft.',
    process:'My process connects research, strategy and design. I start by understanding the problem, define a clear direction, prototype ideas and validate them with feedback. Each step helps shape a more useful and intuitive experience.',
    steps:[['Discovery','We map user needs and business goals to uncover the core problems behind each project.'],['Design','We turn insights into clear flows and interfaces, exploring the right direction for the product.'],['Prototype','We build interactive prototypes to make ideas tangible and test key interactions.'],['Validation','We gather feedback, refine the experience and prepare the design for delivery.']],
    project:'A digital workspace designed to organize complex information into a clear, accessible experience.',
    available:'Available for work',scroll:'Scroll',top:'Back to top',about:'About',works:'Works',proc:'Process',contact:'Contact',nav:'Navigation',
    aboutText:'I’m Lingg Vu, a Product Designer based in Hanoi. I bring research, strategy and interface design together to make complex digital experiences easier to use.',
    details:'View project',close:'Close'
  },
  vi: {
    hero:'PRODUCT DESIGNER VỚI 5 NĂM KINH NGHIỆM. TÔI BIẾN NHỮNG QUY TRÌNH PHỨC TẠP THÀNH TRẢI NGHIỆM SỐ RÕ RÀNG, TRỰC QUAN.',
    work:'Tôi biến những vấn đề phức tạp thành trải nghiệm số trực quan. Khám phá các dự án thiết kế sản phẩm từ nghiên cứu, chiến lược đến giao diện và hệ thống thiết kế.',
    process:'Quy trình của tôi kết nối nghiên cứu, chiến lược và thiết kế. Tôi tìm hiểu vấn đề, xác định hướng đi, tạo nguyên mẫu và kiểm chứng qua phản hồi để hoàn thiện trải nghiệm.',
    steps:[['Khám phá','Tìm hiểu nhu cầu người dùng và mục tiêu kinh doanh để xác định vấn đề cốt lõi.'],['Thiết kế','Chuyển kết quả nghiên cứu thành luồng sử dụng và giao diện rõ ràng.'],['Nguyên mẫu','Tạo nguyên mẫu tương tác để kiểm tra các ý tưởng và thao tác chính.'],['Kiểm chứng','Thu thập phản hồi, tinh chỉnh trải nghiệm và chuẩn bị bàn giao thiết kế.']],
    project:'Không gian số giúp tổ chức thông tin phức tạp thành trải nghiệm rõ ràng, dễ tiếp cận.',
    available:'Sẵn sàng làm việc',scroll:'Cuộn',top:'Về đầu trang',about:'Giới thiệu',works:'Dự án',proc:'Quy trình',contact:'Liên hệ',nav:'Điều hướng',
    aboutText:'Tôi là Lingg Vu, Product Designer tại Hà Nội. Tôi kết hợp nghiên cứu, chiến lược và thiết kế giao diện để tạo trải nghiệm số dễ sử dụng.',
    details:'Xem dự án',close:'Đóng'
  }
};
const asset=n=>'/assets/figma-'+n+'.webp';

function DisplayTitle({text, className=''}) {
  // The viewBox keeps the headline proportional at every desktop width.
  const widths={ 'LINGG VU':1392, Works:879, Process:1114, 'LET’S WORK TOGETHER':1392 };
  const width=widths[text]||1392;
  return <h1 className={'display-title '+className}>
    <svg viewBox={`0 0 ${width} 250`} preserveAspectRatio="none" aria-label={text} role="img">
      <text x="0" y="229" textLength={width} lengthAdjust="spacingAndGlyphs">{text}</text>
    </svg>
  </h1>;
}
function Time(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),15000);return()=>clearInterval(t)},[]);
  return <span>{new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Ho_Chi_Minh',hour:'numeric',minute:'2-digit',hour12:true}).format(now).replace(' ','')} GMT+7</span>;
}
function App(){
  const [lang,setLang]=useState('en'),[step,setStep]=useState(0),[modal,setModal]=useState(null);
  const dialog=useRef(null),lastFocus=useRef(null);
  const t=copy[lang];
  useEffect(()=>{
    document.documentElement.lang=lang;
  },[lang]);
  useEffect(()=>{
    const d=dialog.current;
    if(modal && d && !d.open){lastFocus.current=document.activeElement;d.showModal()}
    if(!modal && d?.open){d.close();lastFocus.current?.focus()}
  },[modal]);
  const go=id=>{document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  const links=<><button onClick={()=>setModal('about')}>{t.about}</button><a href="#work">{t.works}</a><a href="#process">{t.proc}</a></>;
  return <>
    <main>
      <section id="top" className="hero grid-bg">
        <header className="topbar">
          <a className="mark" href="#top" aria-label="Lingg Vu home">L<span>·</span></a>
          <nav aria-label={t.nav}>{links}</nav>
          <button className="language" onClick={()=>setLang(lang==='en'?'vi':'en')} aria-label="Switch language">{lang==='en'?'VN/EN':'EN/VN'}</button>
          <a className="contact-link" href="#contact">{t.contact}</a>
        </header>
        <DisplayTitle text="LINGG VU" className="hero-title"/>
        <div className="hero-intro">
          <span className="index">[A]</span>
          <p>{t.hero}</p>
        </div>
        <img className="portrait" src={asset(6)} alt="Portrait of Lingg Vu"/>
        <div className="hero-bottom"><Time/><span className="availability"><i/>{t.available}</span><button onClick={()=>go('work')}>{t.scroll} ↓</button></div>
      </section>
      <section id="work" className="work section-grid">
        <div className="section-heading"><DisplayTitle text="Works"/><span>[B]</span></div>
        <div className="section-intro"><i/><p>{t.work}</p></div>
        <article className="project">
          <button className="project-image" onClick={()=>setModal('project')} aria-label={t.details}><img src={asset(7)} alt="Lotus Expert website displayed on a desktop monitor"/><span className="image-arrow">↗</span></button>
          <div className="project-info">
            <div className="count">01<span>/01</span></div>
            <div><button className="project-title" onClick={()=>setModal('project')}>Lotus Expert ↗</button>
              <p>{t.project}</p><div className="tags"><span>Case Study</span><span>Web Design</span></div>
            </div>
          </div>
        </article>
      </section>
      <section id="process" className="process section-grid">
        <div className="section-heading"><DisplayTitle text="Process"/><span>[C]</span></div>
        <div className="section-intro"><i/><p>{t.process}</p></div>
        <div className="process-panel">
          <div className="steps" aria-label={t.proc}>
            {t.steps.map(([name,desc],i)=><button key={name} className={'step '+(step===i?'active':'')} onClick={()=>setStep(i)} aria-expanded={step===i}>
              <span>0{i+1}</span><strong>{name}</strong>{step===i&&<small>{desc}</small>}
            </button>)}
          </div>
          <Ring step={step}/>
        </div>
      </section>
      <footer id="contact" className="footer grid-bg">
        <div className="footer-links">
          <div><label>({t.nav})</label>{links}</div>
          <img src={asset(8)} alt="Lingg Vu keychain" className="keychain"/>
          <div><label>({t.contact})</label><a href="tel:+84369286896">+84 369286896</a><a href="mailto:Hi.linhvu@gmail.com">Hi.linhvu@gmail.com</a></div>
        </div>
        <div className="footer-meta"><Time/><button onClick={()=>go('top')}>{t.top} ↑</button></div>
        <a className="contact-title" href="mailto:Hi.linhvu@gmail.com"><DisplayTitle text="LET’S WORK TOGETHER"/></a>
        <div className="copyright"><span>All rights reserved {new Date().getFullYear()}</span><span>Design by Linggvu</span></div>
      </footer>
    </main>
    <dialog ref={dialog} onCancel={()=>setModal(null)} onClick={e=>{if(e.target===dialog.current)setModal(null)}}>
      <button className="close" onClick={()=>setModal(null)}>{t.close} ×</button>
      {modal==='about'?<><h2>{t.about}</h2><p>{t.aboutText}</p></>:modal==='project'?<><h2>Lotus Expert</h2><img src={asset(7)} alt="Lotus Expert project"/><p>{t.project}</p><div className="tags"><span>Case Study</span><span>Web Design</span></div></>:null}
    </dialog>
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
