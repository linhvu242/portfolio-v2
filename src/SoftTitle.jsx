import React, {useLayoutEffect, useRef} from 'react';
import './reveal.css';

/*
 * The large titles outside the Process section. They come in like its headline: each letter starts flat,
 * soft and in the colours of the glass, and ends sharp and white. The movement is the `soft-letter`
 * animation of reveal.css; `.is-soft-in` on a parent plays it, and --sweep scrubs it instead.
 */

const pen = document.createElement('canvas').getContext('2d');
const pairs = new Map();
/** How much closer the font sets two letters than their widths, in em. */
function kerning(font, pair) {
  const key = `${font} ${pair}`;
  if (!pairs.has(key)) {
    pen.font = font;
    const wide = letters => pen.measureText(letters).width;
    pairs.set(key, ((wide(pair) - [...pair].reduce((sum, letter) => sum + wide(letter), 0)) / 100).toFixed(4));
  }
  return pairs.get(key);
}

/* Letters that stand apart lose the kerning of their font, so each gets it back as --kern, see reveal.css. */
function useKerning(text) {
  const words = useRef([]);
  useLayoutEffect(() => {
    const kern = () => words.current.forEach(word => {
      if (!word) return;
      const {fontFamily, fontWeight} = getComputedStyle(word), font = `${fontWeight} 100px ${fontFamily}`;
      [...word.children].forEach((letter, i, all) => { if (i) letter.style.setProperty('--kern', `${kerning(font, all[i - 1].textContent + letter.textContent)}em`); });
    });
    const again = () => { pairs.clear(); kern(); };   // measured before the font was there
    kern();
    document.fonts?.addEventListener('loadingdone', again);
    window.addEventListener('resize', kern);   // also sent for another font, see typeSettings.js
    return () => { document.fonts?.removeEventListener('loadingdone', again); window.removeEventListener('resize', kern); };
  }, [text]);
  return words;
}

/** Text split into letters, the first of which comes in as number `first`. Give the heading around it an aria-label. */
export function SoftText({text, first = 0}) {
  const words = useKerning(text);
  let index = first;
  return text.split(' ').map((word, w) => <React.Fragment key={w}>
    {w > 0 && ' '}
    <span ref={node => { words.current[w] = node; }} className="soft-word" aria-hidden="true">
      {[...word].map((letter, i) => <span key={i} className="soft-letter soft-grain" style={{'--i': index++}}><span className="soft-ink">{letter}</span></span>)}
    </span>
  </React.Fragment>);
}

/** LINGG or VU as drawn in Figma. One svg per letter: Safari has no CSS filter inside an svg. */
export function SoftWordmark({name, first = 0, className = '', style}) {
  const {width, height, letters} = WORDS[name];
  return <span className={`soft-wordmark ${className}`} style={{aspectRatio: `${width} / ${height}`, ...style}} aria-hidden="true">
    {letters.map(({from, to, d}, i) => <span key={i} className="soft-letter soft-grain"
      style={{'--i': first + i, fontSize: `${height / width * 100}cqw`, left: `${from / width * 100}%`, width: `${(to - from) / width * 100}%`}}>
      <svg className="soft-ink" preserveAspectRatio="none" viewBox={`${from} 0 ${to - from} ${height}`}><path d={d} fill="currentColor"/></svg>
    </span>)}
  </span>;
}

const WORDS = {
  lingg: {width: 928.41, height: 242.379, letters: [
    {from: 0, to: 162.02, d: 'M0 237.173V4.55476H57.5852V188.372H162.019V237.173H0Z'},
    {from: 177.255, to: 234.84, d: 'M177.255 237.173V4.55476H234.84V237.173H177.255Z'},
    {from: 259.815, to: 458.923, d: 'M259.815 237.173V4.55476H317.725L386.698 121.352L402.639 150.958H403.29C402.856 132.305 402.639 120.267 402.639 114.845V4.55476H458.923V237.173H401.013L332.691 122.003L316.099 90.7699H315.448C315.882 110.724 316.099 123.412 316.099 128.835V237.173H259.815Z'},
    {from: 474.656, to: 695.563, d: 'M585.272 242.379C552.304 242.379 525.843 231.534 505.889 209.844C485.067 187.071 474.656 157.682 474.656 121.677C474.656 84.1547 486.152 53.898 509.143 30.9073C529.314 10.3024 555.883 0 588.851 0C618.132 0 641.664 7.26593 659.45 21.7978C677.235 36.1128 688.08 55.7416 691.984 80.6844H636.025C633.856 70.9242 628.759 63.0076 620.734 56.9346C612.926 50.6446 602.949 47.4997 590.803 47.4997C572.15 47.4997 557.835 54.3318 547.858 67.9961C538.098 81.6604 533.218 99.5541 533.218 121.677C533.218 143.367 538.532 161.152 549.159 175.033C559.787 188.914 573.994 195.855 591.779 195.855C606.094 195.855 617.698 191.842 626.59 183.817C635.7 175.792 640.905 166.249 642.207 155.187V154.537H598.611V112.242H695.563V237.173H655.22L651.967 209.194H651.316C637.001 231.317 614.987 242.379 585.272 242.379Z'},
    {from: 707.504, to: 928.41, d: 'M818.119 242.379C785.151 242.379 758.691 231.534 738.736 209.844C717.915 187.071 707.504 157.682 707.504 121.677C707.504 84.1547 718.999 53.898 741.99 30.9073C762.161 10.3024 788.73 0 821.698 0C850.979 0 874.512 7.26593 892.297 21.7978C910.082 36.1128 920.927 55.7416 924.831 80.6844H868.872C866.703 70.9242 861.607 63.0076 853.581 56.9346C845.773 50.6446 835.796 47.4997 823.65 47.4997C804.997 47.4997 790.682 54.3318 780.705 67.9961C770.945 81.6604 766.065 99.5541 766.065 121.677C766.065 143.367 771.379 161.152 782.007 175.033C792.634 188.914 806.841 195.855 824.626 195.855C838.941 195.855 850.545 191.842 859.438 183.817C868.547 175.792 873.753 166.249 875.054 155.187V154.537H831.458V112.242H928.41V237.173H888.068L884.814 209.194H884.163C869.848 231.317 847.834 242.379 818.119 242.379Z'}
  ]},
  vu: {width: 410.108, height: 234.416, letters: [
    {from: 0, to: 210.588, d: 'M75.992 230.23L0 0H59.248L95.312 120.75L105.938 161.322H106.582C110.446 145.651 113.988 132.127 117.208 120.75L152.95 0H210.588L134.918 230.23H75.992Z'},
    {from: 217.552, to: 410.108, d: 'M314.152 234.416C282.382 234.416 258.339 227.01 242.024 212.198C225.71 197.386 217.552 176.349 217.552 149.086V0H274.546V151.018C274.546 176.134 287.748 188.692 314.152 188.692C326.818 188.692 336.478 185.257 343.132 178.388C349.787 171.304 353.114 161.859 353.114 150.052V0H410.108V149.086C410.108 176.134 401.951 197.171 385.636 212.198C369.536 227.01 345.708 234.416 314.152 234.416Z'}
  ]}
};
