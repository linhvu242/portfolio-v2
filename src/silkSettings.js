/*
 * The look and the movement of the silk of Works, of the glass the mouse carries over it, and of the button "View" there.
 * The panel "Cài đặt lụa" (SilkSettingsPanel.jsx) changes them live. What is changed is kept in this browser only; "Sao chép" in the
 * panel gives all values, to be written in here for everyone.
 */
import {TUNE_PAGE} from './tuning';

export const SILK = {
  hover: true, prism: .045, prismGlow: .7, prismSize: .1, prismBend: .26, depth: .02, radius: .14, hoverSpeed: 7,
  viewSize: 60, viewText: 0, viewRing: 1, viewRingLight: .55,   // viewText 0: the size of the buttons of the page
  enabled: true, folds: .9, shine: .18, weave: .05, slack: .03, gravity: .3, damping: .002, wind: .15, sway: .1
};

/* `px`: shown as it is; the others as a part of the most they can be. */
export const SILK_GROUPS = [
  {name: 'Nút View', items: [
    {k: 'viewSize', label: 'Kích thước nút', min: 30, max: 200, step: 1, px: true},
    {k: 'viewText', label: 'Cỡ chữ trong nút', min: 8, max: 48, step: 1, px: true},
    {k: 'viewRing', label: 'Độ dày vòng tròn', min: 0, max: 6, step: .5, px: true},
    {k: 'viewRingLight', label: 'Độ rõ vòng tròn', min: 0, max: 1, step: .01}
  ]},
  {name: 'Khi rê chuột vào ảnh', on: {k: 'hover', label: 'Bật hiệu ứng khi rê chuột'}, items: [
    {k: 'prism', label: 'Tách màu', min: 0, max: .2, step: .002},
    {k: 'prismGlow', label: 'Ánh màu của kính', min: 0, max: 1, step: .01},
    {k: 'prismSize', label: 'Độ rộng vùng kính', min: .04, max: 1, step: .01},
    {k: 'prismBend', label: 'Độ cong của kính', min: 0, max: .5, step: .005},
    {k: 'depth', label: 'Lụa lún sâu', min: 0, max: .5, step: .005},
    {k: 'radius', label: 'Độ rộng vùng lún', min: .04, max: .9, step: .01},
    {k: 'hoverSpeed', label: 'Hiện nhanh hay chậm', min: 1, max: 20, step: .2}
  ]},
  {name: 'Lụa', on: {k: 'enabled', label: 'Bật hiệu ứng lụa (tắt thì kính cũng tắt)'}, items: [
    {k: 'folds', label: 'Độ đậm nếp gấp', min: 0, max: 2, step: .02},
    {k: 'shine', label: 'Độ bóng', min: 0, max: .8, step: .01},
    {k: 'weave', label: 'Thớ vải', min: 0, max: .2, step: .002},
    {k: 'slack', label: 'Độ chùng, nhiều nếp gấp', min: 0, max: .12, step: .001},
    {k: 'gravity', label: 'Độ nặng', min: .1, max: 6, step: .1},
    {k: 'damping', label: 'Đứng yên lại nhanh', min: .002, max: .1, step: .002},
    {k: 'wind', label: 'Gió nhẹ khi đứng yên', min: 0, max: 1.5, step: .05},
    {k: 'sway', label: 'Đung đưa khi cuộn', min: 0, max: 1.5, step: .05}
  ]}
];

const KEY = 'work-silk-settings';
const OLDER = 'work-cloth-settings-v3';   // held all values, also those nobody had changed
// The defaults of that time.
const BEFORE = {gravity: [1.2], slack: [.035, .022], damping: [.022], wind: [.35], depth: [.13], radius: [.36], sway: [.22, .3], folds: [1], shine: [.22],
  prism: [.055], prismSize: [.56], prismBend: [.12], prismGlow: [.4]};

const fits = ([k, value]) => k in SILK && typeof value === typeof SILK[k] && value !== SILK[k];

export function loadSilk() {
  if (!TUNE_PAGE) return SILK;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const older = saved ? {} : Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(OLDER)) ?? {}).filter(([k, value]) => !BEFORE[k]?.includes(value)));
    return {...SILK, ...Object.fromEntries(Object.entries(saved ?? older).filter(fits))};
  } catch (error) { return SILK; }
}

/** Keeps only what differs, so that new defaults reach the rest. */
export function saveSilk(settings) {
  if (!TUNE_PAGE) return;
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(settings).filter(fits)))); } catch (error) { /* storage unavailable */ }
}

/** The button "View" is drawn by CSS, see glass-hover.css. */
export function styleView({viewSize, viewText, viewRing, viewRingLight}) {
  const {style} = document.documentElement;
  style.setProperty('--view-size', `${viewSize}px`);
  style.setProperty('--view-ring', `${viewRing}px`);
  style.setProperty('--view-ring-light', viewRingLight);
  if (viewText) style.setProperty('--view-text', `${viewText}px`); else style.removeProperty('--view-text');
}
