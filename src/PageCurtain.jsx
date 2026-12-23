import React, {useEffect, useRef} from 'react';
import {attachCurtain} from './pageTransition';
import {useLanguage} from './i18n';
import './page-curtain.css';

/* The curtain between two pages, see pageTransition.js. */
export default function PageCurtain() {
  const {text: {nav}} = useLanguage();
  const ref = useRef(null), names = useRef(nav);
  names.current = nav;
  useEffect(() => attachCurtain(ref.current, ({pathname, hash}) =>
    pathname === '/' ? names.current[hash.slice(1)] ?? names.current.home : names.current.about), []);
  return <div ref={ref} className="page-curtain" hidden aria-hidden="true">
    <div className="page-curtain-inside"><span className="page-curtain-name"/></div>
  </div>;
}
