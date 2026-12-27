import React, {useLayoutEffect, useRef} from 'react';
import './reveal.css';

/*
 * The large titles, split into letters that stand where the font would set them. gooText.js melts them under the mouse.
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

/** Text split into words, which come in one by one, and those into letters. `after`: how many parts of the title follow; `breaks`: the words that start a new line. Give the heading around it an aria-label. */
export function SoftText({text, after = 0, breaks = []}) {
  const words = useKerning(text);
  return text.split(' ').map((word, w, all) => <React.Fragment key={w}>
    {w > 0 && (breaks.includes(w) ? <br/> : ' ')}
    <span ref={node => { words.current[w] = node; }} className="soft-word soft-part" style={{'--i': after + all.length - 1 - w}} aria-hidden="true">
      {[...word].map((letter, i) => <span key={i} className="soft-letter"><span className="soft-ink">{letter}</span></span>)}
    </span>
  </React.Fragment>);
}

/** LINGG or VU as drawn in Figma. One svg per letter, which come in one by one. */
export function SoftWordmark({name, after = 0, className = '', style}) {
  const {width, height, letters} = WORDS[name];
  return <span className={`soft-wordmark ${className}`} style={{aspectRatio: `${width} / ${height}`, ...style}} aria-hidden="true">
    {letters.map(({from, to, d}, i) => <span key={i} className="soft-letter soft-part"
      style={{'--i': after + letters.length - 1 - i, fontSize: `${height / width * 100}cqw`, left: `${from / width * 100}%`, width: `${(to - from) / width * 100}%`}}>
      <svg className="soft-ink" preserveAspectRatio="none" viewBox={`${from} 0 ${to - from} ${height}`}><path d={d} fill="currentColor"/></svg>
    </span>)}
  </span>;
}

const WORDS = {
  lingg: {width: 913.582, height: 267.44, letters: [
    {from: 0.0, to: 175.394, d: 'M0 264.541V2.89906H46.7476V194.601C46.7476 202.211 49.2843 208.009 53.2706 211.995C57.2568 215.981 63.055 218.518 70.665 218.518H175.394V264.541H0Z'},
    {from: 182.862, to: 229.61, d: 'M182.862 264.541V2.89906H229.61V264.541H182.862Z'},
    {from: 251.418, to: 457.253, d: 'M251.418 264.541V2.89906H311.574L392.386 154.014C394.922 158.725 397.097 161.261 402.17 161.261C407.243 161.261 411.23 158 411.23 151.839V2.89906H457.253V264.541H397.097L316.285 113.426C313.748 108.715 311.574 106.179 306.5 106.179C301.427 106.179 297.803 109.44 297.803 115.601V264.541H251.418Z'},
    {from: 479.225, to: 685.422, d: 'M572.72 267.44C545.904 267.44 523.436 258.018 506.041 240.986C489.009 224.316 479.225 201.486 479.225 174.307V93.1329C479.225 65.954 489.009 43.1238 506.041 26.4541C523.436 9.42199 545.904 0 572.72 0H593.376C619.83 0 642.298 9.42199 658.605 25.7293C675.637 42.399 684.697 64.1421 684.697 87.3347V90.5962H638.312V87.6971C637.587 75.3761 633.238 65.954 625.628 58.344C617.656 50.3715 606.059 45.6605 592.651 45.6605H573.445C559.674 45.6605 548.078 50.3715 539.381 59.0687C530.683 67.766 525.972 78.9999 525.972 93.1329V174.307C525.972 188.44 530.683 199.674 539.381 208.371C548.078 217.069 559.674 221.78 573.445 221.78H592.651C605.697 221.78 617.293 217.069 625.628 208.734C633.963 200.399 638.674 189.165 638.674 175.394V165.61H586.491V119.587H685.422V175.032C685.422 201.848 675.275 225.403 658.605 241.711C641.573 258.38 619.105 267.44 592.651 267.44H572.72Z'},
    {from: 707.385, to: 913.582, d: 'M800.88 267.44C774.064 267.44 751.596 258.018 734.202 240.986C717.17 224.316 707.385 201.486 707.385 174.307V93.1329C707.385 65.954 717.17 43.1238 734.202 26.4541C751.596 9.42199 774.064 0 800.88 0H821.536C847.991 0 870.458 9.42199 886.766 25.7293C903.798 42.399 912.857 64.1421 912.857 87.3347V90.5962H866.472V87.6971C865.747 75.3761 861.399 65.954 853.789 58.344C845.816 50.3715 834.22 45.6605 820.812 45.6605H801.605C787.835 45.6605 776.238 50.3715 767.541 59.0687C758.844 67.766 754.133 78.9999 754.133 93.1329V174.307C754.133 188.44 758.844 199.674 767.541 208.371C776.238 217.069 787.835 221.78 801.605 221.78H820.812C833.857 221.78 845.454 217.069 853.789 208.734C862.124 200.399 866.835 189.165 866.835 175.394V165.61H814.651V119.587H913.582V175.032C913.582 201.848 903.435 225.403 886.766 241.711C869.734 258.38 847.266 267.44 820.812 267.44H800.88Z'}
  ]},
  vu: {width: 441.592, height: 264.537, letters: [
    {from: 0.0, to: 228.299, d: 'M91.3198 261.638L0 0H49.2837L100.017 143.503C102.916 151.475 107.264 155.099 114.15 155.099C121.035 155.099 125.383 151.837 128.283 143.503L179.016 0H228.299L136.98 261.638H91.3198Z'},
    {from: 242.645, to: 441.592, d: 'M330.703 264.537C304.612 264.537 284.319 255.84 268.012 240.258C251.342 224.313 242.645 202.933 242.645 177.204V0H289.392V176.841C289.392 189.525 293.74 199.671 300.988 206.919C308.236 214.529 318.382 218.878 331.428 218.878H352.808C365.854 218.878 376.001 214.167 383.248 206.919C390.496 199.671 394.845 189.525 394.845 176.841V0H441.592V177.204C441.592 202.933 432.532 224.676 416.225 240.258C399.555 256.203 379.262 264.537 353.533 264.537H330.703Z'}
  ]}
};
