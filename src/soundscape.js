/*
 * The sound of the page, made in the browser with Web Audio, so there is no file to load or to license.
 *   music  a quiet, airy pad that changes between two chords for each section, and now and then a few
 *          bell-like notes that are answered from the other side
 *   sweep  a breath of air with a tone that slides up in it, only while a large title comes in, see revealSound.js.
 *          Nothing else may slide or swell like it, so the chords fade into each other
 *   click  see clickSounds.js
 */
import {createClicks} from './clickSounds';

const MUSIC_LEVEL = 0.25, AIR_LEVEL = 0.07, SLIDE_LEVEL = 0.007;
export const CLICK_LEVEL = 0.11;
const AIR_LOW = 400, AIR_HIGH = 950;    // Hz, the pitch of the air when faint and when loud
const SLIDE_LOW = 277.18, SLIDE_HIGH = 329.63;   // Hz, both in every chord's scale
const START_FADE = 0.45;   // seconds until the music is there: slower, and whoever turns it on thinks it is not
const CHORD_FADE = 3.5;    // seconds from one chord to the next
const CHORD_LENGTH = 12;   // seconds a chord is held before the other one of its section
const BEAT = 0.46;         // seconds between the notes of a phrase

// Hz, low to high: the two chords of each section, all from the A major scale so any follows any.
const CHORDS = {
  top: [[110, 164.81, 246.94, 277.18], [92.5, 138.59, 220, 329.63]],
  work: [[92.5, 164.81, 220, 277.18], [73.42, 146.83, 220, 329.63]],
  process: [[73.42, 146.83, 220, 277.18], [82.41, 123.47, 207.65, 329.63]],
  contact: [[82.41, 164.81, 246.94, 277.18], [110, 164.81, 220, 329.63]]
};
const PHRASE_NOTES = [440, 493.88, 554.37, 659.25, 739.99, 880];   // A major pentatonic
// All but the highest note are kept very faint: a held, pure tone below some 250 Hz is heard as a hum.
const PAD_LEVELS = [0.0037, 0.0079, 0.009, 0.04], PAD_SIDES = [-0.2, 0.3, -0.35, 0.2];

function noiseBuffer(context, seconds, shape = () => 1, channels = 1) {
  const length = Math.round(context.sampleRate * seconds);
  const buffer = context.createBuffer(channels, length, context.sampleRate);
  for (let channel = 0; channel < channels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / length);
  }
  return buffer;
}

function gainNode(context, value, ...targets) {
  const node = context.createGain();
  node.gain.value = value;
  targets.forEach(target => node.connect(target));
  return node;
}

function panner(context, side, ...targets) {
  const node = context.createStereoPanner();
  node.pan.value = side;
  targets.forEach(target => node.connect(target));
  return node;
}

/** Plays into `context`, which may also be an OfflineAudioContext. */
export function createSoundscape(context) {
  const volume = gainNode(context, 1, context.destination);
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.ratio.value = 12;
  limiter.connect(volume);
  const echo = context.createConvolver();
  echo.buffer = noiseBuffer(context, 3.2, t => (1 - t) ** 3, 2);
  echo.connect(limiter);

  const music = gainNode(context, MUSIC_LEVEL, limiter, gainNode(context, 0.5, echo));
  // Past the limiter, which opens too slowly for the very first click.
  const click = createClicks(context, gainNode(context, CLICK_LEVEL, volume, gainNode(context, 0.15, echo)));

  const air = gainNode(context, AIR_LEVEL, gainNode(context, 0.15, limiter), echo);
  const slides = gainNode(context, SLIDE_LEVEL, limiter, gainNode(context, 0.7, echo));
  const noise = noiseBuffer(context, 4);

  /** A silent sweep. `levels` take its loudness, `air` and `slide` its pitch, and whoever made it stops the `sources`. */
  function makeSweep() {
    const airLevel = gainNode(context, 0, air), slideLevel = gainNode(context, 0, slides);
    const tone = context.createBiquadFilter();
    tone.type = 'bandpass';
    tone.frequency.value = AIR_LOW;
    tone.Q.value = 0.7;
    tone.connect(airLevel);
    const hiss = context.createBufferSource();
    hiss.buffer = noise;
    hiss.loop = true;
    hiss.connect(tone);
    hiss.start(context.currentTime, Math.random() * noise.duration);
    const slide = context.createOscillator();
    slide.type = 'triangle';
    slide.frequency.value = SLIDE_LOW;
    slide.connect(slideLevel);
    slide.start();
    return {levels: [airLevel.gain, slideLevel.gain], air: tone.frequency, slide: slide.frequency, sources: [hiss, slide]};
  }
  const held = makeSweep();

  let pad = null, section = null;

  /** To be called again and again with the section in view: it also changes the chord when that is due. */
  function setSection(name) {
    if (!CHORDS[name]) return;
    if (name !== section) playChord(name, 0);
    else if (context.currentTime >= pad.endsAt) playChord(name, 1 - pad.chord);
  }

  function playChord(name, chord) {
    const now = context.currentTime;
    section = name;
    if (pad) {
      pad.level.gain.cancelScheduledValues(now);
      pad.level.gain.setTargetAtTime(0, now, CHORD_FADE / 4);
      pad.low.gain.cancelScheduledValues(now);
      pad.low.gain.setTargetAtTime(0, now, 0.25);
      pad.sources.forEach(source => source.stop(now + CHORD_FADE * 2));
    }
    const level = gainNode(context, 0, music);
    level.gain.setTargetAtTime(1, now, (pad ? CHORD_FADE : START_FADE) / 3);
    // Two low notes at once would throb, so the new one waits until the old one has gone.
    const low = gainNode(context, pad ? 0 : 1, level);
    if (pad) low.gain.setTargetAtTime(1, now + 1.2, 0.5);
    const sources = CHORDS[name][chord].flatMap((frequency, i) => {
      const voice = context.createOscillator();
      const loudness = gainNode(context, PAD_LEVELS[i], panner(context, PAD_SIDES[i], i ? level : low));
      voice.type = i === 3 ? 'triangle' : 'sine';
      voice.frequency.value = frequency;
      voice.connect(loudness);
      voice.start();
      const breath = context.createOscillator();   // each voice swells in its own time
      breath.frequency.value = 0.04 + i * 0.013;
      breath.connect(gainNode(context, PAD_LEVELS[i] * 0.35, loudness.gain));
      breath.start();
      return [voice, breath];
    });
    pad = {level, low, sources, chord, endsAt: now + CHORD_LENGTH};
  }

  function bell(frequency, loudness, side, start) {
    const voice = context.createOscillator();
    const level = gainNode(context, 0, panner(context, side, music));
    voice.frequency.value = frequency;
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(loudness, start + 0.015);
    level.gain.setTargetAtTime(0, start + 0.015, 0.22);
    voice.connect(level);
    voice.start(start);
    voice.stop(start + 2);
  }

  /** Two to four notes that step up and down the scale, each answered more softly from the other side. */
  function phrase() {
    const side = Math.random() < 0.5 ? -0.5 : 0.5;
    const count = 2 + Math.floor(Math.random() * 3);
    let step = Math.floor(Math.random() * PHRASE_NOTES.length);
    for (let i = 0; i < count; i++) {
      const start = context.currentTime + 0.05 + i * BEAT;
      bell(PHRASE_NOTES[step], 0.075, side, start);
      bell(PHRASE_NOTES[step], 0.03, -side, start + BEAT * 0.75);
      const way = Math.random() < 0.5 ? -1 : 1;
      step += PHRASE_NOTES[step + way] ? way : -way;
    }
  }

  /** For a title that follows the scroll. speed: 0 (still) to 1 (fast) */
  function followSweep(speed) {
    const now = context.currentTime;
    const settle = speed > 0 ? 0.1 : 0.2;
    held.levels.forEach(level => level.setTargetAtTime(speed, now, settle));
    held.air.setTargetAtTime(AIR_LOW + speed * (AIR_HIGH - AIR_LOW), now, settle);
    held.slide.setTargetAtTime(speed > 0 ? SLIDE_HIGH : SLIDE_LOW, now, speed > 0 ? 0.35 : 0.6);
  }

  /** For a title that comes in by itself: like --reveal-ease, fastest after a third of the time. */
  function sweep(seconds) {
    const now = context.currentTime, peak = now + seconds * 0.4;
    const {levels, air: tone, slide, sources} = makeSweep();
    levels.forEach(level => {
      level.setValueAtTime(0, now);
      level.linearRampToValueAtTime(1, peak);
      level.setTargetAtTime(0, peak, seconds * 0.2);
    });
    tone.setValueAtTime(AIR_LOW, now);
    tone.exponentialRampToValueAtTime(AIR_HIGH, peak);
    tone.setTargetAtTime(AIR_LOW * 1.5, peak, seconds * 0.3);
    slide.setValueAtTime(SLIDE_LOW, now);
    slide.exponentialRampToValueAtTime(SLIDE_HIGH, now + seconds * 0.6);
    sources.forEach(source => source.stop(now + seconds * 1.6));
  }

  return {volume, setSection, followSweep, sweep, phrase, click};
}
