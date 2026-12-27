/*
 * The case studies, each a page at /work/<slug>, in the order of `projects` in WorkSelection.jsx. A case study that is
 * written has its words in a file of its own under cases/, as `content`. The others have no page yet: their address leads to
 * the works. A new one can be begun from the outline in caseText.js.
 */
import * as lotusXpert from './cases/lotusXpert';

export const CASES = [
  {slug: 'lotus-expert', name: 'Lotus Xpert', content: lotusXpert},
  {slug: 'fimar', name: 'Fimar'},
  {slug: 'ootd', name: 'OOTD'},
  {slug: 'mandala-pms', name: 'Mandala PMS'}
];

export const caseAddress = index => `/work/${CASES[index].slug}`;

/** The number of the case study at a path such as /work/lotus-expert, or -1. */
export const caseAt = path => CASES.findIndex(({slug, content}) => content && path.replace(/\/$/, '') === `/work/${slug}`);
