/*
 * The look and the movement of the silk of Works, of the wake the mouse leaves in it, and of the button "View" there.
 * The panel "Cài đặt lụa" (SilkSettingsPanel.jsx) changes them live. What is changed is kept in this browser only; "Sao chép" in the
 * panel gives all values, to be written in here for everyone.
 */
import {TUNE_PAGE} from './tuning';

export const SILK = {
  hover: true, ringBend: .1, ringSplit: .03, ringLight: .12, ringTime: .9,   // the round wave as the mouse comes in, see Cloth.jsx
  wakeBend: .045, wakeSplit: .02, wakeSize: .11, wakeLast: 1.2, signs: .2, signSize: 10,   // the wake of the mouse, see wake.js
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
    {k: 'ringBend', label: 'Gợn sóng: độ mạnh', min: 0, max: .3, step: .005},
    {k: 'ringSplit', label: 'Gợn sóng: tách màu', min: 0, max: .15, step: .002},
    {k: 'ringLight', label: 'Gợn sóng: độ sáng', min: 0, max: 1.5, step: .02},
    {k: 'ringTime', label: 'Gợn sóng: chạy chậm', min: .3, max: 3, step: .05},
    {k: 'wakeBend', label: 'Vệt chuột: ảnh cong theo', min: 0, max: .2, step: .002},
    {k: 'wakeSplit', label: 'Vệt chuột: tách màu', min: 0, max: .12, step: .002},
    {k: 'wakeSize', label: 'Vệt chuột: độ rộng', min: .03, max: .3, step: .005},
    {k: 'wakeLast', label: 'Vệt chuột: tan chậm', min: .3, max: 4, step: .05},
    {k: 'signs', label: 'Độ rõ lớp ký tự', min: 0, max: 1, step: .01},
    {k: 'signSize', label: 'Cỡ ký tự', min: 6, max: 24, step: 1, px: true}
  ]},
  {name: 'Lụa', on: {k: 'enabled', label: 'Bật hiệu ứng lụa (tắt thì vệt chuột cũng tắt)'}, items: [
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
const BEFORE = {gravity: [1.2], slack: [.035, .022], damping: [.022], wind: [.35], sway: [.22, .3], folds: [1], shine: [.22]};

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
