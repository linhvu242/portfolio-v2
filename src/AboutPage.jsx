import React from 'react';
import GlassLink from './GlassLink';
import {SoftText} from './SoftTitle';
import {useLanguage} from './i18n';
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
  return <main id="top" className="about-page">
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
      <a className="about-contact glass-link" href="/#contact"><GlassLink>{nav.contact}</GlassLink></a>
    </header>
    <div className="about-main">
      <div className="about-text">
        <section className="about-intro">
          <p className="about-label">({nav.about})</p>
          <h1 className="is-soft-in" aria-label={about.intro}><SoftText key={language} text={about.intro}/></h1>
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
  </main>;
}
