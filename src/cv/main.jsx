import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {CV} from './content';
import portrait from './portrait.jpg';
import callIcon from './call.svg';
import emailIcon from './email.svg';
import webIcon from './web.svg';
import linkedinIcon from './linkedin.png';
import './cv.css';

const PORTFOLIO_LINK = false;   // "Portfolio" at the top left; hidden until the portfolio is finished
const STORAGE_KEY = 'portfolio-language';   // the same choice as on the portfolio, see i18n.jsx

/* /cv?lang=vi opens in Vietnamese for everyone; without it, in the language chosen on the portfolio, else English. */
function firstLanguage() {
  const asked = new URLSearchParams(window.location.search).get('lang');
  if (CV[asked]) return asked;
  try { return localStorage.getItem(STORAGE_KEY) === 'vi' ? 'vi' : 'en'; } catch (error) { return 'en'; }
}

/** **bold** and [words](address) in a line of content.js. */
function Rich({children}) {
  return children.split(/(\*\*.+?\*\*|\[.+?\]\(.+?\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[(.+?)\]\((.+?)\)$/);
    return link ? <a key={i} className="cv-link" href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a> : part;
  });
}

const Points = ({items}) => <ul>{items.map(item => <li key={item}><Rich>{item}</Rich></li>)}</ul>;

/** An address that breaks after a slash and nowhere else. */
const Address = ({children}) => children.split(/(?<=[^/]\/)(?=[^/])/).map((part, i) => <React.Fragment key={i}>{i > 0 && <wbr/>}{part}</React.Fragment>);

function Contact({phone, email, portfolio, linkedin}) {
  const line = (icon, name, href, words, web) => <li>
    <img src={icon} alt={name}/>
    <a className={web ? 'cv-web' : undefined} href={href} {...(web && {target: '_blank', rel: 'noreferrer'})}>{words}</a>
  </li>;
  return <ul className="cv-contact">
    {line(callIcon, 'Phone', `tel:${phone.replace(/[^+\d]/g, '')}`, phone)}
    {line(emailIcon, 'Email', `mailto:${email}`, email)}
    {line(webIcon, 'Portfolio', portfolio, <Address>{portfolio}</Address>, true)}
    {line(linkedinIcon, 'LinkedIn', linkedin, <Address>{linkedin}</Address>, true)}
  </ul>;
}

function Sheet({cv}) {
  return <main className="cv-sheet">
    <div className="cv-main">
      <header className="cv-intro">
        <h1>{cv.name}</h1>
        <p className="cv-headline">{cv.headline}</p>
        <p className="cv-summary">{cv.summary}</p>
      </header>
      <section className="cv-experience">
        <h2>{cv.experience}</h2>
        {cv.jobs.map(job => <article key={job.company}>
          <h3>{job.company}</h3>
          <p className="cv-role"><span>{job.role}</span> <span>{job.years}</span></p>
          <p className="cv-about">{job.about}</p>
          <Points items={job.points}/>
        </article>)}
      </section>
    </div>
    <div className="cv-side">
      <section className="cv-person">
        <img className="cv-portrait" src={portrait} alt={cv.ui.portrait}/>
        <Contact {...cv.contact}/>
      </section>
      <section className="cv-skills">
        <h2>{cv.skills}</h2>
        <Points items={cv.skillList}/>
        <h2>{cv.tools}</h2>
        <Points items={cv.toolList}/>
      </section>
      <section className="cv-education">
        <h2>{cv.education}</h2>
        {cv.schools.map(school => <article key={school.name}>
          <h3>{school.name}</h3>
          <p>{school.years}</p>
          <Points items={school.points}/>
        </article>)}
      </section>
    </div>
  </main>;
}

function Page() {
  const [language, setLanguage] = useState(firstLanguage);
  const cv = CV[language];
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = cv.pageTitle;
  }, [language, cv]);
  const choose = id => {
    setLanguage(id);
    try { localStorage.setItem(STORAGE_KEY, id); } catch (error) { /* storage unavailable */ }
    window.history.replaceState(null, '', `${window.location.pathname}?lang=${id}`);   // the address can be sent on as it is
  };
  const choice = (id, name, label) => <button type="button" lang={id} aria-label={name} aria-pressed={language === id} onClick={() => choose(id)}>{label}</button>;
  return <>
    <nav className="cv-bar">
      {PORTFOLIO_LINK && <a href="/">{cv.ui.home}</a>}
      <div className="cv-language" role="group" aria-label={cv.ui.language}>{choice('en', 'English', 'EN')}<span aria-hidden="true">/</span>{choice('vi', 'Tiếng Việt', 'VN')}</div>
      <a className="cv-download" href={`/cv/${cv.pdf}`} download>{cv.ui.download}</a>
    </nav>
    <Sheet cv={cv}/>
  </>;
}

createRoot(document.getElementById('root')).render(<Page/>);
