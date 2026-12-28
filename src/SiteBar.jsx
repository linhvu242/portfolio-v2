import React from 'react';
import GlassLink from './GlassLink';
import LanguageSwitch from './LanguageSwitch';
import SiteMenu from './SiteMenu';
import {useLanguage} from './i18n';
import useCompact from './useCompact';
import './about.css';

/* The header of every page but the home page, inside an .about-page. `current`: the page of the menu the visitor is on, if any.
   `back`: a page that leads back to one place shows the way there, {href, label}, beside the language;
   on a phone the language is in the menu. */
export default function SiteBar({current, onGo, back}) {
  const {nav} = useLanguage().text;
  const compact = useCompact();
  return <header className={`about-bar${back ? ' is-back' : ''}`}>
    <a className="about-logo" href="/" aria-label={nav.home}>
      <svg viewBox="0 0 13 19.914" fill="currentColor" aria-hidden="true"><path d="M0 19.9136V0H4.25238V13.898C4.25238 14.5203 4.42524 14.9352 4.73639 15.2463C5.04754 15.5575 5.46241 15.6958 6.08471 15.6958H12.9992V19.9136H0Z"/><path d="M8.4019 1.6792C8.4019 0.814899 9.05877 0.158027 9.92307 0.158027H11.4788C12.3431 0.158027 13 0.814899 13 1.6792V3.3041C13 4.1684 12.3431 4.82528 11.4788 4.82528H9.92307C9.05877 4.82528 8.4019 4.1684 8.4019 3.3041V1.6792Z"/></svg>
    </a>
    {back ? <>
      {!compact && <LanguageSwitch className="about-language"/>}
      <a data-text="menu" className="about-back glass-link" href={back.href}><GlassLink>
        <svg viewBox="0 0 9.333 9.075" fill="currentColor" aria-hidden="true"><path d="M2.233 5.121 5.362 8.25 4.537 9.075 0 4.537 4.537 0 5.362.825 2.233 3.954H9.333V5.121Z"/></svg>{back.label}
      </GlassLink></a>
      {compact && <SiteMenu onGo={onGo} current={current}/>}
    </> : compact ? <SiteMenu onGo={onGo} current={current}/> : <>
      <nav aria-label={nav.label}>
        {current === 'about' ? <a data-text="menu" href="/about" aria-current="page">{nav.about}</a>
          : <a data-text="menu" className="glass-link" href="/about"><GlassLink>{nav.about}</GlassLink></a>}
        <a data-text="menu" className="glass-link" href="/#work"><GlassLink>{nav.work}</GlassLink></a>
        <a data-text="menu" className="glass-link" href="/#process"><GlassLink>{nav.process}</GlassLink></a>
      </nav>
      <LanguageSwitch className="about-language"/>
      <a data-text="menu" className="about-contact glass-link" href="#contact" onClick={event => { event.preventDefault(); onGo('contact'); }}><GlassLink>{nav.contact}</GlassLink></a>
    </>}
  </header>;
}
