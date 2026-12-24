/* The panels that tune the effects are not for visitors. The published site has none of them: nothing in the address opens
   one, and values saved in the browser are ignored, so everyone sees what is in the code. They exist on the preview
   addresses of Vercel and while developing. There the panels of the cube and of the type show by themselves; the others
   show with ?caidat in the address, and on the ?view= pages. */
export const TUNE_PAGE = import.meta.env.DEV || window.location.hostname.endsWith('-linhvu0224-4767s-projects.vercel.app');

const params = new URLSearchParams(TUNE_PAGE ? window.location.search : '');
/** What the address asks for, to compare one version with another: always null on the published site. */
export const asked = name => params.get(name);
export const TUNING = TUNE_PAGE && (params.has('caidat') || params.has('view'));
