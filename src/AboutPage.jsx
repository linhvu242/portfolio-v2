import React, {useEffect, useRef} from 'react';
import GlassLink from './GlassLink';
import SiteFooter from './SiteFooter';
import {SoftText} from './SoftTitle';
import {useLanguage} from './i18n';
import usePortfolioScroll from './usePortfolioScroll';
import {enterOnScreen} from './enterOnScreen';
import './reveal.css';
import './about.css';

/* One CV for each language of the page. */
const CV = {en: '/cv/Linh-Vu-CV-EN.pdf', vi: '/cv/Linh-Vu-CV-VN.pdf'};

function Entry({name, role, years, children}) {
  return <article className="about-entry">
    {name && <h3>{name}</h3>}
    <div className="about-entry-row"><p className="about-entry-role">{role}</p><p className="about-entry-years">{years}</p></div>
    <p>{children}</p>
  </article>;
}

/* Figma frame 1165:15769, at /about. */
export default function AboutPage() {
  const {language, text, setLanguage} = useLanguage();
  const {nav, about} = text;
  const textRef = useRef(null);
  const lenisRef = usePortfolioScroll(false);
  const goTo = section => {
    const id = section === 'about' ? 'top' : section;
    const target = document.getElementById(id);
    if (!target) { window.location.assign(`/#${id}`); return; }   // on the home page
    lenisRef.current?.scrollTo(target, {immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches});
  };
  // What is on the screen at first waits for the title, as in the Hero. The rest comes in when it is scrolled to.
  useEffect(() => {
    const parts = [...textRef.current.children];
    parts.forEach(part => part.classList.toggle('is-first', part.getBoundingClientRect().top < window.innerHeight));
    const timer = setTimeout(() => parts.forEach(part => part.classList.remove('is-first')), 5000);
    const stop = enterOnScreen(parts, '8%');
    return () => { clearTimeout(timer); stop(); };
  }, []);
  return <><main id="top" className="about-page">
    <header className="about-bar">
      <a className="about-logo" href="/" aria-label={nav.home}>L</a>
      <nav aria-label={nav.label}>
        <a href="/about" aria-current="page">{nav.about}</a>
        <a className="glass-link" href="/#work"><GlassLink>{nav.work}</GlassLink></a>
        <a className="glass-link" href="/#process"><GlassLink>{nav.process}</GlassLink></a>
      </nav>
      <div className="about-language" role="group" aria-label={text.language}>
        <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
        <span aria-hidden="true">/</span>
        <button type="button" lang="vi" aria-label="Tiếng Việt" aria-pressed={language === 'vi'} onClick={() => setLanguage('vi')}>VN</button>
      </div>
      <a className="about-contact glass-link" href="#contact" onClick={event => { event.preventDefault(); goTo('contact'); }}><GlassLink>{nav.contact}</GlassLink></a>
    </header>
    <div className="about-main">
      <div ref={textRef} className="about-text">
        <section className="about-intro">
          <p className="about-label">({nav.about})</p>
          {/* In capitals here and not by the stylesheet: glassText.js draws the letters as they are written. */}
          <h1 className="is-soft-in" aria-label={about.intro}><SoftText key={language} text={about.intro.toLocaleUpperCase(language)}/></h1>
          <a className="about-cv" href={CV[language]} download>{about.cv}</a>
        </section>
        <section>
          <h2 className="about-label">({about.experience})</h2>
          {about.jobs.map(({name, role, years, detail}) => <Entry key={name} name={name} role={role} years={years}>{detail}</Entry>)}
        </section>
        <section>
          <h2 className="about-label">({about.skills})</h2>
          <div className="about-skills">{about.skillLines.map(line => <p key={line}>{line}</p>)}</div>
        </section>
        <section>
          <h2 className="about-label">({about.education})</h2>
          <div className="about-schools">
            {about.schools.map(({name, years, detail}) => <Entry key={name} role={name} years={years}>{detail}</Entry>)}
          </div>
        </section>
      </div>
      <img className="about-collage" src="/media/about-collage.webp" width="1240" height="1030" alt={about.collage} draggable="false"/>
    </div>
  </main>
  <SiteFooter onAction={goTo} ownCube/></>;
}
