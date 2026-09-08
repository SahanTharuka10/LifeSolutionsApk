import React from 'react';
import { Prop, House, Car } from './Characters';

/* ============================================================
   WHAT THEY ARE SAVING FOR
   ------------------------------------------------------------
   One drawing per dream, each with its own place on the ground
   plane, arriving as the film reaches the year it was planned
   for. The frame starts bare — the household on grass under an
   open sky — and fills in one thing at a time, so the client
   watches the life assemble rather than reading a list.

   Coordinates are the scene's stage space: the family's feet and
   the front edge of the ground both sit on y = GROUND, and the
   sky runs from about y = -230 upwards of that. Each ground prop
   is drawn standing on y = 0 and placed with a translate to
   GROUND, so scaling a prop settles it rather than floating it.
   ============================================================ */

const GROUND = 128;
/* A second, shallower ground line up on the hill. A prop put here is drawn
   smaller and higher, which is what makes it read as standing further back
   rather than as the same thing shrunk. */
const BEHIND = 100;

/* Where each dream stands, listed back to front so a dream reached late in
   the plan can never land in front of one reached early.

   A household of four occupies roughly x -340 to -76, and the running total
   sits across the sky above them, so there is no clear air over their heads:
   the house stands just off their shoulder rather than squarely behind them,
   which is the only placement where the roof is actually seen. For a single
   client, who has most of this frame to themselves, it lands directly behind.

   The frame is reliably visible only out to x ±360. At 1920x1080 the viewBox
   fits the window exactly; at 1024x680 it spills past both sides. Nothing is
   placed beyond that, or it disappears on the projector.

   A dream with no entry here still has its card, its dot on the axis and its
   spoken line; it simply does not add scenery. */
const STAGE = [
  /* sky first: the plane flies in from the left and holds */
  { id: 'travel', place: 'translate(168 -188) scale(1.22)', flyIn: -640 },
  /* house behind the household — left of centre, up the hill */
  { id: 'house', place: 'translate(-200 -38) scale(1.32)' },
  { id: 'wedding', place: `translate(210 ${BEHIND - 2}) scale(.5)` },
  { id: 'child_wedding', place: `translate(268 ${BEHIND + 2}) scale(.44)` },
  { id: 'retirement', place: 'translate(336 96) scale(.46)' },
  /* car on the open grass to the right of the people */
  { id: 'vehicle', place: 'translate(28 72) scale(.9)', slideFrom: 160 },
  /* deed held up in the foreground, clear of the timeline */
  { id: 'land', place: 'translate(276 32) scale(.78)' },
];

/* Higher studies and the children's education are deliberately absent: they
   are worn, not stood next to. See `graduated` on CinematicScene. */

/* ---------- paint used only by these props ---------- */

function PropDefs() {
  return (
    <defs>
      <linearGradient id="dp-deed-head" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#19C4B0" />
        <stop offset="100%" stopColor="#0E8C7E" />
      </linearGradient>
      <linearGradient id="dp-arm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#F7CFA9" />
        <stop offset="55%" stopColor="#EFBE97" />
        <stop offset="100%" stopColor="#D69C72" />
      </linearGradient>
      <linearGradient id="dp-timber" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#A9805A" />
        <stop offset="100%" stopColor="#6F5238" />
      </linearGradient>
      <linearGradient id="dp-fuselage" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="58%" stopColor="#EDF4FF" />
        <stop offset="100%" stopColor="#C7D8EE" />
      </linearGradient>
    </defs>
  );
}

/* ---------- land: the deed, held up in two hands ---------- */

/**
 * Held rather than staked: what a client actually receives on the day is
 * the paperwork, so that is what the frame shows — a survey plan and a
 * title, gripped at both edges and turned towards them.
 */
function LandDeed({ si }) {
  const finger = (x, i) => (
    <rect key={`${x}-${i}`} x={x} y={-16 + i * 17} width="28" height="14" rx="7"
      fill="#F2C39A" stroke="#D69C72" strokeWidth="1.2" />
  );

  return (
    <g>
      <path d="M-112 120 C-106 78 -98 48 -90 22" stroke="url(#dp-arm)" strokeWidth="28" strokeLinecap="round" fill="none" />
      <path d="M112 120 C106 78 98 48 90 22" stroke="url(#dp-arm)" strokeWidth="28" strokeLinecap="round" fill="none" />
      <circle cx="-88" cy="18" r="18" fill="#EFBE97" />
      <circle cx="88" cy="18" r="18" fill="#EFBE97" />

      {/* a file, not a blank sheet — tab on the left, heading across the top */}
      <rect x="-92" y="-68" width="184" height="128" rx="6" fill="#C9BB99" opacity=".45" transform="translate(5 6)" />
      <path d="M-92 -52 h-16 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6 h40 v26 Z" fill="url(#dp-deed-head)" />
      <rect x="-92" y="-68" width="184" height="128" rx="6" fill="url(#paper)" stroke="#D8C9A6" strokeWidth="2.2" />

      <path d="M-92 -62 a6 6 0 0 1 6 -6 h172 a6 6 0 0 1 6 6 v28 h-184 Z" fill="url(#dp-deed-head)" />
      <text className="deed-title" x="0" y="-44" textAnchor="middle" fontSize="13" fill="#FFFFFF">PROPERTY DETAILS</text>
      {si && (
        <text className="deed-title si" x="0" y="-28" textAnchor="middle" fontSize="11" fill="#E6FFFB">ඉඩම් ඔප්පුව</text>
      )}

      <rect x="-78" y={si ? -12 : -22} width="70" height="56" rx="2" fill="#E4F5F1" stroke="#0E8C7E" strokeWidth="1.8" strokeDasharray="5 3" />
      <path d={`M-78 ${si ? 16 : 6} L-43 ${si ? -12 : -22} L-8 ${si ? 16 : 6} L-43 ${si ? 44 : 34} Z`} fill="#14B8A6" opacity=".22" />
      <circle cx="-43" cy={si ? 16 : 6} r="4.2" fill="#0E8C7E" />

      {(si ? [-8, 6, 20, 34] : [-18, -6, 6, 20]).map((y) => (
        <rect key={y} x="6" y={y} width={y === (si ? 34 : 20) ? 46 : 74} height="5" rx="2.4" fill="#BFB49A" opacity=".85" />
      ))}

      <path d="M-76 50 q12 -10 20 -1 q8 8 18 -4" stroke="#3F4A63" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="62" cy="46" r="15" fill="#F0B429" />
      <circle cx="62" cy="46" r="10" fill="none" stroke="#B77F0A" strokeWidth="1.6" />
      <path d="M62 38 l2.4 5 l5.4 .8 l-4 3.8 1 5.4 -4.8 -2.6 -4.8 2.6 1 -5.4 -4 -3.8 5.4 -.8 Z" fill="#8A5D05" />

      <g>{[0, 1, 2, 3].map((i) => finger(-104, i))}</g>
      <g>{[0, 1, 2, 3].map((i) => finger(76, i))}</g>
    </g>
  );
}

/* ---------- travel: the aeroplane ---------- */

function Aeroplane() {
  return (
    <g>
      <path d="M0 22 C42 14 74 9 100 5 L118 -9 L127 0 L114 15 L127 31 L118 40 L98 27 C72 25 38 25 0 28 Z"
        fill="url(#dp-fuselage)" stroke="#AEC3E0" strokeWidth="1.4" />
      <path d="M30 26 L15 50 L26 50 L47 28 Z" fill="#D3E2F5" />
      <path d="M28 24 L14 -2 L25 -2 L45 23 Z" fill="#E8F1FC" />
      <path d="M0 22 C42 14 74 9 100 5 L100 9 C74 13 42 19 0 26 Z" fill="#C9DAF0" opacity=".7" />
      <path d="M0 22 q6 -4 14 -5 l0 9 q-8 0 -14 2 Z" fill="#7FA7D4" opacity=".55" />
      {[62, 74, 86, 98].map((cx) => <circle key={cx} cx={cx} cy="16" r="2.2" fill="#8FB6E2" />)}
      <path d="M-74 26 q36 -5 74 -4" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7" fill="none" />
      <path d="M-128 28 q44 -7 60 -4" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".35" fill="none" />
      <path d="M-186 30 q40 -6 52 -3" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".18" fill="none" />
    </g>
  );
}

/* ---------- the rest ---------- */

function WeddingArch() {
  const bloom = (x, y, r, fill) => (
    <g key={`${x}-${y}`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse key={deg} cx={x} cy={y - r * 0.9} rx={r * 0.62} ry={r * 0.9} fill={fill}
          transform={`rotate(${deg} ${x} ${y})`} />
      ))}
      <circle cx={x} cy={y} r={r * 0.52} fill="#FDE68A" />
    </g>
  );
  const posts = [-44, 44];
  return (
    <g>
      <ellipse cx="0" cy="0" rx="62" ry="8" fill="url(#contact)" />
      {posts.map((x) => <rect key={x} x={x - 5} y="-118" width="10" height="118" rx="4" fill="url(#dp-timber)" />)}
      <path d="M-44 -118 C-44 -164 -22 -184 0 -184 C22 -184 44 -164 44 -118"
        stroke="url(#dp-timber)" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M-44 -118 C-44 -160 -24 -178 0 -178 C24 -178 44 -160 44 -118"
        stroke="#5C8F63" strokeWidth="5" fill="none" opacity=".85" strokeLinecap="round" />
      {bloom(-40, -150, 9, '#F9A8D4')}
      {bloom(-20, -175, 8, '#FFFFFF')}
      {bloom(6, -182, 9.5, '#F472B6')}
      {bloom(30, -170, 8, '#FFFFFF')}
      {bloom(44, -142, 9, '#F9A8D4')}
      {bloom(-44, -104, 7.5, '#FBCFE8')}
      {bloom(44, -100, 7.5, '#FBCFE8')}
      {posts.map((x) => (
        <path key={`v${x}`} d={`M${x} -110 q${x < 0 ? -12 : 12} 26 0 52 q${x < 0 ? -10 : 10} 22 0 44`}
          stroke="#5C8F63" strokeWidth="3" fill="none" opacity=".8" />
      ))}
    </g>
  );
}

function RetirementBench() {
  return (
    <g>
      <ellipse cx="0" cy="0" rx="56" ry="8" fill="url(#contact)" />
      {[-34, 34].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="-30" width="8" height="30" rx="3" fill="#5F6B7C" />
          <rect x={x - 4} y="-64" width="8" height="34" rx="3" fill="#5F6B7C" />
        </g>
      ))}
      {[-30, -22, -14].map((y) => (
        <rect key={y} x="-46" y={y} width="92" height="6" rx="3" fill="url(#dp-timber)" />
      ))}
      {[-60, -52, -44].map((y) => (
        <rect key={y} x="-42" y={y} width="84" height="6" rx="3" fill="url(#dp-timber)" />
      ))}
      <path d="M56 -2 q6 -30 2 -58" stroke="#6F5238" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="-66" r="11" fill="#FDE68A" opacity=".9" />
      <circle cx="58" cy="-66" r="16" fill="#FDE68A" opacity=".22" />
    </g>
  );
}

/* ---------- the layer ---------- */

const DRAWING = {
  travel: () => <Aeroplane />,
  house: () => <House show />,
  wedding: () => <WeddingArch />,
  child_wedding: () => <WeddingArch />,
  vehicle: () => <Car />,
  retirement: () => <RetirementBench />,
  land: ({ si }) => <LandDeed si={si} />,
};

/**
 * The dreams that have been reached, each in its own place in the frame.
 * Order is back to front, not the order they were achieved in, so a late
 * dream never lands in front of the family.
 */
export default function DreamStage({ achieved = [], si = false }) {
  const reached = new Set(achieved);
  return (
    <>
      <PropDefs />
      {STAGE.map(({ id, place, flyIn, slideFrom }) => {
        const draw = DRAWING[id];
        if (!draw) return null;
        return (
          <Prop
            key={id}
            show={reached.has(id)}
            delay={0.1}
            slideFrom={flyIn || slideFrom || 0}
            glide={flyIn ? 3.4 : 1.4}
            fade={flyIn ? 0.7 : 1.1}
          >
            <g transform={place}>{draw({ si })}</g>
          </Prop>
        );
      })}
    </>
  );
}
