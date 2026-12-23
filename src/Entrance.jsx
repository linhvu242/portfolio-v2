import React, {useEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';
import {enter} from './entrance';
import {useLanguage} from './i18n';
import './entrance.css';

const LEAVE = 900;   // ms, as long as the fade in entrance.css

/* See entrance.js. The whole screen is one button. It stays over the page until it has faded, so that the press
   that opens the page does not also reach what lies under it. */
export default function Entrance({leaving}) {
  const {text} = useLanguage();
  const [gone, setGone] = useState(false);
  const button = useRef(null);
  useEffect(() => button.current?.focus({preventScroll: true}), []);
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => setGone(true), LEAVE);
    return () => clearTimeout(timer);
  }, [leaving]);
  if (gone) return null;
  return <button ref={button} type="button" className={`entrance is-soft-in${leaving ? ' is-leaving' : ''}`} onClick={enter}
    aria-label={`${text.enter}, ${text.withSound}`} data-lenis-prevent>
    <span className="entrance-title"><SoftText key={text.enter} text={text.enter}/></span>
    <span className="entrance-note" aria-hidden="true">
      {text.withSound}
      <svg width="24" height="8" viewBox="0 0 24 8"><path d="M-12 6.5c2.2 0 3.8-5 6-5s3.8 5 6 5 3.8-5 6-5 3.8 5 6 5 3.8-5 6-5 3.8 5 6 5"/></svg>
    </span>
  </button>;
}
