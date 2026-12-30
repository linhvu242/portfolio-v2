import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import CasePhone from './CasePhone';
import CaseSections from './CaseSections';
import CaseWireframe from './CaseWireframe';
import SiteBar from './SiteBar';
import SiteFooter from './SiteFooter';
import {SoftText} from './SoftTitle';
import {projects} from './WorkSelection';
import {CASES, wayBack} from './caseStudies';
import {CASE_TEXT, sampleOf} from './caseText';
import {useLanguage} from './i18n';
import usePortfolioScroll from './usePortfolioScroll';
import {navigate} from './pageTransition';
import './reveal.css';
import './case.css';
import './research.css';

/** Text in which **words** stand out; **[words](address)** also lead to another website. */
const rich = text => text.split('**').map((part, i) => {
  if (i % 2 === 0) return part;
  const [, name, href] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
  return <strong key={i}>{href ? <a className="case-more" href={href} target="_blank" rel="noreferrer">{name}</a> : part}</strong>;
});

/* A picture, or a video that plays without sound while it is on the screen. */
function Media({media: {src, srcSet, small, video, smallVideo, width, height, framed, phone}, alt = '', caption, aside}) {
  const ref = useRef(null), [compact] = useState(() => window.innerWidth < 960);
  useEffect(() => {
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(([{isIntersecting, target}]) => { if (isIntersecting) target.play().catch(() => {}); else target.pause(); });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [video]);
  const shape = {width, height, style: {aspectRatio: `${width} / ${height}`}};
  const film = video && <video key={video} ref={ref} src={compact ? smallVideo : video} poster={compact ? small : src} {...shape} muted loop playsInline controls={window.matchMedia('(prefers-reduced-motion: reduce)').matches} preload="metadata" aria-label={alt || caption}/>;
  return <figure className="case-media">
    <div className={framed ? `case-frame${phone ? ' is-phone' : ''}` : undefined}>
      {aside}
      {phone ? <CasePhone address={phone}>{film}</CasePhone> : film || <img src={src} srcSet={srcSet} sizes="(max-width: 959px) calc(100vw - 32px), 70vw" {...shape} alt={alt || caption} loading="lazy" draggable="false"/>}
    </div>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/* A picture of a website, with a numbered frame around each thing that is said of it below: green for what works, red for what does
   not. `marks`: [left, top, right, bottom] in the pixels of the picture; `good` and `bad`: a text for each mark, the good ones first. */
function Shot({src, width, height, marks, alt, good = [], bad = [], words}) {
  const tone = i => i < good.length ? 'is-good' : 'is-bad';
  const notes = (name, texts, from) => texts.length > 0 && <div className={tone(from)}>
    <p className="case-shot-tone">{name}</p>
    <ol>{texts.map((text, i) => <li key={text}><b>{from + i + 1}</b><span>{rich(text)}</span></li>)}</ol>
  </div>;
  return <figure className="case-media case-shot">
    <div className="case-shot-picture"><img src={src} width={width} height={height} alt={alt} loading="lazy" draggable="false"/>
      {marks.map(([left, top, right, bottom], i) => <i key={i} className={tone(i)} aria-hidden="true" style={{left: `${left / width * 100}%`, top: `${top / height * 100}%`, width: `${(right - left) / width * 100}%`, height: `${(bottom - top) / height * 100}%`}}><b>{i + 1}</b></i>)}</div>
    <figcaption>{notes(words.good, good, 0)}{notes(words.bad, bad, good.length)}</figcaption>
  </figure>;
}

/* One recording at a time, behind tabs in the form of those of the wireframe, with what to look for beside it. */
function Tabs({tabs, title, media}) {
  const [on, setOn] = useState(0), {media: name, alt, notes} = tabs[on];
  return <div className="case-wf case-tabs" role="group" aria-label={title}>
    <div className="wf-ways">{tabs.map((tab, i) => <button key={tab.name} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{tab.name}</button>)}</div>
    <Media media={media[name]} alt={alt} aside={
      <ul className="case-tabs-notes" aria-live="polite">{notes.map(([what, why]) => <li key={what}><strong>{what}</strong><span>{rich(why)}</span></li>)}</ul>}/>
  </div>;
}

function Block({block, media, sample, words}) {
  const {id, h, sub, p, list, quote, small, label, numbers, note, wireframe, shot, more, href, tabs} = block, place = id && {id, tabIndex: -1, 'data-stop': ''};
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
  if (more) return <p>{block.before}<a className="case-more" href={href} {...(/^https?:/.test(href) ? {target: '_blank', rel: 'noreferrer'} : {})}>{more}</a></p>;
  if (shot) return <Shot {...shot} {...block} words={words}/>;
  if (tabs) return <Tabs tabs={tabs} title={block.title} media={media}/>;
  if (wireframe) return <div><CaseWireframe {...wireframe}/></div>;
  if (block.media) return <Media media={media[block.media]} alt={block.alt} caption={block.caption}/>;
  return <p {...place}><Words sample={sample}>{p}</Words></p>;
}

/** What is written, or in gray what belongs there. */
const Words = ({sample, children}) => sample ? <span className="case-sample"><span>{sample}</span> {children}</span> : rich(children);

/* The button that stays on the screen, and the summary that opens over the page: a few sentences for each section, beside its
   number and name, which lead there. First the page is read: a soft light breathes around the screen (.case-aura), in time with the cube
   on the button. A second press opens it at once, and from the second time on it is quicker. The button makes way for the end
   of the page, and for a phone, which fills the height of the screen. */
function Summary({words, sections, texts, sample, endRef, lenisRef, onJump}) {
  const [state, setState] = useState('closed'), [away, setAway] = useState(false), [read, setRead] = useState(false), [covering, setCovering] = useState(false);   // closed, reading or open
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
    const phone = document.querySelector('.case-phone');
    if (!phone) return undefined;
    const observer = new IntersectionObserver(([{isIntersecting}]) => setCovering(isIntersecting), {threshold: .6});
    observer.observe(phone);
    return () => observer.disconnect();
  }, [sections]);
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
    <div className={`case-summary is-${state}${read ? ' is-read' : ''}${away || covering && state === 'closed' ? ' is-away' : ''}`}>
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
                <h3><a href={`#${id}`} onClick={event => { event.preventDefault(); jumpRef.current = () => onJump(id); close(); }}>{label.includes(group) ? label : `${label} ${group}`}</a></h3>
                {Array.isArray(texts[i]) ? <ul>{texts[i].map(point => <li key={point}><Words sample={sample}>{point}</Words></li>)}</ul>
                  : <p><Words sample={sample}>{texts[i]}</Words></p>}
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
export default function CasePage({index = -1, study}) {
  const {language} = useLanguage();
  const words = CASE_TEXT[language], {content} = study ?? CASES[index], page = content?.[language] ?? sampleOf(language), name = page.title ?? CASES[index].name;
  const project = projects[index], cover = study ? null : content?.MEDIA.cover ?? {src: project.image, width: project.width, height: project.height};
  const sample = page.sample && words.sample;
  const mainRef = useRef(null), contentsRef = useRef(null), sectionsRef = useRef(null), endRef = useRef(null);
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
  /** The height of what stays at the top of the screen. */
  const pinned = () => mainRef.current.querySelector('.about-bar').offsetHeight + sectionsRef.current.offsetHeight;
  const visit = id => scrollTo(id, -pinned() - 60).focus({preventScroll: true});
  const jump = id => event => {
    event.preventDefault();
    visit(id);
  };

  useEffect(() => {
    const look = () => {
      const {top, height} = mainRef.current.querySelector('.case-text').getBoundingClientRect(), start = pinned();
      sectionsRef.current.style.setProperty('--read', Math.min(1, Math.max(0, (start - top) / (height - window.innerHeight + start))));
      const line = Math.max(window.innerHeight * .25, pinned() + 80);
      const passed = [...mainRef.current.querySelectorAll('[data-stop]')].filter(stop => stop.getBoundingClientRect().top < line);
      setReading((passed.at(-1) ?? mainRef.current.querySelector('[data-stop]')).id);
    };
    look();
    window.addEventListener('scroll', look, {passive: true});
    return () => window.removeEventListener('scroll', look);
  }, []);
  // An address with a #section opens there, below what stays at the top of the screen.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.matches('[data-stop]')) lenisRef.current.scrollTo(target, {offset: -pinned() - 60, immediate: true});
  }, []);
  // The contents scroll by themselves in a window too low for them.
  useEffect(() => {
    const box = contentsRef.current, link = [...box.querySelectorAll('[aria-current]')].find(one => one.offsetWidth);
    if (link) box.scrollTo({top: link.offsetTop - (box.clientHeight - link.offsetHeight) / 2, behavior: 'smooth'});
  }, [reading, language]);

  const link = (id, children, className, current) => <a key={id + className} href={`#${id}`} className={className} aria-current={current ? 'true' : undefined} onClick={jump(id)}>{children}</a>;
  return <><main ref={mainRef} id="top" className="about-page case-page">
    <SiteBar onGo={goTo} back={study ? {href: wayBack(study), label: words.goBack} : {href: '/#work', label: words.back}}/>
    <header className={`case-head${page.breaks ? ' is-tall' : ''}`}>
      <div className="case-name">
        <p className="case-label case-item">{study ? words.study : 'Case study'}</p>
        <h1 className="case-title is-soft-in" aria-label={name}><SoftText text={name} breaks={page.breaks}/></h1>
      </div>
      {page.lead && <p className="case-lead case-item">{page.lead}</p>}
      {page.facts && <dl className="case-facts case-item">
        {page.facts.map(([fact, value]) => <div key={fact}><dt>{fact}</dt><dd><Words sample={sample}>{value}</Words></dd></div>)}
      </dl>}
    </header>
    {cover && <figure className="case-cover"><img className="case-item" src={cover.src} srcSet={cover.srcSet} sizes="(max-width: 959px) 155vw, 95vw" width={cover.width} height={cover.height} style={{objectPosition: cover.position}} alt={page.cover ?? name} draggable="false"/></figure>}

    <div className="case-body">
      <CaseSections boxRef={sectionsRef} label={words.contents} closeLabel={words.close} onJump={visit}
        sections={page.sections.map(({group, blocks}) => ({name: group, id: blocks.find(({id}) => id).id}))}
        at={Math.max(0, page.sections.findIndex(({blocks}) => blocks.some(({id}) => id && id === reading)))}/>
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
          {blocks.map((block, i) => <Block key={i} block={block} media={content?.MEDIA} sample={sample} words={words}/>)}
        </section>)}
      </div>
    </div>

    <div ref={endRef}/>
    {page.summary && <Summary words={words} sections={page.sections} texts={page.summary} sample={sample} endRef={endRef} lenisRef={lenisRef} onJump={visit}/>}
  </main>
  <SiteFooter onAction={goTo}/></>;
}
