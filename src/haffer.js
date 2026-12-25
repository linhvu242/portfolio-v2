/*
 * Haffer XH, the typeface of the design, is sold by Displaay and is not ours to put on the web, so no file of it is in the project:
 * visitors see Plus Jakarta Sans, which is free and comes close. On the preview addresses the page takes Haffer from the
 * computer of who looks, if it is installed there, to see the design as it is meant. ?font=haffer asks for the plain cut there.
 */
import {TUNE_PAGE, asked} from './tuning';

export const IS_TRIAL = asked('font')?.toLowerCase() === 'haffer';   // the first trial, which keeps settings of its own
export const HAFFER = IS_TRIAL ? 'Haffer' : 'Haffer XH';
export const STAND_IN = 'Plus Jakarta Sans';

const FOUND = `font-found-${HAFFER}`;   // the name it was found under in this browser
const FACES = `${HAFFER} from this computer`;
const WEIGHTS = {400: ['Regular', 'Book'], 500: ['Medium'], 600: ['SemiBold', 'Semi Bold', 'Semibold', 'Demi'], 700: ['Bold']};
// The files of the foundry are named "Haffer XH-TRIAL SemiBold" and the like; the others are guesses.
const FAMILIES = IS_TRIAL
  ? ['Haffer', 'Haffer-TRIAL', 'Haffer VF', 'Haffer VF-TRIAL', 'Haffer Variable', 'HafferVF', 'Haffer TRIAL', 'Haffer Trial', 'HafferTRIAL']
  : ['Haffer XH', 'Haffer XH-TRIAL', 'Haffer XH VF', 'Haffer XH VF-TRIAL', 'HafferXH', 'HafferXH-TRIAL', 'Haffer XH TRIAL', 'Haffer XH Trial', 'Haffer-TRIAL XH', 'Haffer TRIAL XH'];

let family = '';
let shown = true;   // or what visitors see
let missing = false;   // it has no marks for Vietnamese
let snapshot = {};
const listeners = new Set();

const pen = document.createElement('canvas').getContext('2d');
/** Does this computer draw the text in that family? Then what stands behind it in the list makes no difference. */
function draws(name, text = 'Himmel') {
  const [one, other] = ['monospace', 'serif'].map(rest => {
    pen.font = `40px "${name.replaceAll('"', '')}",${rest}`;
    return pen.measureText(text).width;
  });
  return one === other;
}

function tell() {
  snapshot = {family, shown, missing};
  listeners.forEach(listener => listener());
}
function take(name) {
  family = name;
  missing = !draws(name, 'ệ');
  try { localStorage.setItem(FOUND, name); } catch (error) { /* storage unavailable */ }
  tell();
}

/** One by one, where the weights do not stand under one family. `sources`: {600: ['Haffer XH SemiBold', …]} */
async function takeFaces(sources) {
  const faces = await Promise.all(Object.entries(sources).map(([weight, names]) =>
    new FontFace(FACES, names.map(name => `local("${name.replaceAll('"', '')}")`).join(','), {weight}).load().catch(() => null)));
  const found = faces.filter(Boolean);
  found.forEach(face => document.fonts.add(face));
  if (found.length) take(FACES);
  return found.length > 0;
}

/** Looks for the names it usually has. */
export async function findHaffer() {
  let known = '';
  try { known = localStorage.getItem(FOUND) || ''; } catch (error) { /* storage unavailable */ }
  const name = [known, ...FAMILIES].find(name => name && draws(name));
  if (name) { take(name); return; }
  tell();
  const full = style => FAMILIES.flatMap(name => [`${name} ${style}`, `${name.replaceAll(' ', '')}-${style}`]);
  if (await takeFaces(Object.fromEntries(Object.entries(WEIGHTS).map(([weight, styles]) => [weight, styles.flatMap(full)])))) return;
  const allowed = canSearch && await navigator.permissions.query({name: 'local-fonts'}).catch(() => null);
  if (allowed?.state === 'granted') searchHaffer();   // found that way before, under a name of its own
}

export const canSearch = 'queryLocalFonts' in window;
/** Goes through all fonts of the computer, which Chrome asks for first. Gives what to say when it is not there. */
export async function searchHaffer() {
  let fonts;
  try { fonts = await window.queryLocalFonts(); } catch (error) { return 'refused'; }
  const ours = fonts.filter(({family, style, fullName}) => {
    const name = `${family} ${style} ${fullName}`;
    return /haffer/i.test(name) && !/mono|italic|slant|oblique/i.test(name) && /XH/.test(name) !== IS_TRIAL;
  });
  const name = [...new Set(ours.map(({family}) => family))].sort((a, b) => a.length - b.length).find(name => (IS_TRIAL || /XH/.test(name)) && draws(name));
  if (name) { take(name); return ''; }
  const sources = {};
  for (const [weight, styles] of Object.entries(WEIGHTS)) {
    const names = ours.filter(({style}) => styles.some(wanted => wanted.toLowerCase() === style.replace(/^XH ?/, '').toLowerCase())).flatMap(({fullName, postscriptName}) => [fullName, postscriptName]);
    if (names.length) sources[weight] = names;
  }
  return await takeFaces(sources) ? '' : 'missing';
}

/** The list for font-family; nothing where the page has its own, which is the stand-in. */
export const hafferFamily = () => TUNE_PAGE && shown && family ? `"${family}","${STAND_IN} Variable",Arial,sans-serif` : '';
export function showHaffer(value) { shown = value; tell(); }
export const getHaffer = () => snapshot;
export function subscribeHaffer(listener) { listeners.add(listener); return () => listeners.delete(listener); }
