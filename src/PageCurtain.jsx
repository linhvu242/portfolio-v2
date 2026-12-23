import React, {useEffect, useRef} from 'react';
import {attachCurtain} from './pageTransition';
import {useLanguage} from './i18n';
import './page-curtain.css';

// ?man=sang tries the light one, as in the video this follows.
const LIGHT = new URLSearchParams(window.location.search).get('man') === 'sang';

/* The curtain between two pages, see pageTransition.js. */
export default function PageCurtain() {
  const {text: {nav}} = useLanguage();
  const ref = useRef(null), names = useRef(nav);
  names.current = nav;
  useEffect(() => attachCurtain(ref.current, ({pathname, hash}) =>
    pathname === '/' ? names.current[hash.slice(1)] ?? names.current.home : names.current.about), []);
  return <div ref={ref} className={`page-curtain${LIGHT ? ' is-light' : ''}`} hidden aria-hidden="true">
    <div className="page-curtain-inside"><span className="page-curtain-name"/></div>
    <div className="page-curtain-edge"/>
  </div>;
}
