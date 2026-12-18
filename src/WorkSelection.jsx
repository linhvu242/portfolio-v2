import React, {useLayoutEffect, useState} from 'react';
import texts from './work-text.json';
import './work.css';

const find = id => texts.find(t => t.id === id);
const bounds = t => ({left:t.x, top:t.y, width:t.w, minHeight:t.h});
function WorkText({id}) {
  const t = find(id);
  const font = t.font.family === 'Arimo' ? 'Arimo Variable' : 'Google Sans Flex Variable';
  const style = {...bounds(t), fontFamily:`"${font}", Arial, sans-serif`,
    fontSize:t.size, fontWeight:t.font.variationSettings?.wght ?? 400,
    lineHeight:t.line.value/100, letterSpacing:t.spacing.value};
  return <div className={'work-text' + (id === '789:1320' ? ' work-description' : '')}
    style={style}>{t.text.trimEnd()}</div>;
}
function WorkTitle() {
  const t = find('789:1316');
  const [position,setPosition] = useState(null);
  useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      if (!live) return;
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return;
      ctx.font = `700 ${t.size}px "Arimo Variable", Arial, sans-serif`;
      ctx.letterSpacing = t.spacing.value + 'px';
      const m = ctx.measureText(t.text);
      const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      if (!ink) return;
      const sx = t.render.w / ink;
      const ascent = m.fontBoundingBoxAscent || t.size * .9;
      const descent = m.fontBoundingBoxDescent || t.size * .2;
      const baseline = (t.size - ascent - descent)/2 + ascent;
      setPosition({left:t.render.x + m.actualBoundingBoxLeft*sx,
        top:t.render.y + m.actualBoundingBoxAscent - baseline, transform:`scaleX(${sx})`});
    };
    measure();
    document.fonts.load(`700 ${t.size}px "Arimo Variable"`).then(measure);
    return () => { live = false; };
  }, [t]);
  return <h2 className="work-title" style={{fontSize:t.size, letterSpacing:t.spacing.value,
    left:t.x,top:t.y,...position}}>{t.text}</h2>;
}
export default function WorkSelection({scale,onAction}) {
  return <div className="artboard work-artboard" style={{height:1739,transform:`translate(-50%, -50%) scale(${scale})`}}>
    <div className="section-border" aria-hidden="true"/>
    <div className="work-rule" style={{top:350}} aria-hidden="true"/>
    <div className="work-rule" style={{top:900}} aria-hidden="true"/>
    <WorkTitle/>
    <WorkText id="789:1318"/>
    <span className="work-dot" aria-hidden="true"/>
    <WorkText id="789:1320"/>
    <article className="work-project">
      <button className="work-image" type="button" onClick={()=>onAction('project')} aria-label="Open Lotus Expert project">
        <img src="/figma/789-1340.png" alt="Lotus Expert web dashboard"/>
      </button>
      <WorkText id="757:657"/>
      <WorkText id="757:671"/>
      <WorkText id="757:672"/>
      <span className="work-tag" style={{left:969,width:104}} aria-hidden="true"/>
      <span className="work-tag" style={{left:1081,width:139}} aria-hidden="true"/>
      <WorkText id="776:1199"/>
      <WorkText id="803:1483"/>
    </article>
  </div>;
}
