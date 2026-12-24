/*
 * Live settings for the type of the page. They change the numbers of type.css on <html>, so everything that takes its
 * text from there follows. What is changed is kept in this browser only; "Sao chép" in the panel gives all values, to
 * be written into type.css for everyone (a font from Google then also has to be added to the project).
 */
const KEY = 'type-settings-v2';
const LEVEL = 'type-settings-contact';   // set once the contact of the footer has been given the style of its title
const SPLIT = 'type-settings-split';   // set once the saved numbers have been given to the groups below

export const STYLES = [
  {key: 'large', name: 'Tiêu đề lớn', size: [40, 140], phone: [24, 72]},
  {key: 'section', name: 'Tiêu đề vừa', size: [24, 80], phone: [18, 48]},
  {key: 'sub', name: 'Tiêu đề nhỏ', size: [16, 48], phone: [14, 36]},
  // The smallest level, in groups that can be sized apart.
  {key: 'body', name: 'Nội dung', size: [10, 40], phone: [10, 32], small: true},
  {key: 'label', name: 'Nhãn', size: [10, 40], phone: [10, 32], small: true},
  {key: 'info', name: 'Thông tin', size: [10, 40], phone: [10, 32], small: true},
  {key: 'action', name: 'Nút / menu', size: [10, 40], phone: [10, 32], small: true},
  // Outside the four levels.
  {key: 'display', name: 'Chữ Dự án / Works (riêng)', size: [100, 330], phone: [40, 90], lines: false}
];

/* The tags to choose from. A text that gets another one takes the style that goes with it. Below the headings they are
   groups with a name of their own (`badge`) and no tag of HTML, which has only P for them. */
export const TAGS = {
  H1: {name: 'Tên trang', style: 'large'},
  H2: {name: 'Tên phần', style: 'section'},
  H3: {name: 'Tên mục', style: 'sub'},
  P: {badge: 'Nội dung', name: 'Đoạn mô tả', style: 'body'},
  LABEL: {badge: 'Nhãn', name: 'Tên phần nhỏ, ký hiệu', style: 'label'},
  INFO: {badge: 'Thông tin', name: 'Năm, giờ, giá trị', style: 'info'},
  ACTION: {badge: 'Nút', name: 'Menu, nút, link', style: 'action'}
};

/* Every text of the site by its data-text, with the tag and style it comes with (`phone`: another style there). A tag
   says what a text is and not how large it is, so a style can hold several.
   What is chosen in the panel only changes the look; the element itself is changed in the page once it is final. */
export const TEXTS = {
  'hero-intro': {name: 'Đoạn giới thiệu đầu trang', page: 'Trang chủ', tag: 'P', style: 'section', phone: 'sub'},
  'hero-mark': {name: 'Ký hiệu [A]', page: 'Trang chủ', tag: 'LABEL', style: 'label'},
  'hero-time': {name: 'Giờ hiện tại', page: 'Trang chủ', tag: 'INFO', style: 'info'},
  'hero-available': {name: 'Sẵn sàng nhận việc', page: 'Trang chủ', tag: 'INFO', style: 'info'},
  'hero-scroll': {name: 'Cuộn', page: 'Trang chủ', tag: 'ACTION', style: 'action'},
  'work-title': {name: 'Dự án / Works', page: 'Trang chủ', tag: 'H2', style: 'display'},
  'work-count': {name: 'Số (03)', page: 'Trang chủ', tag: 'LABEL', style: 'large', phone: 'sub'},
  'work-mark': {name: 'Ký hiệu [B]', page: 'Trang chủ', tag: 'LABEL', style: 'label'},
  'work-name': {name: 'Tên dự án (Lotus Expert, Fimar, OOTD)', page: 'Trang chủ', tag: 'H3', style: 'section'},
  'work-text': {name: 'Mô tả dự án', page: 'Trang chủ', tag: 'P', style: 'body'},
  'work-label': {name: 'Nhãn thông số (Ra mắt, Lĩnh vực…)', page: 'Trang chủ', tag: 'LABEL', style: 'label'},
  'work-value': {name: 'Giá trị thông số (2025…)', page: 'Trang chủ', tag: 'INFO', style: 'info'},
  'dialog-name': {name: 'Tên trong khung bật lên', page: 'Trang chủ', tag: 'H2', style: 'sub'},
  'dialog-text': {name: 'Chữ trong khung bật lên', page: 'Trang chủ', tag: 'P', style: 'body'},
  'process-title': {name: 'Câu tiêu đề phần Process', page: 'Trang chủ', tag: 'H2', style: 'section'},
  'process-step': {name: 'Tên các bước Process', page: 'Trang chủ', tag: 'ACTION', style: 'action'},
  'about-title': {name: '(Giới thiệu) ở đầu trang', page: 'Trang About', tag: 'H1', style: 'label'},
  'about-lead': {name: 'Đoạn giới thiệu', page: 'Trang About', tag: 'P', style: 'sub'},
  'about-cv': {name: 'Tải CV', page: 'Trang About', tag: 'ACTION', style: 'action'},
  'about-section': {name: '(Kinh nghiệm), (Kỹ năng), (Học vấn)', page: 'Trang About', tag: 'H2', style: 'label'},
  'about-company': {name: 'Tên công ty', page: 'Trang About', tag: 'H3', style: 'info'},
  'about-school': {name: 'Tên trường', page: 'Trang About', tag: 'H3', style: 'info'},
  'about-role': {name: 'Chức danh', page: 'Trang About', tag: 'INFO', style: 'info'},
  'about-years': {name: 'Năm làm việc, năm học', page: 'Trang About', tag: 'INFO', style: 'info'},
  'about-text': {name: 'Mô tả công việc, kỹ năng', page: 'Trang About', tag: 'P', style: 'body'},
  'menu': {name: 'Menu trên cùng', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'phone-menu': {name: 'Menu mở ra trên điện thoại', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'sound': {name: 'Âm thanh', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'footer-title': {name: 'Cùng nhau hợp tác', page: 'Cả hai trang', tag: 'H2', style: 'large'},
  'footer-start': {name: 'Nút Bắt đầu dự án', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'footer-label': {name: '(Liên hệ)', page: 'Cả hai trang', tag: 'LABEL', style: 'label'},
  'footer-contact': {name: 'Số điện thoại, email', page: 'Cả hai trang', tag: 'INFO', style: 'large'},
  'footer-menu': {name: 'Menu cuối trang', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'footer-note': {name: 'Dòng bản quyền', page: 'Cả hai trang', tag: 'INFO', style: 'info'}
};
/** What a tag is called in the panel. */
export const badgeOf = tag => TAGS[tag].badge ?? tag;
const TAG_DEFAULTS = Object.fromEntries(Object.keys(TEXTS).map(id => [`tag:${id}`, '']));   // '': as the page comes

/** The tag of a text and the key of its style, as chosen in the panel or as the page comes. */
export function tagOf(id, compact = false) {
  const text = TEXTS[id], chosen = changed[`tag:${id}`];
  return chosen ? {tag: chosen, style: TAGS[chosen].style} : {tag: text.tag, style: compact && text.phone || text.style};
}

/** What is unusual about the H1s as they are chosen now; nothing is wrong with the look then, only for Google. */
export function tagNote() {
  const ones = Object.keys(TEXTS).filter(id => tagOf(id).tag === 'H1').map(id => TEXTS[id].page);
  const shared = ones.filter(page => page === 'Cả hai trang').length;
  const about = ones.filter(page => page === 'Trang About').length + shared;
  if (ones.includes('Trang chủ') || shared) return 'Lưu ý: trang chủ đã có H1 là LINGG VU. Mỗi trang chỉ nên có một H1 để Google hiểu đúng.';
  if (about > 1) return 'Lưu ý: trang About đang có nhiều H1. Mỗi trang chỉ nên có một.';
  if (!about) return 'Lưu ý: trang About đang không có H1. Mỗi trang nên có một.';
  return '';
}

/* The first of each is what the page comes with. All have the marks of Vietnamese and the weights of WEIGHTS. */
const GOOGLE = ['Inter', 'Be Vietnam Pro', 'Manrope', 'Plus Jakarta Sans', 'Montserrat', 'Space Grotesk', 'Roboto', 'Open Sans',
  'Lexend', 'Work Sans', 'Archivo', 'Bricolage Grotesque', 'Raleway', 'Playfair Display', 'Lora', 'Noto Serif'];
const OWN = {'Arimo': 'Arimo Variable', 'Google Sans Flex': 'Google Sans Flex Variable'};
export const FONTS = [...Object.keys(OWN), ...GOOGLE];
const FONT_DEFAULTS = Object.fromEntries(STYLES.map(({key, small}) => [`--font-${key}`, small ? 'Google Sans Flex' : 'Arimo']));
export const WEIGHTS = {400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold'};

const NUMBERS = STYLES.flatMap(({key, lines = true}) => [`--weight-${key}`, `--size-${key}`, `--phone-${key}`, ...lines ? [`--lines-${key}`] : [], `--spacing-${key}`]);
let defaults = {};
let changed = {};   // only what differs from the defaults: {'--size-section': 52, '--font-section': 'Inter', 'tag:work-name': 'H2'}
const listeners = new Set();
let snapshot = {};
let timer = 0;
const tagSheet = document.createElement('style');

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

/* --fit and --most: where a text is drawn smaller or has only so much room, see process.css and HeroSelection.jsx. */
const ruleOf = (id, key) => `[data-text="${id}"]{--tag-size:var(--text-${key});--tag-lines:var(--lines-${key});--type-style:${key}!important;`
  + `font-family:var(--font-${key})!important;font-weight:var(--weight-${key})!important;letter-spacing:var(--track-${key})!important;`
  + `font-size:min(var(--text-${key})/var(--fit,1),var(--most,9999px))!important;line-height:var(--lines-${key})!important}`;

function apply() {
  const {style} = document.documentElement;
  const rules = [];
  for (const name in defaults) {
    if (name in TAG_DEFAULTS) { if (changed[name]) rules.push(ruleOf(name.slice(4), TAGS[changed[name]].style)); }
    else if (!(name in changed)) style.removeProperty(name);
    else if (name in FONT_DEFAULTS) {
      loadFont(changed[name]);
      style.setProperty(name, `"${OWN[changed[name]] ?? changed[name]}",Arial,sans-serif`);
    } else style.setProperty(name, changed[name]);
  }
  tagSheet.textContent = rules.join('\n');
  document.head.append(tagSheet);   // last, after the sheets of the page
  snapshot = {...defaults, ...changed};
  settle();
}

/** Once, before the page is drawn: reads the values of type.css and puts the saved ones over them. */
export function startType() {
  const css = getComputedStyle(document.documentElement);
  defaults = {...FONT_DEFAULTS, ...TAG_DEFAULTS, ...Object.fromEntries(NUMBERS.map(name => [name, parseFloat(css.getPropertyValue(name))]))};
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (error) { /* storage unavailable or not ours */ }
  for (const name in defaults) {
    const value = saved?.[name];
    if (name in FONT_DEFAULTS ? FONTS.includes(value) : name in TAG_DEFAULTS ? value in TAGS : Number.isFinite(value)) changed[name] = value;
  }
  // Before the groups there was only the content. What was set for it held for all of them, so each starts from there.
  try {
    if (!localStorage.getItem(SPLIT)) {
      for (const {key} of STYLES.filter(({key, small}) => small && key !== 'body')) {
        for (const part of ['font', 'weight', 'size', 'phone', 'lines', 'spacing']) {
          const name = `--${part}-${key}`, value = changed[`--${part}-body`];
          if (value !== undefined && !(name in changed)) changed[name] = value;
        }
      }
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(SPLIT, '1');
    }
    // The contact is as large as the title beside it, also where one of them had another tag.
    if (!localStorage.getItem(LEVEL)) {
      const title = changed['tag:footer-title'];
      if (title) changed['tag:footer-contact'] = title; else delete changed['tag:footer-contact'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(LEVEL, '1');
    }
  } catch (error) { /* storage unavailable */ }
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
