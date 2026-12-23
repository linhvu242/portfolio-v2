import React from 'react';
import './glass-hover.css';

/** Label of a link or button: a streak of glass colour wipes over it and a rule opens under it on hover. */
export default function GlassLink({children}) {
  return <span className="glass-line glass-ink">{children}</span>;
}
