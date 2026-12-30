import React from 'react';

/* An iPhone 18 Pro Max around a recording, drawn to Apple's measures: the body is 78.0 by 163.4 mm, the screen 440 by 956 points.
   Over the recording: the status bar, the Dynamic Island and the bar of Safari, so that the page is seen in a browser.
   The drawing is in points, with the screen at 0 0; the recording leaves 62 points at its top and 84 at its bottom for these. */
const SCREEN = 'M62 0H378A62 62 0 0 1 440 62V894A62 62 0 0 1 378 956H62A62 62 0 0 1 0 894V62A62 62 0 0 1 62 0Z';
const line = {fill: 'none', stroke: '#1c1c1e', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'};

export default function CasePhone({address, children}) {
  return <div className="case-phone">
    {children}
    <svg viewBox="-18.5 -15.5 477 987" aria-hidden="true">
      <defs>
        <linearGradient id="phone-metal" x1="0" x2="1"><stop offset="0" stopColor="#c4c4c8"/><stop offset=".012" stopColor="#77777b"/><stop offset=".5" stopColor="#8c8c90"/><stop offset=".988" stopColor="#77777b"/><stop offset="1" stopColor="#c4c4c8"/></linearGradient>
        <filter id="phone-glass" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="6" floodOpacity=".16"/></filter>
      </defs>
      <g fill="#77777b">
        <rect x="-18.5" y="163" width="5" height="33" rx="2"/><rect x="-18.5" y="224" width="5" height="62" rx="2"/><rect x="-18.5" y="301" width="5" height="62" rx="2"/>
        <rect x="453.5" y="246" width="5" height="100" rx="2"/>
      </g>
      <path fill="url(#phone-metal)" fillRule="evenodd" d={`M62-15.5H378A77.5 77.5 0 0 1 455.5 62V894A77.5 77.5 0 0 1 378 971.5H62A77.5 77.5 0 0 1-15.5 894V62A77.5 77.5 0 0 1 62-15.5Z${SCREEN}`}/>
      <path fill="#050505" fillRule="evenodd" d={`M62-11.5H378A73.5 73.5 0 0 1 451.5 62V894A73.5 73.5 0 0 1 378 967.5H62A73.5 73.5 0 0 1-11.5 894V62A73.5 73.5 0 0 1 62-11.5Z${SCREEN}`}/>
      {/* status bar */}
      <text x="84" y="39" textAnchor="middle" fontSize="17" fontWeight="600" fill="#000" style={{fontFamily: '-apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif'}}>9:41</text>
      <rect x="172.5" y="14" width="95" height="37" rx="18.5" fill="#000"/><circle cx="249" cy="32.5" r="5.5" fill="#0d1026"/><circle cx="249" cy="32.5" r="2.2" fill="#232a5c"/>
      <g fill="#000">
        <rect x="323" y="34" width="3.2" height="5" rx="1"/><rect x="328" y="31.5" width="3.2" height="7.5" rx="1"/><rect x="333" y="28.8" width="3.2" height="10.2" rx="1"/><rect x="338" y="26" width="3.2" height="13" rx="1"/>
        <path d="M357.5 39.200l-2.7-2.700a3.9 3.9 0 0 1 5.4 0z"/>
        <rect x="374" y="26" width="25" height="13" rx="4"/><path d="M400.5 30.300v4.400a2.4 2.4 0 0 0 0-4.400z"/>
      </g>
      <path d="M352.2 33.800a7.5 7.5 0 0 1 10.6 0M349.3 30.600a11.6 11.6 0 0 1 16.4 0" fill="none" stroke="#000" strokeWidth="2.3"/>
      {/* Safari */}
      <g filter="url(#phone-glass)" fill="#fbfbfc" stroke="#0000000f">
        <circle cx="46" cy="902" r="24"/><rect x="80" y="878" width="280" height="48" rx="24"/><circle cx="394" cy="902" r="24"/>
      </g>
      <path d="M49.5 893.500l-8.5 8.5 8.5 8.5" {...line}/>
      <g fill="#1c1c1e"><circle cx="386.5" cy="902" r="2.1"/><circle cx="394" cy="902" r="2.1"/><circle cx="401.5" cy="902" r="2.1"/></g>
      <path d="M99 896.500h15M99 902h15M99 907.500h9" {...line} strokeWidth="1.8"/>
      <path d="M341.5 897.300a7.3 7.3 0 1 0 1.3 6.200M342.3 892.800v5h-5" {...line} strokeWidth="1.8"/>
      <text x="220" y="907.5" textAnchor="middle" fontSize="16" fontWeight="500" fill="#1c1c1e" style={{fontFamily: '-apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif'}}>{address}</text>
      <rect x="146" y="942" width="148" height="5" rx="2.5" fill="#000"/>
    </svg>
  </div>;
}
