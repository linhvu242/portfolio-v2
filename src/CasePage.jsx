import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import CaseWireframe from './CaseWireframe';
import SiteBar from './SiteBar';
import SiteFooter from './SiteFooter';
import {SoftText} from './SoftTitle';
import {projects} from './WorkSelection';
import {CASES, caseAddress} from './caseStudies';
import {CASE_TEXT, sampleOf} from './caseText';
import {useLanguage} from './i18n';
import useCompact from './useCompact';
import usePortfolioScroll from './usePortfolioScroll';
import {navigate} from './pageTransition';
import './reveal.css';
import './case.css';

/** Text in which **words** stand out. */
const rich = text => text.split('**').map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part);

/* A picture, or a video that plays without sound while it is on the screen. */
function Media({media: {src, srcSet, small, video, smallVideo, width, height, framed}, alt = '', caption}) {
  const ref = useRef(null), [compact] = useState(() => window.innerWidth < 960);
  useEffect(() => {
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([{isIntersecting, target}]) => { if (isIntersecting) target.play().catch(() => {}); else target.pause(); });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [video]);
  const shape = {width, height, style: {aspectRatio: `${width} / ${height}`}};
  return <figure className="case-media">
    <div className={framed ? 'case-frame' : undefined}>
      {video ? <video ref={ref} src={compact ? smallVideo : video} poster={compact ? small : src} {...shape} muted loop playsInline controls={window.matchMedia('(prefers-reduced-motion: reduce)').matches} preload="metadata" aria-label={alt || caption}/>
        : <img src={src} srcSet={srcSet} sizes="(max-width: 959px) calc(100vw - 32px), 70vw" {...shape} alt={alt || caption} loading="lazy" draggable="false"/>}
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

/* The button that stays on the screen, and the summary that opens over the page: a few sentences for each section, beside its
   number and name, which lead there. First the page is read: a soft light breathes around the screen (.case-aura), in time with the cube
   on the button. A second press opens it at once, and from the second time on it is quicker. The button makes way for the end
   of the page. */
function Summary({words, sections, texts, sample, endRef, lenisRef, onJump}) {
  const [state, setState] = useState('closed'), [away, setAway] = useState(false), [read, setRead] = useState(false);   // closed, reading or open
  const buttonRef = useRef(null), popupRef = useRef(null), listRef = useRef(null), quickRef = useRef(false), jumpRef = useRef(null);
  const close = () => setState('closed');
  const press = () => {
    setRead(true);
    setState(state === 'reading' || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'open' : 'reading');
  };
  useEffect(() => {
    const observer = new IntersectionObserver(([{isIntersecting}]) => {
      setAway(isIntersecting);
      if (isIntersecting) setState(now => now === 'reading' ? 'closed' : now);
    }, {rootMargin: '99999px 0px 0px'});   // also when it has gone by
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    // The cube turns faster while it reads. Its pace is changed rather than its animation, which would jump.
    const cube = buttonRef.current.querySelector('.case-cube i').getAnimations()[0];
    cube?.updatePlaybackRate(state === 'reading' ? 4.5 : 1);
    if (state !== 'reading') return undefined;
    const timer = setTimeout(() => setState('open'), quickRef.current ? 1500 : 2700);
    quickRef.current = true;
    return () => clearTimeout(timer);
  }, [state]);
  useEffect(() => {
    if (state === 'closed') return undefined;
    const escape = event => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [state]);
  useEffect(() => {
    if (state !== 'open') return undefined;
    // The page behind stands still: no scroll, no videos, nothing to reach with the keyboard.
    const root = document.getElementById('root'), lenis = lenisRef.current;
    const videos = [...root.querySelectorAll('video')].filter(video => !video.paused);
    videos.forEach(video => video.pause());
    lenis?.stop();
    root.inert = true;
    listRef.current.scrollTop = 0;
    const focus = setTimeout(() => popupRef.current?.focus({preventScroll: true}), 60);   // it cannot take the focus before it is visible
    return () => {
      clearTimeout(focus);
      root.inert = false;
      lenis?.start();
      videos.forEach(video => video.play().catch(() => {}));
      const jump = jumpRef.current;
      jumpRef.current = null;
      if (jump) jump(); else buttonRef.current?.focus({preventScroll: true});
    };
  }, [state]);
  return <>
    <div className={`case-summary is-${state}${read ? ' is-read' : ''}${away ? ' is-away' : ''}`}>
      <button ref={buttonRef} type="button" className="case-summary-button" aria-haspopup="dialog" aria-busy={state === 'reading'} onClick={press}>
        <span className="case-rim" aria-hidden="true"><i/></span>
        <span className="case-cube" aria-hidden="true"><i/></span>{words.summarize}
      </button>
    </div>
    {createPortal(<>
      <div className={`case-aura is-${state}`} aria-hidden="true"><i/><i/></div>
      <div className={`case-popup is-${state}`} onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div ref={popupRef} className="case-popup-card" role="dialog" aria-modal="true" aria-labelledby="case-popup-name" tabIndex={-1}>
          <header><h2 id="case-popup-name">{words.summary}</h2>
            <button type="button" aria-label={words.close} onClick={close}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5"/></svg></button></header>
          <div ref={listRef} className="case-popup-list" data-lenis-prevent="">
            {sections.map(({group, label, blocks}, i) => {
              const {id} = blocks.find(block => block.id);
              return <section key={group} style={{'--i': i}}>
                <h3><a href={`#${id}`} onClick={event => { event.preventDefault(); jumpRef.current = () => onJump(id); close(); }}>{label.includes(group) ? label : `${label} ${group}`}<span aria-hidden="true">→</span></a></h3>
                <p><Words sample={sample}>{texts[i]}</Words></p>
              </section>;
            })}
          </div>
        </div>
      </div>
    </>, document.body)}
  </>;
}

/* A case study, at /work/<slug>, after Figma frame 1323:56. It is long, so its contents stay beside the
   text, and its summary is a button away. */
export default function CasePage({index}) {
  const {language} = useLanguage();
  const words = CASE_TEXT[language], {name, content} = CASES[index], page = content?.[language] ?? sampleOf(language);
  const project = projects[index], cover = content?.MEDIA.cover ?? {src: project.image, width: project.width, height: project.height};
  const sample = page.sample && words.sample, after = (index + 1) % CASES.length;
  const mainRef = useRef(null), contentsRef = useRef(null), endRef = useRef(null);
  const lenisRef = usePortfolioScroll(false), compact = useCompact();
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
  const visit = id => scrollTo(id, -72).focus({preventScroll: true});
  const jump = id => event => {
    event.preventDefault();
    visit(id);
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
  // Two of the facts stand under two words of the menu, wherever those are in this window and language: Platform under Work, Time under Process.
  useLayoutEffect(() => {
    if (sample) return undefined;
    const main = mainRef.current, facts = main.querySelector('.case-facts');
    const align = () => {
      const from = facts.getBoundingClientRect().left;
      for (const [name, link] of [['--work', '/#work'], ['--process', '/#process']]) {
        const word = main.querySelector(`.about-bar nav a[href="${link}"]`);
        if (word) facts.style.setProperty(name, `${word.getBoundingClientRect().left - from}px`); else facts.style.removeProperty(name);
      }
    };
    align();
    const observer = new ResizeObserver(align), bar = main.querySelector('.about-bar'), menu = bar.querySelector('nav');
    observer.observe(bar);
    if (menu) observer.observe(menu);   // its words get wider with the language and once the font is there
    return () => observer.disconnect();
  }, [language, sample, compact]);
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
      <dl className={`case-facts case-item${sample ? '' : ' is-under-menu'}`}>
        {page.facts.map(([fact, value]) => <div key={fact}><dt>{fact}</dt><dd><Words sample={sample}>{value}</Words></dd></div>)}
      </dl>
    </header>
    <figure className="case-cover"><img className="case-item" src={cover.src} srcSet={cover.srcSet} sizes="(max-width: 959px) 155vw, 100vw" width={cover.width} height={cover.height} alt={page.cover ?? name} draggable="false"/></figure>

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
    <Summary words={words} sections={page.sections} texts={page.summary} sample={sample} endRef={endRef} lenisRef={lenisRef} onJump={visit}/>
  </main>
  <SiteFooter onAction={goTo}/></>;
}
