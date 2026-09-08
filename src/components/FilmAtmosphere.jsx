import React from 'react';

/* Light that belongs to a beat, not to the whole film. The open years
   carry sun and pollen; a dream landing gets one ring; the last year
   warms. The accident and the ward stay as they are. */

const MOTES = [
  { x: 12, y: 70, d: 0.0, t: 11 },
  { x: 22, y: 58, d: 1.4, t: 13 },
  { x: 31, y: 76, d: 2.8, t: 10 },
  { x: 44, y: 48, d: 0.6, t: 14 },
  { x: 58, y: 66, d: 3.2, t: 12 },
  { x: 67, y: 42, d: 1.8, t: 15 },
  { x: 74, y: 72, d: 4.0, t: 11 },
  { x: 82, y: 54, d: 2.2, t: 13 },
  { x: 18, y: 38, d: 5.1, t: 16 },
  { x: 90, y: 64, d: 3.6, t: 12 },
];

export default function FilmAtmosphere({ phase, pulse = -1, still = false }) {
  const day = phase === 'intro' || phase === 'building' || phase === 'achieved';
  if (!day) return null;

  return (
    <div className={`journey-fx${still ? ' still' : ''}`} data-phase={phase} aria-hidden="true">
      <div className="journey-fx-shafts" />
      {!still && MOTES.map((m, i) => (
        <span
          key={i}
          className="journey-fx-mote"
          style={{
            left: `${m.x}%`,
            top: `${m.y}%`,
            '--delay': `${m.d}s`,
            '--dur': `${m.t}s`,
          }}
        />
      ))}
      {phase === 'achieved' && <div className="journey-fx-gold" />}
      {!still && pulse >= 0 && phase === 'building' && (
        <div key={pulse} className="journey-fx-arrive" />
      )}
    </div>
  );
}
