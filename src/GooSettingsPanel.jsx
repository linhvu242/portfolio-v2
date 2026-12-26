import React, {useState} from 'react';
import {createPortal} from 'react-dom';
import {GOO, GOO_GROUPS, changeGoo, gooSettings} from './gooSettings';
import './glass-settings.css';

const shown = ({px, s, max}, value) => px ? `${value}px` : s ? `${value.toFixed(2)}s` : `${Math.round(value / max * 100)}%`;

/* The panel that tunes how the large titles melt. A tool for the owner, see tuning.js; not translated. While the mouse is on
   it, the name melts by itself, see gooText.js. */
export default function GooSettingsPanel() {
  const [settings, setSettings] = useState(gooSettings);
  const onChange = next => { setSettings(next); changeGoo(next); };
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const change = (k, value) => { onChange({...settings, [k]: value}); setNote(''); };
  const copy = async () => {
    const text = JSON.stringify(settings, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép. Dán vào khung chat để đặt làm mặc định.');
    } catch (error) {
      window.prompt('Sao chép cài đặt chữ dính:', text);
    }
  };
  return createPortal(<div className="glass-settings goo-settings" data-lenis-prevent>
    {open && <div id="goo-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt chữ dính">
      <p className="glass-settings-note picture-settings-hint">Khi chuột ở trên bảng này, hiệu ứng tự chạy qua tên để bạn thấy ngay thay đổi. Các tiêu đề khác dùng cùng số này.</p>
      <label className="glass-settings-check"><input type="checkbox" checked={settings.on} onChange={event => change('on', event.target.checked)}/> Bật hiệu ứng</label>
      {GOO_GROUPS.map(({name, items}) => <fieldset key={name}>
        <legend>{name}</legend>
        {items.map(item => <div className="glass-settings-row" key={item.k}>
          <label htmlFor={`goo-${item.k}`}>{item.label}</label>
          <output htmlFor={`goo-${item.k}`}>{shown(item, settings[item.k])}</output>
          <input id={`goo-${item.k}`} type="range" min={item.min} max={item.max} step={item.step} value={settings[item.k]} disabled={!settings.on}
            onChange={event => change(item.k, Number(event.target.value))}/>
        </div>)}
      </fieldset>)}
      <p className="glass-settings-note" role="status">{note || 'Thay đổi chỉ lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số.'}</p>
    </div>}
    <div className="glass-settings-actions">
      {open && <>
        <button type="button" className="is-primary" onClick={copy}>Sao chép</button>
        <button type="button" onClick={() => { onChange(GOO); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
      </>}
      <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="goo-settings-panel"
        onClick={() => setOpen(value => !value)}>{open ? 'Ẩn' : 'Cài đặt chữ dính'}</button>
    </div>
  </div>, document.body);
}
