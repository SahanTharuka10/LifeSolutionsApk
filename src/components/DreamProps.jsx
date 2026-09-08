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

   The household stands in the middle of the frame. The house arrives from
   the left; the deed arrives from the left, shakes, and settles into the
   left hand. The frame is reliably visible only out to x ±360.

   A dream with no entry here still has its card, its dot on the axis and its
   spoken line; it simply does not add scenery. */
const STAGE = [
  /* sky first: the plane flies in from the left and holds */
  { id: 'travel', place: 'translate(168 -188) scale(1.22)', flyIn: -640 },
  /* house walks in from the left and stands beside the family */
  { id: 'house', place: 'translate(-268 -22) scale(1.18)', slideFrom: -340 },
  { id: 'wedding', place: `translate(248 ${BEHIND - 2}) scale(.48)` },
  { id: 'child_wedding', place: `translate(300 ${BEHIND + 2}) scale(.42)` },
  { id: 'retirement', place: 'translate(336 96) scale(.46)' },
  /* car on the open grass to the right, clear of the centred household */
  { id: 'vehicle', place: 'translate(196 70) scale(.86)', slideFrom: 180 },
  /* deed: motion is on .scene-deed, not here */
  { id: 'land', place: '', toHand: true },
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
      <pattern id="dp-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0 H4" stroke="#2F4A3A" strokeWidth=".7" />
      </pattern>
      <pattern id="dp-grid" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M6 0 V6 H0" fill="none" stroke="#C5D4C8" strokeWidth=".35" />
      </pattern>
      <clipPath id="dp-plan-clip">
        <rect x="-50" y="-18" width="100" height="52" rx="1" />
      </clipPath>
    </defs>
  );
}

/* ---------- land: a 2D survey sheet, not a diamond in a box ---------- */

function SitePlan({ si }) {
  return (
    <g clipPath="url(#dp-plan-clip)">
      <rect x="-50" y="-18" width="100" height="52" fill="#F4F1E6" />
      <rect x="-50" y="-18" width="100" height="52" fill="url(#dp-grid)" opacity=".85" />

      {/* access road along the south edge */}
      <path d="M-50 28 H50" stroke="#C4B89A" strokeWidth="7" />
      <path d="M-50 26.4 H50 M-50 29.6 H50" stroke="#8A7F64" strokeWidth=".45" />
      <path d="M-18 26  -18 22  4 22  4 26" fill="#D9D0B4" stroke="#8A7F64" strokeWidth=".5" />

      {/* plot boundary — a real outline, not a rhombus */}
      <path d="M-34 -10 L22 -13 L28 16 L-30 20 Z"
        fill="#E7F3EA" stroke="#1F3D2C" strokeWidth="1.15" />
      <path d="M-34 -10 L22 -13 L28 16 L-30 20 Z" fill="none" stroke="#1F3D2C" strokeWidth=".35" strokeDasharray="1.4 1.1" />

      {/* building footprint */}
      <rect x="-14" y="-4" width="18" height="12" fill="#fff" stroke="#1F3D2C" strokeWidth=".8" />
      <rect x="-14" y="-4" width="18" height="12" fill="url(#dp-hatch)" opacity=".55" />
      <path d="M-14 -4 h6 v4 h-6 Z" fill="#fff" stroke="#1F3D2C" strokeWidth=".55" />

      {/* well and two trees, the marks a sheet actually carries */}
      <circle cx="16" cy="6" r="2.1" fill="none" stroke="#1F3D2C" strokeWidth=".7" />
      <circle cx="16" cy="6" r=".5" fill="#1F3D2C" />
      <circle cx="-24" cy="4" r="2.6" fill="#7FA56A" stroke="#3F6A3A" strokeWidth=".5" />
      <circle cx="-20" cy="8" r="2.1" fill="#6B9458" stroke="#3F6A3A" strokeWidth=".45" />

      {/* chainage ticks on the long north edge */}
      {[-28, -14, 0, 12].map((x) => (
        <path key={x} d={`M${x} -10.4 v-1.6`} stroke="#1F3D2C" strokeWidth=".45" />
      ))}

      <text className="deed-plan" x="-6" y="-14.6" textAnchor="middle" fontSize="3.4">18.4 m</text>
      <text className="deed-plan" x="-38" y="6" textAnchor="middle" fontSize="3.4" transform="rotate(-84 -38 6)">14.6 m</text>
      <text className="deed-plan" x="32" y="4" textAnchor="middle" fontSize="3.4" transform="rotate(78 32 4)">13.8 m</text>
      <text className="deed-plan" x="-2" y="24.2" textAnchor="middle" fontSize="3.4">16.2 m</text>
      <text className="deed-plan deed-plan-lot" x="-4" y="14" fontSize="4">{si ? 'කොටස' : 'LOT'} A</text>

      {/* north arrow */}
      <g transform="translate(40 -10)">
        <circle cx="0" cy="0" r="5.4" fill="#fff" stroke="#1F3D2C" strokeWidth=".6" />
        <path d="M0 -3.6 L1.6 2.8 L0 1.6 L-1.6 2.8 Z" fill="#1F3D2C" />
        <text className="deed-plan" x="0" y="7.6" textAnchor="middle" fontSize="3.4">N</text>
      </g>

      {/* scale */}
      <g transform="translate(-44 27)">
        <path d="M0 0 H22" stroke="#1F3D2C" strokeWidth=".7" />
        <path d="M0 -1.4 V1.4 M11 -1 V1 M22 -1.4 V1.4" stroke="#1F3D2C" strokeWidth=".6" />
        <text className="deed-plan" x="11" y="4.2" textAnchor="middle" fontSize="3.2">10 m</text>
      </g>
    </g>
  );
}

function LandDeed({ si }) {
  return (
    <g>
      <rect x="-54" y="-38" width="108" height="80" rx="3" fill="#C9BB99" opacity=".4" transform="translate(3 3)" />
      <path d="M-54 -30 h-9 a3 3 0 0 1 -3 -3 v-7 a3 3 0 0 1 3 -3 h24 v13 Z" fill="url(#dp-deed-head)" />
      <rect x="-54" y="-38" width="108" height="80" rx="3" fill="url(#paper)" stroke="#D8C9A6" strokeWidth="1.5" />
      <path d="M-54 -34 a3 3 0 0 1 3 -3 h102 a3 3 0 0 1 3 3 v16 h-108 Z" fill="url(#dp-deed-head)" />
      <text className="deed-title" x="0" y="-24" textAnchor="middle" fontSize="8" fill="#FFFFFF">
        {si ? 'ඉඩම් සැලැස්ම' : 'SITE PLAN'}
      </text>
      <text className="deed-title" x="0" y="-16.2" textAnchor="middle" fontSize="5.2" fill="#E6FFFB">
        {si ? 'SITE PLAN' : 'ඉඩම් සැලැස්ම'}
      </text>
      <SitePlan si={si} />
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
      {STAGE.map(({ id, place, flyIn, slideFrom, toHand }) => {
        const draw = DRAWING[id];
        if (!draw) return null;
        return (
          <Prop
            key={id}
            show={reached.has(id)}
            delay={0.1}
            slideFrom={flyIn || slideFrom || 0}
            glide={flyIn ? 3.4 : id === 'house' ? 1.8 : 1.4}
            fade={flyIn || toHand ? 0.55 : 1.1}
          >
            <g className={toHand ? 'scene-deed' : undefined} transform={place || undefined}>
              {draw({ si })}
            </g>
          </Prop>
        );
      })}
    </>
  );
}
