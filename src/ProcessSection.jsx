import React, {Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createProcessCurtain} from './processCurtain';
import GlassLink from './GlassLink';
import {OrbitDisc, ORBIT, OrbitArrows, OrbitWords, createOrbit, runLight, writer} from './ProcessOrbit';
import {useLanguage} from './i18n';
import {revealed, revealing} from './revealSound';
import './process.css';
import './reveal.css';
import {pageTop} from './footerReveal';
import {isStill} from './pageTransition';
import {holdScroll} from './usePortfolioScroll';
import {asked} from './tuning';

const ProcessGlass = lazy(() => import('./ProcessGlass'));

const STEPS = 4;     // their names and the headline are in i18n.jsx
const HOLD = 0.32;   // scroll length of each step, in viewports: the whole circle takes about one swipe
const ENTER = 0.35;  // the opening starts once the stage has come up to this height
/* The opening is scrubbed by the scroll, so scrolling back up plays it backwards.
   When each part plays on its own clock, 0 to DONE: [start, length].
   Light comes in and parts, quickly at first. Once the opening stands clear, the headline shows in
   the middle of the screen, letter after letter, and only when it is all there goes up. Then the top
   half of the circle appears and grows, and comes up whole while the headline leaves. */
const LINE = [0, 0.8], OPEN = [0.5, 1.2];
const SPREAD = [0.9, 3.2];   // the opening goes all the way, up and down
const ROOM = 0.11;           // the headline starts when the light reaches this far above and below the middle, in stage heights
const LIT = 2.2;             // how long it takes to show
const PACE = 1.4;            // and never less than this many seconds, however fast the scroll
const RISE = [3.4, 1.8];     // then it goes up to the top
const SHOW = [5.2, 1.4];     // the half circle appears
const GROW = [5.2, 2.4];     // and grows to the size of the drawing
const FADE = [5, 1.8];       // the light goes out, slowly
const SETTLE = [7.8, 2.4];   // the circle comes up until all of it is on the screen
const GONE = [7.8, 1.4];     // and the headline leaves
// The glass shows as soon as the dial does, barely there, brightens as the dial comes up, and is
// fully lit just as the dial reaches the middle.
const GLASS = [5.3, SETTLE[0] + SETTLE[1] - 5.3];
const DONE = 10.4;

/* The circle of the design: 1180 across in a box of 1250, a tick every 5 degrees, a long one every 30. */
const TICKS = Array.from({length: 72}, (_, i) => ({angle: i * 5, length: i % 6 ? 11 : 30}));

/* The headline: the four effects of codrops/ScrollBlurTypography (MIT), scrubbed by the same scroll as
   the rest of the opening. Each letter (each word for the fourth) has its turn, in reading order.
   `from` is how a part looks before its turn; v goes 0 to 1 over the turn. The third is the one in use; ?chu=1, 2 or 4 shows another. */
const px = (v, most) => `blur(${((1 - v) * most).toFixed(3)}em)`;
const EFFECTS = {
  1: {stagger: 0.05, show: v => clamp(v * 4), filter: v => `${px(v, 0.2)} brightness(${0.75 + 0.25 * v})`},
  2: {stagger: 0.05, show: () => 1, filter: v => `${px(v, 0.2)} brightness(${0.75 + 0.25 * v})`},
  3: {stagger: 0.05, show: v => clamp(v * 4), filter: v => `${px(v, 0.2)} brightness(${0.8 + 0.2 * v})`,
      transform: v => `scale(${1 + 0.8 * (1 - v)}, ${1 - 0.9 * (1 - v)})`},
  4: {stagger: 0.04, words: true, ease: v => Math.sin(v * Math.PI / 2), show: v => v, filter: v => px(v, 0.17),
      transform: v => `skewX(${-20 * (1 - v)}deg)`}
};
/* While a part is still soft it carries the colours the glass splits light into: blue, then magenta,
   red and amber, and white once it is sharp. The turns overlap, so a spectrum runs along the sweep. */
const SPECTRUM = [[47, 107, 255], [200, 62, 196], [255, 74, 31], [255, 190, 96], [255, 255, 255]];
const colour = v => {
  const at = v * (SPECTRUM.length - 1), i = Math.min(SPECTRUM.length - 2, Math.floor(at));
  return `rgb(${SPECTRUM[i].map((from, k) => Math.round(mix(from, SPECTRUM[i + 1][k], at - i))).join(' ')})`;
};
// The two ends of the spectrum, pulled apart to either side as at the edge of the glass.
const split = v => `${(-0.09 * (1 - v)).toFixed(3)}em 0 .08em rgb(255 74 31 / ${(1 - v).toFixed(2)}), ${(0.09 * (1 - v)).toFixed(3)}em 0 .08em rgb(47 107 255 / ${(1 - v).toFixed(2)})`;
const TURN = 0.5;   // length of one turn, next to the stagger between turns (the library's default)

const clamp = value => Math.min(1, Math.max(0, value));
const glide = (time, [start, length]) => { const t = clamp((time - start) / length); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;
/* The orbit opens with a title of its own: the light stops while it is still pinched in the middle and
   holds it there. The light then goes on to open, the title leaves, and the rest plays as above, LEAD later. */
const LEAD = ORBIT ? 2.6 : 0;
const PINCH = 0.55, PINCHED = [0.4, 1.2], PART = [0, 1.2];   // how far the light opens for the title, then the rest
const NAME = [0.9, 0.9], UNNAME = [0, 0.6];                  // the title comes on the clock, and fades LEAD later
/* There the headline does not follow the scroll: once the light stands open it shows in its own time, word
   by word in no order, and the circle waits READ longer for it. */
const FROM = 1.7, SHOWING = 3.2, READ = ORBIT ? 2.4 : 0;   // where it starts, and how many seconds it takes
// On the way back up it leaves in LEAVING seconds at most, and is gone by the time the first title comes back (UNNAME).
const LEAVING = 0.4, CLEARED = UNNAME[0] + UNNAME[1];
const END = DONE + LEAD + READ;
const INTRO = (3 + ENTER) * (END / DONE) * (ORBIT ? 0.78 : 1) - ENTER;   // scroll length of the opening, in viewports: the orbit goes by a little faster
/* However fast the visitor scrolls, the page is held at STAY until the whole headline stands there and has stood for PAUSE
   seconds; at STAY it comes in HURRIED seconds. Only then it melts and the circle and its lines come. The stage is sticky, so
   the hold is not seen. Where the page got past it all the same (a jump, the swing of a touch), the clock alone waits, and
   then follows at no more than so much in a second, so the lines are still seen being drawn. */
const STAY = LEAD + READ + 2.6, PAUSE = 0.35, HURRIED = 1.6;
const MELTING = 1.8, DRAWING = 3.6, MELTED = LEAD + READ + 3.6;
const HELD = STAY / END * (INTRO + ENTER) - ENTER;   // STAY as a place on the track, in viewports
const BREATH = 2.4;   // seconds of the sound that goes with the headline of the orbit
const RIM_LIGHT = asked('vien') !== null;   // the orbit's light as split along the rim, instead of as smoke
/* After the last step the stage stands LEAVE viewports longer. Meanwhile it starts to go up as it is, like a curtain, with the
   footer already there behind it (see footerReveal.js). */
const LEAVE = ORBIT ? 0.4 : 0;
// Fast as it starts and slowing to the end, so there is soon room between the edges.
const spread = time => 1 - (1 - clamp((time - SPREAD[0]) / SPREAD[1])) ** 2;

// A line of text split into words and letters, each with its own turn.
const Letters = ({line}) => line.split(' ').map((word, w) => <React.Fragment key={w}>
  <span className="process-word">{[...word].map((letter, i) => <span key={i} className="process-grain soft-grain"><span className="process-letter">{letter}</span></span>)}</span>{' '}
</React.Fragment>);

export default function ProcessSection() {
  const {text} = useLanguage();
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const nameRef = useRef(null);
  const dialRef = useRef(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [glassFailed, setGlassFailed] = useState(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, canvas = canvasRef.current, title = titleRef.current, name = nameRef.current, dial = dialRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const effect = EFFECTS[asked('chu')] || EFFECTS[3];
    const letters = [...title.querySelectorAll('.process-letter')];
    if (effect.words) letters.forEach(letter => { letter.style.opacity = 1; });
    if (effect.words && name) name.querySelectorAll('.process-letter').forEach(letter => { letter.style.opacity = 1; });
    // Sweeps the effect over one block of text: `come` brings it in, `go` takes it out, both 0 to 1.
    // With `scattered`, the words take their turns in no order and fade in as they sharpen.
    const sweeper = (block, scattered) => {
      const parts = [...block.querySelectorAll(effect.words ? '.process-word' : '.process-letter')], seen = parts.map(() => '');
      const whole = TURN + effect.stagger * (parts.length - 1);   // the whole sweep
      let turn = (sweep, i) => clamp((sweep * whole - effect.stagger * i) / TURN);
      if (scattered) {
        const words = [...block.querySelectorAll('.process-word')];
        const chance = i => (Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        const order = words.map((word, i) => i).sort((a, b) => chance(a) - chance(b));
        // Each turn starts somewhere in the first 0.65 of the sweep and lasts the rest.
        const starts = parts.map(part => order.indexOf(words.indexOf(part.closest('.process-word'))) / Math.max(1, words.length - 1) * 0.65);
        turn = (sweep, i) => clamp((sweep - starts[i]) / 0.35);
      }
      return (come, go) => parts.forEach((part, i) => {
        const ease = effect.ease || (v => v);
        const came = ease(turn(come, i)), left = ease(turn(go, i));
        const v = Math.round(came * (1 - left) * 100) / 100, opacity = Math.round((scattered ? came : effect.show(came)) * (1 - left) * 100) / 100;
        const key = `${v} ${opacity}`;
        if (key === seen[i]) return;
        seen[i] = key;
        part.style.opacity = opacity;
        part.style.filter = v < 1 && opacity > 0 ? effect.filter(v) : 'none';
        part.style.color = v < 1 ? colour(v) : '';
        part.style.textShadow = v < 1 && opacity > 0 ? split(v) : 'none';
        if (!effect.words) part.parentElement.style.setProperty('--clear', clamp((v - 0.35) / 0.65).toFixed(3));   // as clear-grain in reveal.css
        if (effect.transform) part.style.transform = v < 1 ? effect.transform(v) : 'none';
      });
    };
    const set = writer(stage);
    const headline = sweeper(title, ORBIT), naming = name && sweeper(name);
    const object = dial.querySelector('.process-object');
    const arc = dial.querySelector('.process-arc'), ticks = [...dial.querySelectorAll('.process-tick')];
    const orbit = ORBIT ? createOrbit(stage, dial, title) : null, stopLight = ORBIT ? runLight(stage, dial) : null;
    let curtain = null, frame = 0, visible = false, last = 0, clock = 0, time = -1, want = 0, step = 0, progress = 0, shown = 0, lead = 0, typed = 0, named = 0, raised = 0, gone = false, breathed = -Infinity, stood = 0, late = false, passed = -Infinity;
    let place = {high: 0, base: 0, half: 0, halfTop: 0, size: 0, top: 0, rise: 0, lift: 0, middle: 0, lit: 3};
    try { curtain = createProcessCurtain(canvas, ORBIT); } catch (error) { canvas.hidden = true; }

    const read = () => {
      const height = stage.offsetHeight;
      let top = -track.getBoundingClientRect().top;
      const held = HELD * height;
      if (orbit && visible && top > held && passed <= held + 1 && top - passed < height && stood < PAUSE && !reduced.matches && holdScroll(window.scrollY - top + held)) top = held;
      passed = top;
      want = clamp((top / height + ENTER) / (INTRO + ENTER)) * END;
      lead = top / height;
      progress = clamp((top - INTRO * height) / (HOLD * STEPS * height));
      gone = Boolean(orbit) && top > (INTRO + HOLD * STEPS) * height;
      const next = Math.min(STEPS - 1, Math.floor(progress * STEPS));
      if (next !== step) { step = next; setActive(next); }
    };
    const render = now => {
      frame = 0;
      if (isStill() || melted()) { last = 0; if (visible) wake(); return; }
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += delta;
      const still = reduced.matches;
      // Follows the scroll, a little softened, in both directions.
      if (still) time = END;
      else if (time < 0) {
        time = want;
        if (orbit && want > STAY) { typed = 1; stood = PAUSE; }   // the page opened further down
      } else {
        const waits = orbit && !gone && time <= STAY && stood < PAUSE, to = waits ? Math.min(want, STAY) : want;
        if (waits && want > STAY) late = true;
        let next = Math.abs(to - time) < 0.01 ? to : time + (to - time) * (1 - Math.exp(-delta * 9));
        if (late && !gone) next = Math.min(next, time + delta * (time < MELTED ? MELTING : DRAWING));
        time = next;
        if (gone || want - time < 0.05) late = false;
      }
      shown = still || Math.abs(progress - shown) < 0.001 ? progress : shown + (progress - shown) * (1 - Math.exp(-delta * 7));
      // t is the clock of the opening; s is the same clock for all that follows the title.
      const t = time, s = t - LEAD;
      const open = ORBIT ? PINCH * glide(t, PINCHED) + (1 - PINCH) * glide(s, PART) : glide(t, OPEN), grow = glide(t, GROW), settle = glide(t, SETTLE);
      // With reduced motion nothing plays: the headline shows first, and scrolling on swaps it for the dial.
      const words = still && lead >= 0.15 ? 0 : 1;
      const show = still ? 1 - words : glide(t, SHOW);
      if (!orbit) {
        const size = mix(place.half * mix(0.62, 1, grow), place.size, settle);
        const top = mix(place.halfTop + (1 - grow) * place.rise, place.top, settle);
        dial.style.transform = `translate(-50%, ${top.toFixed(1)}px) scale(${(size / place.base).toFixed(4)})`;
        // Even with the scroll: soft and dim at first, then brighter and sharper to the end.
        const lit = still ? 1 - words : clamp((t - GLASS[0]) / GLASS[1]);
        set('--glass', clamp(lit / 0.02) * (0.05 + 0.95 * lit));
        object.style.filter = lit > 0 && lit < 1 ? `brightness(${(0.6 + 0.4 * lit).toFixed(3)}) blur(${(7 * (1 - lit) ** 1.5).toFixed(2)}px)` : '';
        set('--show', show);
      }
      // The way through the four steps: a quarter of the circle for each, and the ticks it passes light up.
      const turned = shown * 360;
      if (!orbit) {
        arc.style.strokeDasharray = `${turned.toFixed(2)} 360`;
        arc.style.opacity = shown > 0.001 ? 1 : 0;
        ticks.forEach((tick, i) => tick.style.setProperty('--on', clamp((turned - TICKS[i].angle) / 6 + (i ? 0 : 1)).toFixed(3)));
      }
      // The headline shows in the middle, goes to the top to make room, and leaves upwards as the circle comes up.
      // The letters follow the scroll softly and at a bounded pace, so a notch of the wheel does not throw them in at once.
      const ease = 1 - Math.exp(-delta * 6), follow = (from, to, most) => Math.abs(to - from) < 0.002 ? to : from + Math.max(-most, Math.min(most, (to - from) * ease));
      const o = s - READ;   // the orbit's own clock
      const past = orbit ? gone : s >= SHOW[0];   // scrolled on past it: catch up
      const goal = still ? 1 : orbit ? +(s >= FROM) : clamp((s - place.lit) / LIT), before = typed;
      typed = still ? goal : follow(typed, goal, delta / (past ? 0.3 : orbit ? !goal ? LEAVING : want > STAY - 0.05 ? HURRIED : SHOWING : PACE));
      if (orbit && !still) typed = Math.min(typed, clamp((s - CLEARED) / (FROM - CLEARED)));
      stood = typed === 1 ? stood + delta : 0;
      const rise = still ? 1 - words : typed > 0.995 || past ? glide(t, RISE) : 0;
      raised = still ? rise : follow(raised, rise, delta / 0.6);
      const up = raised;
      let off = glide(t, FADE);
      let lens = null, melt = 0;
      if (orbit) {
        ({off, lens, melt} = orbit(o, still, words, place, shown));
        lens.fill = shown;
        lens.rim = RIM_LIGHT;
      }
      else title.style.transform = `translateY(${((1 - up) * place.middle - (still ? 0 : settle) * place.lift).toFixed(1)}px)`;
      const come = typed, go = orbit ? 0 : still ? 1 - words : clamp((t - GONE[0]) / GONE[1]);
      // The headline of the orbit comes in slowly by itself: one breath as its first words show, not again while scrolling to and fro.
      if (!orbit) revealed(come - before);
      else if (before === 0 && come > 0 && !past && !still && now - breathed > BREATH * 2000) { breathed = now; revealing(BREATH); }
      headline(come, go);
      // The title follows the scroll at a bounded pace too.
      if (naming) {
        named = follow(named, still ? 0 : glide(t, NAME), delta / 0.5);
        naming(named, 0);
        name.style.opacity = (1 - glide(s, UNNAME)).toFixed(3);
        set('--marks', (still ? 1 : named) * (1 - melt));
      }
      // What has gone up out of the window is not drawn, with some room for the scroll of this very frame.
      const above = (lead - INTRO - HOLD * STEPS - LEAVE) * place.high - 160;
      curtain?.draw({above, line: glide(t, LINE), open, full: spread(s), off, beam: 0, time: still ? 0 : clock, lens});
      if (visible && !still && (lens?.on > 0 || time !== want || shown !== progress || typed !== goal || (orbit && typed === 1 && stood < PAUSE) || raised !== rise || (naming && named !== glide(time, NAME)))) wake();
      else last = 0;
    };
    const melted = () => track.parentElement.hasAttribute('data-melted');   // on its way up, see footerReveal.js
    const wake = () => { if (!frame) frame = requestAnimationFrame(render); };
    const onScroll = () => { read(); if (visible) wake(); };
    const resize = () => {
      const width = stage.clientWidth, height = stage.clientHeight, k = Math.min(1, width / 1440);
      // Whole on the screen, the circle (0.944 of its box) takes the height of the stage.
      const size = Math.min((height - 32) / 0.944, width * 0.96 / 0.944), top = (height - size) / 2;
      // Half seen, it has the size of the drawing, with its top under the headline.
      const half = Math.max(1250 * width / 1440, size * 1.2);
      const tall = title.offsetHeight, foot = title.offsetTop + tall;
      // Its middle stays near the foot of the screen, so only the upper half shows (also on a narrow screen).
      const halfTop = Math.max(foot + 72 * k, height * 0.36, height * 0.95 - half * 0.472) - half * 0.028;
      const base = Math.max(size, half);
      // When the two edges stand ROOM clear of the middle (as the curtain draws them).
      let lit = SPREAD[0];
      while (lit < SPREAD[0] + SPREAD[1] && mix(0.004 + 0.014 * glide(lit, OPEN), 0.72, spread(lit)) < ROOM) lit += 0.02;
      place = {high: height, base, half, halfTop, size, top, rise: height * 0.3, lift: height * 0.16, middle: (height - tall) / 2 - title.offsetTop, lit};
      dial.dataset.fit = (size / base).toFixed(4);
      dial.style.setProperty('--fit', dial.dataset.fit);
      dial.style.width = `${base}px`;
      const words = [...title.querySelectorAll('.process-word')];
      const across = Math.max(...words.map(word => word.offsetLeft + word.offsetWidth)) - Math.min(...words.map(word => word.offsetLeft));
      curtain?.resize(width, height, Math.min(1.25, window.devicePixelRatio || 1), across / width);
      read();
      wake();
    };
    const lost = event => { event.preventDefault(); curtain = null; canvas.hidden = true; };
    const sizes = new ResizeObserver(resize);
    sizes.observe(stage);
    sizes.observe(title);
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { read(); wake(); }
    });
    views.observe(track);
    const arrivals = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); arrivals.disconnect(); }
    }, {rootMargin: '100% 0px'});
    arrivals.observe(track);
    canvas.addEventListener('webglcontextlost', lost);
    window.addEventListener('scroll', onScroll, {passive: true});
    reduced.addEventListener('change', wake);
    return () => {
      cancelAnimationFrame(frame);
      stopLight?.();
      sizes.disconnect();
      views.disconnect();
      arrivals.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('scroll', onScroll);
      reduced.removeEventListener('change', wake);
      // The canvas stays with the component, so its context is kept for the next mount.
    };
  }, [text]);   // another language has other letters

  const goTo = index => {
    const height = stageRef.current.offsetHeight;
    const top = pageTop(trackRef.current) + (INTRO + HOLD * (index + (ORBIT ? 0.04 : 0.6))) * height;   // in the orbit, where the strong ring has just touched its dot
    window.scrollTo({top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  };

  return <section id="process" className={`process-section${ORBIT ? ' is-orbit' : ''}`} aria-label={text.sections.process}>
    <div ref={trackRef} className="process-track" style={{'--length': 1 + INTRO + HOLD * STEPS + LEAVE}}>
      <div ref={stageRef} className="process-stage">
        <canvas ref={canvasRef} className="process-curtain" aria-hidden="true"/>
        <h2 ref={titleRef} data-text="process-title" className="process-title" aria-label={text.headline.join(' ')}>
          {text.headline.map(line => <span key={line} className="process-line" aria-hidden="true">
            <Letters line={line}/>
          </span>)}
        </h2>
        {ORBIT && <p ref={nameRef} className="process-name" aria-label={text.processName.join(' ')}>
          {text.processName.map(line => <span key={line} className="process-name-line" aria-hidden="true">
            <Letters line={line}/>
          </span>)}
        </p>}
        <div className="process-marks" aria-hidden="true"/>
        {ORBIT && <OrbitWords label={text.sections.process} steps={text.steps} about={text.stepAbout} active={active}/>}
        {ORBIT && <OrbitArrows steps={text.steps} active={active} goTo={goTo}/>}
        <div ref={dialRef} className="process-dial">
          {ORBIT ? <OrbitDisc steps={text.steps} active={active} goTo={goTo}>
          <div className="process-object">
            {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={active} onFail={() => setGlassFailed(true)}/></Suspense>}
          </div>
          </OrbitDisc> : <>
          <svg viewBox="0 0 1250 1250" aria-hidden="true">
            <circle className="process-circle" cx="625" cy="625" r="590"/>
            <circle className="process-arc" cx="625" cy="625" r="590" pathLength="360" transform="rotate(-90 625 625)"/>
            {TICKS.map(({angle, length}) => <path key={angle} className="process-tick" d={`M625 37v${length}`} transform={`rotate(${angle} 625 625)`}/>)}
          </svg>
          <div className="process-object">
            {near && !glassFailed && <Suspense fallback={null}><ProcessGlass step={active} onFail={() => setGlassFailed(true)}/></Suspense>}
          </div>
          {text.steps.map((name, index) => <button key={index} data-text="process-step" type="button" className={`process-label glass-link at-${index}`}
            aria-current={active === index ? 'step' : undefined} onClick={() => goTo(index)}><GlassLink>{name}</GlassLink></button>)}
          </>}
        </div>
      </div>
    </div>
  </section>;
}
