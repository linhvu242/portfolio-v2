import React, {useEffect, useId, useRef, useState, useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {FONTS, FOOTER_WEIGHT, HERO_FONT, SIZES, STYLES, TAGS, TEXTS, WEIGHTS, badgeOf, getType, isChanged, resetType, setType, subscribeType, tagNote, tagOf} from './typeSettings';
import {STAND_IN, TITLE_FONT, canSearch, getTitleFont, searchTitleFont, showTitleFont, subscribeTitleFont} from './titleFont';
import useCompact from './useCompact';
import './glass-settings.css';
import './type-settings.css';

const FONT_SETS = [['Font mọi tiêu đề', false], ['Font chữ nhỏ', true]]
  .map(([label, wanted]) => [label, STYLES.filter(({small = false}) => small === wanted).map(({key}) => `--font-${key}`)]).concat([['Giờ, EN/VN, Contact', [HERO_FONT]]]);

const PAGES = ['Trang chủ', 'Trang About', 'Cả hai trang'];
const sizeOfTag = (tag, values, compact) => values[`--${compact ? 'phone' : 'size'}-${TAGS[tag].style}`];

/** Where SiteFooter.jsx has to draw a text smaller than what is set: a note that says so, and the size it belongs to. */
function useFooterNote(id, name, values, compact) {
  const [size, setSize] = useState(0);
  useEffect(() => {
    const title = document.querySelector(`.site-footer [data-text=${id}]`);
    if (!title) return undefined;
    const observer = new ResizeObserver(() => setSize(sizeOf(getComputedStyle(title))));
    observer.observe(title);
    return () => observer.disconnect();
  }, [id]);
  const key = tagOf(id, compact).size, set = values[`--${compact ? 'phone' : 'size'}-${key}`];
  return {id, key, note: size > 0 && size < set - .1
    && <p key={id} className="type-settings-warning">Ở cuối trang đang hiện {size}px thay vì {set}px: màn hình này không đủ rộng, nên {name} thu nhỏ để không bị tràn.</p>};
}

/* The panel that tunes the fonts and sizes of type.css. A tool for the owner, see tuning.js; not translated. */
export default function TypeSettingsPanel() {
  const values = useSyncExternalStore(subscribeType, getType);
  const compact = useCompact();
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState(false);
  const [hover, setHover] = useState(false);
  const [note, setNote] = useState('');
  const change = (name, value) => { setType({[name]: value}); setNote(''); };
  const warning = tagNote();
  const notes = [useFooterNote('footer-contact', 'email và số điện thoại cùng', values, compact), useFooterNote('footer-slogan', 'câu Work for money Design for love', values, compact)];
  const copy = async () => {
    const text = JSON.stringify(Object.fromEntries(Object.entries(values).filter(([, value]) => value !== '')), null, 2);   // of the tags only the chosen ones
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép. Dán vào khung chat để đặt làm mặc định.');
    } catch (error) {
      window.prompt('Sao chép cài đặt chữ:', text);
    }
  };
  return createPortal(<>
    {tags && <HeadingTags/>}
    {hover && <HoverTag compact={compact} values={values} notes={notes}/>}
    <div className="glass-settings type-settings" data-lenis-prevent>
      {open && <div id="type-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt chữ">
        {FONT_SETS.map(([label, names]) => {
          const shared = names.every(name => values[name] === values[names[0]]) ? values[names[0]] : '';
          return <label key={label} className="type-settings-font">
            {label}
            <select value={shared} onChange={event => { setType(Object.fromEntries(names.map(name => [name, event.target.value]))); setNote(''); }}>
              {!shared && <option value="" disabled>Nhiều font</option>}
              {FONTS.map(font => <option key={font}>{font}</option>)}
            </select>
          </label>;
        })}
        <fieldset>
          <legend>Kiểu chữ</legend>
          {STYLES.map(({key, name, size, phone, lines = true}) => <details key={key}>
            <summary>
              <span>{name}</span>
              <span className="type-settings-now">{WEIGHTS[values[`--weight-${key}`]]} · {values[`--${compact ? 'phone' : 'size'}-${key}`]}px</span>
            </summary>
            <ul>{Object.keys(TEXTS).filter(id => tagOf(id, compact).size === key).map(id => <li key={id}><b data-tag={tagOf(id).tag}>{badgeOf(tagOf(id).tag)}</b>{TEXTS[id].name}</li>)}</ul>
            <div className="type-settings-pair">
              <label>Font<select data-changed={isChanged(`--font-${key}`)} value={values[`--font-${key}`]} onChange={event => change(`--font-${key}`, event.target.value)}>
                {FONTS.map(font => <option key={font}>{font}</option>)}
              </select></label>
              <label>Độ đậm<select data-changed={isChanged(`--weight-${key}`)} value={values[`--weight-${key}`]} onChange={event => change(`--weight-${key}`, Number(event.target.value))}>
                {Object.entries(WEIGHTS).map(([weight, label]) => <option key={weight} value={weight}>{label}</option>)}
              </select></label>
            </div>
            <Row name={`--size-${key}`} label="Cỡ chữ máy tính" here={!compact} range={size} step={1} unit="px" values={values} onChange={change}/>
            <Row name={`--phone-${key}`} label="Cỡ chữ điện thoại" here={compact} range={phone} step={1} unit="px" values={values} onChange={change}/>
            {notes.filter(at => at.key === key).map(({note}) => note)}
            {lines && <Row name={`--lines-${key}`} label="Giãn dòng" here range={[80, 200]} step={1} unit="%" times={100} values={values} onChange={change}/>}
            <Row name={`--spacing-${key}`} label="Giãn chữ" here range={key === 'display' ? [-15, 15] : [-5, 10]} step={.1} unit="px" values={values} onChange={change}/>
          </details>)}
          {SIZES.filter(({phone}) => !compact || phone).map(({key, name, size, phone}) => <details key={key}>
            <summary><span>{name}</span><span className="type-settings-now">{values[`--${compact ? 'phone' : 'size'}-${key}`]}px</span></summary>
            <ul>{Object.keys(TEXTS).filter(id => tagOf(id, compact).size === key).map(id => <li key={id}><b data-tag={tagOf(id).tag}>{badgeOf(tagOf(id).tag)}</b>{TEXTS[id].name}</li>)}</ul>
            <Row name={`--size-${key}`} label="Cỡ chữ máy tính" here={!compact} range={size} step={1} unit="px" values={values} onChange={change}/>
            {phone && <Row name={`--phone-${key}`} label="Cỡ chữ điện thoại" here={compact} range={phone} step={1} unit="px" values={values} onChange={change}/>}
          </details>)}
          <details>
            <summary><span>Độ đậm chữ Process và chữ lớn cuối trang</span><span className="type-settings-now">{WEIGHTS[values[FOOTER_WEIGHT]]}</span></summary>
            <ul>{['process-title', 'footer-slogan', 'footer-contact'].map(id => <li key={id}><b data-tag={tagOf(id).tag}>{badgeOf(tagOf(id).tag)}</b>{TEXTS[id].name}</li>)}</ul>
            <div className="type-settings-pair">
              <label>Độ đậm<select data-changed={isChanged(FOOTER_WEIGHT)} value={values[FOOTER_WEIGHT]} onChange={event => change(FOOTER_WEIGHT, Number(event.target.value))}>
                {Object.entries(WEIGHTS).map(([weight, label]) => <option key={weight} value={weight}>{label}</option>)}
              </select></label>
            </div>
          </details>
          <p className="glass-settings-note">LINGG VU (H1 của trang chủ) và logo là hình vẽ nên không đổi theo bảng này.</p>
          <p className="glass-settings-note">Cỡ tiêu đề ở đây là cỡ trên màn hình rộng 1440 như Figma. Màn hình rộng hơn thì tiêu đề tự to theo tỉ lệ, chữ nhỏ giữ nguyên.</p>
        </fieldset>
        <fieldset>
          <legend>Thẻ</legend>
          <details>
            <summary><span>Thẻ của từng chữ</span><span className="type-settings-now">{Object.keys(TEXTS).filter(id => isChanged(`tag:${id}`)).length || 'chưa'} đổi</span></summary>
            {PAGES.map(page => <React.Fragment key={page}>
              <p className="glass-settings-note">{page}</p>
              {Object.entries(TEXTS).filter(([, text]) => text.page === page).map(([id, {name, tag}]) => <label key={id} className="type-settings-tag">
                {name}
                <select data-changed={isChanged(`tag:${id}`)} value={values[`tag:${id}`]} onChange={event => change(`tag:${id}`, event.target.value)}>
                  <option value="">{badgeOf(tag)} (như cũ)</option>
                  {Object.keys(TAGS).map(choice => <option key={choice} value={choice}>{badgeOf(choice)}, cỡ {sizeOfTag(choice, values, compact)}</option>)}
                </select>
              </label>)}
            </React.Fragment>)}
          </details>
        </fieldset>
        {warning && <p className="type-settings-warning">{warning}</p>}
        <label className="glass-settings-check type-settings-tags">
          <input type="checkbox" checked={hover} onChange={event => setHover(event.target.checked)}/> Rê chuột để xem thẻ, bấm vào chữ để đổi thẻ
        </label>
        <label className="glass-settings-check type-settings-tags">
          <input type="checkbox" checked={tags} onChange={event => setTags(event.target.checked)}/> Hiện thẻ của mọi chữ trên trang
        </label>
        <p className="glass-settings-note" role="status">{note || 'Thay đổi chỉ lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số.'}</p>
      </div>}
      <FontNote/>
      <div className="glass-settings-actions">
        <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="type-settings-panel"
          onClick={() => setOpen(value => !value)}>{open ? 'Ẩn' : 'Cài đặt chữ'}</button>
        {open && <>
          <button type="button" className="is-primary" onClick={copy}>Sao chép</button>
          <button type="button" onClick={() => { resetType(); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
        </>}
        <FontSwitch/>
      </div>
    </div>
  </>, document.body);
}

/* Is SVN-Gilroy on this computer (see titleFont.js)? Then it shows, and the other button shows the font that visitors get. */
function FontSwitch() {
  const {family, shown} = useSyncExternalStore(subscribeTitleFont, getTitleFont);
  if (!family) return null;
  return <div className="font-switch" role="group" aria-label="Font tiêu đề">
    <button type="button" aria-pressed={shown} onClick={() => showTitleFont(true)}>{TITLE_FONT} ✓</button>
    <button type="button" aria-pressed={!shown} onClick={() => showTitleFont(false)}>Font khách thấy</button>
  </div>;
}

const ANSWERS = {
  refused: 'Trình duyệt chưa được phép xem font trong máy. Bấm lại rồi chọn Cho phép (Allow).',
  missing: `Không thấy ${TITLE_FONT} trong máy. Hãy bấm đúp vào file font để cài, rồi mở lại Chrome.`
};
function FontNote() {
  const {family, missing, single} = useSyncExternalStore(subscribeTitleFont, getTitleFont);
  const [answer, setAnswer] = useState('');
  const [closed, setClosed] = useState(false);
  if (closed || family && !missing && !single) return null;
  return <div className="font-note" role="status">
    <p>{single ? `Máy này chỉ có một độ đậm của ${TITLE_FONT}, nên chữ đang hiện chưa đúng độ đậm. Hãy cài cả Regular, SemiBold và Bold.`
      : family ? `${TITLE_FONT} trong máy bạn không có chữ tiếng Việt có dấu, các chữ đó đang hiện bằng ${STAND_IN}.`
      : `Chưa thấy ${TITLE_FONT} trong máy này, tiêu đề đang hiện bằng font thay thế ${STAND_IN}.${canSearch ? '' : ' Hãy mở trang này bằng Chrome trên máy tính có cài font.'}`}</p>
    {ANSWERS[answer] && <p>{ANSWERS[answer]}</p>}
    <div>
      {!family && canSearch && <button type="button" className="is-primary" onClick={async () => setAnswer(await searchTitleFont())}>Tìm {TITLE_FONT} trong máy</button>}
      <button type="button" onClick={() => setClosed(true)}>Đóng</button>
    </div>
  </div>;
}

function Row({name, label, here, range: [min, max], step, unit, times = 1, values, onChange}) {
  const value = Number((values[name] * times).toFixed(2));   // in the unit of the field
  const save = number => onChange(name, Number((number / times).toFixed(4)));
  const id = useId();
  const [typing, setTyping] = useState(null);   // what stands in the field while it is no size yet
  const type = event => {
    const text = event.target.value, number = Number(text);
    const fits = text !== '' && number >= min && number <= max;
    setTyping(fits ? null : text);
    if (fits) save(number);
  };
  return <div className="glass-settings-row" data-changed={isChanged(name)}>
    <label htmlFor={id}>{label}{here ? '' : ' (không thấy ở cỡ màn hình này)'}</label>
    <span><input type="number" aria-label={`${label}, nhập số`} min={min} max={max} step={step} value={typing ?? value}
      onChange={type} onBlur={() => setTyping(null)}/>{unit}</span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => { setTyping(null); save(Number(event.target.value)); }}/>
  </div>;
}

/** The size on the screen, px: the Hero and Works are drawings scaled as a whole. */
const sizeOf = css => Number((parseFloat(css.fontSize) * (parseFloat(css.getPropertyValue('--board-scale')) || 1)).toFixed(1));

/** Not while it waits to come in, or is gone. */
const isSeen = text => text.checkVisibility?.({opacityProperty: true, visibilityProperty: true}) !== false && text.querySelector('.process-letter')?.style.opacity !== '0';

const range = document.createRange();
/** Where the words are; the element itself can be wider. */
function boxOf(text) {
  // The letters that come in one by one have wide margins of their own, see .soft-grain.
  if (text.matches('.soft-wordmark') || text.querySelector('.soft-grain')) return text.getBoundingClientRect();
  range.selectNodeContents(text);
  return range.getBoundingClientRect();
}

/* A label with the tag and size on every text on the screen, beside it where it covers no other text. */
function HeadingTags() {
  const ref = useRef(null);
  useEffect(() => {
    const labels = new Map();   // text: {node, words, width}
    let frame = 0;
    const draw = () => {
      const seen = new Map();
      document.querySelectorAll('#root :is([data-text],h1.sr-only)').forEach(text => {
        // The H1 of the home page is only there to be read out; what is seen of it is the drawing.
        const drawing = text.matches('h1.sr-only') && text.parentElement.querySelector('.soft-wordmark');
        const box = boxOf(drawing || text);
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight || box.right < 0 || box.left > window.innerWidth) return;
        if (!drawing && !isSeen(text)) return;
        const tag = drawing ? 'H1' : tagOf(text.dataset.text).tag;
        seen.set(text, {box, tag, words: `${badgeOf(tag)} · ${drawing ? 'hình vẽ' : `${sizeOf(getComputedStyle(text))}px`}`});
      });
      labels.forEach(({node}, text) => { if (!seen.has(text)) { node.remove(); labels.delete(text); } });
      seen.forEach(({tag, words}, text) => {
        if (labels.get(text)?.words === words) return;
        const node = labels.get(text)?.node ?? ref.current.appendChild(document.createElement('span'));
        node.dataset.tag = tag;
        node.textContent = words;
        labels.set(text, {node, words, width: node.offsetWidth});
      });
      const placed = [];
      seen.forEach(({box}, text) => {
        const {node, width} = labels.get(text);
        const isFree = ([x, y]) => {
          const hits = (other, inset) => x < other.right && x + width > other.left && y < other.bottom - inset && y + LABEL > other.top + inset;
          if (x < 0 || x + width > window.innerWidth || placed.some(other => hits(other, 0))) return false;
          for (const [other, {box: words}] of seen) if (other !== text && hits(words, 4)) return false;   // a line has some air above and below
          return true;
        };
        const spots = [[box.left, box.top - LABEL], [box.right - width, box.top - LABEL], [box.right + 6, box.top + 3], [box.left - width - 6, box.top + 3], [box.left, box.bottom]];
        const [x, y] = spots.find(isFree) ?? [Math.max(0, Math.min(window.innerWidth - width, box.left)), box.top - LABEL];
        placed.push({left: x, right: x + width, top: y, bottom: y + LABEL});
        node.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); labels.forEach(({node}) => node.remove()); };
  }, []);
  return <div ref={ref} className="heading-tags" aria-hidden="true"/>;
}
const LABEL = 16;   // px, the height of a label in type-settings.css

/* The text under the mouse, framed, with its tag and style; a click on it opens the choice of tags. Found by its place
   and not as the target of the mouse: the letters of the titles let the mouse through, and the cube lies over the text. */
function HoverTag({compact, values, notes}) {
  const frameRef = useRef(null);
  const labelRef = useRef(null);
  const cardRef = useRef(null);
  const drawRef = useRef(() => {});
  const passRef = useRef(false);   // a click of ours that the page has to get
  const [picked, setPicked] = useState(null);   // {text, id, x, y}
  const pickedRef = useRef(null);
  pickedRef.current = picked;
  useEffect(() => {
    const frame = frameRef.current, label = labelRef.current;
    const mouse = {x: -1, y: -1};
    let waiting = 0;
    const find = () => {
      if (document.querySelector('dialog[open]')) return null;   // it lies over the labels; its texts are in the list of the panel
      let found = null, least = Infinity;
      document.querySelectorAll('#root :is([data-text],.soft-wordmark)').forEach(text => {
        const box = boxOf(text), size = box.width * box.height;
        if (!size || size >= least || mouse.x < box.left || mouse.x > box.right || mouse.y < box.top || mouse.y > box.bottom || !isSeen(text)) return;
        found = text;
        least = size;
      });
      return found;
    };
    const draw = () => {
      waiting = 0;
      const text = pickedRef.current?.text.isConnected ? pickedRef.current.text : find();
      frame.hidden = !text;
      label.hidden = !text || Boolean(pickedRef.current);
      if (!text) return;
      const box = boxOf(text);
      Object.assign(frame.style, {transform: `translate(${box.left - 4}px,${box.top - 4}px)`, width: `${box.width + 8}px`, height: `${box.height + 8}px`});
      if (label.hidden) return;
      const id = text.dataset.text;
      if (id) {
        const {tag, style, size: key} = tagOf(id, compact), css = getComputedStyle(text), now = getType();
        label.dataset.tag = tag;
        label.textContent = [TAGS[tag].badge ?? `${tag} · ${TAGS[tag].name}`, ...TAGS[tag].style === key ? [] : [`cỡ của ${[...STYLES, ...SIZES].find(style => style.key === key).name}`],
          `${now[`--font-${style}`]} ${WEIGHTS[css.fontWeight] ?? css.fontWeight} ${sizeOf(css)}px`].join('  |  ');
      } else {
        const title = text.closest('.hero-artboard');
        label.dataset.tag = title ? 'H1' : 'P';
        label.textContent = title ? 'H1 · Tên trang  |  hình vẽ, không đổi được' : 'Hình vẽ, không có thẻ';
      }
      // Under the text, or over it where there is no room, so it covers none of it.
      const under = box.bottom + 8, x = Math.max(8, Math.min(window.innerWidth - label.offsetWidth - 8, box.left - 4));
      const y = under + label.offsetHeight < window.innerHeight ? under : Math.max(8, box.top - label.offsetHeight - 8);
      label.style.transform = `translate(${x}px,${y}px)`;
    };
    const wake = () => { if (!waiting) waiting = requestAnimationFrame(draw); };
    drawRef.current = wake;
    const isTool = event => Boolean(event.target.closest?.('.glass-settings,dialog'));
    const move = event => {
      const away = isTool(event);
      mouse.x = away ? -1 : event.clientX;
      mouse.y = away ? -1 : event.clientY;
      wake();
    };
    // While this is on, a press on a text is for its tag: no link opens and the cube does not break.
    const press = event => {
      if (passRef.current || isTool(event)) return;
      move(event);
      if (find()) event.stopPropagation();
    };
    const click = event => {
      if (passRef.current || isTool(event)) return;
      if (event.detail) move(event);   // 0: from the keyboard, which has no place
      const text = event.detail ? find() : event.target.closest('[data-text]');
      if (!text) { setPicked(null); return; }
      event.preventDefault();
      event.stopPropagation();
      if (!text.dataset.text) { setPicked(null); return; }
      const box = boxOf(text), high = 480;   // px of the card, with its note
      // Beside the open panel, or over it where there is no room, as on a phone.
      const panel = document.querySelector('#type-settings-panel')?.getBoundingClientRect().right ?? 0;
      const left = panel + 316 < window.innerWidth ? panel + 8 : 8;
      setPicked({text, id: text.dataset.text, x: Math.max(left, Math.min(window.innerWidth - 308, box.left - 4)),
        y: Math.max(8, box.bottom + 8 + high < window.innerHeight ? box.bottom + 8 : box.top - 8 - high > 0 ? box.top - 8 - high : window.innerHeight - high - 8)});
    };
    const key = event => { if (event.key === 'Escape') setPicked(null); };
    const leave = () => { mouse.x = mouse.y = -1; wake(); };
    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('click', click, true);
    window.addEventListener('keydown', key);
    window.addEventListener('scroll', wake, {passive: true});
    window.addEventListener('resize', wake);
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(waiting);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press, true);
      window.removeEventListener('click', click, true);
      window.removeEventListener('keydown', key);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, [compact]);
  useEffect(() => { drawRef.current(); }, [picked, values]);
  useEffect(() => { if (picked) cardRef.current?.focus(); }, [picked]);

  const follow = () => {   // the link or button itself, which a click no longer reaches
    passRef.current = true;
    (picked.text.matches('a,button') ? picked.text : picked.text.querySelector('button[aria-pressed=false]'))?.click();
    passRef.current = false;
    setPicked(null);
  };
  const chosen = picked && values[`tag:${picked.id}`], text = picked && TEXTS[picked.id], warning = tagNote();
  const own = picked && [...STYLES, ...SIZES].find(({key}) => key === tagOf(picked.id, compact).size);
  return <>
    <div className="heading-tags hover-tag" aria-hidden="true"><i ref={frameRef} hidden/><span ref={labelRef} hidden/></div>
    {picked && <div ref={cardRef} tabIndex={-1} className="glass-settings type-picker" role="dialog" aria-label={`Chọn thẻ cho ${text.name}`} style={{left: picked.x, top: picked.y}}>
      <div className="type-picker-head"><strong>{text.name}</strong><button type="button" aria-label="Đóng" onClick={() => setPicked(null)}>×</button></div>
      <div className="type-picker-tags">
        {Object.entries(TAGS).map(([tag, {name}]) => <button key={tag} type="button" aria-pressed={chosen === tag} onClick={() => setType({[`tag:${picked.id}`]: tag})}>
          <b data-tag={tag}>{badgeOf(tag)}</b><span>{name}</span><span>{sizeOfTag(tag, values, compact)}px</span>
        </button>)}
      </div>
      <button type="button" className="type-picker-reset" aria-pressed={!chosen} onClick={() => setType({[`tag:${picked.id}`]: ''})}>Như cũ ({badgeOf(text.tag)}, {values[`--${compact ? 'phone' : 'size'}-${compact ? SIZES.some(({key, phone}) => key === text.size && phone) ? text.size : text.phone || text.style : text.size || text.style}`]}px)</button>
      <Row name={`--${compact ? 'phone' : 'size'}-${own.key}`} label={`Cỡ chữ của cả nhóm ${own.name}`} here range={compact ? own.phone : own.size} step={1} unit="px"
        values={values} onChange={(name, value) => setType({[name]: value})}/>
      {notes.find(({id}) => id === picked.id)?.note}
      {chosen && warning && <p className="type-settings-warning">{warning}</p>}
      {picked.text.matches('a,button,.language-switch') && <button type="button" className="type-picker-follow" onClick={follow}>Bấm nút / mở link này</button>}
    </div>}
  </>;
}
