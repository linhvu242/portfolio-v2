import React, {useEffect, useRef, useState} from 'react';
import CaseWireframe from './CaseWireframe';
import SiteBar from './SiteBar';
import SiteFooter from './SiteFooter';
import {SoftText} from './SoftTitle';
import {projects} from './WorkSelection';
import {CASES, caseAddress} from './caseStudies';
import {CASE_TEXT, sampleOf} from './caseText';
import {useLanguage} from './i18n';
import usePortfolioScroll from './usePortfolioScroll';
import {enterOnScreen} from './enterOnScreen';
import {navigate} from './pageTransition';
import './reveal.css';
import './case.css';

/** Text in which **words** stand out. */
const rich = text => text.split('**').map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part);

/* A picture, or a video that plays without sound while it is on the screen. */
function Media({media: {src, video, width, height, framed}, alt = '', caption}) {
  const ref = useRef(null);
  useEffect(() => {
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([{isIntersecting, target}]) => { if (isIntersecting) target.play().catch(() => {}); else target.pause(); });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [video]);
  const shape = {width, height, style: {aspectRatio: `${width} / ${height}`}};
  return <figure className="case-media case-item">
    <div className={framed ? 'case-frame' : undefined}>
      {video ? <video ref={ref} src={video} poster={src} {...shape} muted loop playsInline controls={window.matchMedia('(prefers-reduced-motion: reduce)').matches} preload="metadata" aria-label={alt || caption}/>
        : <img src={src} {...shape} alt={alt || caption} loading="lazy" draggable="false"/>}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

function Block({block, media, sample}) {
  const {id, h, sub, p, list, quote, small, label, numbers, note, wireframe} = block, place = id && {id, tabIndex: -1, 'data-stop': ''};
  if (label) return <p className="case-label case-decision case-item">{label}</p>;
  if (h) return <h2 {...place} className="case-item">{h}</h2>;
  if (sub) return <h3 {...place} className="case-item">{sub}</h3>;
  if (quote) return <blockquote {...place} className="case-quote case-item">{quote}</blockquote>;
  if (small) return <p className="case-quote is-small case-item">{small}</p>;
  if (list) return <ul>{list.map(line => <li key={line} className="case-item">{rich(line)}</li>)}</ul>;
  if (numbers) return <div className="case-item">
    <dl className="case-numbers">{numbers.map(([value, name]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <p className="case-note">{note}</p>
  </div>;
  if (wireframe) return <div className="case-item"><CaseWireframe {...wireframe}/></div>;
  if (block.media) return <Media media={media[block.media]} alt={block.alt} caption={block.caption}/>;
  return <p className="case-item"><Words sample={sample}>{p}</Words></p>;
}

/** What is written, or in gray what belongs there. */
const Words = ({sample, children}) => sample ? <span className="case-sample"><span>{sample}</span> {children}</span> : rich(children);

/* A case study, at /work/<slug>, after Figma frame 1323:56. It is long, so its summary stands before the text, and the
   contents stay beside it. */
export default function CasePage({index}) {
  const {language} = useLanguage();
  const words = CASE_TEXT[language], {name, content} = CASES[index], page = content?.[language] ?? sampleOf(language);
  const project = projects[index], cover = content?.MEDIA.cover ?? {src: project.image, width: project.width, height: project.height};
  const sample = page.sample && words.sample, after = (index + 1) % CASES.length;
  const mainRef = useRef(null), contentsRef = useRef(null);
  const lenisRef = usePortfolioScroll(false);
  const [reading, setReading] = useState('summary');   // the last place of the contents that has gone by the top of the screen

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
    scrollTo(id, -72).focus({preventScroll: true});
  };

  useEffect(() => enterOnScreen([...mainRef.current.querySelectorAll('.case-part, .case-text .case-item')], '8%'), [language]);
  useEffect(() => {
    const look = () => {
      const passed = [...mainRef.current.querySelectorAll('[data-stop]')].filter(stop => stop.getBoundingClientRect().top < window.innerHeight * .25);
      setReading(passed.at(-1)?.id ?? 'summary');
    };
    look();
    window.addEventListener('scroll', look, {passive: true});
    return () => window.removeEventListener('scroll', look);
  }, []);
  // The contents scroll by themselves where they are longer than the screen: sideways on a phone, down in a low window.
  useEffect(() => {
    const box = contentsRef.current, link = [...box.querySelectorAll('[aria-current]')].find(one => one.offsetWidth);
    if (link) box.scrollTo({left: link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2, top: link.offsetTop - (box.clientHeight - link.offsetHeight) / 2, behavior: 'smooth'});
  }, [reading, language]);

  const link = (id, children, className, current) => <a key={id + className} href={`#${id}`} className={className} aria-current={current ? 'true' : undefined} onClick={jump(id)}>{children}</a>;
  return <><main ref={mainRef} id="top" className="about-page case-page">
    <SiteBar onGo={goTo}/>
    <header className="case-head case-part">
      <a className="case-back case-item" href="/#work"><span aria-hidden="true">←</span> {words.back}</a>
      <div className="case-name">
        <p className="case-label case-item">Case study</p>
        <h1 className="case-title is-soft-in" aria-label={name}><SoftText text={name}/></h1>
      </div>
      {page.lead && <p className="case-lead case-item">{page.lead}</p>}
      <dl className="case-facts case-item">
        {page.facts.map(([fact, value]) => <div key={fact}><dt>{fact}</dt><dd><Words sample={sample}>{value}</Words></dd></div>)}
      </dl>
    </header>
    <figure className="case-cover case-part"><img className="case-item" src={cover.src} width={cover.width} height={cover.height} alt={page.cover ?? name} draggable="false"/></figure>

    <div className="case-body">
      <nav ref={contentsRef} className="case-contents" aria-label={words.contents}>
        <div>{link('summary', words.summary, 'case-group', reading === 'summary')}</div>
        {page.sections.map(({group, blocks}) => {
          const stops = blocks.filter(({id}) => id), here = stops.some(({id}) => id === reading);
          return <div key={group}>
            {link(stops[0].id, group, 'case-group', here)}
            {stops.map(({id, number, link: words}) => words && link(id, <>{number && <span>{number}</span>}{words}</>, 'case-stop', id === reading))}
          </div>;
        })}
      </nav>
      <div className="case-text">
        <section id="summary" tabIndex={-1} aria-labelledby="summary-name">
          <div className="case-summary-head case-item"><h2 id="summary-name" className="case-label">({words.summary})</h2><p>{words.time}</p></div>
          <dl className="case-points">
            {page.summary.map(([point, answer]) => <div key={point} className="case-item"><dt>{point}</dt><dd><Words sample={sample}>{answer}</Words></dd></div>)}
          </dl>
        </section>
        {page.sections.map(({label, rule, blocks}) => <section key={label} className={rule ? 'has-rule' : undefined}>
          <p className="case-label case-item">{label}</p>
          {blocks.map((block, i) => <Block key={i} block={block} media={content?.MEDIA} sample={sample}/>)}
        </section>)}
      </div>
    </div>

    <a className="case-next case-part" href={caseAddress(after)}>
      <span className="case-label case-item">({words.next})</span>
      <span className="case-next-name case-item">{CASES[after].name} <span aria-hidden="true">→</span></span>
    </a>
  </main>
  <SiteFooter onAction={goTo}/></>;
}
