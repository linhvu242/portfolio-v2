import React, {useEffect, useRef, useState} from 'react';
import {CLICK_SOUNDS, chooseClick, chosenClick, createClicks} from './clickSounds';
import {CLICK_LEVEL} from './soundscape';
import '@fontsource-variable/google-sans-flex';
import './click-sounds.css';

/* ?view=click-sounds: a page for the owner to hear the clicks one after another and try one on the site. */
export default function ClickSoundPicker() {
  const [chosen, setChosen] = useState(chosenClick);
  const audio = useRef(null);
  useEffect(() => () => { audio.current?.context.close(); audio.current = null; }, []);

  const pick = id => {
    if (!audio.current) {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const level = context.createGain();
      level.gain.value = CLICK_LEVEL;
      level.connect(context.destination);
      audio.current = {context, play: createClicks(context, level)};
    }
    audio.current.context.resume();
    audio.current.play(id);
    chooseClick(id);
    setChosen(id);
  };

  return <main className="click-sounds">
    <h1>Chọn tiếng click</h1>
    <p>Bấm vào từng ô để nghe, bấm lại bao nhiêu lần cũng được. Tiếng bấm sau cùng được dùng trên trang trong trình duyệt này.</p>
    {[['Giọt nước', true], ['Kiểu khác', false]].map(([title, water]) => <section key={title}>
      <h2>{title}</h2>
      <ol>{CLICK_SOUNDS.map(({id, name, note, water: isWater = false}, index) => isWater === water && <li key={id}>
        <button type="button" aria-pressed={id === chosen} onClick={() => pick(id)}>
          <span>{index + 1}</span>
          <strong>{name}</strong>
          <span>{note}</span>
        </button>
      </li>)}</ol>
    </section>)}
    <a href="/">Nghe thử trên trang</a>
  </main>;
}
