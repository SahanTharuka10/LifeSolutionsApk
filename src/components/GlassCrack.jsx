import React from 'react';

/**
 * Full-screen glass. Cracks run from the impact to every edge so the
 * whole display reads as one pane giving way, not a sticker in the middle.
 */
const RAYS = [
  'M512 384 L0 8',
  'M512 384 L0 220',
  'M512 384 L0 480',
  'M512 384 L40 768',
  'M512 384 L280 768',
  'M512 384 L512 768',
  'M512 384 L760 768',
  'M512 384 L1024 740',
  'M512 384 L1024 500',
  'M512 384 L1024 260',
  'M512 384 L1000 0',
  'M512 384 L720 0',
  'M512 384 L512 0',
  'M512 384 L280 0',
  'M512 384 L80 0',
];

const BRANCHES = [
  'M180 90 L120 140 L40 160',
  'M0 220 L90 260 L70 320',
  'M0 480 L110 500 L80 560',
  'M280 768 L300 680 L240 640',
  'M512 768 L540 690 L490 650',
  'M760 768 L740 680 L800 640',
  'M1024 500 L940 470 L960 400',
  'M1024 260 L930 290 L950 220',
  'M720 0 L700 80 L760 110',
  'M280 0 L310 90 L240 120',
];

const SHARDS = [
  'M512 384 L180 90 L280 0 L512 0 Z',
  'M512 384 L720 0 L1000 0 L1024 260 Z',
  'M512 384 L1024 260 L1024 500 L940 470 Z',
  'M512 384 L1024 740 L760 768 L512 768 Z',
  'M512 384 L280 768 L40 768 L0 480 Z',
  'M512 384 L0 480 L0 220 L90 260 Z',
];

export default function GlassCrack({ still = false }) {
  return (
    <div className={`glass-crack-overlay${still ? ' still' : ''}`} aria-hidden="true">
      <svg className="glass-crack-svg" viewBox="0 0 1024 768" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="crack-glow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.38" />
            <stop offset="55%" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width="1024" height="768" fill="url(#crack-glow)" opacity=".55" />

        <g className="crack-shards">
          {SHARDS.map((d, i) => (
            <path key={i} d={d} fill="#0B1220" opacity={i % 2 ? 0.16 : 0.1} />
          ))}
        </g>

        <g className="crack-lines" stroke="#F8FBFF" strokeLinecap="round" fill="none">
          {RAYS.map((d, i) => (
            <path key={i} className={`crack-ray crack-ray-${i % 5}`} d={d} strokeWidth={i % 3 === 0 ? 3.4 : 2.2} />
          ))}
          {BRANCHES.map((d, i) => (
            <path key={`b${i}`} className="crack-branch" d={d} strokeWidth="1.6" opacity=".85" />
          ))}
        </g>

        <g className="crack-fine" stroke="#fff" strokeWidth="1" strokeLinecap="round" fill="none" opacity=".55">
          <circle cx="512" cy="384" r="70" />
          <circle cx="512" cy="384" r="150" />
          <circle cx="512" cy="384" r="260" />
          <path d="M430 340 L390 300" />
          <path d="M590 350 L650 310" />
          <path d="M540 460 L600 520" />
          <path d="M470 470 L410 540" />
        </g>
      </svg>
    </div>
  );
}
