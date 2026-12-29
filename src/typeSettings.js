/*
 * Live settings for the type of the page. They change the numbers of type.css on <html>, so everything that takes its
 * text from there follows. What is changed is kept in this browser only; "Sao chép" in the panel gives all values, to
 * be written into type.css for everyone (a font from Google then also has to be added to the project).
 */

const KEY = 'type-settings-v2';
const EVEN = 'type-settings-lines-1225';   // set once the small groups have the same line height again
const DESIGN = 'type-settings-design-1224';   // set once the sizes of the design have taken the place of the saved ones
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

/* Sizes of the design for some texts of a style, on a desktop only where they have no `phone`; the rest of the style holds for them too. */
export const SIZES = [
  {key: 'nav', name: 'Chữ nhỏ (menu, Hero, cuối trang)', size: [10, 40]},
  {key: 'contact', name: '(Liên hệ) ở cuối trang', size: [10, 40]},
  {key: 'spec', name: 'Loại dự án dưới ảnh', size: [10, 40]},
  {key: 'name', name: 'Tên dự án dưới ảnh', size: [10, 60], phone: [10, 40]}
];

/** The weight of the headline of Process and of the slogan and the contact in the footer: heavier than their styles, as in the design. */
export const FOOTER_WEIGHT = '--weight-footer';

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

/* Every text of the site by its data-text, with the tag and style it comes with (`phone`: another style there,
   `size`: the size of another style or of SIZES on a desktop). A tag
   says what a text is and not how large it is, so a style can hold several.
   What is chosen in the panel only changes the look; the element itself is changed in the page once it is final. */
export const TEXTS = {
  'hero-intro': {name: 'Đoạn giới thiệu đầu trang', page: 'Trang chủ', tag: 'P', style: 'section', phone: 'sub'},
  'hero-time': {name: 'Giờ hiện tại', page: 'Trang chủ', tag: 'INFO', style: 'info', size: 'nav'},
  'hero-available': {name: 'Sẵn sàng nhận việc', page: 'Trang chủ', tag: 'INFO', style: 'info', size: 'nav'},
  'hero-scroll': {name: 'Cuộn', page: 'Trang chủ', tag: 'ACTION', style: 'action', size: 'nav'},
  'work-title': {name: 'Dự án / Works', page: 'Trang chủ', tag: 'H2', style: 'display'},
  'work-count': {name: 'Số (05)', page: 'Trang chủ', tag: 'LABEL', style: 'large', phone: 'sub'},
  'work-caption': {name: 'Tên dự án (Lotus Xpert, Fimar App...)', page: 'Trang chủ', tag: 'H3', style: 'sub', size: 'name'},
  'work-type': {name: 'Loại dự án dưới ảnh', page: 'Trang chủ', tag: 'INFO', style: 'info', size: 'spec'},
  'dialog-name': {name: 'Tên trong khung bật lên', page: 'Trang chủ', tag: 'H2', style: 'sub'},
  'dialog-text': {name: 'Chữ trong khung bật lên', page: 'Trang chủ', tag: 'P', style: 'body'},
  'process-title': {name: 'Câu tiêu đề phần Process', page: 'Trang chủ', tag: 'H2', style: 'section'},
  'process-step': {name: 'Tên các bước Process', page: 'Trang chủ', tag: 'ACTION', style: 'action'},
  'process-about': {name: 'Mô tả các bước Process', page: 'Trang chủ', tag: 'P', style: 'body'},
  'process-label': {name: 'Chữ Quy trình bên trái vòng tròn', page: 'Trang chủ', tag: 'LABEL', style: 'label'},
  'process-number': {name: 'Số bước Process', page: 'Trang chủ', tag: 'INFO', style: 'info'},
  'about-title': {name: '(Giới thiệu) ở đầu trang', page: 'Trang About', tag: 'H1', style: 'label'},
  'about-lead': {name: 'Đoạn giới thiệu', page: 'Trang About', tag: 'P', style: 'sub', size: 'section'},
  'about-cv': {name: 'Tải CV', page: 'Trang About', tag: 'ACTION', style: 'action'},
  'about-section': {name: '(Kinh nghiệm), (Kỹ năng), (Học vấn)', page: 'Trang About', tag: 'H2', style: 'label'},
  'about-company': {name: 'Tên công ty', page: 'Trang About', tag: 'H3', style: 'info'},
  'about-school': {name: 'Tên trường', page: 'Trang About', tag: 'H3', style: 'info'},
  'about-role': {name: 'Chức danh', page: 'Trang About', tag: 'INFO', style: 'info'},
  'about-years': {name: 'Năm làm việc, năm học', page: 'Trang About', tag: 'INFO', style: 'info'},
  'about-text': {name: 'Mô tả công việc, kỹ năng', page: 'Trang About', tag: 'P', style: 'body'},
  'menu': {name: 'Menu trên cùng', page: 'Cả hai trang', tag: 'ACTION', style: 'action', size: 'nav'},
  'phone-menu': {name: 'Menu mở ra trên điện thoại', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'sound': {name: 'Âm thanh', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'footer-slogan': {name: 'Work for money Design for love', page: 'Cả hai trang', tag: 'H2', style: 'large'},
  'footer-button': {name: 'Nút Get in touch', page: 'Cả hai trang', tag: 'ACTION', style: 'action'},
  'footer-label': {name: '(Liên hệ)', page: 'Cả hai trang', tag: 'LABEL', style: 'label', size: 'contact'},
  'footer-contact': {name: 'Email, số điện thoại', page: 'Cả hai trang', tag: 'INFO', style: 'section'},
  'footer-nav': {name: 'Menu cuối trang', page: 'Cả hai trang', tag: 'ACTION', style: 'action', size: 'nav'},
  'footer-time': {name: 'Giờ ở cuối trang', page: 'Cả hai trang', tag: 'INFO', style: 'info', size: 'nav'},
  'footer-note': {name: 'Dòng bản quyền, Design by Linggvu', page: 'Cả hai trang', tag: 'INFO', style: 'info', size: 'nav'},
  'footer-top': {name: 'Về đầu trang', page: 'Cả hai trang', tag: 'ACTION', style: 'action', size: 'nav'}
};
/** What a tag is called in the panel. */
export const badgeOf = tag => TAGS[tag].badge ?? tag;
const TAG_DEFAULTS = Object.fromEntries(Object.keys(TEXTS).map(id => [`tag:${id}`, '']));   // '': as the page comes

// '1': the text keeps the size of the design under the tag that was chosen for it before that size came.
const SIZED_DEFAULTS = Object.fromEntries(Object.keys(TEXTS).map(id => [`sized:${id}`, '']));

/** The tag of a text and the key of its style, as chosen in the panel or as the page comes. */
export function tagOf(id, compact = false) {
  const text = TEXTS[id], chosen = changed[`tag:${id}`];
  const style = chosen ? TAGS[chosen].style : compact && text.phone || text.style;
  const designed = !compact && (!chosen || changed[`sized:${id}`]);
  const own = SIZES.some(({key, phone}) => key === text.size && phone);
  return {tag: chosen || text.tag, style, size: designed || compact && !chosen && own ? text.size ?? text.style : style};   // size: the key of it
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
const GOOGLE = ['Arimo', 'Google Sans Flex', 'Inter', 'Inter Tight', 'Be Vietnam Pro', 'Manrope', 'Montserrat', 'Space Grotesk', 'Roboto', 'Open Sans',
  'Lexend', 'Work Sans', 'Archivo', 'Raleway', 'Playfair Display', 'Lora', 'Noto Serif'];
const OWN = {'SFU Futura': 'SFU Futura', 'Barlow': 'Barlow', 'Bricolage Grotesque': 'Bricolage Grotesque Variable', 'Haffer XH': 'Haffer XH', 'Plus Jakarta Sans': 'Plus Jakarta Sans Variable', 'Google Sans': 'Google Sans Variable'};
export const FONTS = [...Object.keys(OWN), ...GOOGLE];
/** The typeface of the small text around the Hero. */
export const HERO_FONT = '--font-hero';
const FONT_DEFAULTS = {...Object.fromEntries(STYLES.map(({key, small}) => [`--font-${key}`, small ? 'Google Sans' : 'SFU Futura'])), [HERO_FONT]: 'Google Sans'};
export const WEIGHTS = {400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold'};

const NUMBERS = STYLES.flatMap(({key, lines = true}) => [`--weight-${key}`, `--size-${key}`, `--phone-${key}`, ...lines ? [`--lines-${key}`] : [], `--spacing-${key}`]).concat(SIZES.flatMap(({key, phone}) => [`--size-${key}`, ...phone ? [`--phone-${key}`] : []]), FOOTER_WEIGHT);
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
const ruleOf = (id, key) => `[data-text="${id}"]{--tag-lines:var(--lines-${key});--type-style:${key}!important;`
  + `font-family:var(--font-${key})!important;font-weight:var(--weight-${key})!important;letter-spacing:var(--track-${key})!important;`
  + `line-height:var(--lines-${key})!important}`
  + (changed[`sized:${id}`] ? '@media(max-width:959px){' : '')
  + `[data-text="${id}"]{--tag-size:var(--text-${key});font-size:min(var(--text-${key})/var(--fit,1),var(--most,9999px))!important}`
  + (changed[`sized:${id}`] ? '}' : '');

function apply() {
  const {style} = document.documentElement;
  const rules = [];
  for (const name in defaults) {
    if (name in TAG_DEFAULTS) { if (changed[name]) rules.push(ruleOf(name.slice(4), TAGS[changed[name]].style)); }
    else if (name in SIZED_DEFAULTS) continue;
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
  defaults = {...FONT_DEFAULTS, ...TAG_DEFAULTS, ...SIZED_DEFAULTS, ...Object.fromEntries(NUMBERS.map(name => [name, parseFloat(css.getPropertyValue(name))]))};
  changed = readSaved(KEY) ?? {};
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
    // The sizes of the design of December 24 come before the ones set until then. Everything else that was set stays.
    if (!localStorage.getItem(DESIGN)) {
      for (const {key} of [...STYLES, ...SIZES]) if (key !== 'sub') delete changed[`--size-${key}`];   // sub: not in the design
      for (const id in TEXTS) if (changed[`tag:${id}`] && TEXTS[id].page !== 'Trang About' && !['dialog-name', 'dialog-text', 'phone-menu', 'sound'].includes(id)) changed[`sized:${id}`] = '1';
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '1');
    }
    if (localStorage.getItem(DESIGN) === '1') {   // the facts of a project were changed in the design once more
      delete changed['--size-spec'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '2');
    }
    if (localStorage.getItem(DESIGN) === '2') {   // and the name of a project, with the pictures of December 25
      delete changed['--size-name'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '3');
    }
    if (localStorage.getItem(DESIGN) === '3') {   // the large style had no title of its own any more until the slogan of the footer
      delete changed['--lines-large'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '4');
    }
    if (localStorage.getItem(DESIGN) === '4') {   // "Works" and (05) took the weight of the design
      delete changed['--weight-large'];
      delete changed['--weight-display'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '5');
    }
    if (localStorage.getItem(DESIGN) === '5') {   // the small text went from 14 to 16, but for (Contact) and the kinds of a project
      for (const name of ['--size-nav', ...STYLES.filter(({small}) => small).map(({key}) => `--size-${key}`)]) if (changed[name] === 14) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '6');
    }
    if (localStorage.getItem(DESIGN) === '6') {   // the typefaces of the design, and what goes with them in the titles
      for (const name of [...Object.keys(FONT_DEFAULTS), '--weight-section', '--lines-section', '--lines-large', '--size-display', '--spacing-display']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '7');
    }
    if (localStorage.getItem(DESIGN) === '7') {   // the names of the projects took the weight of the other titles
      delete changed['--weight-sub'];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '8');
    }
    if (localStorage.getItem(DESIGN) === '8') {   // SVN-Gilroy, and what the design changed with it
      for (const name of [...Object.keys(FONT_DEFAULTS), '--weight-display', '--lines-section', '--lines-large', '--spacing-section']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '9');
    }
    if (localStorage.getItem(DESIGN) === '9') {   // Plus Jakarta Sans, with its letters closer together
      for (const name of [...Object.keys(FONT_DEFAULTS), ...STYLES.filter(({small}) => !small).map(({key}) => `--spacing-${key}`)]) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '10');
    }
    if (localStorage.getItem(DESIGN) === '10') {   // on a phone the small text went from 16 to 14
      for (const {key} of STYLES.filter(({small}) => small)) if (changed[`--phone-${key}`] === 16) delete changed[`--phone-${key}`];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '11');
    }
    if (localStorage.getItem(DESIGN) === '11') {   // Haffer XH for the titles, which comes in SemiBold only
      for (const name of [...STYLES.filter(({small}) => !small).map(({key}) => `--font-${key}`), '--weight-display']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '12');
    }
    if (localStorage.getItem(DESIGN) === '12') {   // Bricolage Grotesque for everything, with the sizes, lines and letters of the design of December 26
      for (const name of [...Object.keys(FONT_DEFAULTS), ...NUMBERS.filter(name => /^--(size|lines|spacing|weight)-/.test(name))]) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '13');
    }
    if (localStorage.getItem(DESIGN) === '13') {   // Barlow for the titles and Google Sans for the text, with "Works" in Bold
      for (const name of [...Object.keys(FONT_DEFAULTS), '--weight-display', '--spacing-display']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '14');
    }
    if (localStorage.getItem(DESIGN) === '14') {   // Futura in place of Barlow, with more room between the lines
      for (const name of [...Object.keys(FONT_DEFAULTS), '--weight-display', '--lines-section', '--spacing-large']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '15');
    }
    if (localStorage.getItem(DESIGN) === '15') {   // the SFU Futura of the design, with its own spacing
      for (const name of [...Object.keys(FONT_DEFAULTS), '--spacing-large']) delete changed[name];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '16');
    }
    if (localStorage.getItem(DESIGN) === '16') {   // the small text of the Hero in Google Sans
      delete changed[HERO_FONT];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(DESIGN, '17');
    }
    // The descriptions had been set much tighter than the lines around them; the four groups start again from the same height.
    if (!localStorage.getItem(EVEN)) {
      for (const {key} of STYLES.filter(({small}) => small)) delete changed[`--lines-${key}`];
      localStorage.setItem(KEY, JSON.stringify(changed));
      localStorage.setItem(EVEN, '1');
    }
    // What was set here and then written into type.css is no change any more, so it does not hold back the next one.
    changed = Object.fromEntries(Object.entries(changed).filter(([name, value]) => value !== defaults[name]));
    localStorage.setItem(KEY, JSON.stringify(changed));
  } catch (error) { /* storage unavailable */ }
  apply();
}

/** What is saved in this browser and still means something. */
function readSaved(key) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch (error) { /* storage unavailable or not ours */ }
  if (!saved) return null;
  return Object.fromEntries(Object.entries(saved).filter(([name, value]) => name in defaults
    && (name in FONT_DEFAULTS ? FONTS.includes(value) : name in TAG_DEFAULTS ? value in TAGS : name in SIZED_DEFAULTS ? value === '1' : Number.isFinite(value))));
}

function update() {
  try { localStorage.setItem(KEY, JSON.stringify(changed)); } catch (error) { /* storage unavailable */ }
  apply();
  listeners.forEach(tell => tell());
}

export function setType(patch) {
  const picked = Object.keys(patch).filter(name => name in TAG_DEFAULTS).map(name => [`sized:${name.slice(4)}`, '']);   // a new tag brings its size
  changed = Object.fromEntries(Object.entries({...changed, ...patch, ...Object.fromEntries(picked)}).filter(([name, value]) => value !== defaults[name]));
  update();
}
export function resetType() { changed = {}; update(); }
export const getType = () => snapshot;
export const isChanged = name => name in changed;
export function subscribeType(tell) { listeners.add(tell); return () => listeners.delete(tell); }
