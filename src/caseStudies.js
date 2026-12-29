/*
 * The case studies, each a page at /work/<slug>, in the order of `projects` in WorkSelection.jsx. A case study that is
 * written has its words in a file of its own under cases/, as `content`. The others have no page yet: their address leads to
 * the works. A new one can be begun from the outline in caseText.js.
 */
import * as lotusXpert from './cases/lotusXpert';
import * as mandalaBooking from './cases/mandalaBooking';
import * as hotelBooking from './cases/hotelBooking';

export const CASES = [
  {slug: 'lotus-expert', name: 'Lotus Xpert', content: lotusXpert},
  {slug: 'mandala-booking', name: 'Mandala Hotel Booking', content: mandalaBooking},
  {slug: 'the-parc-one', name: 'The Parc One'},
  {slug: 'fimar-app', name: 'Fimar App'},
  {slug: 'otod', name: 'OTOD App'}
];

export const caseAddress = index => `/work/${CASES[index].slug}`;

/** The number of the case study at a path such as /work/lotus-expert, or -1. */
export const caseAt = path => CASES.findIndex(({slug, content}) => content && path.replace(/\/$/, '') === `/work/${slug}`);

/* Research that a case study leads to but that is too long to stand in it, each a page at /research/<slug>. It is not among the
   works: only its address leads there. Its file is like that of a case study, without a summary and a cover, and has its `name`. */
export const STUDIES = [{slug: 'hotel-booking', content: hotelBooking, from: {slug: 'mandala-booking', section: 'competitors'}}];

/** Where the way back from a research leads: the section of the case study it belongs to, or the works until that one is written. */
export const wayBack = ({from: {slug, section}}) => caseAt(`/work/${slug}`) >= 0 ? `/work/${slug}#${section}` : '/#work';

/** The number of the research at a path such as /research/hotel-booking, or -1. */
export const studyAt = path => STUDIES.findIndex(({slug}) => path.replace(/\/$/, '') === `/research/${slug}`);
