/*
 * The opening screen in front of the page. Browsers play no sound before the visitor has pressed something, so
 * this asks for one press that everybody understands, and the music and the Hero then start together. Where the
 * browser allows sound right away, the screen leaves by itself.
 * To take it out, set SHOW_ENTRANCE to false: the page then starts at once, as before.
 */
export const SHOW_ENTRANCE = true;

let entered = !SHOW_ENTRANCE;
const waiting = new Set();

export const hasEntered = () => entered;

export function enter() {
  if (entered) return;
  entered = true;
  waiting.forEach(run => run());
  waiting.clear();
}

/** Runs `run` once the visitor is in: now, if that has already happened. Returns a function that calls it off. */
export function onEnter(run) {
  if (entered) run();
  else waiting.add(run);
  return () => waiting.delete(run);
}
