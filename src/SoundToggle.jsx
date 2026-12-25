import React, {useEffect, useRef, useState} from 'react';
import {createSoundscape} from './soundscape';
import {chosenClick} from './clickSounds';
import {listenToReveals} from './revealSound';
import {topOf} from './footerReveal';
import {useLanguage} from './i18n';
import './sound.css';

const FADE = 0.4;          // seconds, when the sound is turned off or the tab is left
const LOOK_EVERY = 200;    // ms between two looks at the section in view
const FAST_REVEAL = 1.2;   // titles per second that follow the scroll, at which the sweep is at its loudest
const TOGETHER = 1500;     // ms
const TAP_SLOP = 10;       // px a finger may move and still tap

/** The section under the middle of the screen. */
const sectionInView = () => ['contact', 'process', 'work', 'top'].find(id => {
  const section = document.getElementById(id);
  return section && topOf(section) <= innerHeight / 2;
});

/*
 * The button that turns the music and the clicks on and off. The music starts with the page where the browser
 * lets it. Most play no sound before the visitor has touched the page, so there the first click, tap, swipe or
 * key starts it.
 */
export default function SoundToggle({page}) {
  const {text} = useLanguage();
  const [on, setOn] = useState(true);   // at every visit: turning it off lasts until the page is left
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);   // the browser holds the sound back until the visitor presses
  const [atEnd, setAtEnd] = useState(false);
  const [overWorks, setOverWorks] = useState(false);
  const onRef = useRef(on);
  const applyRef = useRef(() => {});
  const pressRef = useRef(() => {});
  const wokeRef = useRef(false);   // the press under way is the one that started the sound

  useEffect(() => applyRef.current(), [on]);

  useEffect(() => {
    let context = null, sound = null, timer = 0, sleep = 0, nextPhrase = 0;
    let lastMove = 0, still = 0, lastSweep = 0;
    const press = new Map();   // where each finger came down
    const wanted = () => onRef.current && !document.hidden;

    const look = () => {
      if (context.state !== 'running') return;   // its clock stands still, and all would sound at once later
      const now = performance.now();
      sound.setSection(sectionInView());
      if (now > nextPhrase) {
        if (nextPhrase) sound.phrase();
        nextPhrase = now + 4000 + Math.random() * 3500;
      }
    };
    const apply = () => {
      if (!context) return;
      clearTimeout(sleep);
      clearInterval(timer);
      if (wanted()) {
        context.resume().catch(() => {});
        sound.volume.gain.setTargetAtTime(1, context.currentTime, FADE / 3);
        look();
        timer = setInterval(look, LOOK_EVERY);
      } else {
        sound.volume.gain.setTargetAtTime(0, context.currentTime, FADE / 3);
        sleep = setTimeout(() => context.suspend().catch(() => {}), FADE * 1500);
      }
    };
    applyRef.current = apply;

    const sounding = () => context?.state === 'running' && wanted();
    const stopReveals = listenToReveals({
      // At the foot of the page the name follows the title so closely that they share one sweep.
      starts: seconds => {
        const now = performance.now();
        if (!sounding() || now - lastSweep < TOGETHER) return;
        lastSweep = now;
        sound.sweep(seconds);
      },
      moved: share => {
        if (!sounding()) return;
        const now = performance.now(), seconds = Math.min(Math.max(now - lastMove, 8), 50) / 1000;
        lastMove = now;
        sound.followSweep(Math.min(share / seconds / FAST_REVEAL, 1));
        clearTimeout(still);
        still = setTimeout(() => sound.followSweep(0), 120);
      }
    });

    /** Starts the sound unless it is off or already plays. Returns whether it already played. */
    const start = () => {
      if (!onRef.current) return false;
      if (!context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return false;
        context = new Context();
        sound = createSoundscape(context);
        context.onstatechange = () => { setPlaying(context.state === 'running'); if (wanted()) look(); };
      } else if (context.state === 'running') return true;
      apply();
      return false;
    };
    const pressed = () => {
      if (!onRef.current) return;
      wokeRef.current = !start();
      sound?.click(chosenClick());
    };
    pressRef.current = pressed;
    // A mouse sounds as it goes down. A finger may be about to scroll, so it sounds as it is lifted.
    const down = event => {
      if (event.pointerType === 'mouse') { if (event.button === 0) pressed(); else start(); }
      else press.set(event.pointerId, [event.clientX, event.clientY]);
    };
    const up = event => {
      const from = press.get(event.pointerId);
      press.delete(event.pointerId);
      if (from && Math.hypot(event.clientX - from[0], event.clientY - from[1]) < TAP_SLOP) pressed();
    };
    const cancel = event => press.delete(event.pointerId);
    const keyed = event => { if (event.isTrusted && event.detail === 0) pressed(); };   // Enter or Space on a button

    // Neither sounds itself. Enter and Space on the button are left to its click.
    const touched = () => start();
    const typed = event => { if (!event.target.closest?.('.sound-toggle')) start(); };

    const options = {capture: true, passive: true};
    const listeners = [[window, 'pointerdown', down], [window, 'pointerup', up], [window, 'pointercancel', cancel],
      [window, 'click', keyed], [window, 'click', touched], [window, 'touchend', touched], [window, 'keydown', typed], [document, 'visibilitychange', apply]];
    listeners.forEach(([target, name, run]) => target.addEventListener(name, run, options));
    start();
    return () => {
      listeners.forEach(([target, name, run]) => target.removeEventListener(name, run, options));
      stopReveals();
      clearInterval(timer);
      clearTimeout(sleep);
      clearTimeout(still);
      applyRef.current = () => {};
      if (context) { context.onstatechange = null; context.close(); }
    };
  }, []);

  // Sound that is on but not heard would look broken, so the button then says what to do. Not at once: where the
  // browser allows it, the sound needs a moment to start.
  useEffect(() => {
    if (!on || playing) { setWaiting(false); return undefined; }
    const timer = setTimeout(() => setWaiting(true), 1000);
    return () => clearTimeout(timer);
  }, [on, playing]);

  // At the end of the page the button joins the last line of the footer, see sound.css.
  useEffect(() => {
    const footer = document.querySelector('.site-footer'), bar = footer.querySelector('.site-footer-bar');
    // The line can lie on the screen with the Process section still over it, see footerReveal.js.
    const look = () => {
      const {top, bottom, height} = bar.getBoundingClientRect();
      setAtEnd(bottom - height * 0.1 <= innerHeight && topOf(footer) < top - height);
    };
    const sizes = new ResizeObserver(look);
    sizes.observe(document.body);
    window.addEventListener('scroll', look, {passive: true});
    window.addEventListener('resize', look);
    return () => {
      sizes.disconnect();
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
  }, [page]);

  // Over the pictures of Works it is plain white with a shadow: the blend would leave it grey on grey there.
  useEffect(() => {
    const pictures = document.querySelector('.work-design-grid');
    if (!pictures) { setOverWorks(false); return undefined; }
    const observer = new IntersectionObserver(([entry]) => setOverWorks(entry.isIntersecting), {rootMargin: '-92% 0px 0px 0px'});
    observer.observe(pictures);
    return () => observer.disconnect();
  }, [page]);

  const toggle = () => {
    // Whoever presses it while the browser still holds the sound back wants to hear it, not to turn it off.
    if (on && wokeRef.current) return;
    onRef.current = !on;
    setOn(!on);
    pressRef.current();   // within the press itself, or the browser would not let the sound start
  };

  return <button data-text="sound" type="button" className={`sound-toggle${on && playing ? ' is-playing' : ''}${waiting ? ' is-waiting' : ''}${atEnd ? ' is-at-end' : ''}${overWorks ? ' is-over-works' : ''}`} aria-pressed={on && !waiting}
    onClick={toggle}>
    <span className="framed-words">{waiting ? text.soundWaits : text.sound}</span>
    <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true">
      <path d="M-12 6.5c2.2 0 3.8-5 6-5s3.8 5 6 5 3.8-5 6-5 3.8 5 6 5 3.8-5 6-5 3.8 5 6 5"/>
    </svg>
  </button>;
}
