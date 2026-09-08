import React from 'react';
import { Prop, Face, House, Car } from './Characters';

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
  { id: 'travel', place: 'translate(130 -214)', flyIn: -620 },
  { id: 'house', place: 'translate(-125 -24) scale(1.15)' },
  { id: 'wedding', place: `translate(210 ${BEHIND - 2}) scale(.5)` },
  { id: 'child_wedding', place: `translate(268 ${BEHIND + 2}) scale(.44)` },
  { id: 'retirement', place: 'translate(336 96) scale(.46)' },
  { id: 'higher_studies', place: `translate(28 ${GROUND}) scale(.88)` },
  { id: 'child_education', place: `translate(96 ${GROUND}) scale(.72)` },
  { id: 'vehicle', place: 'translate(146 66) scale(.82)', slideFrom: 130 },
  { id: 'land', place: 'translate(292 94) scale(.6)' },
];

/* ---------- paint used only by these props ---------- */

function PropDefs() {
  return (
    <defs>
      <linearGradient id="dp-gown" x1="0.2" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#4C2A93" />
        <stop offset="52%" stopColor="#331A6B" />
        <stop offset="100%" stopColor="#1E0E45" />
      </linearGradient>
      <linearGradient id="dp-paper" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0%" stopColor="#FFFDF6" />
        <stop offset="60%" stopColor="#FBF5E6" />
        <stop offset="100%" stopColor="#F0E7D2" />
      </linearGradient>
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

/* ---------- higher studies: cap and gown ---------- */

/**
 * A graduate standing on y = 0, built to the same proportions as the
 * family so they read as the same person a few years on: the head sits
 * 136 units above the feet, as it does on every other figure.
 */
function Graduate({ child = false }) {
  const s = child ? 0.78 : 1;
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx="0" cy="0" rx="36" ry="7.5" fill="url(#contact)" />

      {/* shoes under the hem */}
      <ellipse cx="-11" cy="-4" rx="9" ry="5" fill="#2C3444" />
      <ellipse cx="11" cy="-4" rx="9" ry="5" fill="#232A38" />

      {/* the gown, falling from the shoulders to just off the ground */}
      <path
        d="M-22 -98 C-34 -94 -38 -82 -41 -62 C-44 -40 -45 -22 -46 -10 Q0 0 46 -10 C45 -22 44 -40 41 -62 C38 -82 34 -94 22 -98 Z"
        fill="url(#dp-gown)"
      />
      <path d="M8 -98 C22 -94 30 -84 34 -62 C38 -40 40 -22 41 -11 Q22 -5 6 -3 Z" fill="#170A36" opacity=".42" />
      {/* the pleats, which is what stops it reading as a sack */}
      {[-28, -14, 0, 14, 28].map((x) => (
        <path key={x} d={`M${x * 0.62} -92 C${x * 0.8} -66 ${x * 0.95} -38 ${x} -12`}
          stroke="#150932" strokeWidth="1.6" fill="none" opacity=".35" />
      ))}

      {/* bell sleeves */}
      <path d="M-24 -94 C-40 -86 -49 -66 -52 -42 L-35 -38 C-32 -60 -28 -78 -19 -86 Z" fill="url(#dp-gown)" />
      <path d="M24 -94 C40 -86 49 -66 52 -42 L35 -38 C32 -60 28 -78 19 -86 Z" fill="url(#dp-gown)" />
      <path d="M24 -94 C40 -86 49 -66 52 -42 L44 -40 C40 -62 34 -80 22 -88 Z" fill="#170A36" opacity=".4" />

      {/* hands, and the rolled degree in one of them */}
      <circle cx="-43" cy="-36" r="6.4" fill="url(#skin3d)" />
      <circle cx="43" cy="-36" r="6.4" fill="url(#skin3d)" />
      <g transform="translate(47 -40) rotate(-24)">
        <rect x="-5" y="-19" width="10" height="38" rx="5" fill="url(#dp-paper)" stroke="#D6C7A4" strokeWidth="1.2" />
        <rect x="-6.5" y="-4" width="13" height="7" rx="1.5" fill="#DC2626" />
        <path d="M-5 -15 h10 M-5 -9 h10 M-5 8 h10 M-5 14 h10" stroke="#CFC0A0" strokeWidth="1" />
      </g>

      {/* the hood, in the faculty colour */}
      <path d="M-19 -98 q19 13 38 0 l5 9 q-24 15 -48 0 Z" fill="#F59E0B" />
      <path d="M-15 -88 l5 46 h10 l-4 -44 Z" fill="#F59E0B" />
      <path d="M15 -88 l-5 46 h-10 l4 -44 Z" fill="#D98209" />

      {/* neck and head */}
      <path d="M-6 -114 h12 v14 q-6 4 -12 0 Z" fill="#E8B48C" />
      <g transform="translate(0 -134)"><Face mood="happy" long={child} /></g>

      {/* mortarboard */}
      <path d="M-17 -166 q17 11 34 0 q-2 12 -17 14 q-15 -2 -17 -14 Z" fill="#241056" />
      <path d="M-32 -168 L0 -180 L32 -168 L0 -156 Z" fill="#3B1E78" />
      <path d="M0 -180 L32 -168 L0 -156 Z" fill="#2A1258" />
      <circle cx="0" cy="-168" r="3" fill="#F59E0B" />
      <path d="M0 -168 L30 -166 L31 -142" stroke="#F59E0B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M31 -142 l-3 12 M31 -142 l0 12 M31 -142 l3 12" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/* ---------- land: the deed, held up in two hands ---------- */

/**
 * Held rather than staked: what a client actually receives on the day is
 * the paperwork, so that is what the frame shows — a survey plan and a
 * title, gripped at both edges and turned towards them.
 */
function LandDeed({ si }) {
  const title = si ? 'ඉඩම් ඔප්පුව' : 'PROPERTY DETAILS';
  const finger = (x, i) => (
    <rect key={`${x}-${i}`} x={x} y={-14 + i * 16} width="26" height="13" rx="6.5"
      fill="#F2C39A" stroke="#D69C72" strokeWidth="1.2" />
  );

  return (
    <g>
      {/* forearms, entering from below the frame */}
      <path d="M-104 128 C-100 88 -94 56 -86 30" stroke="url(#dp-arm)" strokeWidth="26" strokeLinecap="round" fill="none" />
      <path d="M104 128 C100 88 94 56 86 30" stroke="url(#dp-arm)" strokeWidth="26" strokeLinecap="round" fill="none" />
      <circle cx="-84" cy="24" r="17" fill="#EFBE97" />
      <circle cx="84" cy="24" r="17" fill="#EFBE97" />

      {/* the document */}
      <rect x="-86" y="-60" width="172" height="118" rx="5" fill="#C9BB99" opacity=".45" transform="translate(4 5)" />
      <rect x="-86" y="-60" width="172" height="118" rx="5" fill="url(#dp-paper)" stroke="#D8C9A6" strokeWidth="2" />

      <path d="M-86 -55 a5 5 0 0 1 5 -5 h162 a5 5 0 0 1 5 5 v23 h-172 Z" fill="url(#dp-deed-head)" />
      <text className="deed-title" x="0" y="-39" textAnchor="middle" fontSize="14" fill="#FFFFFF">{title}</text>

      {/* the survey plan */}
      <rect x="-74" y="-22" width="66" height="52" rx="2" fill="#E4F5F1" stroke="#0E8C7E" strokeWidth="1.6" strokeDasharray="5 3" />
      <path d="M-74 4 L-41 -22 L-8 4 L-41 30 Z" fill="#14B8A6" opacity=".22" />
      <circle cx="-41" cy="4" r="4" fill="#0E8C7E" />

      {/* the wording beside it */}
      {[-18, -6, 6, 18].map((y) => (
        <rect key={y} x="2" y={y} width={y === 18 ? 44 : 70} height="4.5" rx="2.2" fill="#BFB49A" opacity=".8" />
      ))}

      {/* signed, and sealed */}
      <path d="M-72 44 q10 -9 18 -1 q7 7 16 -3" stroke="#3F4A63" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="58" cy="40" r="14" fill="#F0B429" />
      <circle cx="58" cy="40" r="9.5" fill="none" stroke="#B77F0A" strokeWidth="1.6" />
      <path d="M58 33 l2.2 4.6 l5 .7 l-3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7 Z" fill="#8A5D05" />

      {/* fingers, over the front of the sheet */}
      <g>{[0, 1, 2, 3].map((i) => finger(-98, i))}</g>
      <g>{[0, 1, 2, 3].map((i) => finger(72, i))}</g>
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
  higher_studies: () => <Graduate />,
  child_education: () => <Graduate child />,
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
