import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import textLayers from './figma-text.json';
import '@fontsource-variable/arimo';
import '@fontsource-variable/google-sans-flex';
import './hero.css';


const LIQUID_GLASS_IMAGE = '/media/hero-liquid-glass.webp';

function LiquidGlassHero() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;
    const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const uniforms = {
      uTexture: {value:null},
      uTime: {value:0},
      uPointer: {value:new THREE.Vector2(.5, .5)}
    };
    const material = new THREE.ShaderMaterial({
      transparent:true,
      depthWrite:false,
      uniforms,
      vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader:`
        uniform sampler2D uTexture;
        uniform float uTime;
        uniform vec2 uPointer;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          vec2 centered = uv - .5;
          float edge = smoothstep(.82, .12, length(centered));
          float wave = sin(uTime * .75 + centered.y * 8.0) * .0025;
          vec2 pointer = (uPointer - .5) * .018 * edge;
          uv += centered * wave * edge + pointer;
          vec4 source = texture2D(uTexture, uv);
          if (source.a < .018) discard;
          vec3 chroma = vec3(
            source.r + sin(uv.y * 18.0 + uTime) * .018,
            source.g + cos(uv.x * 15.0 - uTime * .8) * .012,
            source.b + sin((uv.x + uv.y) * 22.0) * .022
          );
          float sheen = pow(max(0.0, 1.0 - length(uv - vec2(.36, .23)) * 1.35), 3.0);
          gl_FragColor = vec4(chroma + vec3(sheen * .055), source.a * .98);
        }
      `
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    loader.load(LIQUID_GLASS_IMAGE, texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      uniforms.uTexture.value = texture;
      mount.classList.add('is-loaded');
    }, undefined, () => mount.classList.add('is-fallback'));

    const pointer = new THREE.Vector2(.5, .5);
    const target = new THREE.Vector2(.5, .5);
    const onPointerMove = event => {
      const bounds = mount.getBoundingClientRect();
      target.x = (event.clientX - bounds.left) / bounds.width;
      target.y = 1 - (event.clientY - bounds.top) / bounds.height;
    };
    mount.addEventListener('pointermove', onPointerMove, {passive:true});

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    let frame;
    const render = time => {
      pointer.lerp(target, .075);
      uniforms.uPointer.value.copy(pointer);
      uniforms.uTime.value = time * .001;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
      material.dispose();
      mesh.geometry.dispose();
      if (uniforms.uTexture.value) uniforms.uTexture.value.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="hero-liquid-glass" aria-label="Interactive liquid glass object">
    <img className="hero-liquid-glass-fallback" src={LIQUID_GLASS_IMAGE} alt="" draggable="false"/>
  </div>;
}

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

function getVietnamTime() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone:'Asia/Ho_Chi_Minh',
    hour:'numeric',
    minute:'2-digit',
    hour12:true
  }).formatToParts(new Date());
  return {
    hour:parts.find(part => part.type === 'hour')?.value || '',
    minute:parts.find(part => part.type === 'minute')?.value || '',
    period:parts.find(part => part.type === 'dayPeriod')?.value || ''
  };
}

function LiveHeroTime() {
  const [time, setTime] = useState(getVietnamTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(getVietnamTime()), 1000);
    return () => clearInterval(timer);
  }, []);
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
function DisplayTitle({layer}) {
  const isLingg = layer.id === '789:1224';
  const bounds = isLingg
    ? {left:15.94140625, top:71.634765625, width:928.40966796875, height:242.37890625}
    : {left:1006.35546875, top:76.76953125, width:410.1082458496094, height:234.416015625};
  return <img className="hero-title-svg hero-title-reveal" src={isLingg ? '/figma/hero-lingg.svg' : '/figma/hero-vu.svg'}
    alt="" draggable="false" style={bounds}/>;
}

function HeroText({layer, height, onAction, textMode='block'}) {
  const bottom = ['789:1247','789:1250','789:1246'].includes(layer.id);
  const action = actionById[layer.id];
  const isIntro = layer.id === '789:1227';
  const weight = layer.font?.variationSettings?.wght ?? (layer.font?.style.includes('Bold') ? 700 : layer.font?.style.includes('Medium') ? 500 : 400);
  const isMenu = ['789:1219','789:1229','789:1230','789:1231','789:1232'].includes(layer.id);
  const family = isMenu
    ? '"Google Sans Flex Variable", Arial, sans-serif'
    : '"Arimo Variable", Arial, sans-serif';
  const leading = layer.text.match(/^ +/)?.[0].length || 0;
  const style = {
    left:layer.x, top:layer.y + (bottom ? height-900 : 0),
    width:bottom ? 'max-content' : layer.w, minHeight:layer.h,
    fontFamily:family,
    fontSize:layer.size, fontWeight:weight,
    lineHeight:layer.line?.unit === 'PERCENT' ? layer.line.value/100 : undefined,
    letterSpacing:layer.spacing?.value || 0,
    textAlign:layer.align.toLowerCase(),
    textIndent: isIntro ? leading * layer.size * .278 : undefined,
    color:colorOf(layer.segments[0]?.fill[0]),
    opacity:layer.opacity
  };
  const segments = isIntro
    ? [{text:layer.text.trimStart(), fill:layer.segments[0]?.fill}]
    : layer.segments;
  const isLiveTime = layer.id === '789:1247';
  const content = isLiveTime
    ? <LiveHeroTime/>
    : textMode === 'characters'
      ? segments.flatMap((segment,i) => Array.from(segment.text).map((char,j) =>
          <span key={`${i}-${j}`} className="hero-char" style={{color:colorOf(segment.fill[0]),'--char-index':j}}>{char === ' ' ? '\u00a0' : char}</span>
        ))
      : isIntro ? layer.text.trimStart() : segments.map((segment,i) =>
          <span key={i} style={{color:colorOf(segment.fill[0])}}>{segment.text}</span>
        );
  const motionClass = isIntro ? 'hero-copy-reveal' : bottom ? 'hero-meta-reveal' : isMenu ? 'hero-ui-reveal' : 'hero-content-reveal';
  const textModeClass = textMode === 'characters' ? ' hero-char-mode' : textMode === 'gsap-lines' ? ' hero-gsap-mode hero-gsap-target' : '';
  const renderedContent = textMode === 'gsap-lines' ? <span className="hero-gsap-content">{content}</span> : content;
  const contentWithMarkers = <>
    {layer.id === '789:1250' && <span className="hero-availability-marker" aria-hidden="true"/>}
    {renderedContent}
  </>;
  const classes = 'hero-text absolute select-text ' + motionClass + (isIntro ? ' hero-intro' : '') + ' ' + (isMenu ? ' hero-nav-hover' : '') + (layer.id === '789:1250' ? ' hero-available' : '') + textModeClass;
  if (links[layer.id]) return <a className={classes} style={style} href={links[layer.id]}
    onClick={event => {
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if(window.location.hash !== links[layer.id]) window.history.pushState(null, '', links[layer.id]);
      onAction(action);
    }}>{contentWithMarkers}</a>;
  if (action) return <button className={classes} type="button" style={style}
    onClick={()=>{if(!window.getSelection()?.toString())onAction(action)}}>{contentWithMarkers}</button>;
  return <div className={classes} style={style}>{contentWithMarkers}</div>;
}

export default function HeroSelection({scale,height,onAction,motionConfig,motionKey}) {
  const motionStyle = motionConfig ? {
    '--hero-line-duration': `${motionConfig.lineDuration}s`,
    '--hero-line-delay': `${motionConfig.lineDelay}s`,
    '--hero-content-duration': `${motionConfig.contentDuration}s`,
    '--hero-content-delay': `${motionConfig.contentDelay}s`,
    '--hero-content-stagger': `${motionConfig.stagger}s`,
    '--hero-motion-ease': motionConfig.easing
  } : undefined;
  return <div key={motionKey} className="artboard hero-artboard"
    style={{height,transform:`translate(-50%, -50%) scale(${scale})`,...motionStyle}}>
    <div className="hero-rule hero-rule-top" style={{top:53}} aria-hidden="true"/>
    <div className="hero-rule hero-rule-mid" style={{top:331}} aria-hidden="true"/>
    <div className="hero-grid-line hero-grid-reveal" style={{left:944,height}} aria-hidden="true"/>
    <img className="hero-portrait" src="/figma/hero-portrait-3x.png" alt="Portrait of Lingg Vu" draggable="false"/>
    <img className="hero-graphic" src="/figma/789-1273.svg" alt="" style={{left:36.5,top:16,width:4,height:3}}/>
    <img className="hero-graphic" src="/figma/789-1239.svg" alt="" style={{left:382,top:383,width:16,height:15}}/>

    <LiquidGlassHero />
    <h1 className="sr-only">LINGG VU</h1>
    {heroOrder.map(id=>{
      const layer=find(id);
      if(id==='789:1224'||id==='789:1225')return <DisplayTitle key={id} layer={layer}/>;
      return <HeroText key={id} layer={layer} height={height} onAction={onAction} textMode={motionConfig?.textMode || 'block'}/>;
    })}
  </div>;
}

