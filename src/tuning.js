/* The panels that tune the effects are not for visitors: they show with ?caidat in the address, and on the
   ?view= pages. Without them the page keeps to the built-in values and ignores any saved in this browser. */
const params = new URLSearchParams(window.location.search);
export const TUNING = params.has('caidat') || params.has('view');
