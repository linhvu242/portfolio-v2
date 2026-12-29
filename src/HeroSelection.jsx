import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {SoftWordmark} from './SoftTitle';
import textLayers from './figma-text.json';
import './fonts.css';
import GlassSettingsPanel from './GlassSettingsPanel';
import {useLanguage} from './i18n';
import LanguageSwitch from './LanguageSwitch';
import {isCompact} from './useCompact';
import LiveTime from './LiveTime';
import SiteMenu from './SiteMenu';
import './hero.css';
import './glass-hover.css';
import {TEXTS} from './typeSettings';


// Only for browsers in which the glass of the Hero does not run, so it is only loaded there.
const GlassLens = lazy(() => import('./GlassLens').catch(() => ({default: Missing})));
function Missing({onFail}) {
  useEffect(() => onFail(), []);
  return null;
}

const LIQUID_GLASS_IMAGE = '/media/hero-glass-cube.webp';

/* WebGL lens: refracts the text under the glass. The static image below is the
   fallback (and the placeholder until the lens has rendered its first frame). */
export function LiquidGlassHero() {
  const [lensReady, setLensReady] = useState(false);
  const [lensFailed, setLensFailed] = useState(isCompact);   // the lens is drawn for the 1440 px artboard only
  return <>
    {!lensFailed && <Suspense fallback={null}><GlassLens onReady={() => setLensReady(true)} onFail={() => setLensFailed(true)} /></Suspense>}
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
    let visible = false;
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
      frame = 0;
      if (!visible) return;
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
    const views = new IntersectionObserver(([entry]) => {   // scrolled away, it would only take time from the rest of the page
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(animate);
    });
    views.observe(glass);
    return () => {
      window.removeEventListener('pointermove', updatePointer);
      window.removeEventListener('pointerleave', resetPointer);
      views.disconnect();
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
const LANGUAGE = '789:1232', CONTACT = '789:1219', INTRO = '789:1227';
const find = id => heroText.find(layer => layer.id === id);
/** The layer with its words in the language in use. */
function translate(layer, words) {
  if (!words) return layer;
  const text = layer.text.match(/^ */)[0] + words.text;   // the intro is set in by its leading spaces
  return {...layer, text, segments:[{...layer.segments[0], text}]};
}
const actionById = {
  '789:1219':'contact', '789:1229':'about', '789:1230':'work',
  '789:1231':'process', '789:1246':'work'
};
const links = {'789:1219':'#contact','789:1230':'#work','789:1231':'#process','789:1246':'#work'};
const heroOrder = [
  '789:1224','789:1225','789:1247','789:1250','789:1246'
];

function colorOf(fill) {
  if (!fill || fill.type !== 'SOLID') return '#fff';
  const {r,g,b} = fill.color;
  return `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${fill.opacity ?? 1})`;
}
function DisplayTitle({layer, compact}) {
  const isLingg = layer.id === '789:1224';
  const bounds = isLingg
    ? {left:24, top:92.91, width:920, height:269.32}   // the second G touches the upright line at 944
    : {left:967.49, top:93.23, width:448.51, height:268.68};   // it ends at the margin
  if (compact) {
    delete bounds.left;
    delete bounds.top;
    bounds.width = `${(isLingg ? 920 : 448.51) / 1392 * 100}%`;   // side by side, with the gap between the words
    delete bounds.height;
  }
  // The image is not shown: the glass paints it into the page it refracts.
  const words = <>
    <img className="hero-title-svg hero-title-source" src={isLingg ? '/figma/hero-lingg.svg' : '/figma/hero-vu.svg'}
      alt="" draggable="false" style={compact ? undefined : bounds}/>
    <SoftWordmark name={isLingg ? 'lingg' : 'vu'} after={isLingg ? 2 : 0} className="hero-title-svg is-soft-in" style={compact ? undefined : bounds}/>
  </>;
  return compact ? <div className="hero-title-word" style={bounds}>{words}</div> : words;
}

const RIGHT_OF_AVAILABLE = 1440 - 899;   // ends under the language, see .hero-menu
/* The names of the texts for the panel of the type, see TEXTS in typeSettings.js. */
const NAMES = {'789:1227':'hero-intro','789:1247':'hero-time','789:1250':'hero-available','789:1246':'hero-scroll',
  '789:1229':'menu','789:1230':'menu','789:1231':'menu','789:1232':'menu','789:1219':'menu'};
const MENU = ['789:1229','789:1230','789:1231'];
const IN_TITLE_FONT = ['789:1219','789:1232','789:1247','789:1250','789:1246'];   // small text with a typeface of its own (--font-hero)

/* The largest size at which the intro of `length` letters fits into `room`. A letter is about half as wide as it is high,
   the box 900 wide, the first line set in by 278.3 and the last one half empty. All in px of the drawing. */
const INDENT = 278.3;   // px: the first line starts behind the arrow
function fittingSize(length, room) {
  const a = 1.2*length*.5/900, b = 1.2*(INDENT/900 + .5);
  return (Math.sqrt(b*b + 4*a*Math.max(0, room)) - b)/(2*a);
}

function HeroText({layer, height, onAction, textMode='block', compact=false, inRow=false}) {
  const bottom = ['789:1247','789:1250','789:1246'].includes(layer.id);
  const action = actionById[layer.id];
  const isIntro = layer.id === INTRO;
  // A style of type.css.
  const text = TEXTS[NAMES[layer.id]];
  const kind = compact && text?.phone || text?.style;
  const own = text?.size ?? kind;   // the size alone can differ, see type.css
  // The drawing sets its lines at 1. The sizes and line heights in use are those of type.css, on the same spot.
  const fit = isIntro && !compact ? fittingSize(layer.text.trim().length, height-445).toFixed(2) : 0;
  const size = isIntro ? `min(var(--text-${own}), ${fit}px)`   // stays clear of the bottom row on a short window
    : `var(--text-${own})`;
  const line = isIntro ? 'var(--lines-section)' : `var(--lines-${kind})`;
  // These keep the middle of their line, whatever the size. The menu and the intro stand in rows of their own (inRow).
  const drop = `${line}*${size}/2 - ${layer.size/2}px`;
  // Another tag chosen in the panel brings its own size (--tag-size), and keeps the place.
  const place = drop.replaceAll(`var(--text-${own})`, `var(--tag-size,var(--text-${own}))`).replaceAll(`var(--lines-${kind})`, `var(--tag-lines,var(--lines-${kind}))`);
  const isLiveTime = layer.id === '789:1247';
  const isRight = layer.id === '789:1246';   // ends at the right margin, whatever the size
  const isLanguage = layer.id === LANGUAGE;
  const isMenu = [...MENU, LANGUAGE, CONTACT].includes(layer.id);
  const type = {fontFamily:`var(--font-${IN_TITLE_FONT.includes(layer.id) ? 'hero' : kind})`, fontWeight:`var(--weight-${isIntro ? 'intro' : kind})`, letterSpacing:`var(--track-${kind})`, '--type-style':kind, '--own-size':`var(--text-${kind})`};
  const color = colorOf(layer.segments[0]?.fill[0]);
  // On a phone the stylesheet places and sizes the text.
  const style = compact ? {...type, color, opacity:layer.opacity} : {
    ...(inRow ? {position:'static'} : isRight ? {right:24} : bottom && !isLiveTime ? {right:RIGHT_OF_AVAILABLE} : {left:layer.x}), top:`calc(${layer.y + (bottom ? height-900 : 0)}px - (${place}))`,
    width:isIntro ? 900 : bottom || inRow ? 'max-content' : layer.w, minHeight:isIntro ? undefined : layer.h,
    ...type, fontSize:size, lineHeight:line, '--most':isIntro ? `${fit}px` : undefined,
    textAlign:layer.align.toLowerCase(),
    textIndent: isIntro ? INDENT : undefined,
    color,
    opacity:layer.opacity
  };
  const segments = isIntro
    ? [{text:layer.text.trimStart(), fill:layer.segments[0]?.fill}]
    : layer.segments;
  const content = isLiveTime
    ? <LiveTime/>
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
  if (isLanguage) return <LanguageSwitch className={classes} style={style}/>;
  if (links[layer.id]) return <a data-text={NAMES[layer.id]} className={classes} style={style} href={links[layer.id]}
    onClick={event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if(window.location.hash !== links[layer.id]) window.history.pushState(null, '', links[layer.id]);
      onAction(action);
    }}>{contentWithMarkers}</a>;
  if (action) return <button data-text={NAMES[layer.id]} className={classes} type="button" style={style}
    onClick={()=>{if(!window.getSelection()?.toString())onAction(action)}}>{contentWithMarkers}</button>;
  return <p data-text={NAMES[layer.id]} className={classes} style={style}>{contentWithMarkers}</p>;
}

/* `glass` swaps the centrepiece (the motion playground passes its own); the site uses the default. */
export default function HeroSelection({scale,height,onAction,motionConfig,motionKey,compact=false,glass=<LiquidGlassHero />}) {
  const {text} = useLanguage();
  const motionStyle = motionConfig ? {
    '--hero-line-duration': `${motionConfig.lineDuration}s`,
    '--hero-line-delay': `${motionConfig.lineDelay}s`,
    '--hero-content-duration': `${motionConfig.contentDuration}s`,
    '--hero-content-delay': `${motionConfig.contentDelay}s`,
    '--hero-content-stagger': `${motionConfig.stagger}s`,
    '--hero-motion-ease': motionConfig.easing
  } : undefined;
  const logo = <img className="hero-graphic hero-logo" src="/figma/logo.svg" alt="" draggable="false"/>;
  // The glass is the first child in both layouts, so it lives on when a phone is turned.
  if (compact) {
    const item = id => {
      const layer = translate(find(id), text.hero[id]);
      return <HeroText key={id} layer={layer} onAction={onAction} compact/>;
    };
    const goTo = id => {
      if (id !== 'about' && window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
      onAction(id);
    };
    return <div key={motionKey} className="artboard hero-artboard hero-compact" style={{height}}>
      <React.Fragment key="glass">{glass}</React.Fragment>
      <h1 className="sr-only">LINGG VU</h1>
      <div className="hero-bar hero-bar-top">{logo}<SiteMenu onGo={goTo} className="hero-ui-reveal"/></div>
      <div className="hero-rule hero-rule-top" aria-hidden="true"/>
      <div className="hero-title-row">{['789:1224','789:1225'].map(id => <DisplayTitle key={id} layer={find(id)} compact/>)}</div>
      <div className="hero-copy">{item(INTRO)}</div>
      <div className="hero-stage" aria-hidden="true"/>
      <img className="hero-portrait" src="/figma/hero-portrait-633.webp" srcSet="/figma/hero-portrait-320.webp 320w, /figma/hero-portrait-633.webp 633w" sizes="(max-width: 959px) 80px, 15vw" alt={text.portrait} draggable="false"/>
      <div className="hero-bar hero-bar-foot">{['789:1247','789:1250','789:1246'].map(item)}</div>
    </div>;
  }
  return <div key={motionKey} className="artboard hero-artboard"
    style={{height,'--board-scale':scale,transform:`translate(-50%, -50%) scale(${scale})`,...motionStyle}}>
    <div className="hero-rule hero-rule-top" style={{top:68}} aria-hidden="true"/>
    <div className="hero-grid-line hero-grid-reveal" style={{left:944,height}} aria-hidden="true"/>
    <div className="hero-rule hero-rule-foot" style={{top:height-1}} aria-hidden="true"/>   {/* closes the Hero, where the upright line ends */}
    <img className="hero-portrait" src="/figma/hero-portrait-633.webp" srcSet="/figma/hero-portrait-320.webp 320w, /figma/hero-portrait-633.webp 633w" sizes="(max-width: 959px) 80px, 15vw" alt={text.portrait} draggable="false"/>
    {logo}
    <div className="hero-lead">
      <img className="hero-graphic" src="/figma/789-1239.svg" alt="" width="16" height="15"/>
      <HeroText layer={translate(find(INTRO), text.hero[INTRO])} height={height} onAction={onAction} textMode={motionConfig?.textMode || 'block'} inRow/>
    </div>

    <React.Fragment key="glass">{glass}</React.Fragment>
    <h1 className="sr-only">LINGG VU</h1>
    <div className="hero-menu">{[MENU, [LANGUAGE], [CONTACT]].map(ids => <div key={ids[0]}>{ids.map(id =>
      <HeroText key={id} layer={translate(find(id), text.hero[id])} height={height} onAction={onAction} inRow/>)}</div>)}</div>
    {heroOrder.map(id=>{
      const layer=translate(find(id), text.hero[id]);
      if(id==='789:1224'||id==='789:1225')return <DisplayTitle key={id} layer={layer}/>;
      return <HeroText key={id} layer={layer} height={height} onAction={onAction} textMode={motionConfig?.textMode || 'block'}/>;
    })}
  </div>;
}

