/*
 * The case studies, each a page at /work/<slug>, in the order of `projects` in WorkSelection.jsx. This is the only file to
 * change when a case study is written.
 *
 * What is not written yet stays empty: the page then says in gray, marked as a sample, what belongs there (caseText.js).
 *   facts      {role, time, platform, team}              one line each
 *   summary    {problem, role, solution, result}         one or two sentences each: together they are read in half a minute
 *   sections   {context, research, direction, design, result, lessons}   a list of paragraphs each
 * Pictures belong to both languages: `pictures: {design: [{src, width, height, alt: {en, vi}}]}`.
 */
const blank = () => ({facts: {}, summary: {}, sections: {}});

export const CASES = [
  {slug: 'lotus-expert', name: 'Lotus Expert', pictures: {}, en: blank(), vi: blank()},
  {slug: 'fimar', name: 'Fimar', pictures: {}, en: blank(), vi: blank()},
  {slug: 'ootd', name: 'OOTD', pictures: {}, en: blank(), vi: blank()},
  {slug: 'mandala-pms', name: 'Mandala PMS', pictures: {}, en: blank(), vi: blank()}
];

export const FACTS = ['role', 'time', 'platform', 'team'];
export const SUMMARY = ['problem', 'role', 'solution', 'result'];
export const SECTIONS = ['context', 'research', 'direction', 'design', 'result', 'lessons'];

export const caseAddress = index => `/work/${CASES[index].slug}`;

/** The number of the case study at a path such as /work/fimar, or -1. */
export const caseAt = path => CASES.findIndex(({slug}) => path.replace(/\/$/, '') === `/work/${slug}`);
