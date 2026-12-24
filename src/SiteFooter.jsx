import React, {Suspense, lazy, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {attachFall} from './footerFall';
import {SoftText, SoftWordmark} from './SoftTitle';
import GlassLink from './GlassLink';
import {useLanguage} from './i18n';
import {isCompact} from './useCompact';
import './footer.css';

const ProcessGlass = lazy(() => import('./ProcessGlass'));
const CUBE = 3;   // the step of the Process section that ends in the cube

const CUBE_ROOM = 150;   // px, the least the cube gets between the title and the contact

const EMAIL = 'Hi.linhvu@gmail.com';

/* The title and the contact stand side by side at the size of the panel, with the cube between them. Where the window is
   too narrow for that, both get smaller together (--most) and never wrap; on a phone they stand under each other. */
function fitContact(main, slot) {
  const title = main.querySelector('h2'), contact = main.querySelector('.site-footer-contact'), links = [...contact.querySelectorAll('a')];
  main.style.removeProperty('--most');
  main.style.removeProperty('--cube-shift');
  const {paddingLeft, paddingRight, columnGap} = getComputedStyle(main);
  const gap = parseFloat(columnGap), room = main.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const parts = [[title], links].map(texts => ({
    size: parseFloat(getComputedStyle(texts[0]).fontSize), wide: Math.max(...texts.map(text => text.getBoundingClientRect().width))
  }));
  const shown = isCompact() ? parts.slice(1) : parts;
  const free = isCompact() ? room : room - 2 * gap - Math.max(CUBE_ROOM, window.innerWidth * .11);
  if (shown.reduce((sum, {wide}) => sum + wide, 0) > free) {
    // The larger one gives way first, should they have been given different sizes.
    const [small, large] = shown.length > 1 ? [...shown].sort((a, b) => a.size - b.size) : [null, shown[0]];
    let most = (free - (small?.wide ?? 0)) / large.wide * large.size;
    if (small && most < small.size) most = free / (small.wide / small.size + large.wide / large.size);
    main.style.setProperty('--most', `${(most - .1).toFixed(2)}px`);
  }
  if (isCompact()) return;
  // The cube stays in the middle of the page as far as the texts leave it there.
  const most = contact.offsetLeft - gap - slot.offsetWidth - slot.offsetLeft;
  main.style.setProperty('--cube-shift', `${Math.max(0, Math.min(most, (main.clientWidth - slot.offsetWidth) / 2 - slot.offsetLeft)).toFixed(1)}px`);
}

/* Figma frame 1125:12528. Nothing shows until the cube has fallen in; then the content comes in like
   that of the Hero. The rules draw outwards from the middle and the name follows, once they are on screen.
   `ownCube` is for a page without the Process section, where the cube falls from: it lies in the footer already. */
export default function SiteFooter({onAction, ownCube = false}) {
  const {text} = useLanguage();
  const footerRef = useRef(null);
  const mainRef = useRef(null);
  const slotRef = useRef(null);
  const signRef = useRef(null);
  const [landed, setLanded] = useState(false);
  const [signSeen, setSignSeen] = useState(false);
  const [near, setNear] = useState(false);       // the cube is only made when the footer is about to be reached
  const [glassFailed, setGlassFailed] = useState(false);

  useLayoutEffect(() => {
    const main = mainRef.current, fit = () => fitContact(main, slotRef.current);
    fit();
    const observer = new ResizeObserver(fit);   // the window, or another font or size
    [main, ...main.querySelectorAll('h2,.site-footer-contact a')].forEach(part => observer.observe(part));
    return () => observer.disconnect();
  }, []);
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
    <div ref={mainRef} className="site-footer-main">
      <div className="site-footer-pitch">
        <h2 data-text="footer-title" className={landed ? 'is-soft-in' : undefined} aria-label={text.pitch}><SoftText key={text.pitch} text={text.pitch}/></h2>
        <a data-text="footer-start" className="site-footer-start glass-link" href={`mailto:${EMAIL}`}><span className="glass-line">{text.start}</span><img src="/figma/footer-arrow.svg" width="22" height="22" alt=""/></a>
      </div>
      <div ref={slotRef} className="site-footer-slot" aria-hidden="true">
        {ownCube && <div className="site-footer-cube">
          {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={CUBE} onFail={() => setGlassFailed(true)}/></Suspense>}
        </div>}
      </div>
      <address className="site-footer-contact">
        <p data-text="footer-label">{text.contactLabel}</p>
        <a data-text="footer-contact" className="glass-link" href="tel:+84369286896"><GlassLink>+84 369286896</GlassLink></a>
        <a data-text="footer-contact" className="glass-link" href={`mailto:${EMAIL}`}><GlassLink>{EMAIL}</GlassLink></a>
      </address>
    </div>
    <div className="site-footer-bar">
      <nav aria-label={text.sections.footer}>
        <button data-text="footer-menu" className="glass-link" onClick={() => onAction('about')}><GlassLink>{text.footerNav.about}</GlassLink></button>
        <button data-text="footer-menu" className="glass-link" onClick={() => onAction('work')}><GlassLink>{text.footerNav.work}</GlassLink></button>
        <button data-text="footer-menu" className="glass-link" onClick={() => onAction('process')}><GlassLink>{text.footerNav.process}</GlassLink></button>
      </nav>
      <div>
        <p data-text="footer-note">{text.credit}</p>
        <p data-text="footer-note">{text.rights}</p>
        <button data-text="footer-menu" className="glass-link" onClick={() => onAction('top')}><GlassLink>{text.footerNav.top}</GlassLink></button>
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
