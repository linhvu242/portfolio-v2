import React, {Suspense, lazy, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {LiquidGlassHero} from './HeroSelection';
import {TUNE_PAGE} from './tuning';
import {createClock, loadSettings, saveSettings} from './morphClock';
import {MORPH_DEFAULTS, MORPH_SCHEMA, phasesOf} from './morphTimeline';
import {holdCurtain, isInDark} from './pageTransition';
import {setGlassReady, whenHeroLands} from './intro';
import './glass-settings.css';

/* The glass comes with three.js, which is large: the page shows first and the glass follows. Asked for at once on the home page,
   so nothing waits for it longer than it must; if it cannot be loaded the Hero shows the still picture. */
const load = () => import('./MorphGlass').catch(() => ({default: Missing}));
const early = window.location.pathname === '/' && !new URLSearchParams(window.location.search).has('view') ? load() : null;
const MorphGlass = lazy(() => early ?? load());
function Missing({onFail}) {
  useEffect(() => onFail(), []);
  return null;
}

/* The centrepiece of the Hero: mercury that becomes a glass cube, and the panel that tunes it. */
export default function HeroMotion() {
  const [settings, setSettings] = useState(() => TUNE_PAGE ? loadSettings() : {...MORPH_DEFAULTS});
  const live = useRef(settings);
  live.current = settings;
  const [clock] = useState(() => createClock(() => document.querySelector('.hero-artboard'), () => live.current));
  const [failed, setFailed] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  const [letCurtainGo] = useState(holdCurtain);
  // The glass is ready. Behind the curtain between the pages it starts as the finished cube.
  // During the intro of the site it waits until the Hero has been pulled into place.
  const callOff = useRef(() => {});
  useEffect(() => () => callOff.current(), []);
  const begin = finished => {
    setGlassReady();
    callOff.current = whenHeroLands(() => clock.set({...finished && {t: phasesOf(live.current).idle}, playing: true}));
    letCurtainGo();
  };

  // Hold the entrance of the text until the glass is compiled, so both always start together.
  useLayoutEffect(() => clock.syncPage(), [clock]);
  useEffect(() => { if (TUNE_PAGE) saveSettings(settings); }, [settings]);
  // Whoever starts to scroll does not want to wait for the intro.
  useEffect(() => {
    const hurry = event => { if (!event.target.closest?.('.glass-settings')) clock.hurry(); };
    window.addEventListener('wheel', hurry, {passive: true});
    window.addEventListener('touchmove', hurry, {passive: true});
    return () => {
      window.removeEventListener('wheel', hurry);
      window.removeEventListener('touchmove', hurry);
    };
  }, [clock]);

  const fail = () => {
    begin(true);   // shows the text right away
    setFailed(true);
  };
  if (failed) return <LiquidGlassHero/>;
  return <>
    <Suspense fallback={null}><MorphGlass clock={clock} settings={live} onFail={fail} onVisible={setOnScreen}
      onReady={() => begin(isInDark())}
      onTouch={(t, touch) => clock.set({t, touch, playing: true, hurried: false})}/></Suspense>
    {TUNE_PAGE && onScreen && <MotionSettings settings={settings}
      onChange={(k, v) => setSettings(s => ({...s, [k]: v}))} onReset={() => setSettings({...MORPH_DEFAULTS})}
      onReplay={() => clock.rewind(true)}/>}
  </>;
}

/* Portal on <body>, so the scaling of the Hero does not affect it. */
function MotionSettings({settings, onChange, onReset, onReplay}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const copy = async () => {
    const text = JSON.stringify(settings, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép cài đặt.');
    } catch (error) {
      window.prompt('Sao chép cài đặt:', text);
    }
  };
  return createPortal(<div className="glass-settings" data-open={open} data-lenis-prevent>
    {open && <div id="motion-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt hiệu ứng Hero">
      {MORPH_SCHEMA.map(({group, items}) => <fieldset key={group}>
        <legend>{group}</legend>
        {items.map(({k, label, min, max, step, unit = ''}) => <div className="glass-settings-row" key={k}>
          <label htmlFor={`motion-${k}`}>{label}</label>
          <output htmlFor={`motion-${k}`}>{Number(settings[k].toFixed(3))}{unit}</output>
          <input id={`motion-${k}`} type="range" min={min} max={max} step={step} value={settings[k]}
            onChange={event => onChange(k, Number(event.target.value))}/>
        </div>)}
      </fieldset>)}
      <p className="glass-settings-note" role="status">{note || 'Thay đổi chỉ lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số.'}</p>
    </div>}
    <div className="glass-settings-actions">
      {open && <>
        <button type="button" className="is-primary" onClick={onReplay}>Phát lại</button>
        <button type="button" onClick={copy}>Sao chép</button>
        <button type="button" onClick={() => { onReset(); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
      </>}
      <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="motion-settings-panel"
        onClick={() => setOpen(value => !value)}>{open ? 'Ẩn' : 'Cài đặt hiệu ứng'}</button>
    </div>
  </div>, document.body);
}
