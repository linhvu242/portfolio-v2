import React, {useLayoutEffect, useRef, useState} from 'react';
import {SoftText} from './SoftTitle';

const CUT = 0.2;   // what a line that ends in the middle of a phrase costs: as much as one that is 45% too short

/** The words that start a new line, so that the lines are about as long as each other and end where the sentence pauses. */
function chooseBreaks(widths, space, room, pauses) {
  const best = [{cost: 0}];   // best[n]: the cheapest way to set the first n words
  for (let end = 1; end <= widths.length; end++) {
    let width = -space;
    for (let start = end - 1; start >= 0; start--) {
      width += space + widths[start];
      if (width > room && start < end - 1) break;   // a word wider than the line has one for itself
      const cost = best[start].cost + (Math.max(0, room - width) / room) ** 2 + (end === widths.length || pauses.has(end) ? 0 : CUT);
      if (!best[end] || cost < best[end].cost) best[end] = {cost, start};
    }
  }
  const breaks = [];
  for (let n = best[widths.length].start; n > 0; n = best[n].start) breaks.unshift(n);
  return breaks;
}

/** A large text of several lines. `phrases`: its parts, between which a line may best end. */
export default function EvenLines({phrases, className = '', ...rest}) {
  const text = phrases.join(' ');
  const root = useRef(null);
  const [breaks, setBreaks] = useState([]);
  useLayoutEffect(() => {
    const pen = document.createElement('canvas').getContext('2d');
    const pauses = new Set();
    phrases.reduce((words, phrase) => { pauses.add(words); return words + phrase.split(' ').length; }, 0);
    const set = () => {
      const style = getComputedStyle(root.current);
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const space = pen.measureText(' ').width + (parseFloat(style.letterSpacing) || 0);
      const widths = [...root.current.querySelectorAll('.soft-word')].map(word => parseFloat(getComputedStyle(word).width));   // as set, whatever the entrance does to them
      const next = chooseBreaks(widths, space, parseFloat(style.width) - 1, pauses);
      setBreaks(now => now.join() === next.join() ? now : next);
    };
    set();
    const observer = new ResizeObserver(set);   // also sees a change of the typeface or its size, by the height
    observer.observe(root.current);
    document.fonts?.addEventListener('loadingdone', set);
    return () => { observer.disconnect(); document.fonts?.removeEventListener('loadingdone', set); };
  }, [text]);
  return <p ref={root} className={className} {...rest}><span className="sr-only">{text}</span><SoftText key={text} text={text} breaks={breaks}/></p>;
}
