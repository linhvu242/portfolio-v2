import React, {useLayoutEffect, useState} from 'react';
import textLayers from './figma-text.json';
import '@fontsource-variable/arimo';
import '@fontsource-variable/google-sans-flex';
import './hero.css';

const heroText = textLayers.filter(layer => layer.y < 900);
const find = id => heroText.find(layer => layer.id === id);
const actionById = {
  '789:1219':'contact', '789:1229':'about', '789:1230':'work',
  '789:1231':'process', '789:1232':'language', '789:1246':'work'
};
const links = {'789:1219':'#contact','789:1230':'#work','789:1231':'#process','789:1246':'#work'};
const heroOrder = [
  '789:1274','789:1229','789:1230','789:1231','789:1232','789:1219',
  '789:1224','789:1225','789:1234','789:1227','789:1247','789:1250','789:1246'
];

function colorOf(fill) {
  if (!fill || fill.type !== 'SOLID') return '#fff';
  const {r,g,b} = fill.color;
  return `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${fill.opacity ?? 1})`;
}
function DisplayTitle({layer, fontsReady}) {
  const [metrics,setMetrics] = useState(null);
  useLayoutEffect(() => {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return;
    const text = layer.text.trim();
    const spacing = layer.spacing?.value || 0;
    ctx.font = `${layer.font?.style.includes('Bold') ? 700 : 500} ${layer.size}px "Hero Display", "Arimo Variable", Arial, sans-serif`;
    ctx.fontKerning = 'normal';
    const hasSpacing = 'letterSpacing' in ctx;
    if (hasSpacing) ctx.letterSpacing = spacing + 'px';
    const m = ctx.measureText(text);
    const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight + (hasSpacing ? 0 : spacing * (text.length-1));
    if (!inkWidth) return;
    const sx = layer.render.w / inkWidth;
    const ascent = m.fontBoundingBoxAscent || 290;
    const descent = m.fontBoundingBoxDescent || 68;
    const baselineOffset = (layer.size-ascent-descent)/2 + ascent;
    setMetrics({
      left: layer.render.x + m.actualBoundingBoxLeft * sx,
      top: layer.y + layer.h - baselineOffset,
      sx
    });
  }, [layer,fontsReady]);
  const style = {
    left:metrics?.left ?? layer.x,
    top:metrics?.top ?? layer.y,
    fontSize:layer.size,
    fontWeight:layer.font?.style.includes('Bold') ? 700 : 500,
    letterSpacing:layer.spacing.value,
    transform:`scaleX(${metrics?.sx ?? 1})`
  };
  const content = <span className="hero-display" style={style}>{layer.text.trim()}</span>;
  return content;
}

function HeroText({layer, height, onAction}) {
  const bottom = ['789:1247','789:1250','789:1246'].includes(layer.id);
  const action = actionById[layer.id];
  const isIntro = layer.id === '789:1227';
  const weight = layer.font?.style.includes('Bold') ? 700 : layer.font?.style.includes('Medium') ? 500 : 400;
  const family = layer.font?.family === 'Google Sans Flex' ? '"Google Sans Flex Variable", Arial, sans-serif'
    : layer.font?.family === 'Helvetica' ? 'Helvetica, Arial, sans-serif'
    : '"Hero Display", "Arimo Variable", Arial, sans-serif';
  const leading = layer.text.match(/^ +/)?.[0].length || 0;
  const style = {
    left:layer.x, top:layer.y + (bottom ? height-900 : 0),
    width:layer.w, minHeight:layer.h,
    fontFamily:family,
    fontSize:layer.size, fontWeight:weight,
    lineHeight:layer.line?.unit === 'PERCENT' ? layer.line.value/100 : undefined,
    letterSpacing:layer.spacing?.value || 0,
    textAlign:layer.align.toLowerCase(),
    textIndent: isIntro ? leading * layer.size * .278 : undefined,
    color:colorOf(layer.segments[0]?.fill[0]),
    opacity:layer.opacity
  };
  const content = isIntro ? layer.text.trimStart() : layer.segments.map((segment,i) =>
    <span key={i} style={{color:colorOf(segment.fill[0])}}>{segment.text}</span>
  );
  const classes = 'hero-text absolute select-text ' + (isIntro ? 'hero-intro' : '');
  if (links[layer.id]) return <a className={classes} style={style} href={links[layer.id]}
    onClick={event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if(window.location.hash !== links[layer.id]) window.history.pushState(null, '', links[layer.id]);
      onAction(action);
    }}>{content}</a>;
  if (action) return <button className={classes} type="button" style={style}
    onClick={()=>{if(!window.getSelection()?.toString())onAction(action)}}>{content}</button>;
  return <div className={classes} style={style}>{content}</div>;
}

export default function HeroSelection({scale,height,onAction}) {
  const [fontsReady,setFontsReady] = useState(false);
  useLayoutEffect(()=>{
    let live=true;
    Promise.all([
      document.fonts.load('700 322px "Hero Display", "Arimo Variable"'),
      document.fonts.load('700 322px "Arimo Variable"'),
      document.fonts.load('700 45px "Arimo Variable"'),
      document.fonts.load('400 16px "Google Sans Flex Variable"')
    ]).then(()=>{if(live)setFontsReady(true)}).catch(()=>{if(live)setFontsReady(true)});
    return ()=>{live=false};
  },[]);
  return <div className="artboard hero-artboard"
    style={{height,transform:`translate(-50%, -50%) scale(${scale})`}}>
    <div className="hero-rule" style={{top:53}} aria-hidden="true"/>
    <div className="hero-rule" style={{top:331}} aria-hidden="true"/>
    <div className="hero-grid-line" style={{left:944,height}} aria-hidden="true"/>
    <img className="hero-portrait" src="/figma/hero-portrait-3x.png" alt="Portrait of Lingg Vu" draggable="false"/>
    <img className="hero-graphic" src="/figma/789-1273.svg" alt="" style={{left:36.5,top:16,width:4,height:3}}/>
    <img className="hero-graphic" src="/figma/789-1239.svg" alt="" style={{left:382,top:383,width:16,height:15}}/>
    <img className="hero-graphic" src="/figma/789-1249.svg" alt="" style={{left:775,top:866.5+height-900,width:10,height:10}}/>
    <h1 className="sr-only">LINGG VU</h1>
    {heroOrder.map(id=>{
      const layer=find(id);
      if(id==='789:1224'||id==='789:1225')return <DisplayTitle key={id} layer={layer} fontsReady={fontsReady}/>;
      return <HeroText key={id} layer={layer} height={height} onAction={onAction}/>;
    })}
  </div>;
}
