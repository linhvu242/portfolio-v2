/*
 * What the mouse does to the pictures of Works, and the look of the button "View" there.
 * The panel "Cài đặt ảnh" (PictureSettingsPanel.jsx) changes them live. What is changed is kept in this browser only; "Sao chép" in the
 * panel gives all values, to be written in here for everyone.
 */
import {TUNE_PAGE} from './tuning';

export const PICTURES = {
  hover: true, ringBend: .04, ringSplit: .01, ringLight: .04, ringTime: 1.4,   // the round wave as the mouse comes in, see Ripple.jsx
  wakeBend: .022, wakeSplit: .007, wakeSize: .13, wakeLast: 1.6, signs: 0, signSize: 10,   // the wake of the mouse, see wake.js; without signs, the ring of "View" is the only round thing there
  viewSize: 60, viewText: 0, viewRing: 1, viewRingLight: .55   // viewText 0: the size of the buttons of the page
};

/* `px`: shown as it is; the others as a part of the most they can be. */
export const PICTURE_GROUPS = [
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
  ]}
];

const KEY = 'work-silk-settings';   // its name from when the pictures hung as silk: what was set for the button stays

const fits = ([k, value]) => k in PICTURES && typeof value === typeof PICTURES[k] && value !== PICTURES[k];

export function loadPictures() {
  if (!TUNE_PAGE) return PICTURES;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return {...PICTURES, ...Object.fromEntries(Object.entries(saved ?? {}).filter(fits))};
  } catch (error) { return PICTURES; }
}

/** Keeps only what differs, so that new defaults reach the rest. */
export function savePictures(settings) {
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
