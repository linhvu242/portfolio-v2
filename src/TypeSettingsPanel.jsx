import React, {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {FONTS, STYLES, TAGS, TEXTS, WEIGHTS, getType, isChanged, resetType, setType, subscribeType, tagNote, tagOf} from './typeSettings';
import useCompact from './useCompact';
import './glass-settings.css';
import './type-settings.css';

const TITLES = STYLES.filter(({key}) => key !== 'body').map(({key}) => `--font-${key}`);

const PAGES = ['Trang chủ', 'Trang About', 'Cả hai trang'];
const sizeOfTag = (tag, values, compact) => values[`--${compact ? 'phone' : 'size'}-${TAGS[tag].style}`];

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
  const warning = tagNote();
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
    {hover && <HoverTag compact={compact} values={values}/>}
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
          {STYLES.map(({key, name, size, phone, lines = true}) => <details key={key}>
            <summary>
              <span>{name}</span>
              <span className="type-settings-now">{WEIGHTS[values[`--weight-${key}`]]} · {values[`--${compact ? 'phone' : 'size'}-${key}`]}px</span>
            </summary>
            <ul>{Object.keys(TEXTS).filter(id => tagOf(id, compact).style === key).map(id => <li key={id}><b data-tag={tagOf(id).tag}>{tagOf(id).tag}</b>{TEXTS[id].name}</li>)}</ul>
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
        <fieldset>
          <legend>Thẻ</legend>
          <details>
            <summary><span>Thẻ của từng chữ</span><span className="type-settings-now">{Object.keys(TEXTS).filter(id => isChanged(`tag:${id}`)).length || 'chưa'} đổi</span></summary>
            {PAGES.map(page => <React.Fragment key={page}>
              <p className="glass-settings-note">{page}</p>
              {Object.entries(TEXTS).filter(([, text]) => text.page === page).map(([id, {name, tag}]) => <label key={id} className="type-settings-tag">
                {name}
                <select data-changed={isChanged(`tag:${id}`)} value={values[`tag:${id}`]} onChange={event => change(`tag:${id}`, event.target.value)}>
                  <option value="">{tag} (như cũ)</option>
                  {Object.keys(TAGS).map(choice => <option key={choice} value={choice}>{choice}, cỡ {sizeOfTag(choice, values, compact)}</option>)}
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

/** Not while it waits to come in, or is gone. */
const isSeen = text => text.checkVisibility?.({opacityProperty: true, visibilityProperty: true}) !== false && text.querySelector('.process-letter')?.style.opacity !== '0';

/* A label on every text on the screen: over a heading with its size, and only the tag, beside it, for the rest. */
function HeadingTags() {
  const ref = useRef(null);
  useEffect(() => {
    const labels = new Map();
    let frame = 0;
    const draw = () => {
      const seen = new Set();
      document.querySelectorAll('#root :is([data-text],h1.sr-only)').forEach(text => {
        // The H1 of the home page is only there to be read out; what is seen of it is the drawing.
        const drawing = text.matches('h1.sr-only') && text.parentElement.querySelector('.soft-wordmark');
        const box = (drawing || text).getBoundingClientRect();
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight || box.right < 0 || box.left > window.innerWidth) return;
        if (!drawing && !isSeen(text)) return;
        seen.add(text);
        let label = labels.get(text);
        if (!label) {
          label = document.createElement('span');
          ref.current.append(label);
          labels.set(text, label);
        }
        const tag = drawing ? 'H1' : tagOf(text.dataset.text).tag;
        const words = tag === 'P' ? 'P' : `${tag} · ${drawing ? 'hình vẽ' : `${sizeOf(getComputedStyle(text))}px`}`;
        label.dataset.tag = tag;
        if (label.textContent !== words) label.textContent = words;
        label.style.transform = `translate(${Math.max(0, tag === 'P' ? box.left - 20 : box.left).toFixed(1)}px,${Math.max(0, tag === 'P' ? box.top : box.top - 20).toFixed(1)}px)`;
      });
      labels.forEach((label, text) => { if (!seen.has(text)) { label.remove(); labels.delete(text); } });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); labels.forEach(label => label.remove()); };
  }, []);
  return <div ref={ref} className="heading-tags" aria-hidden="true"/>;
}

/* The text under the mouse, framed, with its tag and style; a click on it opens the choice of tags. Found by its place
   and not as the target of the mouse: the letters of the titles let the mouse through, and the cube lies over the text. */
function HoverTag({compact, values}) {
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
    const range = document.createRange();
    let waiting = 0;
    const boxOf = text => {
      // The letters that come in one by one have wide margins of their own, see .soft-grain.
      if (text.matches('.soft-wordmark') || text.querySelector('.soft-grain')) return text.getBoundingClientRect();
      range.selectNodeContents(text);
      return range.getBoundingClientRect();
    };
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
        const {tag, style: key} = tagOf(id, compact), css = getComputedStyle(text), now = getType();
        label.dataset.tag = tag;
        label.textContent = [`${tag} · ${TAGS[tag].name}`, STYLES.find(style => style.key === key).name,
          `${now[`--font-${key}`]} ${WEIGHTS[css.fontWeight] ?? css.fontWeight} ${key === 'display' ? sizeOf(css) : now[`--${compact ? 'phone' : 'size'}-${key}`]}px`].join('  |  ');   // "Works" follows the window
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
      const box = boxOf(text), high = 280;   // px of the card, with its note
      // Beside the open panel, or over it where there is no room, as on a phone.
      const panel = document.querySelector('#type-settings-panel')?.getBoundingClientRect().right ?? 0;
      const left = panel + 296 < window.innerWidth ? panel + 8 : 8;
      setPicked({text, id: text.dataset.text, x: Math.max(left, Math.min(window.innerWidth - 288, box.left - 4)),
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
  return <>
    <div className="heading-tags hover-tag" aria-hidden="true"><i ref={frameRef} hidden/><span ref={labelRef} hidden/></div>
    {picked && <div ref={cardRef} tabIndex={-1} className="glass-settings type-picker" role="dialog" aria-label={`Chọn thẻ cho ${text.name}`} style={{left: picked.x, top: picked.y}}>
      <div className="type-picker-head"><strong>{text.name}</strong><button type="button" aria-label="Đóng" onClick={() => setPicked(null)}>×</button></div>
      <div className="type-picker-tags">
        {Object.entries(TAGS).map(([tag, {name}]) => <button key={tag} type="button" aria-pressed={chosen === tag} onClick={() => setType({[`tag:${picked.id}`]: tag})}>
          <b data-tag={tag}>{tag}</b><span>{name}</span><span>{sizeOfTag(tag, values, compact)}px</span>
        </button>)}
      </div>
      <button type="button" className="type-picker-reset" aria-pressed={!chosen} onClick={() => setType({[`tag:${picked.id}`]: ''})}>Như cũ ({text.tag}, {STYLES.find(style => style.key === (compact && text.phone || text.style)).name.toLowerCase()})</button>
      {chosen && warning && <p className="type-settings-warning">{warning}</p>}
      {picked.text.matches('a,button,.about-language') && <button type="button" className="type-picker-follow" onClick={follow}>Bấm nút / mở link này</button>}
    </div>}
  </>;
}
