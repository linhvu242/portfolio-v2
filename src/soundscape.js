/*
 * The sound of the page, made in the browser with Web Audio, so there is no file to load or to license.
 *   music  a quiet, airy pad that leans between two chords for each section, and now and then a few
 *          bell-like notes that are answered from the other side
 *   wind   air, mostly echo, that rises with the speed of the scroll
 *   click  one small, clean drop
 */
const MUSIC_LEVEL = 0.4, WIND_LEVEL = 0.05, CLICK_LEVEL = 0.18;
const CHORD_FADE = 3.5;    // seconds from one section's chords to the next
const LEAN_EVERY = 10;     // seconds a chord is held before it leans to the other one of its section
const BEAT = 0.46;         // seconds between the notes of a phrase

// Hz, low to high: the two chords of each section, all from the A major scale so any follows any.
const CHORDS = {
  top: [[110, 164.81, 246.94, 277.18], [92.5, 138.59, 220, 329.63]],
  work: [[92.5, 164.81, 220, 277.18], [73.42, 146.83, 220, 329.63]],
  process: [[73.42, 146.83, 220, 277.18], [82.41, 123.47, 207.65, 329.63]],
  contact: [[82.41, 164.81, 246.94, 277.18], [110, 164.81, 220, 329.63]]
};
const PHRASE_NOTES = [440, 493.88, 554.37, 659.25, 739.99, 880];   // A major pentatonic
const PAD_LEVELS = [0.1, 0.075, 0.06, 0.04], PAD_SIDES = [-0.2, 0.3, -0.35, 0.2];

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

  const music = gainNode(context, 0, limiter, gainNode(context, 0.5, echo));
  music.gain.setTargetAtTime(MUSIC_LEVEL, context.currentTime, 1.2);
  // Past the limiter, which opens too slowly for the very first click.
  const clicks = gainNode(context, CLICK_LEVEL, volume, gainNode(context, 0.15, echo));

  const wind = gainNode(context, 0, gainNode(context, 0.15, limiter), echo);
  const windTone = context.createBiquadFilter();
  windTone.type = 'bandpass';
  windTone.frequency.value = 400;
  windTone.Q.value = 0.7;
  windTone.connect(wind);
  const air = context.createBufferSource();
  air.buffer = noiseBuffer(context, 4);
  air.loop = true;
  air.connect(windTone);
  air.start();

  let pad = null, section = null;

  function setSection(name) {
    if (!CHORDS[name]) return;
    const now = context.currentTime;
    if (name === section) {
      if (now < pad.leansAt) return;
      pad.leansAt = now + LEAN_EVERY;
      pad.chord = 1 - pad.chord;
      pad.voices.forEach((voice, i) => voice.frequency.setTargetAtTime(CHORDS[name][pad.chord][i], now, 1.8));
      return;
    }
    section = name;
    if (pad) {
      pad.level.gain.cancelScheduledValues(now);
      pad.level.gain.setTargetAtTime(0, now, CHORD_FADE / 4);
      [...pad.voices, ...pad.breaths].forEach(source => source.stop(now + CHORD_FADE * 2));
    }
    const level = gainNode(context, 0, music);
    level.gain.setTargetAtTime(1, now, CHORD_FADE / 3);
    const breaths = [];
    const voices = CHORDS[name][0].map((frequency, i) => {
      const voice = context.createOscillator();
      const loudness = gainNode(context, PAD_LEVELS[i], panner(context, PAD_SIDES[i], level));
      voice.type = i === 3 ? 'triangle' : 'sine';
      voice.frequency.value = frequency;
      voice.connect(loudness);
      voice.start();
      const breath = context.createOscillator();   // each voice swells in its own time
      breath.frequency.value = 0.04 + i * 0.013;
      breath.connect(gainNode(context, PAD_LEVELS[i] * 0.35, loudness.gain));
      breath.start();
      breaths.push(breath);
      return voice;
    });
    pad = {level, voices, breaths, chord: 0, leansAt: now + LEAN_EVERY};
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

  /** speed: 0 (still) to 1 (fast) */
  function setWind(speed) {
    const now = context.currentTime;
    const settle = speed > 0 ? 0.12 : 0.4;
    wind.gain.setTargetAtTime(speed * WIND_LEVEL, now, settle);
    windTone.frequency.setTargetAtTime(400 + speed * 900, now, settle);
  }

  function click() {
    const start = context.currentTime + 0.005;
    const pitch = 0.98 + Math.random() * 0.04;   // never twice quite the same
    const voice = context.createOscillator();
    const level = gainNode(context, 0, clicks);
    voice.frequency.setValueAtTime(1650 * pitch, start);
    voice.frequency.exponentialRampToValueAtTime(1200 * pitch, start + 0.06);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(1, start + 0.003);
    level.gain.setTargetAtTime(0, start + 0.003, 0.018);
    voice.connect(level);
    voice.start(start);
    voice.stop(start + 0.25);
  }

  return {volume, setSection, setWind, phrase, click};
}
