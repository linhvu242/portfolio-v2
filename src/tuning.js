/* The panels that tune the effects are not for visitors: they show with ?caidat in the address, and on the
   ?view= pages. Without them the page keeps to the built-in values and ignores any saved in this browser. */
const params = new URLSearchParams(window.location.search);
export const TUNING = params.has('caidat') || params.has('view');

/* The panel of the cube also shows by itself on the preview addresses of Vercel, never on the published site. */
export const TUNE_CUBE = TUNING || window.location.hostname.endsWith('-linhvu0224-4767s-projects.vercel.app');
