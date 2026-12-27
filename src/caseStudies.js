/*
 * The case studies, each a page at /work/<slug>, in the order of `projects` in WorkSelection.jsx. A case study that is
 * written has its words in a file of its own under cases/; the others show what belongs there, marked as a sample
 * (caseText.js).
 */
import * as lotusXpert from './cases/lotusXpert';

export const CASES = [
  {slug: 'lotus-expert', name: 'Lotus Xpert', content: lotusXpert},
  {slug: 'fimar', name: 'Fimar'},
  {slug: 'ootd', name: 'OOTD'},
  {slug: 'mandala-pms', name: 'Mandala PMS'}
];

export const caseAddress = index => `/work/${CASES[index].slug}`;

/** The number of the case study at a path such as /work/fimar, or -1. */
export const caseAt = path => CASES.findIndex(({slug}) => path.replace(/\/$/, '') === `/work/${slug}`);
