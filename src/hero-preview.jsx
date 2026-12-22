import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import HeroSelection from './HeroSelection';
import MorphGlass from './MorphGlass';
import {createClock, loadSettings, saveSettings} from './morphClock';
import {MORPH_DEFAULTS, MORPH_SCHEMA, phasesOf} from './morphTimeline';
import './style.css';
import './hero-preview.css';

const SPEEDS = [0.25, 0.5, 1];

// ?t=3.2 opens the page paused at that second, so one exact frame can be shared or compared.
const requestedTime = parseFloat(new URLSearchParams(window.location.search).get('t'));
const startPaused = Number.isFinite(requestedTime);

function useHeroLayout(ref) {
  const [layout, setLayout] = useState({scale: 1, height: 900});
  useLayoutEffect(() => {
    // Same rule as the Hero stage in main.jsx, so the preview matches the real page.
    const resize = () => {
      const {clientWidth: width, clientHeight: height} = ref.current;
      if (!width || !height) return;
      const scale = Math.min(width / 1440, height / 620);
      setLayout({scale, height: height / scale});
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return layout;
}

function Timeline({clock, settings, playing, onPlay, onSeek}) {
  const input = useRef(null);
  const output = useRef(null);
  const phases = useMemo(() => phasesOf(settings), [settings]);
  useEffect(() => {
    clock.onTick = t => {
      if (!input.current) return;
      input.current.value = Math.min(t, phases.end);
      output.current.textContent = `${t.toFixed(2)}s`;
    };
    return () => { clock.onTick = null; };
  }, [clock, phases]);
  const {marks, end} = phases;
  return <div className="morph-timeline">
    <button type="button" onClick={onPlay}>{playing ? 'Dừng' : 'Phát'}</button>
    <div className="morph-track">
      <input ref={input} type="range" min="0" max={end} step="0.01" defaultValue={clock.t}
        aria-label="Thời gian của motion" onChange={event => onSeek(Number(event.target.value))}/>
      <div className="morph-marks">
        {marks.map((mark, i) => <button key={mark.id} type="button" onClick={() => onSeek(mark.start)}
          style={{width: `${((marks[i + 1]?.start ?? end) - mark.start) / end * 100}%`}}>{mark.label}</button>)}
      </div>
    </div>
    <output ref={output}>0.00s</output>
  </div>;
}

function Settings({settings, onChange, onReset}) {
  const [copied, setCopied] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
      setCopied('Đã sao chép');
    } catch (error) {
      setCopied('Không sao chép được');
    }
    setTimeout(() => setCopied(''), 1800);
  };
  return <aside className="morph-settings" aria-label="Cài đặt motion">
    {MORPH_SCHEMA.map(({group, items}) => <fieldset key={group}>
      <legend>{group}</legend>
      {items.map(({k, label, min, max, step, unit = ''}) => <label key={k}>
        <span>{label}<b>{Number(settings[k].toFixed(3))}{unit}</b></span>
        <input type="range" min={min} max={max} step={step} value={settings[k]}
          onChange={event => onChange(k, Number(event.target.value))}/>
      </label>)}
    </fieldset>)}
    <div className="morph-settings-actions">
      <button type="button" onClick={copy}>{copied || 'Sao chép JSON'}</button>
      <button type="button" onClick={onReset}>Về mặc định</button>
    </div>
  </aside>;
}

/* Development view of the Hero motion with a timeline: open the site with ?view=hero-motion. */
export default function HeroPreview() {
  const stage = useRef(null);
  const {scale, height} = useHeroLayout(stage);
  const [settings, setSettings] = useState(loadSettings);
  const live = useRef(settings);
  live.current = settings;
  const [clock] = useState(() => createClock(() => stage.current?.querySelector('.hero-artboard'), () => live.current, startPaused ? Math.max(0, requestedTime) : 0));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [panel, setPanel] = useState(false);
  const [chrome, setChrome] = useState(true);
  const [current, setCurrent] = useState(false);   // true = show the glass cube the site uses today
  const [error, setError] = useState('');

  const play = value => { clock.set({playing: value}); setPlaying(value); };
  const seek = t => { clock.set({t, playing: false, touch: null, hurried: false}); setPlaying(false); };
  const touchCube = (t, touch) => { clock.set({t, touch, playing: true, hurried: false}); setPlaying(true); };
  const replay = () => {
    if (!current) { clock.rewind(true); setPlaying(true); return; }
    clock.rewind(false);   // the glass has to be rebuilt first; onReady starts both together
    setCurrent(false);
  };
  const fail = message => { seek(phasesOf(live.current).idle); setError(message); };

  // Hold the CSS entrance until the glass is compiled, so text and glass always start together.
  useLayoutEffect(() => clock.syncPage(), [clock]);
  // The current cube waits for the entrance to finish, so finish it before switching.
  const toggleCurrent = () => {
    if (!current) seek(phasesOf(settings).idle);
    setCurrent(!current);
  };
  const changeSpeed = value => { clock.set({speed: value}); setSpeed(value); };

  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    const onKey = event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target.closest?.('input, a, .hero-artboard button:not(.morph-touch)')) return;
      const key = event.key.toLowerCase();
      if (key === 'h') setChrome(value => !value);
      else if (key === 'r') replay();
      else if (key === ' ' && !event.target.closest?.('button')) { event.preventDefault(); play(!clock.playing); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const showCurrent = current || Boolean(error);
  const glass = showCurrent ? undefined : <MorphGlass clock={clock} settings={live} onFail={fail} onTouch={touchCube}
    onReady={() => { if (startPaused || clock.t > 0) clock.syncPage(); else play(true); }}/>;

  return <main ref={stage} className="hero-preview" onWheel={event => { if (!event.target.closest('.morph-ui')) clock.hurry(); }}>
    <HeroSelection scale={scale} height={height} onAction={() => {}} glass={glass}/>
    {error && <p className="morph-error" role="alert">{error}</p>}
    {chrome && <div className="morph-ui">
      {panel && !showCurrent && <Settings settings={settings}
        onChange={(k, v) => setSettings(s => ({...s, [k]: v}))} onReset={() => setSettings({...MORPH_DEFAULTS})}/>}
      <div className="morph-bar">
        <button type="button" onClick={replay} disabled={Boolean(error)}>Phát lại</button>
        {!showCurrent && <Timeline clock={clock} settings={settings} playing={playing} onPlay={() => play(!playing)} onSeek={seek}/>}
        {!showCurrent && <select value={speed} aria-label="Tốc độ phát" onChange={event => changeSpeed(Number(event.target.value))}>
          {SPEEDS.map(value => <option key={value} value={value}>{value}×</option>)}
        </select>}
        <button type="button" aria-pressed={current} disabled={Boolean(error)} onClick={toggleCurrent}>
          {current ? 'Xem Floating Morph' : 'So với bản hiện tại'}</button>
        <button type="button" aria-expanded={panel} disabled={showCurrent} onClick={() => setPanel(value => !value)}>Cài đặt</button>
        <button type="button" title="Nhấn H để hiện lại" onClick={() => setChrome(false)}>Ẩn (H)</button>
      </div>
    </div>}
  </main>;
}
