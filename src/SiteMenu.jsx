import React, {useRef} from 'react';
import {createPortal} from 'react-dom';
import {useLanguage} from './i18n';
import './site-menu.css';

const LINKS = [['about', '/about'], ['work', '/#work'], ['process', '/#process'], ['contact', '/#contact']];

/* The menu behind a button of the header: a sheet over the whole screen of a phone, a panel in the corner of a larger one. `onGo` gets the id
   of the section or page that was chosen; `current` is the one the visitor is on. */
export default function SiteMenu({onGo, current, className = ''}) {
  const {language, text, setLanguage} = useLanguage();
  const {nav} = text;
  const sheetRef = useRef(null);
  const open = () => {
    sheetRef.current.showModal();
    sheetRef.current.focus();   // or the browser would mark the first button
  };
  const close = () => sheetRef.current.close();
  const choose = (event, id) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    close();
    onGo(id);
  };
  const speak = next => { setLanguage(next); close(); };

  return <>
    <button type="button" className={`site-menu-button ${className}`} aria-haspopup="dialog" aria-label={nav.menu} onClick={open}>
      <span className="site-menu-icon" aria-hidden="true"/>
    </button>
    {/* On <body>, so the clock of the Hero does not drive its movement. */}
    {createPortal(<dialog ref={sheetRef} className="site-menu" tabIndex={-1} aria-label={nav.menu} data-lenis-prevent
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="site-menu-bar">
        <svg viewBox="0 0 18 22" fill="currentColor" aria-hidden="true"><path d="M12.5 3.275v-3h3.689v3zM1.637 21.275V0h4.314v17.675h9.998v3.6z"/></svg>
        <button type="button" className="site-menu-button is-open" aria-label={text.close} onClick={close}><span className="site-menu-icon" aria-hidden="true"/></button>
      </div>
      <nav aria-label={nav.label}>
        {LINKS.map(([id, href]) => <a key={id} data-text="phone-menu" href={href} aria-current={id === current ? 'page' : undefined}
          onClick={event => choose(event, id)}>{nav[id]}</a>)}
      </nav>
      <div className="site-menu-language" role="group" aria-label={text.language}>
        <button data-text="phone-menu" type="button" lang="en" aria-pressed={language === 'en'} onClick={() => speak('en')}>English</button>
        <button data-text="phone-menu" type="button" lang="vi" aria-pressed={language === 'vi'} onClick={() => speak('vi')}>Tiếng Việt</button>
      </div>
    </dialog>, document.body)}
  </>;
}
