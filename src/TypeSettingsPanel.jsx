import React, {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {FONTS, STYLES, WEIGHTS, getType, isChanged, resetType, setType, subscribeType} from './typeSettings';
import useCompact from './useCompact';
import './glass-settings.css';
import './type-settings.css';

const TITLES = STYLES.filter(({key}) => key !== 'body').map(({key}) => `--font-${key}`);

/* The panel that tunes the fonts and sizes of type.css. A tool for the owner, see tuning.js; not translated. */
export default function TypeSettingsPanel() {
  const values = useSyncExternalStore(subscribeType, getType);
  const compact = useCompact();
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState(false);
  const [hover, setHover] = useState(false);
  const [note, setNote] = useState('');
  const change = (name, value) => { setType({[name]: value}); setNote(''); };
  const titleFont = TITLES.every(name => values[name] === values[TITLES[0]]) ? values[TITLES[0]] : '';
  const copy = async () => {
    const text = JSON.stringify(values, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép. Dán vào khung chat để đặt làm mặc định.');
    } catch (error) {
      window.prompt('Sao chép cài đặt chữ:', text);
    }
  };
  return createPortal(<>
    {tags && <HeadingTags/>}
    {hover && <HoverTag compact={compact}/>}
    <div className="glass-settings type-settings" data-lenis-prevent>
      {open && <div id="type-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt chữ">
        <label className="type-settings-font">
          Font mọi tiêu đề
          <select value={titleFont} onChange={event => { setType(Object.fromEntries(TITLES.map(name => [name, event.target.value]))); setNote(''); }}>
            {!titleFont && <option value="" disabled>Nhiều font</option>}
            {FONTS.map(font => <option key={font}>{font}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Kiểu chữ</legend>
          {STYLES.map(({key, name, size, phone, lines = true, uses}) => <details key={key}>
            <summary>
              <span>{name}</span>
              <span className="type-settings-now">{WEIGHTS[values[`--weight-${key}`]]} · {values[`--${compact ? 'phone' : 'size'}-${key}`]}px</span>
            </summary>
            <ul>{uses.map(([tag, where]) => <li key={where}><b data-tag={tag}>{tag}</b>{where}</li>)}</ul>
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
            {lines && <Row name={`--lines-${key}`} label="Giãn dòng" here range={[100, 200]} step={1} unit="%" times={100} values={values} onChange={change}/>}
            <Row name={`--spacing-${key}`} label="Giãn chữ" here range={key === 'display' ? [-15, 15] : [-5, 10]} step={.1} unit="px" values={values} onChange={change}/>
          </details>)}
          <p className="glass-settings-note">LINGG VU (H1 của trang chủ) và logo là hình vẽ nên không đổi theo bảng này.</p>
        </fieldset>
        <label className="glass-settings-check type-settings-tags">
          <input type="checkbox" checked={hover} onChange={event => setHover(event.target.checked)}/> Rê chuột vào chữ để xem thẻ
        </label>
        <label className="glass-settings-check type-settings-tags">
          <input type="checkbox" checked={tags} onChange={event => setTags(event.target.checked)}/> Hiện thẻ H1, H2, H3 trên trang
        </label>
        <p className="glass-settings-note" role="status">{note || 'Thay đổi chỉ lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số.'}</p>
      </div>}
      <div className="glass-settings-actions">
        <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="type-settings-panel"
          onClick={() => setOpen(value => !value)}>{open ? 'Ẩn' : 'Cài đặt chữ'}</button>
        {open && <>
          <button type="button" className="is-primary" onClick={copy}>Sao chép</button>
          <button type="button" onClick={() => { resetType(); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
        </>}
      </div>
    </div>
  </>, document.body);
}

function Row({name, label, here, range: [min, max], step, unit, times = 1, values, onChange}) {
  const value = Number((values[name] * times).toFixed(2));   // in the unit of the field
  const save = number => onChange(name, Number((number / times).toFixed(4)));
  const [typing, setTyping] = useState(null);   // what stands in the field while it is no size yet
  const type = event => {
    const text = event.target.value, number = Number(text);
    const fits = text !== '' && number >= min && number <= max;
    setTyping(fits ? null : text);
    if (fits) save(number);
  };
  return <div className="glass-settings-row" data-changed={isChanged(name)}>
    <label htmlFor={`type${name}`}>{label}{here ? '' : ' (không thấy ở cỡ màn hình này)'}</label>
    <span><input type="number" aria-label={`${label}, nhập số`} min={min} max={max} step={step} value={typing ?? value}
      onChange={type} onBlur={() => setTyping(null)}/>{unit}</span>
    <input id={`type${name}`} type="range" min={min} max={max} step={step} value={value}
      onChange={event => { setTyping(null); save(Number(event.target.value)); }}/>
  </div>;
}

/** The size on the screen, px: the Hero and Works are drawings scaled as a whole. */
const sizeOf = css => Number((parseFloat(css.fontSize) * (parseFloat(css.getPropertyValue('--board-scale')) || 1)).toFixed(1));

/* A label on every heading on the screen, with its tag and size. */
function HeadingTags() {
  const ref = useRef(null);
  useEffect(() => {
    const labels = new Map();
    let frame = 0;
    const draw = () => {
      const seen = new Set();
      document.querySelectorAll('#root :is(main,footer) :is(h1,h2,h3)').forEach(text => {
        // The H1 of the home page is only there to be read out; what is seen of it is the drawing.
        const drawing = text.matches('h1.sr-only') && text.parentElement.querySelector('.soft-wordmark');
        const box = (drawing || text).getBoundingClientRect();
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight || box.right < 0 || box.left > window.innerWidth) return;
        if (text.querySelector('.process-letter')?.style.opacity === '0') return;   // not on the screen yet, or gone
        seen.add(text);
        let label = labels.get(text);
        if (!label) {
          label = document.createElement('span');
          label.dataset.tag = text.tagName;
          ref.current.append(label);
          labels.set(text, label);
        }
        const words = `${text.tagName} · ${drawing ? 'hình vẽ' : `${sizeOf(getComputedStyle(text))}px`}`;
        if (label.textContent !== words) label.textContent = words;
        label.style.transform = `translate(${Math.max(0, box.left).toFixed(1)}px,${Math.max(0, box.top - 20).toFixed(1)}px)`;
      });
      labels.forEach((label, text) => { if (!seen.has(text)) { label.remove(); labels.delete(text); } });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); labels.forEach(label => label.remove()); };
  }, []);
  return <div ref={ref} className="heading-tags" aria-hidden="true"/>;
}

const TAG_NAMES = {H1: 'Tên trang', H2: 'Tên phần', H3: 'Tên mục', P: 'Đoạn văn', A: 'Liên kết', BUTTON: 'Nút bấm'};
const UNITS = 'h1,h2,h3,p,a,button,dt,dd,small,.hero-text,.work-design-count,.soft-wordmark';   // what is pointed at as one text

/* The text under the mouse, framed, with its tag and style. Found by its place and not as the target of the mouse:
   the letters of the titles let the mouse through, and the cube lies over the text. */
function HoverTag({compact}) {
  const frameRef = useRef(null);
  const labelRef = useRef(null);
  useEffect(() => {
    const frame = frameRef.current, label = labelRef.current;
    const mouse = {x: -1, y: -1};
    const range = document.createRange();
    let waiting = 0;
    const boxOf = text => {
      // The letters that come in one by one have wide margins of their own, see .soft-grain.
      if (text.matches('.soft-wordmark') || text.querySelector('.soft-grain')) return text.getBoundingClientRect();
      range.selectNodeContents(text);
      return range.getBoundingClientRect();
    };
    const find = () => {
      const root = document.querySelector('dialog[open]') || document.getElementById('root');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = new Set(root.querySelectorAll('.soft-wordmark'));
      while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        if (walker.currentNode.data.trim() && !parent.closest('.sr-only,.glass-view,dialog:not([open])')) texts.add(parent.closest(UNITS) || parent);
      }
      let found = null, least = Infinity;
      texts.forEach(text => {
        const box = boxOf(text), size = box.width * box.height;
        if (!size || size >= least || mouse.x < box.left || mouse.x > box.right || mouse.y < box.top || mouse.y > box.bottom) return;
        if (text.checkVisibility?.({opacityProperty: true, visibilityProperty: true}) === false || text.querySelector('.process-letter')?.style.opacity === '0') return;
        found = {text, box};
        least = size;
      });
      return found;
    };
    const draw = () => {
      waiting = 0;
      const found = find();
      frame.hidden = label.hidden = !found;
      if (!found) return;
      const {text, box} = found;
      const drawing = text.matches('.soft-wordmark'), tag = drawing ? (text.closest('.hero-artboard') ? 'H1' : '–') : text.tagName;
      const css = getComputedStyle(text), key = css.getPropertyValue('--type-style').trim();
      const style = STYLES.find(entry => entry.key === key), values = getType();
      const words = [TAG_NAMES[tag] ? `${tag} · ${TAG_NAMES[tag]}` : 'Chữ thường, không phải tiêu đề'];
      if (drawing) words.push('hình vẽ');
      else if (style) words.push(style.name, `${values[`--font-${key}`]} ${WEIGHTS[css.fontWeight] ?? css.fontWeight} ${key === 'display' ? sizeOf(css) : values[`--${compact ? 'phone' : 'size'}-${key}`]}px`);   // "Works" follows the window
      label.dataset.tag = tag;
      label.textContent = words.join('  |  ');
      Object.assign(frame.style, {transform: `translate(${box.left - 4}px,${box.top - 4}px)`, width: `${box.width + 8}px`, height: `${box.height + 8}px`});
      // Under the text, or over it where there is no room, so it covers none of it.
      const under = box.bottom + 8, x = Math.max(8, Math.min(window.innerWidth - label.offsetWidth - 8, box.left - 4));
      const y = under + label.offsetHeight < window.innerHeight ? under : Math.max(8, box.top - label.offsetHeight - 8);
      label.style.transform = `translate(${x}px,${y}px)`;
    };
    const wake = () => { if (!waiting) waiting = requestAnimationFrame(draw); };
    const move = event => {
      const away = event.target.closest?.('.glass-settings');
      mouse.x = away ? -1 : event.clientX;
      mouse.y = away ? -1 : event.clientY;
      wake();
    };
    const leave = () => { mouse.x = mouse.y = -1; wake(); };
    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('pointerdown', move, {passive: true});
    window.addEventListener('scroll', wake, {passive: true});
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(waiting);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('scroll', wake);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, [compact]);
  return <div className="heading-tags hover-tag" aria-hidden="true"><i ref={frameRef} hidden/><span ref={labelRef} hidden/></div>;
}
