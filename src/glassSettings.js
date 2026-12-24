/*
 * Live settings for the hero glass cube. GlassLens reads them every frame and the
 * on-page settings panel writes them. Changes are kept in this browser (localStorage);
 * "Copy" in the panel exports JSON that can be pasted back into GLASS_DEFAULTS.
 */

import {TUNE_PAGE} from './tuning';

export const SHOW_GLASS_SETTINGS = false; // set to false to hide the settings button for visitors

export const GLASS_DEFAULTS = {
  spin: 21, drag: true, inertia: 0.81,
  follow: 100, ease: 0.23, mouseRot: 8,
  size: 54,
  strength: 0.7, edge: 0.55, dispersion: 0.45, frost: 3.3,
  solid: 0.37, screen: 0.75, tint: 0.4, opacity: 100,
  brightness: 1.04, saturation: 1.01
};

export const GLASS_SCHEMA = [
  {group: 'Chuyển động', items: [
    {k: 'spin', label: 'Tốc độ xoay (âm = ngược chiều)', min: -120, max: 120, step: 1, unit: '°/s'},
    {k: 'drag', label: 'Cho phép kéo chuột để xoay', type: 'check'},
    {k: 'inertia', label: 'Quán tính sau khi thả', min: 0.5, max: 0.99, step: 0.01},
    {k: 'follow', label: 'Phạm vi di chuyển theo chuột (100% = tới sát 4 mép, trên 100% = vượt mép, âm = ngược hướng)', min: -200, max: 200, step: 1, unit: '%'},
    {k: 'ease', label: 'Độ mượt khi theo chuột (nhỏ = trễ hơn)', min: 0.02, max: 0.4, step: 0.01},
    {k: 'mouseRot', label: 'Nghiêng thêm theo chuột', min: 0, max: 45, step: 1, unit: '°'}
  ]},
  {group: 'Kích thước', items: [
    {k: 'size', label: 'Kích thước', min: 20, max: 120, step: 1, unit: '%'}
  ]},
  {group: 'Khúc xạ chữ phía sau', items: [
    {k: 'strength', label: 'Độ bẻ cong theo hoa văn', min: 0, max: 3, step: 0.05},
    {k: 'edge', label: 'Độ bẻ cong gần cạnh (trong lòng khối)', min: 0, max: 3, step: 0.05},
    {k: 'dispersion', label: 'Tách màu đỏ, xanh lá, xanh dương', min: 0, max: 1.5, step: 0.05},
    {k: 'frost', label: 'Làm mờ chữ qua kính', min: 0, max: 6, step: 0.1}
  ]},
  {group: 'Độ trong & màu', items: [
    {k: 'solid', label: 'Độ đặc của khối', min: 0, max: 1, step: 0.01},
    {k: 'screen', label: 'Cường độ màu cầu vồng', min: 0, max: 2, step: 0.05},
    {k: 'tint', label: 'Tối nhẹ bên trong kính', min: 0, max: 1, step: 0.01},
    {k: 'opacity', label: 'Độ hiện của cả khối', min: 0, max: 100, step: 1, unit: '%'},
    {k: 'brightness', label: 'Độ sáng khối', min: 0.3, max: 1.8, step: 0.01},
    {k: 'saturation', label: 'Độ bão hòa khối', min: 0, max: 2, step: 0.01}
  ]}
];

const KEY = 'glass-cube-settings-v1';
const listeners = new Set();

function load() {
  if (!TUNE_PAGE) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch (error) {
    return {};
  }
}
function persist(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { /* storage unavailable */ }
}

let state = {...GLASS_DEFAULTS, ...load()};

export const getGlass = () => state;

export function setGlass(patch) {
  state = {...state, ...patch};
  persist(state);
  listeners.forEach(fn => fn(state));
}

export function resetGlass() {
  state = {...GLASS_DEFAULTS};
  persist(state);
  listeners.forEach(fn => fn(state));
}

export function subscribeGlass(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
