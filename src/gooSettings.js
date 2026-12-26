/*
 * How the large titles melt under the mouse, see gooText.js. The panel "Cài đặt chữ dính" (GooSettingsPanel.jsx) changes it live.
 * What is changed is kept in this browser only; "Sao chép" in the panel gives all values, to be written in here for everyone.
 */
import {TUNE_PAGE} from './tuning';

export const GOO = {
  on: true,
  grow: 12,     // how much the letters swell at the mouse, in px of the 1440 px design, as reach, melt and split; as large as those of the name in the footer, smaller ones less
  reach: 95,    // how far from the mouse they do
  melt: 12,     // how round the corners and the necks between letters get
  wobble: .08,  // how much it flows by itself, also under a still mouse
  follow: 7,    // speed at which the swelling follows the mouse
  trail: .45,   // s: how long its trail stays behind it
  swell: .22,   // s: how long it takes to swell as the mouse comes in
  settle: .23,  // s: and to draw apart again
  colour: .66,  // how strong the colours of the glass are
  split: 7      // how far red, green and blue part at the borders
};

/* `px`: shown as it is, `s`: in seconds; the others as a part of the most they can be. */
export const GOO_GROUPS = [
  {name: 'Hình dáng', items: [
    {k: 'grow', label: 'Độ phình của chữ', min: 0, max: 50, step: 1, px: true},
    {k: 'reach', label: 'Vùng ảnh hưởng quanh chuột', min: 50, max: 500, step: 5, px: true},
    {k: 'melt', label: 'Độ dính, bo tròn', min: 0, max: 30, step: 1, px: true},
    {k: 'wobble', label: 'Tự chảy khi chuột đứng yên', min: 0, max: 1, step: .01}
  ]},
  {name: 'Màu', items: [
    {k: 'colour', label: 'Độ đậm của màu', min: 0, max: 1, step: .01},
    {k: 'split', label: 'Tách màu ở viền chữ', min: 0, max: 20, step: .5, px: true}
  ]},
  {name: 'Chuyển động', items: [
    {k: 'follow', label: 'Tốc độ bám theo chuột', min: 1, max: 20, step: .5},
    {k: 'trail', label: 'Vệt kéo phía sau', min: .05, max: 2, step: .05, s: true},
    {k: 'swell', label: 'Thời gian phình ra', min: .05, max: 1.5, step: .01, s: true},
    {k: 'settle', label: 'Thời gian trở về như cũ', min: .05, max: 2, step: .01, s: true}
  ]}
];

const KEY = 'goo-settings';
const fits = ([k, value]) => k in GOO && typeof value === typeof GOO[k] && value !== GOO[k];

function load() {
  if (!TUNE_PAGE) return GOO;
  try {
    return {...GOO, ...Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY)) ?? {}).filter(fits))};
  } catch (error) { return GOO; }
}

let current = load();
const listeners = new Set();
export const gooSettings = () => current;
/** Returns the clean-up. */
export function onGooChange(listener) { listeners.add(listener); return () => listeners.delete(listener); }

/** Keeps only what differs, so that new defaults reach the rest. */
export function changeGoo(settings) {
  current = settings;
  listeners.forEach(listener => listener());
  if (!TUNE_PAGE) return;
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(settings).filter(fits)))); } catch (error) { /* storage unavailable */ }
}
