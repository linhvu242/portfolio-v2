import React, {useEffect, useRef} from 'react';
import AboutCollage from './AboutCollage';
import GlassLink from './GlassLink';
import SiteFooter from './SiteFooter';
import SiteMenu from './SiteMenu';
import {SoftText} from './SoftTitle';
import {useLanguage} from './i18n';
import useCompact from './useCompact';
import usePortfolioScroll from './usePortfolioScroll';
import {enterOnScreen} from './enterOnScreen';
import {navigate} from './pageTransition';
import './reveal.css';
import './about.css';

/* One CV for each language of the page. */
const CV = {en: '/cv/Linh-Vu-CV-EN.pdf', vi: '/cv/Linh-Vu-CV-VN.pdf'};

const TITLE = 1.45;   // seconds from the start of the title until it is nearly done and the next line may follow
const RULE = 0.6;     // from the start of the rule above a section until it is nearly drawn and its text may follow
const STEP = 0.14;    // from one line to the next
const HURRIED = {wait: 0.2, rule: 0.45, step: 0.08};   // once the visitor scrolls: the longest wait for what is above, and a quicker pace

/* Everything comes in one after the other from the top down. A section that is reached while the ones above are
   still coming in lines up behind them. */
function createQueue() {
  let free = 0;   // when the next line may start, ms
  let batch = -Infinity;   // when the last sections arrived; those that arrive together keep their order
  return section => {
    const now = performance.now(), title = section.querySelector('.about-lead');
    const items = [...section.querySelectorAll('.about-item')];
    const scrolled = window.scrollY > 0, step = scrolled ? HURRIED.step : STEP, rule = scrolled ? HURRIED.rule : RULE;
    let wait = Math.max(0, free - now) / 1000;
    if (scrolled && now - batch > 50) wait = Math.min(wait, HURRIED.wait);
    batch = now;
    if (title) wait = parseFloat(getComputedStyle(title).getPropertyValue('--soft-wait')) - STEP;
    section.style.setProperty('--wait', `${wait.toFixed(2)}s`);
    if (!title) wait += rule;   // the rule first, then what stands under it
    items.forEach((item, i) => {
      if (title && i === 1) wait += TITLE;   // the label stands above the title, the rest below it
      item.style.setProperty('--wait', `${wait.toFixed(2)}s`);
      wait += step;
    });
    free = now + wait * 1000;
  };
}

/* A school has no line above it, so its own name is the heading. */
function Entry({name, role, years, children}) {
  const Role = name ? 'p' : 'h3';
  return <article className="about-entry about-item">
    {name && <h3 data-text="about-company" className="about-entry-name">{name}</h3>}
    <div className="about-entry-row"><Role data-text={name ? 'about-role' : 'about-school'} className="about-entry-role">{role}</Role><p data-text="about-years" className="about-entry-years">{years}</p></div>
    <p data-text="about-text">{children}</p>
  </article>;
}

/* Figma frame 1165:15769, at /about. */
export default function AboutPage() {
  const {language, text, setLanguage} = useLanguage();
  const {nav, about} = text;
  const compact = useCompact();
  const textRef = useRef(null);
  const endRef = useRef(null);
  const lenisRef = usePortfolioScroll(false);
  const goTo = section => {
    const id = section === 'about' ? 'top' : section;
    const target = document.getElementById(id);
    if (!target) { navigate(`/#${id}`); return; }   // on the home page
    lenisRef.current?.scrollTo(target, {immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches});
  };
  useEffect(() => enterOnScreen([...textRef.current.children], '8%', createQueue()), []);
  useEffect(() => enterOnScreen([endRef.current], '8%'), []);
  return <><main id="top" className="about-page">
    <header className="about-bar">
      <a className="about-logo" href="/" aria-label={nav.home}>
        <svg viewBox="0 0 18 22" fill="currentColor" aria-hidden="true"><path d="M12.5 3.275v-3h3.689v3zM1.637 21.275V0h4.314v17.675h9.998v3.6z"/></svg>
      </a>
      {compact ? <SiteMenu onGo={goTo} current="about"/> : <>
      <nav aria-label={nav.label}>
        <a data-text="menu" href="/about" aria-current="page">{nav.about}</a>
        <a data-text="menu" className="glass-link" href="/#work"><GlassLink>{nav.work}</GlassLink></a>
        <a data-text="menu" className="glass-link" href="/#process"><GlassLink>{nav.process}</GlassLink></a>
      </nav>
      <div data-text="menu" className="about-language" role="group" aria-label={text.language}>
        <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
        <span aria-hidden="true">/</span>
        <button type="button" lang="vi" aria-label="Tiếng Việt" aria-pressed={language === 'vi'} onClick={() => setLanguage('vi')}>VN</button>
      </div>
      <a data-text="menu" className="about-contact glass-link" href="#contact" onClick={event => { event.preventDefault(); goTo('contact'); }}><GlassLink>{nav.contact}</GlassLink></a>
      </>}
    </header>
    <div className="about-main">
      <div ref={textRef} className="about-text">
        <section className="about-intro">
          <h1 data-text="about-title" className="about-label about-item">({nav.about})</h1>
          {/* In capitals here and not by the stylesheet: glassText.js draws the letters as they are written. */}
          <p data-text="about-lead" className="about-lead is-soft-in"><span className="sr-only">{about.intro}</span><SoftText key={language} text={about.intro.toLocaleUpperCase(language)}/></p>
          <a data-text="about-cv" className="about-cv about-item" href={CV[language]} download>{about.cv}</a>
        </section>
        <section>
          <h2 data-text="about-section" className="about-label about-item">({about.experience})</h2>
          {about.jobs.map(({name, role, years, detail}) => <Entry key={name} name={name} role={role} years={years}>{detail}</Entry>)}
        </section>
        <section>
          <h2 data-text="about-section" className="about-label about-item">({about.skills})</h2>
          <div className="about-skills about-item">{about.skillLines.map(line => <p key={line} data-text="about-text">{line}</p>)}</div>
        </section>
        <section>
          <h2 data-text="about-section" className="about-label about-item">({about.education})</h2>
          <div className="about-schools">
            {about.schools.map(({name, years, detail}) => <Entry key={name} role={name} years={years}>{detail}</Entry>)}
          </div>
        </section>
      </div>
      <AboutCollage label={about.collage}/>
    </div>
    <div ref={endRef} className="about-end" aria-hidden="true"/>
  </main>
  <SiteFooter onAction={goTo} ownCube/></>;
}
