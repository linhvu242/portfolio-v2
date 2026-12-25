import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {attachFall} from './footerFall';
import {SoftText, SoftWordmark} from './SoftTitle';
import GlassLink from './GlassLink';
import LiveTime from './LiveTime';
import {useLanguage} from './i18n';
import './footer.css';

const EMAIL = 'Hi.linhvu@gmail.com';
const LINKS = ['about', 'work', 'process'];

/* The lines of the slogan, and those of the contact, never wrap. Where the column is too narrow for the size of the
   panel, they get smaller together (--most). `behind` is what the last line shares its row with: the button, on a desktop. */
function fitLines(box, behind = 0) {
  const lines = [...box.querySelectorAll('[data-fit]')];
  box.style.removeProperty('--most');
  const {width, paddingLeft, paddingRight} = getComputedStyle(box);
  const room = parseFloat(width) - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const part = Math.min(...lines.map((line, i) => (i === lines.length - 1 ? room - behind : room) / line.offsetWidth));
  if (part < 1) box.style.setProperty('--most', `${(parseFloat(getComputedStyle(lines[0]).fontSize) * part - .1).toFixed(2)}px`);
}

/* Where the last line of the slogan ends, for the button that stands behind it. And its lines, for those of the contact, which stand
   level with them on a desktop. */
function placeBeside(slogan, contact) {
  const {offsetWidth, offsetHeight} = slogan.lastElementChild;
  slogan.parentElement.style.setProperty('--last', `${offsetWidth}px`);
  slogan.parentElement.style.setProperty('--row', `${offsetHeight}px`);
  contact.style.setProperty('--row', `${offsetHeight}px`);
  contact.style.setProperty('--rows', slogan.children.length);
  contact.style.setProperty('--slogan', getComputedStyle(slogan).fontSize);
}

/* The width that the button takes behind the last line, with the space before it. On a phone it stands under the slogan. */
function widthBehind(slogan) {
  const touch = slogan.nextElementSibling;
  if (getComputedStyle(touch).position !== 'absolute') return 0;
  return touch.offsetWidth + parseFloat(getComputedStyle(touch).marginLeft);
}

/* Figma frame 1212:17303. The content comes in like that of the Hero, as soon as the footer comes up. The rules are
   drawn and the name follows once they are on screen. */
export default function SiteFooter({onAction}) {
  const {text} = useLanguage();
  const footerRef = useRef(null);
  const sloganRef = useRef(null);
  const contactRef = useRef(null);
  const signRef = useRef(null);
  const [landed, setLanded] = useState(false);
  const [signSeen, setSignSeen] = useState(false);

  useLayoutEffect(() => {
    const slogan = sloganRef.current, contact = contactRef.current, boxes = [slogan, contact];
    const fit = () => { fitLines(slogan, widthBehind(slogan)); fitLines(contact); placeBeside(slogan, contact); };
    fit();
    const observer = new ResizeObserver(fit);   // the window, or another font or size
    boxes.forEach(box => [box, ...box.children].forEach(part => observer.observe(part)));
    return () => observer.disconnect();
  }, [text]);   // another language has lines of its own
  useEffect(() => attachFall({
    footer: footerRef.current, direct: true,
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

  return <footer ref={footerRef} id="contact" className={`viewport site-footer${landed ? ' is-landed' : ''}`} aria-label={text.sections.contact}>
    <div className="site-footer-middle" aria-hidden="true"/>
    <div className="site-footer-main">
      <div className="site-footer-lead">
        <div className="site-footer-top">
          <span className="site-footer-mark" aria-hidden="true"/>
          <nav aria-label={text.sections.footer}>
            {LINKS.map(id => <button key={id} type="button" data-text="footer-nav" className="glass-link" onClick={() => onAction(id)}><GlassLink>{text.footerNav[id]}</GlassLink></button>)}
          </nav>
        </div>
        <div className="site-footer-call">
          <h2 ref={sloganRef} data-text="footer-slogan" className={`site-footer-slogan${landed ? ' is-soft-in' : ''}`} aria-label={text.sloganSpoken}>
            {text.slogan.map((line, i) => <span key={line} data-fit><SoftText text={line} first={5 * i}/></span>)}
          </h2>
          <div className="site-footer-touch"><a data-text="footer-button" href={`mailto:${EMAIL}`}>
            <span className="framed-words">{text.touch}<svg viewBox="0 0 10 10" fill="currentColor" aria-hidden="true"><path d="M8.336 2.84 1.176 10 0 8.824l7.16-7.16H.849V0H10v9.151H8.336z"/></svg></span>
          </a></div>
        </div>
      </div>
      <div className="site-footer-side">
        <div className="site-footer-top">
          <span className="site-footer-mark" aria-hidden="true"/>
          <button type="button" data-text="footer-top" className="glass-link" onClick={() => onAction('top')}><GlassLink>{text.footerNav.top}</GlassLink></button>
        </div>
        <address ref={contactRef} className="site-footer-contact">
          <p data-text="footer-label">{text.contactLabel}</p>
          <a data-text="footer-contact" data-fit className="glass-link" href={`mailto:${EMAIL}`}><GlassLink>{EMAIL}</GlassLink></a>
          <a data-text="footer-contact" data-fit className="glass-link" href="tel:+84369286896"><GlassLink>+84 369286896</GlassLink></a>
        </address>
      </div>
    </div>
    <div ref={signRef} className={`site-footer-sign${landed && signSeen ? ' is-drawn is-soft-in' : ''}`}>
      <div className="site-footer-name" role="img" aria-label="Lingg Vu">
        <SoftWordmark name="lingg"/>
        <SoftWordmark name="vu" first={5}/>
      </div>
    </div>
    <div className="site-footer-bar">
      <p data-text="footer-note">{text.rights}</p>
      <p data-text="footer-time"><LiveTime/></p>
      <p data-text="footer-note">{text.credit}</p>
    </div>
  </footer>;
}
