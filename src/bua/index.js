/*
 * An easter egg for the owner: charms that call in good work. The page looks and behaves the same with it. It opens
 *   - with ?bua in the address,
 *   - when "tailoc" is typed anywhere outside a field,
 *   - after five quick presses on LINGG VU in the footer, which also works on a phone.
 * The drawings are only loaded then. The console gets a small one of its own, and so does the source of index.html.
 */
import {createElement} from 'react';
import {createRoot} from 'react-dom/client';

const WORD = ['KeyT', 'KeyA', 'KeyI', 'KeyL', 'KeyO', 'KeyC'];   // places on the keyboard: a Vietnamese input method changes the letters
const PRESSES = 5;
const QUICK = 1200;   // ms at most between two presses

let host = null;
async function open() {
  if (host) return;
  host = document.createElement('div');
  try {
    const {default: Talismans} = await import('./Talismans');
    document.body.append(host);
    const root = createRoot(host);
    root.render(createElement(Talismans, {onClose: () => {
      root.unmount();
      host.remove();
      host = null;
    }}));
  } catch {
    host = null;   // offline: the next try loads it again
  }
}

let typed = 0;
window.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input,textarea,select,[contenteditable]')) return;
  typed = event.code === WORD[typed] ? typed + 1 : event.code === WORD[0] ? 1 : 0;
  if (typed === WORD.length) { typed = 0; open(); }
});

let presses = 0, last = 0;
window.addEventListener('click', event => {
  if (!event.target.closest?.('.site-footer-name')) { presses = 0; return; }
  presses = event.timeStamp - last < QUICK ? presses + 1 : 1;
  last = event.timeStamp;
  if (presses === PRESSES) { presses = 0; open(); }
}, true);

if (new URLSearchParams(window.location.search).has('bua')) open();

console.log(`%c
   /\\_/\\     $
  ( ^.^ )   /)     CHIÊU TÀI TIẾN BẢO
  (  o  )__//      Mèo vẫy khách, vẫy luôn việc hay.
  (  福   )
   \\_____/         Hello, curious one. The cat waves good work in.
`, 'color:#e8b63f;background:#1b0505;padding:8px 16px;font:14px/1.4 monospace');
