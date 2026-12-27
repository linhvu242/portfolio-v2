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
import {navigate} from './pageTransition';
import {readingLight} from './readingLight';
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
  return <figure className="case-media">
    <div className={framed ? 'case-frame' : undefined}>
      {video ? <video ref={ref} src={video} poster={src} {...shape} muted loop playsInline controls={window.matchMedia('(prefers-reduced-motion: reduce)').matches} preload="metadata" aria-label={alt || caption}/>
        : <img src={src} {...shape} alt={alt || caption} loading="lazy" draggable="false"/>}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

function Block({block, media, sample}) {
  const {id, h, sub, p, list, quote, small, label, numbers, note, wireframe} = block, place = id && {id, tabIndex: -1, 'data-stop': ''};
  if (label) return <p className="case-label case-decision">{label}</p>;
  if (h) return <h2 {...place}>{h}</h2>;
  if (sub) return <h3 {...place}>{sub}</h3>;
  if (quote) return <blockquote {...place} className="case-quote">{quote}</blockquote>;
  if (small) return <p className="case-quote is-small">{small}</p>;
  if (list) return <ul>{list.map(line => <li key={line} className={line.startsWith('**') ? 'is-key' : undefined}>{rich(line)}</li>)}</ul>;
  if (numbers) return <div>
    <dl className="case-numbers">{numbers.map(([value, name]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <p className="case-note">{note}</p>
  </div>;
  if (wireframe) return <div><CaseWireframe {...wireframe}/></div>;
  if (block.media) return <Media media={media[block.media]} alt={block.alt} caption={block.caption}/>;
  return <p><Words sample={sample}>{p}</Words></p>;
}

/** What is written, or in gray what belongs there. */
const Words = ({sample, children}) => sample ? <span className="case-sample"><span>{sample}</span> {children}</span> : rich(children);

/* The button that stays on the screen, and the summary that opens above it, once a light has read the page (readingLight.js):
   a second press opens it at once, and from the second time on the light is quicker. It makes way for the end of the page. */
function Summary({words, points, sample, endRef}) {
  const [state, setState] = useState('closed'), [away, setAway] = useState(false), open = state === 'open';   // or 'reading'
  const boxRef = useRef(null), buttonRef = useRef(null), readRef = useRef(false), stopRef = useRef(null);
  const show = next => {
    // Once the summary is open the light goes out by itself.
    if (next !== 'open') stopRef.current?.();
    setState(next);
  };
  const press = () => {
    if (state === 'reading') stopRef.current?.();
    if (state !== 'closed') { setState(open ? 'closed' : 'open'); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setState('open'); return; }
    stopRef.current?.();
    setState('reading');
    stopRef.current = readingLight(buttonRef.current, readRef.current ? 1.2 : 2.1, () => setState('open'));
    readRef.current = true;
  };
  useEffect(() => () => stopRef.current?.(), []);
  useEffect(() => {
    const observer = new IntersectionObserver(([{isIntersecting}]) => {
      setAway(isIntersecting);
      if (isIntersecting) show('closed');
    }, {rootMargin: '99999px 0px 0px'});   // also when it has gone by
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (state === 'closed') return undefined;
    const outside = event => { if (open && !boxRef.current.contains(event.target)) show('closed'); };
    const escape = event => { if (event.key === 'Escape') { show('closed'); buttonRef.current.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('blur', leave);   // a click in the wireframe, which is a page of its own
    function leave() { if (document.activeElement?.tagName === 'IFRAME') show('closed'); }
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('blur', leave);
    };
  }, [state]);
  return <div ref={boxRef} className={`case-summary is-${state}${away ? ' is-away' : ''}`}>
    <dl id="case-summary" className="case-points" role="region" aria-label={words.summary} data-lenis-prevent="">
      {points.map(([point, answer], i) => <div key={point} style={{'--i': i}}><dt>{point}</dt><dd><Words sample={sample}>{answer}</Words></dd></div>)}
    </dl>
    <button ref={buttonRef} type="button" className="case-summary-button" aria-expanded={open} aria-busy={state === 'reading'} aria-controls="case-summary" onClick={press}>
      <img src="/work/summary-cube.webp" width="20" height="22" alt="" draggable="false"/><span>{words.summarize}</span>
    </button>
  </div>;
}

/* A case study, at /work/<slug>, after Figma frame 1323:56. It is long, so its contents stay beside the
   text, and its summary is a button away. */
export default function CasePage({index}) {
  const {language} = useLanguage();
  const words = CASE_TEXT[language], {name, content} = CASES[index], page = content?.[language] ?? sampleOf(language);
  const project = projects[index], cover = content?.MEDIA.cover ?? {src: project.image, width: project.width, height: project.height};
  const sample = page.sample && words.sample, after = (index + 1) % CASES.length;
  const mainRef = useRef(null), contentsRef = useRef(null), endRef = useRef(null);
  const lenisRef = usePortfolioScroll(false);
  const [reading, setReading] = useState(null);   // the last place of the contents that has gone by the top of the screen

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

  useEffect(() => {
    const look = () => {
      const passed = [...mainRef.current.querySelectorAll('[data-stop]')].filter(stop => stop.getBoundingClientRect().top < window.innerHeight * .25);
      setReading((passed.at(-1) ?? mainRef.current.querySelector('[data-stop]')).id);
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
    <header className="case-head">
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
    <figure className="case-cover"><img className="case-item" src={cover.src} width={cover.width} height={cover.height} alt={page.cover ?? name} draggable="false"/></figure>

    <div className="case-body">
      <nav ref={contentsRef} className="case-contents" aria-label={words.contents}>
        {page.sections.map(({group, blocks}) => {
          const stops = blocks.filter(({id}) => id), here = stops.some(({id}) => id === reading);
          return <div key={group}>
            {link(stops[0].id, group, 'case-group', here)}
            {stops.map(({id, number, link: words}) => words && link(id, <>{number && <span>{number}</span>}{words}</>, 'case-stop', id === reading))}
          </div>;
        })}
      </nav>
      <div className="case-text">
        {page.sections.map(({label, rule, blocks}) => <section key={label} className={rule ? 'has-rule' : undefined}>
          <p className="case-label">{label}</p>
          {blocks.map((block, i) => <Block key={i} block={block} media={content?.MEDIA} sample={sample}/>)}
        </section>)}
      </div>
    </div>

    <a ref={endRef} className="case-next" href={caseAddress(after)}>
      <span className="case-label">({words.next})</span>
      <span className="case-next-name">{CASES[after].name} <span aria-hidden="true">→</span></span>
    </a>
    <Summary words={words} points={page.summary} sample={sample} endRef={endRef}/>
  </main>
  <SiteFooter onAction={goTo}/></>;
}
