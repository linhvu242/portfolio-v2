import React, {Suspense, lazy, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {attachFall} from './footerFall';
import {SoftWordmark} from './SoftTitle';
import GlassLink from './GlassLink';
import LiveTime from './LiveTime';
import {useLanguage} from './i18n';
import './footer.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));
const CUBE = 3;   // the step of the Process section that ends in the cube

const EMAIL = 'Hi.linhvu@gmail.com';
const LINKEDIN = '';   // the address of the profile; until it is known the name stands there without a link
const LINKS = ['about', 'work', 'process'];

/* The contact has a little less than half of the page. Where that is too narrow for the size of the panel, it gets smaller
   (--most) and never wraps. */
function fitContact(contact) {
  const lines = [...contact.querySelectorAll('[data-text=footer-contact]')];
  contact.style.removeProperty('--most');
  const {width, paddingLeft, paddingRight} = getComputedStyle(contact);
  const room = parseFloat(width) - parseFloat(paddingLeft) - parseFloat(paddingRight), wide = Math.max(...lines.map(line => line.offsetWidth));
  if (wide > room) contact.style.setProperty('--most', `${(parseFloat(getComputedStyle(lines[0]).fontSize) * room / wide - .1).toFixed(2)}px`);
}

/* Figma frame 1212:17303. Nothing shows until the cube has fallen in; then the content comes in like
   that of the Hero. The rules draw outwards from the middle and the name follows, once they are on screen.
   `ownCube` is for a page without the Process section, where the cube falls from: it lies in the footer already.
   `direct` is for one that ends without letting go of it: the content does not wait. */
export default function SiteFooter({onAction, direct = false, ownCube = direct}) {
  const {text} = useLanguage();
  const footerRef = useRef(null);
  const contactRef = useRef(null);
  const slotRef = useRef(null);
  const signRef = useRef(null);
  const [landed, setLanded] = useState(false);
  const [signSeen, setSignSeen] = useState(false);
  const [near, setNear] = useState(false);       // the cube is only made when the footer is about to be reached
  const [glassFailed, setGlassFailed] = useState(false);

  useLayoutEffect(() => {
    const contact = contactRef.current, fit = () => fitContact(contact);
    fit();
    const observer = new ResizeObserver(fit);   // the window, or another font or size
    [contact, ...contact.children].forEach(part => observer.observe(part));
    return () => observer.disconnect();
  }, []);
  useEffect(() => attachFall({
    footer: footerRef.current, slot: slotRef.current, direct,
    onLand: () => setLanded(true), onLeave: () => setLanded(false)
  }), [direct]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.3) setSignSeen(true);
      else if (!entry.isIntersecting) setSignSeen(false);
    }, {threshold: [0, 0.3]});
    observer.observe(signRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ownCube) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, {rootMargin: '100% 0px'});
    observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, [ownCube]);

  return <footer ref={footerRef} id="contact" className={`viewport site-footer${ownCube ? ' has-own-cube' : ''}${landed ? ' is-landed' : ''}`} aria-label={text.sections.contact}>
    <div className="site-footer-marks" aria-hidden="true"/>
    <div className="site-footer-main">
      <nav className="site-footer-links" aria-label={text.sections.footer}>
        {LINKS.map(id => <button key={id} type="button" className="glass-link" onClick={() => onAction(id)}>
          <span data-text="footer-menu"><GlassLink>{text.footerNav[id]}</GlassLink></span>
          <svg className="site-footer-arrow" viewBox="0 0 46.773 45.818" aria-hidden="true"><path d="M23.864 45.818 18.591 40.591 32.432 26.75H0V19.068H32.432L18.591 5.25 23.864 0 46.773 22.909Z"/></svg>
        </button>)}
      </nav>
      <div className="site-footer-side">
        <address ref={contactRef} className="site-footer-contact">
          <p data-text="footer-label">{text.contactLabel}</p>
          <a data-text="footer-contact" className="glass-link" href="tel:+84369286896"><GlassLink>+84 369286896</GlassLink></a>
          <a data-text="footer-contact" className="glass-link" href={`mailto:${EMAIL}`}><GlassLink>{EMAIL}</GlassLink></a>
          {LINKEDIN ? <a data-text="footer-contact" className="glass-link" href={LINKEDIN} target="_blank" rel="noreferrer"><GlassLink>LinkedIn</GlassLink></a>
            : <span data-text="footer-contact">LinkedIn</span>}
        </address>
        <div ref={slotRef} className="site-footer-slot" aria-hidden="true">
          {ownCube && <div className="site-footer-cube">
            {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={CUBE} onFail={() => setGlassFailed(true)}/></Suspense>}
          </div>}
        </div>
      </div>
    </div>
    <div ref={signRef} className={`site-footer-sign${landed && signSeen ? ' is-drawn is-soft-in' : ''}`}>
      <div className="site-footer-name" role="img" aria-label="Lingg Vu">
        <SoftWordmark name="lingg"/>
        <SoftWordmark name="vu" first={5}/>
      </div>
    </div>
    <div className="site-footer-bar">
      <p data-text="footer-note">{text.credit}</p>
      <p data-text="footer-note">{text.rights}</p>
      <p data-text="footer-time"><LiveTime/></p>
      <button type="button" data-text="footer-top" className="glass-link" onClick={() => onAction('top')}><GlassLink>{text.footerNav.top}</GlassLink></button>
    </div>
  </footer>;
}
