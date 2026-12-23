import React, {useEffect, useRef} from 'react';
import {attachCurtain} from './pageTransition';
import './page-curtain.css';

/* The curtain between two pages, see pageTransition.js. */
export default function PageCurtain() {
  const ref = useRef(null);
  useEffect(() => attachCurtain(ref.current), []);
  return <div ref={ref} className="page-curtain" hidden aria-hidden="true"/>;
}
