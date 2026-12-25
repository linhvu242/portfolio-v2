/*
 * SVN-Gilroy, the typeface of the titles in the design, is a Vietnamese cut of Gilroy, which is sold and is not ours to put on the web, so no
 * file of it is in the project: visitors see the stand-in of fonts.css. On the preview addresses the page takes SVN-Gilroy from
 * the computer of who looks, if it is installed there, to see the design as it is meant.
 */
import {TUNE_PAGE} from './tuning';

export const TITLE_FONT = 'SVN-Gilroy';
export const STAND_IN = 'Google Sans';
export const STAND_IN_FAMILY = 'Title Sans';   // Google Sans in the measures of SVN-Gilroy, see fonts.css

const FOUND = `font-found-${TITLE_FONT}`;   // the name it was found under in this browser
const FACES = `${TITLE_FONT} from this computer`;
const FAMILIES = ['SVN-Gilroy', 'SVN Gilroy', 'SVNGilroy'];
const WEIGHTS = {400: ['Regular', ''], 500: ['Medium'], 600: ['SemiBold', 'Semi Bold', 'Semi-Bold', 'Semibold', 'DemiBold'], 700: ['Bold']};
const NEEDED = [400, 600, 700];   // on the page
// Where its lines stand, measured in Figma: computers read that from different places in the file. The same as in fonts.css.
const METRICS = {ascentOverride: '77.4%', descentOverride: '22.6%', lineGapOverride: '0%'};

let family = '';
let shown = true;   // or what visitors see
let missing = false;   // it has no marks for Vietnamese
let single = false;   // only one of its weights is there, and the browser makes up the others
let snapshot = {};
const listeners = new Set();

const pen = document.createElement('canvas').getContext('2d');
function widthIn(name, text, rest, weight = 400) {
  pen.font = `${weight} 40px "${name.replaceAll('"', '')}",${rest}`;
  return pen.measureText(text).width;
}
/** Does this computer draw the text in that family? Then what stands behind it in the list makes no difference. */
const draws = (name, text = 'Himmel') => widthIn(name, text, 'monospace') === widthIn(name, text, 'serif');

function tell() {
  snapshot = {family, shown, missing, single};
  listeners.forEach(listener => listener());
}
function take(name) {
  family = name;
  missing = !draws(name, 'ệ');
  single = widthIn(name, 'Himmel', 'serif', 400) === widthIn(name, 'Himmel', 'serif', 600);
  try { localStorage.setItem(FOUND, name); } catch (error) { /* storage unavailable */ }
  tell();
}

/** Takes each weight by the name of its file, so none is mistaken for another. `sources`: {600: ['SVN-Gilroy SemiBold', …]} */
async function takeFaces(sources, needed) {
  const faces = await Promise.all(Object.entries(sources).map(([weight, names]) =>
    new FontFace(FACES, names.map(name => `local("${name.replaceAll('"', '')}")`).join(','), {weight, ...METRICS}).load().catch(() => null)));
  const found = faces.filter(Boolean);
  if (!found.length || !needed.every(weight => found.some(face => face.weight === String(weight)))) return false;
  found.forEach(face => document.fonts.add(face));
  take(FACES);
  return true;
}
function takeFamily(names) {
  const name = names.find(name => name && draws(name));
  if (name) take(name);
  return Boolean(name);
}

/** Looks for the names it usually has. */
export async function findTitleFont() {
  tell();
  let known = '';
  try { known = localStorage.getItem(FOUND) || ''; } catch (error) { /* storage unavailable */ }
  const full = style => FAMILIES.flatMap(name => style ? [`${name} ${style}`, `${name}-${style}`, `${name}${style}`] : [name]);
  const sources = Object.fromEntries(Object.entries(WEIGHTS).map(([weight, styles]) => [weight, styles.flatMap(full)]));
  if (await takeFaces(sources, NEEDED) || takeFamily([known, ...FAMILIES]) || await takeFaces(sources, [])) return;
  const allowed = canSearch && await navigator.permissions.query({name: 'local-fonts'}).catch(() => null);
  if (allowed?.state === 'granted') searchTitleFont();   // found that way before, under a name of its own
}

export const canSearch = 'queryLocalFonts' in window;
/** Goes through all fonts of the computer, which Chrome asks for first. Gives what to say when it is not there. */
export async function searchTitleFont() {
  let fonts;
  try { fonts = await window.queryLocalFonts(); } catch (error) { return 'refused'; }
  const ours = fonts.filter(({family, style, fullName}) => /svn.?gilroy/i.test(`${family} ${fullName}`) && !/italic|slant|oblique/i.test(`${style} ${fullName}`));
  const plain = text => text.replace(/[\s-]/g, '').toLowerCase();
  const sources = {};
  for (const [weight, styles] of Object.entries(WEIGHTS)) {
    const names = ours.filter(({fullName}) => styles.some(style => plain(style) === plain(fullName.replace(/^.*gilroy/i, '')))).flatMap(({fullName, postscriptName}) => [fullName, postscriptName]);
    if (names.length) sources[weight] = names;
  }
  return await takeFaces(sources, NEEDED) || takeFamily(ours.map(({family}) => family)) || await takeFaces(sources, []) ? '' : 'missing';
}

/** The list for font-family; nothing where the page has its own, which is the stand-in. */
export const titleFamily = () => TUNE_PAGE && shown && family ? `"${family}","${STAND_IN_FAMILY}",Arial,sans-serif` : '';
export function showTitleFont(value) { shown = value; tell(); }
export const getTitleFont = () => snapshot;
export function subscribeTitleFont(listener) { listeners.add(listener); return () => listeners.delete(listener); }
