import React, {useEffect, useState} from 'react';
import {useLanguage} from './i18n';

function getVietnamTime(language) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone:'Asia/Ho_Chi_Minh',
    hour:'numeric',
    minute:'2-digit',
    hourCycle:language === 'vi' ? 'h23' : 'h12'
  }).formatToParts(new Date());
  return {
    hour:parts.find(part => part.type === 'hour')?.value || '',
    minute:parts.find(part => part.type === 'minute')?.value || '',
    period:parts.find(part => part.type === 'dayPeriod')?.value || ''
  };
}

/** The time in Vietnam, as in the Hero and the footer; the look is in hero.css. */
export default function LiveTime() {
  const {language} = useLanguage();
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick(count => count + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const time = getVietnamTime(language);
  return <span className="hero-live-time" aria-label={`${time.hour} ${time.minute} ${time.period} GMT plus 7`}>
    <span>{time.hour}</span>
    <span className="hero-live-time-colon" aria-hidden="true">:</span>
    <span>{time.minute}{time.period} GMT+7</span>
  </span>;
}
