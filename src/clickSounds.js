/*
 * The sounds a press can make. Each is a few short strikes, a tone or a piece of filtered noise:
 *   at      seconds after the press
 *   tone    the wave, gliding `from` one pitch `to` another in `glide` seconds (Hz)
 *   noise   the filter; `from` is its frequency and `q` how narrow it is
 *   decay   how fast it dies away, in seconds; `attack` how fast it comes
 */
export const CLICK_SOUNDS = [
  {id: 'drop', name: 'Tích trong', note: 'tiếng đang dùng, nhỏ và gọn', strikes: [
    {tone: 'sine', from: 1650, to: 1200, glide: 0.06, level: 1, attack: 0.003, decay: 0.018}]},
  {id: 'mouse', name: 'Chuột máy tính', note: 'lách cách, nhấn rồi nhả', strikes: [
    {noise: 'bandpass', from: 3200, q: 1.2, level: 4, decay: 0.004},
    {tone: 'triangle', from: 1900, to: 900, glide: 0.01, level: 0.5, decay: 0.005},
    {at: 0.075, noise: 'bandpass', from: 4300, q: 1.4, level: 2.6, decay: 0.003}]},
  {id: 'key', name: 'Phím cơ', note: 'cộc, trầm và chắc', strikes: [
    {noise: 'bandpass', from: 1500, q: 0.9, level: 1.6, decay: 0.006},
    {tone: 'triangle', from: 260, to: 150, glide: 0.04, level: 1.1, decay: 0.022}]},
  {id: 'wood', name: 'Gõ gỗ', note: 'cốc, ấm và khô', strikes: [
    {tone: 'sine', from: 860, to: 780, glide: 0.03, level: 1, decay: 0.02},
    {tone: 'sine', from: 2150, to: 2000, glide: 0.02, level: 0.35, decay: 0.008}]},
  {id: 'water', name: 'Giọt nước', note: 'tủm, cao độ vút lên', strikes: [
    {tone: 'sine', from: 480, to: 1500, glide: 0.09, level: 1, attack: 0.008, decay: 0.032}]},
  {id: 'bubble', name: 'Bong bóng', note: 'bụp, tròn và vui', strikes: [
    {tone: 'sine', from: 260, to: 720, glide: 0.045, level: 1.2, attack: 0.004, decay: 0.02}]},
  {id: 'glass', name: 'Chạm ly', note: 'keng, ngân dài hơn', strikes: [
    {tone: 'sine', from: 2093, level: 0.6, decay: 0.11},
    {tone: 'sine', from: 5650, level: 0.22, decay: 0.05},
    {noise: 'highpass', from: 6000, q: 0.7, level: 0.25, decay: 0.003}]},
  {id: 'soft', name: 'Chạm êm', note: 'phập, rất nhẹ và trầm', strikes: [
    {tone: 'sine', from: 210, to: 110, glide: 0.05, level: 1.5, attack: 0.004, decay: 0.03},
    {noise: 'lowpass', from: 900, q: 0.5, level: 0.7, decay: 0.01}]}
];

const DEFAULT_SOUND = 'drop';
const STORAGE_KEY = 'portfolio-click-sound';

/** The one tried out in this browser on ?view=click-sounds, or else the one of the page. */
export function chosenClick() {
  let id = null;
  try { id = localStorage.getItem(STORAGE_KEY); } catch (error) { /* storage unavailable */ }
  return CLICK_SOUNDS.some(sound => sound.id === id) ? id : DEFAULT_SOUND;
}

export function chooseClick(id) {
  try { localStorage.setItem(STORAGE_KEY, id); } catch (error) { /* storage unavailable */ }
}

/** Returns play(id), which sounds through each of `targets`. */
export function createClicks(context, ...targets) {
  const hiss = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  return id => {
    const pitch = 0.98 + Math.random() * 0.04;   // never twice quite the same
    CLICK_SOUNDS.find(sound => sound.id === id).strikes.forEach(
      ({at = 0, tone, noise, from, to = from, glide = 0.01, q = 1, level, attack = 0.001, decay}) => {
        const start = context.currentTime + 0.005 + at;
        const envelope = context.createGain();
        envelope.gain.value = 0;
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(level, start + attack);
        envelope.gain.setTargetAtTime(0, start + attack, decay);
        targets.forEach(target => envelope.connect(target));
        let source;
        if (tone) {
          source = context.createOscillator();
          source.type = tone;
          source.frequency.setValueAtTime(from * pitch, start);
          source.frequency.exponentialRampToValueAtTime(to * pitch, start + glide);
          source.connect(envelope);
        } else {
          source = context.createBufferSource();
          source.buffer = hiss;
          const filter = context.createBiquadFilter();
          filter.type = noise;
          filter.frequency.value = from * pitch;
          filter.Q.value = q;
          source.connect(filter);
          filter.connect(envelope);
        }
        source.start(start);
        source.stop(start + attack + decay * 9);
      });
  };
}
