import React, {useState} from 'react';
import {createPortal} from 'react-dom';
import {PICTURES, PICTURE_GROUPS} from './pictureSettings';
import './glass-settings.css';

const shown = ({px, max, step}, value) => px ? `${Number(value.toFixed(step < 1 ? 1 : 0))}px` : `${Math.round(value / max * 100)}%`;

/* The panel that tunes the wave and the wake in the pictures of Works and the button "View". A tool for the owner, see tuning.js; not
   translated. While the mouse is on it, the button stays over a picture, which is stirred by itself, see glassHover.js. */
export default function PictureSettingsPanel({settings, onChange}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const change = (k, value) => { onChange({...settings, [k]: value}); setNote(''); };
  const now = k => k === 'viewText' && !settings.viewText ? parseFloat(getComputedStyle(document.querySelector('.glass-view') ?? document.body).fontSize) : settings[k];
  const copy = async () => {
    const text = JSON.stringify(settings, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép. Dán vào khung chat để đặt làm mặc định.');
    } catch (error) {
      window.prompt('Sao chép cài đặt ảnh:', text);
    }
  };
  return createPortal(<div className="glass-settings picture-settings" data-lenis-prevent>
    {open && <div id="picture-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt ảnh">
      <p className="glass-settings-note picture-settings-hint">Khi chuột ở trên bảng này, nút View đứng giữa một ảnh và vệt chuột tự chạy để bạn thấy ngay thay đổi.</p>
      {PICTURE_GROUPS.map(({name, on, items}) => <fieldset key={name}>
        <legend>{name}</legend>
        {on && <label className="glass-settings-check"><input type="checkbox" checked={settings[on.k]} onChange={event => change(on.k, event.target.checked)}/> {on.label}</label>}
        {items.map(item => <div className="glass-settings-row" key={item.k}>
          <label htmlFor={`picture-${item.k}`}>{item.label}</label>
          <output htmlFor={`picture-${item.k}`}>{shown(item, now(item.k))}</output>
          <input id={`picture-${item.k}`} type="range" min={item.min} max={item.max} step={item.step} value={now(item.k)} disabled={on && !settings[on.k]}
            onChange={event => change(item.k, Number(event.target.value))}/>
        </div>)}
      </fieldset>)}
      <p className="glass-settings-note" role="status">{note || 'Thay đổi chỉ lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số.'}</p>
    </div>}
    <div className="glass-settings-actions">
      {open && <>
        <button type="button" className="is-primary" onClick={copy}>Sao chép</button>
        <button type="button" onClick={() => { onChange(PICTURES); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
      </>}
      <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="picture-settings-panel"
        onClick={() => setOpen(value => !value)}>{open ? 'Ẩn' : 'Cài đặt ảnh'}</button>
    </div>
  </div>, document.body);
}
