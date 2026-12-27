import React, {useEffect, useRef, useState} from 'react';
import SiteBar from './SiteBar';
import SiteFooter from './SiteFooter';
import {SoftText} from './SoftTitle';
import {projects} from './WorkSelection';
import {CASES, FACTS, SECTIONS, SUMMARY, caseAddress} from './caseStudies';
import {CASE_TEXT} from './caseText';
import {useLanguage} from './i18n';
import usePortfolioScroll from './usePortfolioScroll';
import {enterOnScreen} from './enterOnScreen';
import {navigate} from './pageTransition';
import './reveal.css';
import './case.css';

/** What is written, or in gray what belongs there. */
function Words({children, ask, sample}) {
  return children || <span className="case-sample"><span className="case-sample-mark">{sample}</span> {ask}</span>;
}

/* A case study, at /work/<slug>. It is long, so its summary stands first, on the first screen; the full text follows with
   its contents beside it. */
export default function CasePage({index}) {
  const {language, text} = useLanguage();
  const words = CASE_TEXT[language], study = CASES[index], {facts, summary, sections} = study[language];
  const project = projects[index], after = (index + 1) % CASES.length;
  const mainRef = useRef(null), contentsRef = useRef(null);
  const lenisRef = usePortfolioScroll(false);
  const [reading, setReading] = useState(null);   // the section at the top of the screen

  const scrollTo = (id, offset = 0) => {
    const target = document.getElementById(id);
    lenisRef.current?.scrollTo(target, {offset, immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches});
    return target;
  };
  const goTo = section => {
    if (section === 'about') navigate('/about');
    else if (document.getElementById(section)) scrollTo(section);
    else navigate(`/#${section}`);   // on the home page
  };
  const jump = id => event => {
    event.preventDefault();
    scrollTo(id, -24).focus({preventScroll: true});
  };

  useEffect(() => enterOnScreen([...mainRef.current.querySelectorAll('.case-part')], '8%'), []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(({target, isIntersecting}) => {
      if (isIntersecting) setReading(target.id);
      else setReading(now => now === target.id ? null : now);
    }), {rootMargin: '-12% 0px -87% 0px'});
    mainRef.current.querySelectorAll('.case-section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // On a phone the contents are one line that is wider than the screen: it follows the text.
  useEffect(() => {
    const line = contentsRef.current, link = line.querySelector('[aria-current]');
    if (link) line.scrollTo({left: link.offsetLeft - (line.clientWidth - link.offsetWidth) / 2, behavior: 'smooth'});
  }, [reading]);

  return <><main ref={mainRef} id="top" className="about-page case-page">
    <SiteBar onGo={goTo}/>
    <header className="case-head case-part">
      <a className="case-back case-item" href="/#work"><span aria-hidden="true">←</span> {words.back}</a>
      <h1 className="case-title is-soft-in" aria-label={project.title}><SoftText text={project.title}/></h1>
      <div className="case-tags case-item">{project.tags.map(tag => <span key={tag}><span className="framed-words">{text.tags[tag] ?? tag}</span></span>)}</div>
    </header>

    <section id="summary" tabIndex={-1} className="case-summary case-part" aria-labelledby="summary-name">
      <div className="case-summary-head case-item">
        <h2 id="summary-name" className="about-label">({words.summary})</h2>
        <p className="about-label">{words.time}</p>
      </div>
      <dl className="case-points">
        {SUMMARY.map(id => <div key={id} className="case-item">
          <dt>{words.points[id]}</dt>
          <dd><Words ask={words.ask.points[id]} sample={words.sample}>{summary[id]}</Words></dd>
        </div>)}
      </dl>
      <a className="case-read case-item" href={`#${SECTIONS[0]}`} onClick={jump(SECTIONS[0])}><span className="framed-words">{words.read} <span aria-hidden="true">↓</span></span></a>
    </section>

    <figure className="case-cover case-part"><img className="case-item" src={project.image} width={project.width} height={project.height} alt={project.title} draggable="false"/></figure>

    <dl className="case-facts case-part">
      {FACTS.map(id => <div key={id} className="case-item">
        <dt className="about-label">{words.facts[id]}</dt>
        <dd><Words ask={words.ask.facts[id]} sample={words.sample}>{facts[id]}</Words></dd>
      </div>)}
    </dl>

    <div className="case-body">
      <nav ref={contentsRef} className="case-contents" aria-label={words.contents}>
        <a href="#summary" onClick={jump('summary')}>{words.summary}</a>
        {SECTIONS.map(id => <a key={id} href={`#${id}`} aria-current={reading === id ? 'true' : undefined} onClick={jump(id)}>{words.sections[id]}</a>)}
      </nav>
      <div className="case-text">
        {SECTIONS.map(id => {
          const paragraphs = sections[id] ?? [], pictures = study.pictures[id] ?? [];
          return <section key={id} id={id} tabIndex={-1} className="case-section case-part">
            <h2 className="case-item">{words.sections[id]}</h2>
            {paragraphs.length ? paragraphs.map((paragraph, i) => <p key={i} className="case-item">{paragraph}</p>)
              : <p className="case-item"><Words ask={words.ask.sections[id]} sample={words.sample}/></p>}
            {pictures.map(({src, width, height, alt}) => <img key={src} className="case-item" src={src} width={width} height={height} alt={alt[language]} loading="lazy" draggable="false"/>)}
            {id === 'design' && !pictures.length && <div className="case-frame case-item"><span className="case-sample"><span className="case-sample-mark">{words.sample}</span> {words.picture}</span></div>}
          </section>;
        })}
      </div>
    </div>

    <a className="case-next case-part" href={caseAddress(after)}>
      <span className="about-label case-item">({words.next})</span>
      <span className="case-next-name case-item">{projects[after].title} <span aria-hidden="true">→</span></span>
    </a>
  </main>
  <SiteFooter onAction={goTo}/></>;
}
