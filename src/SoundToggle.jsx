import React, {useEffect, useRef, useState} from 'react';
import {createSoundscape} from './soundscape';
import {chosenClick} from './clickSounds';
import {listenToReveals} from './revealSound';
import {useLanguage} from './i18n';
import './sound.css';

const STORAGE_KEY = 'portfolio-sound';
const FADE = 0.4;          // seconds, when the sound is turned off or the tab is left
const LOOK_EVERY = 200;    // ms between two looks at the section in view
const FAST_REVEAL = 1.2;   // titles per second that follow the scroll, at which the sweep is at its loudest
const TOGETHER = 100;      // ms
const TAP_SLOP = 10;       // px a finger may move and still tap

const savedSound = () => {
  try { return localStorage.getItem(STORAGE_KEY) !== 'off'; } catch (error) { return true; }
};

/** The section under the middle of the screen. */
const sectionInView = () => ['contact', 'process', 'work', 'top'].find(id =>
  document.getElementById(id)?.getBoundingClientRect().top <= innerHeight / 2);

/*
 * The button that turns the music and the clicks on and off. A browser plays no sound before the visitor
 * has pressed something, so the first press anywhere on the page starts the music.
 */
export default function SoundToggle() {
  const {text} = useLanguage();
  const [on, setOn] = useState(savedSound);
  const [playing, setPlaying] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const onRef = useRef(on);
  const applyRef = useRef(() => {});
  const pressRef = useRef(() => {});

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch (error) { /* storage unavailable */ }
    applyRef.current();
  }, [on]);

  useEffect(() => {
    let context = null, sound = null, timer = 0, sleep = 0, nextPhrase = 0;
    let lastMove = 0, still = 0, lastSweep = 0;
    const press = new Map();   // where each finger came down
    const wanted = () => onRef.current && !document.hidden;

    const look = () => {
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
      // Parts that start together share one sweep; one that follows close behind another is softer.
      starts: seconds => {
        const now = performance.now(), gap = now - lastSweep;
        if (!sounding() || gap < TOGETHER) return;
        lastSweep = now;
        sound.sweep(seconds, gap < 1000 ? 0.55 : 0.9);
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

    const pressed = () => {
      if (!onRef.current) return;
      if (!context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        context = new Context();
        sound = createSoundscape(context);
        context.onstatechange = () => setPlaying(context.state === 'running');
        apply();
      } else if (context.state !== 'running') apply();
      sound.click(chosenClick());
    };
    pressRef.current = pressed;
    // A mouse sounds as it goes down. A finger may be about to scroll, so it sounds as it is lifted.
    const down = event => {
      if (event.pointerType === 'mouse') { if (event.button === 0) pressed(); }
      else press.set(event.pointerId, [event.clientX, event.clientY]);
    };
    const up = event => {
      const from = press.get(event.pointerId);
      press.delete(event.pointerId);
      if (from && Math.hypot(event.clientX - from[0], event.clientY - from[1]) < TAP_SLOP) pressed();
    };
    const cancel = event => press.delete(event.pointerId);
    const keyed = event => { if (event.isTrusted && event.detail === 0) pressed(); };   // Enter or Space on a button

    const options = {capture: true, passive: true};
    const listeners = [[window, 'pointerdown', down], [window, 'pointerup', up], [window, 'pointercancel', cancel],
      [window, 'click', keyed], [document, 'visibilitychange', apply]];
    listeners.forEach(([target, name, run]) => target.addEventListener(name, run, options));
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

  // At the end of the page the button steps below the last rule, clear of the large name.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAtEnd(entry.intersectionRatio >= 0.9), {threshold: 0.9});
    observer.observe(document.querySelector('.site-footer-sign'));
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    onRef.current = !on;
    setOn(!on);
    pressRef.current();   // within the press itself, or the browser would not let the sound start
  };

  return <button type="button" className={`sound-toggle${on && playing ? ' is-playing' : ''}${atEnd ? ' is-at-end' : ''}`} aria-pressed={on}
    onClick={toggle}>
    {text.sound}
    <svg width="24" height="8" viewBox="0 0 24 8" aria-hidden="true">
      <path d="M-12 6.5c2.2 0 3.8-5 6-5s3.8 5 6 5 3.8-5 6-5 3.8 5 6 5 3.8-5 6-5 3.8 5 6 5"/>
    </svg>
  </button>;
}
