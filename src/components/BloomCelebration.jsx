import React from 'react';

/* A handful of blooms along the grass, kept off the family in the
   middle. They open once when the years are complete and stay. */
const FLOWERS = [
  { x: 5, y: 68, s: 0.95, delay: 0.00, fill: '#F9A8D4' },
  { x: 13, y: 76, s: 1.12, delay: 0.12, fill: '#FFFFFF' },
  { x: 21, y: 70, s: 0.88, delay: 0.26, fill: '#F472B6' },
  { x: 9, y: 84, s: 0.80, delay: 0.40, fill: '#FBCFE8' },
  { x: 27, y: 80, s: 0.74, delay: 0.52, fill: '#FFFFFF' },
  { x: 71, y: 79, s: 0.76, delay: 0.48, fill: '#FBCFE8' },
  { x: 79, y: 70, s: 1.02, delay: 0.08, fill: '#FFFFFF' },
  { x: 87, y: 76, s: 1.14, delay: 0.20, fill: '#F9A8D4' },
  { x: 94, y: 66, s: 0.86, delay: 0.34, fill: '#F472B6' },
  { x: 74, y: 84, s: 0.78, delay: 0.44, fill: '#FDE68A' },
];
const PETALS = [
  { x: 12, y: 68, delay: 0.55, dur: 4.4, drift: 28, rot: 120, fill: '#F9A8D4' },
  { x: 20, y: 72, delay: 0.85, dur: 5.0, drift: -18, rot: -90, fill: '#FFFFFF' },
  { x: 84, y: 70, delay: 0.70, dur: 4.6, drift: -32, rot: 140, fill: '#F472B6' },
  { x: 90, y: 66, delay: 1.05, dur: 4.8, drift: 16, rot: -110, fill: '#FBCFE8' },
  { x: 16, y: 80, delay: 1.40, dur: 4.2, drift: 22, rot: 80, fill: '#FFFFFF' },
  { x: 80, y: 78, delay: 1.65, dur: 4.5, drift: -24, rot: -130, fill: '#F9A8D4' },
  { x: 10, y: 74, delay: 2.20, dur: 4.0, drift: 14, rot: 100, fill: '#FDE68A' },
  { x: 88, y: 74, delay: 2.45, dur: 4.1, drift: -20, rot: -85, fill: '#FBCFE8' },
];

function Flower({ fill }) {
  return (
    <svg viewBox="0 0 40 56" width="52" height="72" aria-hidden="true">
      <path d="M20 24 L20 54" stroke="#5C8F63" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="15" cy="40" rx="7" ry="3.2" fill="#6B9A6A" opacity=".75" transform="rotate(-30 15 40)" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="12"
          rx="6.2"
          ry="10"
          fill={fill}
          transform={`rotate(${deg} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="5" fill="#FDE68A" />
    </svg>
  );
}

function Petal({ fill }) {
  return (
    <svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true">
      <ellipse cx="6" cy="8" rx="5" ry="7.6" fill={fill} />
    </svg>
  );
}

export default function BloomCelebration({ still = false }) {
  return (
    <div className={`journey-bloom${still ? ' still' : ''}`} aria-hidden="true">
      {FLOWERS.map((f, i) => (
        <span
          key={`f${i}`}
          className="journey-bloom-flower"
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            '--delay': `${f.delay}s`,
            '--scale': f.s,
          }}
        >
          <Flower fill={f.fill} />
        </span>
      ))}
      {!still && PETALS.map((p, i) => (
        <span
          key={`p${i}`}
          className="journey-bloom-petal"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            '--delay': `${p.delay}s`,
            '--dur': `${p.dur}s`,
            '--drift': `${p.drift}px`,
            '--rot': `${p.rot}deg`,
          }}
        >
          <Petal fill={p.fill} />
        </span>
      ))}
    </div>
  );
}
