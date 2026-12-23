import React, {useEffect, useRef, useState} from 'react';
import './footer.css';

const EMAIL = 'hi.linggvu@gmail.com';

/* Figma frame 1125:12528. The rules draw outwards from the middle, then the name fades in;
   it plays each time the name comes into view. */
export default function SiteFooter({onAction}) {
  const signRef = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.3) setDrawn(true);
      else if (!entry.isIntersecting) setDrawn(false);
    }, {threshold: [0, 0.3]});
    observer.observe(signRef.current);
    return () => observer.disconnect();
  }, []);

  return <footer id="contact" className="viewport site-footer" aria-label="Contact">
    <div className="site-footer-marks" aria-hidden="true"/>
    <div className="site-footer-main">
      <div className="site-footer-pitch">
        <h2>Let’s work together</h2>
        <a className="site-footer-start" href={`mailto:${EMAIL}`}>Start a project<img src="/figma/footer-arrow.svg" width="22" height="22" alt=""/></a>
      </div>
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
    <div ref={signRef} className={`site-footer-sign${drawn ? ' is-drawn' : ''}`}>
      <div className="site-footer-name" role="img" aria-label="Lingg Vu">
        <img src="/figma/footer-lingg.svg" width="920" height="241" alt=""/>
        <img src="/figma/hero-vu.svg" width="410" height="234" alt=""/>
      </div>
    </div>
  </footer>;
}
