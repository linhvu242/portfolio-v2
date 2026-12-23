import React, {useEffect, useRef, useState} from 'react';
import {attachFall} from './footerFall';
import {SoftText, SoftWordmark} from './SoftTitle';
import './footer.css';

const EMAIL = 'Hi.linhvu@gmail.com';

/* Figma frame 1125:12528. Nothing shows until the cube has fallen in; then the content comes in like
   that of the Hero. The rules draw outwards from the middle and the name follows, once they are on screen. */
export default function SiteFooter({onAction}) {
  const footerRef = useRef(null);
  const slotRef = useRef(null);
  const signRef = useRef(null);
  const [landed, setLanded] = useState(false);
  const [signSeen, setSignSeen] = useState(false);

  useEffect(() => attachFall({
    footer: footerRef.current, slot: slotRef.current,
    onLand: () => setLanded(true), onLeave: () => setLanded(false)
  }), []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.3) setSignSeen(true);
      else if (!entry.isIntersecting) setSignSeen(false);
    }, {threshold: [0, 0.3]});
    observer.observe(signRef.current);
    return () => observer.disconnect();
  }, []);

  return <footer ref={footerRef} id="contact" className={`viewport site-footer${landed ? ' is-landed' : ''}`} aria-label="Contact">
    <div className="site-footer-marks" aria-hidden="true"/>
    <div className="site-footer-main">
      <div className="site-footer-pitch">
        <h2 className={landed ? 'is-soft-in' : undefined} aria-label="Let’s work together"><SoftText text="Let’s work together"/></h2>
        <a className="site-footer-start" href={`mailto:${EMAIL}`}>Start a project<img src="/figma/footer-arrow.svg" width="22" height="22" alt=""/></a>
      </div>
      <div ref={slotRef} className="site-footer-slot" aria-hidden="true"/>
      <address className="site-footer-contact">
        <small>(Contact)</small>
        <a href="tel:+84369286896">+84 369286896</a>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </address>
    </div>
    <div className="site-footer-bar">
      <nav aria-label="Footer">
        <button onClick={() => onAction('about')}>About</button>
        <button onClick={() => onAction('work')}>Work</button>
        <button onClick={() => onAction('process')}>Process</button>
      </nav>
      <div>
        <span>Design by Linggvu</span>
        <span>All rights reserved 2026</span>
        <button onClick={() => onAction('top')}>Back to top</button>
      </div>
    </div>
    <div ref={signRef} className={`site-footer-sign${landed && signSeen ? ' is-drawn is-soft-in' : ''}`}>
      <div className="site-footer-name" role="img" aria-label="Lingg Vu">
        <SoftWordmark name="lingg"/>
        <SoftWordmark name="vu" first={5}/>
      </div>
    </div>
  </footer>;
}
