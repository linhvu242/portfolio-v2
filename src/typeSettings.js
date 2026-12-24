/*
 * Live settings for the type of the page. They change the numbers of type.css on <html>, so everything that takes its
 * text from there follows. What is changed is kept in this browser only; "Sao chép" in the panel gives all values, to
 * be written into type.css for everyone (a font from Google then also has to be added to the project).
 */
const KEY = 'type-settings-v2';

/* Which text has which size, and the heading it is for browsers and search engines. A tag says what a text is and not
   how large it is, so one size can hold several. Keep in step with the pages. */
export const STYLES = [
  {key: 'large', name: 'Tiêu đề lớn', size: [40, 140], phone: [24, 72],
   uses: [['H2', '"Cùng nhau hợp tác" ở cuối trang'], ['–', 'Số (03) cạnh chữ Dự án (trên máy tính)']]},
  {key: 'section', name: 'Tiêu đề vừa', size: [24, 80], phone: [18, 48],
   uses: [['H2', 'Câu tiêu đề phần Process'], ['H3', 'Tên dự án (Lotus Expert, Fimar, OOTD)'],
     ['P', 'Đoạn giới thiệu đầu trang (trên máy tính)'], ['–', 'Số điện thoại, email ở cuối trang']]},
  {key: 'sub', name: 'Tiêu đề nhỏ', size: [16, 48], phone: [14, 36],
   uses: [['P', 'Đoạn giới thiệu trang About'], ['P', 'Đoạn giới thiệu đầu trang (trên điện thoại)'],
     ['H2', 'Tên trong khung bật lên khi bấm dự án'], ['–', 'Số (03) trên điện thoại']]},
  {key: 'body', name: 'Chữ nội dung', size: [12, 24], phone: [12, 22],
   uses: [['H1', '"(Giới thiệu)" ở đầu trang About'], ['H2', '"(Kinh nghiệm)", "(Kỹ năng)", "(Học vấn)"'],
     ['H3', 'Tên công ty, tên trường'], ['P', 'Mô tả dự án, nội dung trang About'], ['–', 'Menu, nút bấm, chú thích, dòng cuối trang']]},
  // Outside the four levels.
  {key: 'display', name: 'Chữ Dự án / Works (riêng)', size: [100, 330], phone: [40, 90], lines: false, uses: [['H2', 'Tên phần Dự án']]}
];

/* The first of each is what the page comes with. All have the marks of Vietnamese and the weights of WEIGHTS. */
const GOOGLE = ['Inter', 'Be Vietnam Pro', 'Manrope', 'Plus Jakarta Sans', 'Montserrat', 'Space Grotesk', 'Roboto', 'Open Sans',
  'Lexend', 'Work Sans', 'Archivo', 'Bricolage Grotesque', 'Raleway', 'Playfair Display', 'Lora', 'Noto Serif'];
const OWN = {'Arimo': 'Arimo Variable', 'Google Sans Flex': 'Google Sans Flex Variable'};
export const FONTS = [...Object.keys(OWN), ...GOOGLE];
const FONT_DEFAULTS = Object.fromEntries(STYLES.map(({key}) => [`--font-${key}`, key === 'body' ? 'Google Sans Flex' : 'Arimo']));
export const WEIGHTS = {400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold'};

const NUMBERS = STYLES.flatMap(({key, lines = true}) => [`--weight-${key}`, `--size-${key}`, `--phone-${key}`, ...lines ? [`--lines-${key}`] : [], `--spacing-${key}`]);
let defaults = {};
let changed = {};   // only what differs from the defaults: {'--size-section': 52, '--font-section': 'Inter'}
const listeners = new Set();
let snapshot = {};
let timer = 0;

function loadFont(name) {
  if (!GOOGLE.includes(name)) return;
  const id = `font-${name.replaceAll(' ', '-')}`;
  if (document.getElementById(id)) return;
  const link = Object.assign(document.createElement('link'), {id, rel: 'stylesheet',
    href: `https://fonts.googleapis.com/css2?family=${name.replaceAll(' ', '+')}:wght@400;500;600;700&display=swap`});
  link.onload = settle;
  link.onerror = () => link.remove();   // chosen again, it is tried again
  document.head.append(link);
}

/* What measures or paints the text itself (the glass of the Hero, the Process section) does so again on a resize. */
function settle() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    document.body.getBoundingClientRect();   // lays the text out, so the fonts it needs are loading
    await document.fonts.ready;
    window.dispatchEvent(new Event('resize'));
  }, 80);
}

function apply() {
  const {style} = document.documentElement;
  for (const name in defaults) {
    if (!(name in changed)) style.removeProperty(name);
    else if (name in FONT_DEFAULTS) {
      loadFont(changed[name]);
      style.setProperty(name, `"${OWN[changed[name]] ?? changed[name]}",Arial,sans-serif`);
    } else style.setProperty(name, changed[name]);
  }
  snapshot = {...defaults, ...changed};
  settle();
}

/** Once, before the page is drawn: reads the values of type.css and puts the saved ones over them. */
export function startType() {
  const css = getComputedStyle(document.documentElement);
  defaults = {...FONT_DEFAULTS, ...Object.fromEntries(NUMBERS.map(name => [name, parseFloat(css.getPropertyValue(name))]))};
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (error) { /* storage unavailable or not ours */ }
  for (const name in defaults) {
    const value = saved?.[name];
    if (name in FONT_DEFAULTS ? FONTS.includes(value) : Number.isFinite(value)) changed[name] = value;
  }
  apply();
}

function update() {
  try { localStorage.setItem(KEY, JSON.stringify(changed)); } catch (error) { /* storage unavailable */ }
  apply();
  listeners.forEach(tell => tell());
}

export function setType(patch) {
  changed = Object.fromEntries(Object.entries({...changed, ...patch}).filter(([name, value]) => value !== defaults[name]));
  update();
}
export function resetType() { changed = {}; update(); }
export const getType = () => snapshot;
export const isChanged = name => name in changed;
export function subscribeType(tell) { listeners.add(tell); return () => listeners.delete(tell); }
