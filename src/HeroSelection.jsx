import React, {useEffect, useRef, useState} from 'react';
import {SoftWordmark} from './SoftTitle';
import * as THREE from 'three';
import textLayers from './figma-text.json';
import '@fontsource-variable/arimo';
import '@fontsource-variable/google-sans-flex';
import GlassLens from './GlassLens';
import GlassSettingsPanel from './GlassSettingsPanel';
import {useLanguage} from './i18n';
import {isCompact} from './useCompact';
import SiteMenu from './SiteMenu';
import './hero.css';
import './glass-hover.css';
import {TEXTS} from './typeSettings';


const LIQUID_GLASS_IMAGE = '/media/hero-glass-cube.webp';

/* WebGL lens: refracts the text under the glass. The static image below is the
   fallback (and the placeholder until the lens has rendered its first frame). */
export function LiquidGlassHero() {
  const [lensReady, setLensReady] = useState(false);
  const [lensFailed, setLensFailed] = useState(isCompact);   // the lens is drawn for the 1440 px artboard only
  return <>
    {!lensFailed && <GlassLens onReady={() => setLensReady(true)} onFail={() => setLensFailed(true)} />}
    {(!lensReady || lensFailed) && <LiquidGlassImage />}
    {!lensFailed && <GlassSettingsPanel />}
  </>;
}

function LiquidGlassImage() {
  const glassRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const glass = glassRef.current;
    const image = imageRef.current;
    if (!glass || !image) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastTime = 0;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const updatePointer = event => {
      target.x = (event.clientX / window.innerWidth - 0.5) * 2;
      target.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const resetPointer = () => {
      target.x = 0;
      target.y = 0;
    };

    const animate = time => {
      const delta = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
      lastTime = time;
      const damping = reducedMotion.matches ? 1 : 1 - Math.exp(-delta * 7);
      current.x += (target.x - current.x) * damping;
      current.y += (target.y - current.y) * damping;
      const floatY = reducedMotion.matches ? 0 : Math.sin(time * 0.00105) * 10;
      const breathing = reducedMotion.matches ? 1 : 1 + Math.sin(time * 0.00072) * 0.012;
      glass.style.setProperty('--glass-float-y', `${floatY.toFixed(2)}px`);
      glass.style.setProperty('--glass-scale', breathing.toFixed(4));
      glass.style.setProperty('--glass-rotate-x', `${(-current.y * 3.2).toFixed(2)}deg`);
      glass.style.setProperty('--glass-rotate-y', `${(current.x * 4.2).toFixed(2)}deg`);
      if (!reducedMotion.matches) {
        const turbulence = glass.querySelector('feTurbulence');
        if (turbulence && time - (glass._lastWobble || 0) > 80) {
          turbulence.setAttribute('seed', String(Math.floor(time / 180)));
          glass._lastWobble = time;
        }
      }
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', updatePointer, { passive: true });
    window.addEventListener('pointerleave', resetPointer, { passive: true });
    frame = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerleave', resetPointer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={glassRef} className="hero-liquid-glass hero-liquid-glass-interactive">
    <svg className="hero-liquid-filter" aria-hidden="true" width="0" height="0">
      <filter id="hero-liquid-wobble" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
    <img ref={imageRef} className="hero-liquid-glass-image" src={LIQUID_GLASS_IMAGE} alt="" draggable="false" />
  </div>;
}

const heroText = textLayers.filter(layer => layer.y < 900);
const LANGUAGE = '789:1232', INTRO = '789:1227';
const find = id => heroText.find(layer => layer.id === id);
/** The layer with the words of the chosen language. */
function translate(layer, language, words) {
  if (layer.id === LANGUAGE) {   // the language in use is the white one
    const [en, vn] = layer.segments;
    return language === 'vi' ? {...layer, segments:[{...en, fill:vn.fill}, {...vn, fill:en.fill}]} : layer;
  }
  if (!words) return layer;
  const text = layer.text.match(/^ */)[0] + words.text;   // the intro is set in by its leading spaces
  return {...layer, text, segments:[{...layer.segments[0], text}]};
}
const actionById = {
  '789:1219':'contact', '789:1229':'about', '789:1230':'work',
  '789:1231':'process', '789:1232':'language', '789:1246':'work'
};
const links = {'789:1219':'#contact','789:1230':'#work','789:1231':'#process','789:1246':'#work'};
const heroOrder = [
  '789:1274','789:1232','789:1219',
  '789:1224','789:1225','789:1234','789:1227','789:1247','789:1250','789:1246'
];

function getVietnamTime(language) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone:'Asia/Ho_Chi_Minh',
    hour:'numeric',
    minute:'2-digit',
    hourCycle:language === 'vi' ? 'h23' : 'h12'
  }).formatToParts(new Date());
  return {
    hour:parts.find(part => part.type === 'hour')?.value || '',
    minute:parts.find(part => part.type === 'minute')?.value || '',
    period:parts.find(part => part.type === 'dayPeriod')?.value || ''
  };
}

function LiveHeroTime() {
  const {language} = useLanguage();
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick(count => count + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const time = getVietnamTime(language);
  return <span className="hero-live-time" aria-label={`${time.hour} ${time.minute} ${time.period} GMT plus 7`}>
    <span>{time.hour}</span>
    <span className="hero-live-time-colon" aria-hidden="true">:</span>
    <span>{time.minute}{time.period} GMT+7</span>
  </span>;
}

function colorOf(fill) {
  if (!fill || fill.type !== 'SOLID') return '#fff';
  const {r,g,b} = fill.color;
  return `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${fill.opacity ?? 1})`;
}
function DisplayTitle({layer, compact}) {
  const isLingg = layer.id === '789:1224';
  const bounds = isLingg
    ? {left:15.94140625, top:71.634765625, width:928.40966796875, height:242.37890625}
    : {left:1006.35546875, top:76.76953125, width:410.1082458496094, height:234.416015625};
  if (compact) {
    delete bounds.left;
    delete bounds.top;
    bounds.width = `${bounds.width / (410.108 + 928.41 + 32) * 100}%`;   // side by side, with the gap between the words
    delete bounds.height;
  }
  // The image is not shown: the glass paints it into the page it refracts.
  const words = <>
    <img className="hero-title-svg hero-title-source" src={isLingg ? '/figma/hero-lingg.svg' : '/figma/hero-vu.svg'}
      alt="" draggable="false" style={compact ? undefined : bounds}/>
    <SoftWordmark name={isLingg ? 'lingg' : 'vu'} first={isLingg ? 0 : 5} className="hero-title-svg is-soft-in" style={compact ? undefined : bounds}/>
  </>;
  return compact ? <div className="hero-title-word" style={bounds}>{words}</div> : words;
}

const RIGHT_OF_AVAILABLE = 1440 - 928;   // ends just before the line at 944
/* The names of the texts for the panel of the type, see TEXTS in typeSettings.js. */
const NAMES = {'789:1227':'hero-intro','789:1234':'hero-mark','789:1247':'hero-time','789:1250':'hero-available','789:1246':'hero-scroll',
  '789:1229':'menu','789:1230':'menu','789:1231':'menu','789:1232':'menu','789:1219':'menu'};
const MENU = ['789:1229','789:1230','789:1231'];

/* The largest size at which the intro of `length` letters fits into `room`. A letter is about half as wide as it is high,
   the box 915 wide, the first line set in by 409 and the last one half empty. All in px of the drawing. */
function fittingSize(length, room) {
  const a = 1.25*length*.5/915, b = 1.25*(409/915 + .5);
  return (Math.sqrt(b*b + 4*a*Math.max(0, room)) - b)/(2*a);
}

function HeroText({layer, height, onAction, textMode='block', compact=false, inRow=false}) {
  const bottom = ['789:1247','789:1250','789:1246'].includes(layer.id);
  const action = actionById[layer.id];
  const isIntro = layer.id === INTRO;
  const isLogo = layer.id === '789:1274';
  // A style of type.css. The logo is a mark and keeps its own font.
  const text = TEXTS[NAMES[layer.id]];
  const kind = compact && text?.phone || text?.style;
  const own = text?.size ?? kind;   // the size alone can differ, see type.css
  // The drawing sets its lines at 1. The sizes and line heights in use are those of type.css, on the same spot.
  const fit = isIntro && !compact ? fittingSize(layer.text.trim().length, height-431).toFixed(2) : 0;
  const size = isIntro ? `min(var(--text-${own}), ${fit}px)`   // stays clear of the bottom row on a short window
    : isLogo ? `${layer.size}px` : `var(--text-${own})`;
  const line = isIntro ? 'var(--lines-section)' : isLogo ? 1 : `var(--lines-${kind})`;
  // The intro hangs from its first line; the others keep the middle of their line, whatever the size.
  const drop = isIntro ? `(${line} - 1)*${size}/2` : `${line}*${size}/2 - ${layer.size/2}px`;
  // Another tag chosen in the panel brings its own size (--tag-size), and keeps the place.
  const place = drop.replaceAll(`var(--text-${own})`, `var(--tag-size,var(--text-${own}))`).replaceAll(`var(--lines-${kind})`, `var(--tag-lines,var(--lines-${kind}))`);
  const isLiveTime = layer.id === '789:1247';
  const isRight = ['789:1219','789:1246'].includes(layer.id);   // these end at the right margin, whatever the size
  const isMenu = ['789:1219','789:1229','789:1230','789:1231','789:1232'].includes(layer.id);
  const type = isLogo ? {fontFamily:'"Arimo Variable", Arial, sans-serif', fontWeight:500}
    : {fontFamily:`var(--font-${kind})`, fontWeight:`var(--weight-${kind})`, letterSpacing:`var(--track-${kind})`, '--type-style':kind, '--own-size':`var(--text-${kind})`};
  const leading = layer.text.match(/^ +/)?.[0].length || 0;
  const color = colorOf(layer.segments[0]?.fill[0]);
  // On a phone the stylesheet places and sizes the text.
  const style = compact ? {...type, color, opacity:layer.opacity} : {
    ...(inRow ? {position:'static'} : isRight ? {right:24} : bottom && !isLiveTime ? {right:RIGHT_OF_AVAILABLE} : {left:layer.x}), top:`calc(${layer.y + (bottom ? height-900 : 0)}px - (${place}))`,
    width:bottom || isRight || inRow ? 'max-content' : layer.w, minHeight:isIntro ? undefined : layer.h,
    ...type, fontSize:size, lineHeight:line, '--most':isIntro ? `${fit}px` : undefined,
    textAlign:layer.align.toLowerCase(),
    textIndent: isIntro ? leading * layer.size * .278 : undefined,
    color,
    opacity:layer.opacity
  };
  const segments = isIntro
    ? [{text:layer.text.trimStart(), fill:layer.segments[0]?.fill}]
    : layer.segments;
  const content = isLiveTime
    ? <LiveHeroTime/>
    : textMode === 'characters'
      ? segments.flatMap((segment,i) => Array.from(segment.text).map((char,j) =>
          <span key={`${i}-${j}`} className="hero-char" style={{color:colorOf(segment.fill[0]),'--char-index':j}}>{char === ' ' ? '\u00a0' : char}</span>
        ))
      : isIntro ? layer.text.trimStart() : segments.map((segment,i) =>
          <span key={i} style={{color:colorOf(segment.fill[0])}}>{action ? segment.text.trimEnd() : segment.text}</span>
        );
  const motionClass = isIntro ? 'hero-copy-reveal' : bottom ? 'hero-meta-reveal' : isMenu ? 'hero-ui-reveal' : 'hero-content-reveal';
  const textModeClass = textMode === 'characters' ? ' hero-char-mode' : textMode === 'gsap-lines' ? ' hero-gsap-mode hero-gsap-target' : '';
  const renderedContent = textMode === 'gsap-lines' ? <span className="hero-gsap-content">{content}</span> : content;
  const contentWithMarkers = <>
    {layer.id === '789:1250' && <span className="hero-availability-marker" aria-hidden="true"/>}
    {action ? <span className="glass-line">{renderedContent}</span> : renderedContent}
  </>;
  const classes = 'hero-text absolute select-text ' + motionClass + (isIntro ? ' hero-intro' : '') + ' ' + (action ? ' glass-link' : '') + (isMenu ? ' hero-nav-hover' : '') + (layer.id === '789:1250' ? ' hero-available' : '') + textModeClass;
  if (links[layer.id]) return <a data-text={NAMES[layer.id]} className={classes} style={style} href={links[layer.id]}
    onClick={event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if(window.location.hash !== links[layer.id]) window.history.pushState(null, '', links[layer.id]);
      onAction(action);
    }}>{contentWithMarkers}</a>;
  if (action) return <button data-text={NAMES[layer.id]} className={classes} type="button" style={style}
    onClick={()=>{if(!window.getSelection()?.toString())onAction(action)}}>{contentWithMarkers}</button>;
  const Tag = isLogo ? 'div' : 'p';
  return <Tag data-text={NAMES[layer.id]} className={classes} style={style}>{contentWithMarkers}</Tag>;
}

/* `glass` swaps the centrepiece (the motion playground passes its own); the site uses the default. */
export default function HeroSelection({scale,height,onAction,motionConfig,motionKey,compact=false,glass=<LiquidGlassHero />}) {
  const {language, text} = useLanguage();
  const motionStyle = motionConfig ? {
    '--hero-line-duration': `${motionConfig.lineDuration}s`,
    '--hero-line-delay': `${motionConfig.lineDelay}s`,
    '--hero-content-duration': `${motionConfig.contentDuration}s`,
    '--hero-content-delay': `${motionConfig.contentDelay}s`,
    '--hero-content-stagger': `${motionConfig.stagger}s`,
    '--hero-motion-ease': motionConfig.easing
  } : undefined;
  // The glass is the first child in both layouts, so it lives on when a phone is turned.
  if (compact) {
    const item = id => {
      const layer = translate(find(id), language, text.hero[id]);
      return <HeroText key={id} layer={layer} onAction={onAction} compact/>;
    };
    const goTo = id => {
      if (id !== 'about' && window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
      onAction(id);
    };
    return <div key={motionKey} className="artboard hero-artboard hero-compact" style={{height}}>
      <React.Fragment key="glass">{glass}</React.Fragment>
      <h1 className="sr-only">LINGG VU</h1>
      <div className="hero-bar hero-bar-top">{item('789:1274')}<SiteMenu onGo={goTo} className="hero-ui-reveal"/></div>
      <div className="hero-rule hero-rule-top" aria-hidden="true"/>
      <div className="hero-title-row">{['789:1224','789:1225'].map(id => <DisplayTitle key={id} layer={find(id)} compact/>)}</div>
      <div className="hero-rule hero-rule-mid" aria-hidden="true"/>
      <div className="hero-copy">{['789:1234','789:1227'].map(item)}</div>
      <div className="hero-stage" aria-hidden="true"/>
      <img className="hero-portrait" src="/figma/hero-portrait-3x.png" alt={text.portrait} draggable="false"/>
      <div className="hero-bar hero-bar-foot">{['789:1247','789:1250','789:1246'].map(item)}</div>
    </div>;
  }
  return <div key={motionKey} className="artboard hero-artboard"
    style={{height,'--board-scale':scale,transform:`translate(-50%, -50%) scale(${scale})`,...motionStyle}}>
    <div className="hero-rule hero-rule-top" style={{top:53}} aria-hidden="true"/>
    <div className="hero-rule hero-rule-mid" style={{top:331}} aria-hidden="true"/>
    <div className="hero-grid-line hero-grid-reveal" style={{left:944,height}} aria-hidden="true"/>
    <img className="hero-portrait" src="/figma/hero-portrait-3x.png" alt={text.portrait} draggable="false"/>
    <img className="hero-graphic" src="/figma/789-1273.svg" alt="" style={{left:36.5,top:16,width:4,height:3}}/>
    <img className="hero-graphic" src="/figma/789-1239.svg" alt="" style={{left:382,top:383,width:16,height:15}}/>

    <React.Fragment key="glass">{glass}</React.Fragment>
    <h1 className="sr-only">LINGG VU</h1>
    <div className="hero-menu">{MENU.map(id => <HeroText key={id} layer={translate(find(id), language, text.hero[id])} height={height} onAction={onAction} inRow/>)}</div>
    {heroOrder.map(id=>{
      const layer=translate(find(id), language, text.hero[id]);
      if(id==='789:1224'||id==='789:1225')return <DisplayTitle key={id} layer={layer}/>;
      return <HeroText key={id} layer={layer} height={height} onAction={onAction} textMode={motionConfig?.textMode || 'block'}/>;
    })}
  </div>;
}

