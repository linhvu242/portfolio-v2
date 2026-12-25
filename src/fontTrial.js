/*
 * A trial of the typeface Haffer for the titles, beside the page as it is: ?font=haffer on a preview address.
 * Haffer is sold by Displaay and is not ours to put on the web, so no file of it is in the project. It is taken from the
 * computer of who looks, if it is installed there; else the titles are in Inter Tight, a free one that comes close.
 */
import {asked} from './tuning';

export const TRIAL = 'Haffer';
export const STAND_IN = 'Inter Tight';
export const IS_TRIAL = asked('font')?.toLowerCase() === 'haffer';

const FOUND = 'font-trial-haffer';   // the name it was found under in this browser
const FACES = 'Haffer from this computer';
const WEIGHTS = {400: ['Regular', 'Book', ''], 500: ['Medium'], 600: ['SemiBold', 'Semi Bold', 'Semibold', 'Demi'], 700: ['Bold']};
// The files of the foundry are named "Haffer-TRIAL SemiBold" and "Haffer VF-TRIAL"; the others are guesses.
const PREFIXES = ['Haffer', 'Haffer-TRIAL', 'Haffer VF', 'Haffer VF-TRIAL', 'Haffer Variable', 'HafferVF', 'Haffer TRIAL', 'Haffer Trial', 'HafferTRIAL', 'HafferTrial', 'Haffer TRIAL VF', 'Haffer Trial VF'];
const FAMILIES = [...PREFIXES, ...['Haffer XH', 'Haffer XH-TRIAL', 'Haffer XH VF', 'HafferXH', 'Haffer TRIAL XH', 'Haffer XH TRIAL', 'Haffer XH Trial', 'Haffer SQ', 'Haffer Neue']];

let family = '';
let shown = true;   // or the page as it is, to compare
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

/** One by one, where the weights do not stand under one family. `sources`: {600: ['Haffer SemiBold', …]} */
async function takeFaces(sources) {
  const faces = await Promise.all(Object.entries(sources).map(([weight, names]) =>
    new FontFace(FACES, names.map(name => `local("${name.replaceAll('"', '')}")`).join(','), {weight}).load().catch(() => null)));
  const found = faces.filter(Boolean);
  found.forEach(face => document.fonts.add(face));
  if (found.length) take(FACES);
  return found.length > 0;
}

/** Looks for the names it usually has. */
export async function findTrial() {
  let known = '';
  try { known = localStorage.getItem(FOUND) || ''; } catch (error) { /* storage unavailable */ }
  const name = [known, ...FAMILIES].find(name => name && draws(name));
  if (name) { take(name); return; }
  tell();
  if (await takeFaces(Object.fromEntries(Object.entries(WEIGHTS).map(([weight, styles]) =>
    [weight, [...PREFIXES.flatMap(prefix => styles.flatMap(style => style ? [`${prefix} ${style}`, `${prefix.replaceAll(' ', '')}-${style}`] : [prefix])), `HafferVF_${weight}wght`]])))) return;
  const allowed = canSearch && await navigator.permissions.query({name: 'local-fonts'}).catch(() => null);
  if (allowed?.state === 'granted') searchTrial();   // found that way before, under a name of its own
}

export const canSearch = 'queryLocalFonts' in window;
/** Goes through all fonts of the computer, which Chrome asks for first. Gives what to say when it is not there. */
export async function searchTrial() {
  let fonts;
  try { fonts = await window.queryLocalFonts(); } catch (error) { return 'refused'; }
  const all = fonts.filter(({family, fullName}) => /haffer/i.test(`${family} ${fullName}`));
  const plain = all.filter(({family, style, fullName}) => !/mono|italic|slant|oblique/i.test(`${family} ${style} ${fullName}`));
  const ours = plain.some(({family}) => !/XH/i.test(family)) ? plain.filter(({family}) => !/XH/i.test(family)) : plain;
  const name = [...new Set(ours.map(({family}) => family))].sort((a, b) => a.length - b.length).find(name => draws(name));
  if (name) { take(name); return ''; }
  const sources = {};
  for (const [weight, styles] of Object.entries(WEIGHTS)) {
    const names = ours.filter(({style}) => styles.some(wanted => wanted.toLowerCase() === style.toLowerCase())).flatMap(({fullName, postscriptName}) => [fullName, postscriptName]);
    if (names.length) sources[weight] = names;
  }
  return await takeFaces(sources) ? '' : 'missing';
}

/** The list for font-family; nothing while the page as it is shows. */
export const trialFamily = () => shown ? [family, STAND_IN].filter(Boolean).map(name => `"${name}"`).concat('Arial', 'sans-serif').join(',') : '';
export function showTrial(value) { shown = value; tell(); }
export const getTrial = () => snapshot;
export function subscribeTrial(listener) { listeners.add(listener); return () => listeners.delete(listener); }
