import {useEffect, useState} from 'react';

/* Phones get a layout of their own instead of the 1440 px drawing scaled down. The same width is used in the
   stylesheets: @media(max-width:699px). */
const COMPACT = '(max-width: 699px)';

export const isCompact = () => window.matchMedia(COMPACT).matches;

export default function useCompact() {
  const [compact, setCompact] = useState(isCompact);
  useEffect(() => {
    const query = window.matchMedia(COMPACT);
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return compact;
}
