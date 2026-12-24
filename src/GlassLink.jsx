import React from 'react';
import './glass-hover.css';

/** Label of a link or button: a rule opens under it on keyboard focus. */
export default function GlassLink({children}) {
  return <span className="glass-line">{children}</span>;
}
