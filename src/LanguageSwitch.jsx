import React from 'react';
import {useLanguage} from './i18n';
import './language-switch.css';

/** EN/VN in the header: a press changes the language at once. The one in use is white, the other gray. */
export default function LanguageSwitch({className = '', style}) {
  const {language, text, setLanguage} = useLanguage();
  const choice = (id, name, label) => <button type="button" lang={id} aria-label={name} aria-pressed={language === id} onClick={() => setLanguage(id)}>{label}</button>;
  return <div data-text="menu" className={`language-switch ${className}`} style={style} role="group" aria-label={text.language}>
    {choice('en', 'English', 'EN')}<span aria-hidden="true">/</span>{choice('vi', 'Tiếng Việt', 'VN')}
  </div>;
}
