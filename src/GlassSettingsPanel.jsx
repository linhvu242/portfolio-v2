import React, {useState, useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {GLASS_SCHEMA, GLASS_DEFAULTS, SHOW_GLASS_SETTINGS, getGlass, setGlass, resetGlass, subscribeGlass} from './glassSettings';
import './glass-settings.css';

const fmt = (value, unit) => `${Number.isInteger(value) ? value : Number(value.toFixed(2))}${unit || ''}`;

/* On-page tuner for the hero glass cube, with a button that shows / hides it. */
export default function GlassSettingsPanel() {
  const settings = useSyncExternalStore(subscribeGlass, getGlass, getGlass);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  if (!SHOW_GLASS_SETTINGS || typeof document === 'undefined') return null;

  const copy = async () => {
    const text = JSON.stringify(settings, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setNote('Đã sao chép cài đặt.');
    } catch (error) {
      window.prompt('Sao chép cài đặt:', text);
      setNote('');
    }
  };

  return createPortal(
    <div className="glass-settings" data-open={open}>
      <button type="button" className="glass-settings-toggle" aria-expanded={open} aria-controls="glass-settings-panel"
        onClick={() => setOpen(v => !v)}>
        {open ? 'Ẩn cài đặt' : 'Cài đặt kính'}
      </button>
      {open && <div id="glass-settings-panel" className="glass-settings-panel" role="group" aria-label="Cài đặt khối kính">
        {GLASS_SCHEMA.map(group => <fieldset key={group.group}>
          <legend>{group.group}</legend>
          {group.items.map(item => {
            const id = `gs-${item.k}`;
            const value = settings[item.k];
            if (item.type === 'check') {
              return <div className="glass-settings-check" key={item.k}>
                <input id={id} type="checkbox" checked={!!value} onChange={e => setGlass({[item.k]: e.target.checked})}/>
                <label htmlFor={id}>{item.label}</label>
              </div>;
            }
            return <div className="glass-settings-row" key={item.k}>
              <label htmlFor={id}>{item.label}</label>
              <output htmlFor={id}>{fmt(value, item.unit)}</output>
              <input id={id} type="range" min={item.min} max={item.max} step={item.step} value={value}
                onChange={e => setGlass({[item.k]: parseFloat(e.target.value)})}/>
            </div>;
          })}
        </fieldset>)}
        <div className="glass-settings-actions">
          <button type="button" className="is-primary" onClick={copy}>Sao chép</button>
          <button type="button" onClick={() => { resetGlass(); setNote('Đã đặt lại về mặc định.'); }}>Đặt lại</button>
        </div>
        <p className="glass-settings-note" role="status">{note || 'Thay đổi được lưu trong trình duyệt này. Bấm "Sao chép" để gửi lại số cho dev.'}</p>
      </div>}
    </div>,
    document.body
  );
}
