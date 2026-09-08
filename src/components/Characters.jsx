import React from 'react';

/* ============================================================
   THE SCENE
   ------------------------------------------------------------
   Two illustrated worlds the film moves between:

     CinematicScene — the life being built. Sky, hills, ground, the
                      client's own household, and the things they
                      are saving for arriving one by one.
     HospitalScene  — where it ends up if nothing was standing
                      behind those dreams.

   Everything is SVG. Depth comes from layers that drift at
   different rates under the camera push, and volume comes from
   gradient shading rather than flat fills, so it reads closer to
   an illustration than to a cartoon.
   ============================================================ */

const SKIN = { hi: '#FBD9BC', mid: '#EFBE97', low: '#D89C72', line: '#B87E58' };
const HAIR = { dark: '#241C2E', mid: '#33283F', hi: '#4A3A57' };

/* ---------- shared paint ---------- */

function SceneDefs() {
  return (
    <defs>
      <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8FBEF0" />
        <stop offset="38%" stopColor="#C6DDF7" />
        <stop offset="72%" stopColor="#E8EEF9" />
        <stop offset="100%" stopColor="#FBF0DC" />
      </linearGradient>
      <linearGradient id="sky-dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#070B16" />
        <stop offset="50%" stopColor="#131C31" />
        <stop offset="100%" stopColor="#1E293B" />
      </linearGradient>

      <radialGradient id="sun" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#FFFDF2" stopOpacity=".98" />
        <stop offset="38%" stopColor="#FDE9A8" stopOpacity=".5" />
        <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
      </radialGradient>

      <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#A9C3E8" />
        <stop offset="100%" stopColor="#CFDDF2" />
      </linearGradient>
      <linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8FB894" />
        <stop offset="100%" stopColor="#B7D2B4" />
      </linearGradient>
      <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#CFE0C8" />
        <stop offset="45%" stopColor="#DCE9D6" />
        <stop offset="100%" stopColor="#C9DCC4" />
      </linearGradient>

      <linearGradient id="skin" x1="0.2" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor={SKIN.hi} />
        <stop offset="55%" stopColor={SKIN.mid} />
        <stop offset="100%" stopColor={SKIN.low} />
      </linearGradient>
      <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={HAIR.hi} />
        <stop offset="45%" stopColor={HAIR.mid} />
        <stop offset="100%" stopColor={HAIR.dark} />
      </linearGradient>

      {/* car paint: a curved highlight across the flank */}
      <linearGradient id="paint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFD98A" />
        <stop offset="30%" stopColor="#F2A93B" />
        <stop offset="62%" stopColor="#DE8E1E" />
        <stop offset="100%" stopColor="#B5730F" />
      </linearGradient>
      <linearGradient id="windshield" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0%" stopColor="#F0F7FF" />
        <stop offset="42%" stopColor="#A9C9EC" />
        <stop offset="100%" stopColor="#6E93BC" />
      </linearGradient>
      <radialGradient id="alloy" cx="42%" cy="38%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="65%" stopColor="#B6C0CE" />
        <stop offset="100%" stopColor="#7C8899" />
      </radialGradient>
      <radialGradient id="headlamp" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#FFFDF0" />
        <stop offset="100%" stopColor="#FDE68A" stopOpacity=".08" />
      </radialGradient>

      <linearGradient id="wall" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stopColor="#FDFEFF" />
        <stop offset="60%" stopColor="#EDF1F9" />
        <stop offset="100%" stopColor="#DCE3F0" />
      </linearGradient>
      <linearGradient id="roof" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%" stopColor="#9F73E8" />
        <stop offset="55%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#5B21B6" />
      </linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#EAF3FF" />
        <stop offset="48%" stopColor="#9DC4EE" />
        <stop offset="100%" stopColor="#7FA7D4" />
      </linearGradient>

      {/* hospital */}
      <linearGradient id="ward" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#132033" />
        <stop offset="100%" stopColor="#0B1220" />
      </linearGradient>
      <linearGradient id="sheet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F1F5FB" />
        <stop offset="100%" stopColor="#C9D6E6" />
      </linearGradient>
      <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="45%" stopColor="#E2E8F0" />
        <stop offset="100%" stopColor="#7C8899" />
      </linearGradient>

      {/* soft top-lit shading, which is what gives the figures their
          moulded, three-dimensional toon look */}
      <radialGradient id="skin3d" cx="36%" cy="28%">
        <stop offset="0%" stopColor="#FFE6CE" />
        <stop offset="58%" stopColor="#F6C79F" />
        <stop offset="100%" stopColor="#DCA378" />
      </radialGradient>
      <radialGradient id="hair3d" cx="34%" cy="24%">
        <stop offset="0%" stopColor="#6B4A38" />
        <stop offset="55%" stopColor="#4E3427" />
        <stop offset="100%" stopColor="#33211A" />
      </radialGradient>
      <linearGradient id="sole" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DDE3EC" />
      </linearGradient>

      {/* lorry: a heavy, cold body so it reads as mass, not another car */}
      <linearGradient id="lorry-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6E7C93" />
        <stop offset="34%" stopColor="#4A5668" />
        <stop offset="72%" stopColor="#333D4C" />
        <stop offset="100%" stopColor="#222A36" />
      </linearGradient>
      <linearGradient id="lorry-box" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E7ECF3" />
        <stop offset="40%" stopColor="#C7D0DC" />
        <stop offset="100%" stopColor="#A3AEBE" />
      </linearGradient>
      <radialGradient id="beam" cx="12%" cy="50%">
        <stop offset="0%" stopColor="#FFFBE8" stopOpacity=".92" />
        <stop offset="45%" stopColor="#FFF3C4" stopOpacity=".34" />
        <stop offset="100%" stopColor="#FFF3C4" stopOpacity="0" />
      </radialGradient>

      <linearGradient id="asphalt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4A5462" />
        <stop offset="30%" stopColor="#3A434F" />
        <stop offset="100%" stopColor="#2B323C" />
      </linearGradient>
      <radialGradient id="smoke" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#9AA7BA" stopOpacity=".85" />
        <stop offset="55%" stopColor="#7E8CA1" stopOpacity=".45" />
        <stop offset="100%" stopColor="#6B7889" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="burst" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".95" />
        <stop offset="35%" stopColor="#FFE9A8" stopOpacity=".55" />
        <stop offset="100%" stopColor="#FFB020" stopOpacity="0" />
      </radialGradient>

      {/* the welcome scene sits at golden hour — the one warm frame
          in an otherwise deep blue product */}
      <linearGradient id="sky-golden" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#12224A" />
        <stop offset="34%" stopColor="#3E4E86" />
        <stop offset="62%" stopColor="#B0709A" />
        <stop offset="82%" stopColor="#EFA166" />
        <stop offset="100%" stopColor="#FBD9A0" />
      </linearGradient>
      <radialGradient id="sun-golden" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#FFF6DE" stopOpacity=".98" />
        <stop offset="42%" stopColor="#FFC978" stopOpacity=".55" />
        <stop offset="100%" stopColor="#FF9E5A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hill-golden" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3A4A6E" />
        <stop offset="100%" stopColor="#243453" />
      </linearGradient>
      <linearGradient id="ground-golden" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2B3A5C" />
        <stop offset="100%" stopColor="#16233D" />
      </linearGradient>

      {/* the graduation kit, and the paper the degree is rolled from */}
      <linearGradient id="gown" x1="0.2" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#4C2A93" />
        <stop offset="52%" stopColor="#331A6B" />
        <stop offset="100%" stopColor="#1E0E45" />
      </linearGradient>
      <linearGradient id="paper" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0%" stopColor="#FFFDF6" />
        <stop offset="60%" stopColor="#FBF5E6" />
        <stop offset="100%" stopColor="#F0E7D2" />
      </linearGradient>

      <radialGradient id="contact" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#0F172A" stopOpacity=".32" />
        <stop offset="70%" stopColor="#0F172A" stopOpacity=".08" />
        <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* ---------- face ---------- */

export function Face({ mood, long, eyesClosed = false }) {
  const closed = eyesClosed || mood === 'happy';
  return (
    <g>
      {/* ears */}
      <ellipse cx="-24" cy="2" rx="4.6" ry="6.4" fill="#F2C39A" />
      <ellipse cx="24" cy="2" rx="4.6" ry="6.4" fill="#F2C39A" />

      {/* a big rounded head, lit from the upper left */}
      <ellipse cx="0" cy="-2" rx="24.5" ry="25.5" fill="url(#skin3d)" />
      <ellipse cx="-8" cy="-10" rx="11" ry="9" fill="#FFF0DE" opacity=".38" />

      {/* hair */}
      {long ? (
        <>
          {/* ponytail behind the head */}
          <path d="M20 -12 C34 -14 40 0 37 16 C35 28 28 33 22 30 C28 20 28 2 20 -6 Z" fill="url(#hair3d)" />
          <circle cx="23" cy="-13" r="5.2" fill="#E14D5A" />
          <circle cx="21.6" cy="-14.4" r="1.7" fill="#FF8A93" opacity=".8" />
          {/* fringe and crown */}
          <path d="M-25 -3 C-26 -23 -14 -31 0 -31 C14 -31 26 -23 25 -3 C22 -15 13 -20 0 -20 C-13 -20 -22 -15 -25 -3 Z" fill="url(#hair3d)" />
          <path d="M-25 -3 C-27 -16 -19 -25 -8 -27 C-14 -20 -17 -12 -18 -3 Z" fill="#7A5540" opacity=".55" />
          <path d="M-22 -12 C-14 -22 4 -25 14 -18" stroke="#8C6249" strokeWidth="2" fill="none" opacity=".55" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* short hair with a swept fringe */}
          <path d="M-25 -4 C-26 -24 -14 -32 0 -32 C14 -32 26 -24 25 -4 C21 -17 12 -22 0 -22 C-12 -22 -21 -17 -25 -4 Z" fill="url(#hair3d)" />
          <path d="M-24 -8 C-20 -24 -6 -30 10 -27 C-2 -22 -12 -16 -18 -5 Z" fill="#7A5540" opacity=".5" />
          <path d="M-16 -20 C-6 -27 8 -27 17 -20" stroke="#8C6249" strokeWidth="2.2" fill="none" opacity=".6" strokeLinecap="round" />
        </>
      )}

      {/* brows */}
      <path d={mood === 'sad' ? 'M-15 -10 Q-9 -5.5 -3 -8' : 'M-15 -11.5 Q-9 -15.5 -3 -11.5'}
        stroke="#4A3226" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d={mood === 'sad' ? 'M3 -8 Q9 -5.5 15 -10' : 'M3 -11.5 Q9 -15.5 15 -11.5'}
        stroke="#4A3226" strokeWidth="2.4" fill="none" strokeLinecap="round" />

      {/* big friendly eyes */}
      {closed ? (
        <>
          <path d="M-14 -1 Q-8.5 -6.5 -3 -1" stroke="#3A2A22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M3 -1 Q8.5 -6.5 14 -1" stroke="#3A2A22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="-8.5" cy="-1" rx="5.4" ry={mood === 'sad' ? 5.2 : 6.2} fill="#FFFFFF" />
          <ellipse cx="8.5" cy="-1" rx="5.4" ry={mood === 'sad' ? 5.2 : 6.2} fill="#FFFFFF" />
          <ellipse cx="-8.2" cy="0" rx="4" ry={mood === 'sad' ? 4 : 4.8} fill="#5A3A22" />
          <ellipse cx="8.8" cy="0" rx="4" ry={mood === 'sad' ? 4 : 4.8} fill="#5A3A22" />
          <circle cx="-8.2" cy="0.4" r="2.3" fill="#231610" />
          <circle cx="8.8" cy="0.4" r="2.3" fill="#231610" />
          <circle cx="-6.6" cy="-2.4" r="1.7" fill="#fff" />
          <circle cx="10.4" cy="-2.4" r="1.7" fill="#fff" />
          <circle cx="-9.8" cy="2.6" r=".9" fill="#fff" opacity=".65" />
          <circle cx="7.2" cy="2.6" r=".9" fill="#fff" opacity=".65" />
          {/* lash line */}
          <path d="M-14 -2.6 q5.5 -5 11 0" stroke="#3A2A22" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M3 -2.6 q5.5 -5 11 0" stroke="#3A2A22" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* nose */}
      <ellipse cx="0" cy="7" rx="2" ry="1.5" fill="#DCA378" opacity=".75" />

      {/* cheeks */}
      <ellipse cx="-15" cy="8" rx="4.8" ry="3.2" fill="#F58C87" opacity={mood === 'sad' ? '.28' : '.42'} />
      <ellipse cx="15" cy="8" rx="4.8" ry="3.2" fill="#F58C87" opacity={mood === 'sad' ? '.28' : '.42'} />

      {/* mouth */}
      {mood === 'happy' && (
        <>
          <path d="M-8 12 Q0 20 8 12 Z" fill="#8E4038" />
          <path d="M-6 12.6 Q0 15.4 6 12.6 Z" fill="#fff" />
        </>
      )}
      {mood === 'neutral' && <path d="M-6 13 Q0 16 6 13" stroke="#8E4038" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {mood === 'sad' && (
        <>
          <path d="M-6 16 Q0 11 6 16" stroke="#8E4038" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M-12.5 4 q-1.7 5.4 0 8 q1.7-2.6 0-8 Z" fill="#8FD6F2" opacity=".92" />
        </>
      )}
    </g>
  );
}

/* ---------- figures ---------- */

/* Proportions are closer to life than to a cartoon: the head is about
   a seventh of the body, shoulders are wider than the waist, and the
   limbs taper towards the wrist. */
/* Toon proportions: a large rounded head, a short soft body and
   chunky limbs, shaded from the upper left so everything reads as
   moulded rather than flat. */
function Sneaker({ x, y, flip = false, colour = '#E9EDF3' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-8 -7 q9 -3 15 1 q4 2 4 6 h-27 q0 -5 8 -7 Z" fill={colour} />
      <path d="M-12 0 h23 a3.5 3.5 0 0 1 0 7 h-23 a3.5 3.5 0 0 1 0 -7 Z" fill="url(#sole)" />
      <path d="M-4 -6 l3 6 M1 -7 l3 7" stroke="#fff" strokeWidth="1.4" opacity=".85" strokeLinecap="round" />
    </g>
  );
}

/* ---------- the graduation kit ----------
   Worn by whoever the degree belongs to rather than stood beside them: the
   dream is "my higher studies", so the client is the one in the gown. Both
   pieces are drawn in the figure's own coordinates — hem on the shoe line,
   shoulders at 30, the board settling over the crown at -38 — so they fit
   an adult and a child alike. */

function GraduationGown() {
  return (
    <g>
      <path
        d="M-22 30 C-34 34 -38 46 -41 66 C-44 88 -45 106 -46 118 Q0 128 46 118 C45 106 44 88 41 66 C38 46 34 34 22 30 Z"
        fill="url(#gown)"
      />
      <path d="M8 30 C22 34 30 44 34 66 C38 88 40 106 41 117 Q22 123 6 125 Z" fill="#170A36" opacity=".42" />
      {/* the pleats, which is what stops it reading as a sack */}
      {[-28, -14, 0, 14, 28].map((px) => (
        <path key={px} d={`M${px * 0.62} 36 C${px * 0.8} 62 ${px * 0.95} 90 ${px} 116`}
          stroke="#150932" strokeWidth="1.6" fill="none" opacity=".35" />
      ))}

      {/* bell sleeves, over where the shirt sleeves were */}
      <path d="M-24 34 C-40 42 -49 62 -52 86 L-35 90 C-32 68 -28 50 -19 42 Z" fill="url(#gown)" />
      <path d="M24 34 C40 42 49 62 52 86 L35 90 C32 68 28 50 19 42 Z" fill="url(#gown)" />
      <path d="M24 34 C40 42 49 62 52 86 L44 88 C40 66 34 48 22 40 Z" fill="#170A36" opacity=".4" />

      <circle cx="-43" cy="92" r="6.4" fill="url(#skin3d)" />
      <circle cx="43" cy="92" r="6.4" fill="url(#skin3d)" />
      <g transform="translate(47 88) rotate(-24)">
        <rect x="-5" y="-19" width="10" height="38" rx="5" fill="url(#paper)" stroke="#D6C7A4" strokeWidth="1.2" />
        <rect x="-6.5" y="-4" width="13" height="7" rx="1.5" fill="#DC2626" />
        <path d="M-5 -15 h10 M-5 -9 h10 M-5 8 h10 M-5 14 h10" stroke="#CFC0A0" strokeWidth="1" />
      </g>

      {/* the hood, in the faculty colour */}
      <path d="M-19 30 q19 13 38 0 l5 9 q-24 15 -48 0 Z" fill="#F59E0B" />
      <path d="M-15 40 l5 46 h10 l-4 -44 Z" fill="#F59E0B" />
      <path d="M15 40 l-5 46 h-10 l4 -44 Z" fill="#D98209" />
    </g>
  );
}

function Mortarboard() {
  return (
    <g>
      <path d="M-17 -38 q17 11 34 0 q-2 12 -17 14 q-15 -2 -17 -14 Z" fill="#241056" />
      <path d="M-32 -40 L0 -52 L32 -40 L0 -28 Z" fill="#3B1E78" />
      <path d="M0 -52 L32 -40 L0 -28 Z" fill="#2A1258" />
      <circle cx="0" cy="-40" r="3" fill="#F59E0B" />
      <path d="M0 -40 L30 -38 L31 -14" stroke="#F59E0B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M31 -14 l-3 12 M31 -14 l0 12 M31 -14 l3 12" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/* The kit does not snap on. The shirt sleeves fade out as the gown fades in,
   so nobody is briefly armless, and the board settles onto the head. */
const KIT_FADE = { transition: 'opacity 1.1s ease' };

function Person({ x = 0, mood = 'neutral', shirt = '#5AA9E6', shirtDark = '#3E86C4', long = false, scale = 1, dress = false, graduated = false }) {
  const armsUp = mood === 'happy';
  const trousers = long ? '#F2842B' : '#4A6FA5';
  const trousersDark = long ? '#CC6A16' : '#3A5883';
  const shoe = long ? '#F05A5A' : '#E9EDF3';

  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <ellipse cx="0" cy="128" rx="36" ry="7.5" fill="url(#contact)" />

      {/* legs */}
      {dress || long ? (
        <>
          <path d="M-11 74 q-2 22 -1 40 l11 0 q1 -20 2 -40 Z" fill={trousers} />
          <path d="M11 74 q2 22 1 40 l-11 0 q-1 -20 -2 -40 Z" fill={trousersDark} />
          <path d="M-10 92 q-1 12 -1 22 l10 0 q1 -12 1 -22 Z" fill="#F2C39A" />
          <path d="M10 92 q1 12 1 22 l-10 0 q-1 -12 -1 -22 Z" fill="#E8B48C" />
        </>
      ) : (
        <>
          <path d="M-12 72 q-3 26 -2 46 l13 0 q1 -24 2 -46 Z" fill={trousers} />
          <path d="M12 72 q3 26 2 46 l-13 0 q-1 -24 -2 -46 Z" fill={trousersDark} />
          {/* turn-ups, like the reference */}
          <path d="M-14 110 h13 v6 h-13 Z" fill="#6C8FC0" />
          <path d="M1 110 h13 v6 h-13 Z" fill="#5A7BAC" />
        </>
      )}
      <Sneaker x={-8} y={116} colour={shoe} />
      <Sneaker x={8} y={116} flip colour={shoe} />

      {/* body — soft and rounded */}
      <path d="M-20 34 q-4 12 -3 26 q1 14 3 20 q10 5 20 5 q10 0 20 -5 q2 -6 3 -20 q1 -14 -3 -26 q-8 -7 -20 -7 q-12 0 -20 7 Z" fill={shirt} />
      <path d="M6 28 q9 2 14 6 q4 12 3 26 q-1 14 -3 20 q-8 4 -16 5 Z" fill={shirtDark} opacity=".45" />
      <path d="M-16 34 q7 -5 16 -5 q9 0 16 5 q1 4 1 6 q-8 -5 -17 -5 q-9 0 -17 5 Z" fill="#fff" opacity=".2" />

      {!dress && !long && (
        <>
          {/* button placket and pocket, as on the reference shirt */}
          <path d="M0 30 L0 82" stroke={shirtDark} strokeWidth="1.6" opacity=".7" />
          {[44, 56, 68].map((cy) => <circle key={cy} cx="0" cy={cy} r="1.7" fill="#fff" opacity=".9" />)}
          <rect x="-16" y="44" width="10" height="9" rx="1.6" fill={shirtDark} opacity=".35" />
          <path d="M-22 34 q6 4 8 10" stroke={shirtDark} strokeWidth="1.6" fill="none" opacity=".5" />
          <path d="M22 34 q-6 4 -8 10" stroke={shirtDark} strokeWidth="1.6" fill="none" opacity=".5" />
        </>
      )}

      {/* arms */}
      <g opacity={graduated ? 0 : 1} style={KIT_FADE}>
        <path d={armsUp ? 'M-19 38 q-16 -10 -21 -26' : 'M-19 40 q-12 14 -14 30'}
          stroke={shirt} strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d={armsUp ? 'M19 38 q16 -10 21 -26' : 'M19 40 q12 14 14 30'}
          stroke={shirt} strokeWidth="12" fill="none" strokeLinecap="round" />
        {/* forearms in skin, so the sleeve reads as short */}
        <path d={armsUp ? 'M-36 0 q-3 -6 -4 -12' : 'M-32 58 q-1 7 -1 12'}
          stroke="#F2C39A" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d={armsUp ? 'M36 0 q3 -6 4 -12' : 'M32 58 q1 7 1 12'}
          stroke="#F2C39A" strokeWidth="10" fill="none" strokeLinecap="round" />
        <circle cx={armsUp ? -40 : -33} cy={armsUp ? -14 : 72} r="6.4" fill="url(#skin3d)" />
        <circle cx={armsUp ? 40 : 33} cy={armsUp ? -14 : 72} r="6.4" fill="url(#skin3d)" />
      </g>

      <g opacity={graduated ? 1 : 0} style={KIT_FADE}><GraduationGown /></g>

      {/* neck */}
      <path d="M-6 14 h12 v14 q-6 4 -12 0 Z" fill="#E8B48C" />
      <g transform="translate(0 -6)"><Face mood={mood} long={long} /></g>
      <Prop show={graduated} delay={.35}><Mortarboard /></Prop>
    </g>
  );
}

function Child({ x = 0, mood = 'neutral', shirt = '#59C08A', shirtDark = '#3E9A6B', long = false, graduated = false }) {
  return (
    <g transform={`translate(${x} 46) scale(.62)`}>
      <ellipse cx="0" cy="128" rx="32" ry="7" fill="url(#contact)" />
      <path d="M-11 74 q-3 24 -2 44 l12 0 q1 -22 2 -44 Z" fill={long ? '#F2842B' : '#4A6FA5'} />
      <path d="M11 74 q3 24 2 44 l-12 0 q-1 -22 -2 -44 Z" fill={long ? '#CC6A16' : '#3A5883'} />
      <Sneaker x={-7} y={116} colour={long ? '#F05A5A' : '#E9EDF3'} />
      <Sneaker x={7} y={116} flip colour={long ? '#F05A5A' : '#E9EDF3'} />
      <path d="M-19 34 q-4 12 -3 26 q1 14 3 20 q9 5 19 5 q10 0 19 -5 q2 -6 3 -20 q1 -14 -3 -26 q-8 -7 -19 -7 q-11 0 -19 7 Z" fill={shirt} />
      <path d="M6 28 q9 2 13 6 q4 12 3 26 q-1 14 -3 20 q-7 4 -15 5 Z" fill={shirtDark} opacity=".42" />
      <g opacity={graduated ? 0 : 1} style={KIT_FADE}>
        <path d="M-18 40 q-11 14 -13 28" stroke={shirt} strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M18 40 q11 14 13 28" stroke={shirt} strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M-30 60 q-1 6 -1 10" stroke="#F2C39A" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M30 60 q1 6 1 10" stroke="#F2C39A" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="-31" cy="72" r="5.8" fill="url(#skin3d)" />
        <circle cx="31" cy="72" r="5.8" fill="url(#skin3d)" />
      </g>
      <g opacity={graduated ? 1 : 0} style={KIT_FADE}><GraduationGown /></g>
      <path d="M-6 14 h12 v14 q-6 4 -12 0 Z" fill="#E8B48C" />
      <g transform="translate(0 -6)"><Face mood={mood} long={long} /></g>
      <Prop show={graduated} delay={.35}><Mortarboard /></Prop>
    </g>
  );
}

/* ---------- the things they are saving for ---------- */

export function Prop({ show, children, delay = 0, slideFrom = 0, glide = 1.4, fade = 1.1 }) {
  const hidden = slideFrom ? `translateX(${slideFrom}px) scale(.96)` : 'translateY(14px) scale(.94)';
  return (
    <g
      className="scene-prop"
      style={{
        opacity: show ? 1 : 0,
        transform: show ? 'translate(0,0) scale(1)' : hidden,
        transition: `opacity ${fade}s ease ${delay}s, transform ${glide}s cubic-bezier(.22,1,.36,1) ${delay}s`,
        transformOrigin: 'center bottom',
      }}
    >
      {children}
    </g>
  );
}

/** A sedan in profile: curved roofline, greenhouse, alloys, reflections. */
export function Car({ scale = 1, headlights = false, wheels = true }) {
  const wheel = (cx) => (
    <g className={wheels ? 'scene-wheel' : undefined} style={{ transformOrigin: `${cx}px 61px` }}>
      <circle cx={cx} cy="61" r="13.5" fill="#181F2E" />
      <circle cx={cx} cy="61" r="7.6" fill="url(#alloy)" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <rect key={deg} x={cx - 0.9} y="54" width="1.8" height="14" rx=".9" fill="#8894A6" transform={`rotate(${deg} ${cx} 61)`} />
      ))}
      <circle cx={cx} cy="61" r="2.2" fill="#E2E8F0" />
    </g>
  );

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx="60" cy="70" rx="66" ry="7.5" fill="url(#contact)" />

      <path d="M2 52 C2 42 6 37 14 35 L28 32 C36 22 46 16 60 15 C74 14 86 18 96 27 L110 31 C116 33 118 38 118 46 L118 56 C118 60 115 62 111 62 L9 62 C5 62 2 59 2 55 Z"
        fill="url(#paint)" />
      <path d="M8 44 C30 39 90 39 114 45 L114 49 C90 43 30 43 8 48 Z" fill="#fff" opacity=".3" />
      <path d="M2 56 L118 56 L118 58 C118 60 115 62 111 62 L9 62 C5 62 2 59 2 56 Z" fill="#8A5709" opacity=".55" />

      <path d="M32 32 C39 24 47 19 58 18 L58 33 Z" fill="url(#windshield)" />
      <path d="M62 18 C72 18 82 22 90 29 L62 33 Z" fill="url(#windshield)" />
      <path d="M34 31 C40 25 47 21 55 20 L55 24 C48 25 41 28 37 32 Z" fill="#fff" opacity=".45" />
      <path d="M58 18 L58 33 M62 18 L62 33" stroke="#8A5709" strokeWidth="1.4" opacity=".6" />

      <path d="M58 33 L58 56" stroke="#A96C0D" strokeWidth="1.2" opacity=".6" />
      <path d="M30 36 L30 56" stroke="#A96C0D" strokeWidth="1" opacity=".4" />
      <rect x="46" y="41" width="9" height="2.6" rx="1.3" fill="#8A5709" opacity=".65" />
      <rect x="70" y="41" width="9" height="2.6" rx="1.3" fill="#8A5709" opacity=".65" />

      <path d="M112 38 q7 3 6 9 l-8 0 Z" fill="#FFF6D8" />
      {headlights && <ellipse cx="132" cy="45" rx="42" ry="15" fill="url(#headlamp)" />}
      <path d="M6 39 q-5 3 -4 8 l7 0 Z" fill="#F87171" />

      {wheel(32)}
      {wheel(92)}
      <path d="M18.5 61 a13.5 13.5 0 0 1 27 0" fill="none" stroke="#A96C0D" strokeWidth="2" opacity=".5" />
      <path d="M78.5 61 a13.5 13.5 0 0 1 27 0" fill="none" stroke="#A96C0D" strokeWidth="2" opacity=".5" />
    </g>
  );
}

/**
 * A ten-wheel lorry in profile: five axles' worth of wheels (one front
 * pair, two tandem pairs at the rear on each side reads as ten), a high
 * cargo box and a heavy bumper. Drawn deliberately larger and colder
 * than the family car so it reads as mass bearing down.
 */
export function Lorry({ headlights = true }) {
  const wheel = (cx, r = 21) => (
    <g key={cx}>
      <circle cx={cx} cy="150" r={r} fill="#151A22" />
      <circle cx={cx} cy="150" r={r * 0.94} fill="#1D242E" />
      <circle cx={cx} cy="150" r={r * 0.5} fill="url(#alloy)" />
      {[0, 45, 90, 135].map((deg) => (
        <rect key={deg} x={cx - 1} y={150 - r * 0.46} width="2" height={r * 0.92} rx="1"
          fill="#7C8899" transform={`rotate(${deg} ${cx} 150)`} />
      ))}
      <circle cx={cx} cy="150" r={r * 0.16} fill="#D7DEE8" />
    </g>
  );

  return (
    <g>
      <ellipse cx="150" cy="172" rx="180" ry="13" fill="url(#contact)" />

      {/* cargo box */}
      <path d="M96 12 L292 12 L292 132 L96 132 Z" fill="url(#lorry-box)" />
      <path d="M96 12 L292 12 L292 26 L96 26 Z" fill="#F2F5F9" opacity=".7" />
      {[130, 164, 198, 232, 266].map((x) => (
        <path key={x} d={`M${x} 16 L${x} 128`} stroke="#93A0B2" strokeWidth="1.6" opacity=".55" />
      ))}
      <path d="M96 118 L292 118 L292 132 L96 132 Z" fill="#8D99AA" />

      {/* cab */}
      <path d="M8 44 C8 30 16 22 30 22 L92 22 L92 132 L14 132 C10 132 8 128 8 122 Z" fill="url(#lorry-body)" />
      <path d="M22 34 L84 34 L84 74 L16 74 C16 56 18 42 22 34 Z" fill="url(#windshield)" />
      <path d="M24 36 L54 36 L36 70 L18 70 Z" fill="#fff" opacity=".28" />
      <path d="M8 96 L92 96" stroke="#1B222C" strokeWidth="2" opacity=".5" />

      {/* bumper and grille */}
      <path d="M2 108 L20 108 L20 134 L2 134 Z" fill="#2A323F" />
      {[80, 88, 96].map((y) => <path key={y} d={`M10 ${y} L34 ${y}`} stroke="#5A6675" strokeWidth="3" />)}
      <path d="M0 126 L96 126 L96 140 L0 140 Z" fill="#39424F" />

      {/* lamps */}
      <rect x="4" y="100" width="16" height="11" rx="3" fill="#FFF6D2" />
      <rect x="4" y="86" width="10" height="8" rx="2" fill="#F5A524" opacity=".9" />
      {headlights && (
        <>
          <ellipse cx="-96" cy="106" rx="150" ry="52" fill="url(#beam)" />
          <ellipse cx="-40" cy="106" rx="66" ry="26" fill="#FFFBE8" opacity=".28" />
        </>
      )}

      {/* stack and mirrors */}
      <path d="M88 8 L96 8 L96 46 L88 46 Z" fill="#4A5668" />
      <path d="M12 26 L12 8 L20 8 L20 26" stroke="#39424F" strokeWidth="3" fill="none" />

      {/* ten wheels: one front pair, two tandem pairs each side */}
      {wheel(52)}
      {wheel(206)}
      {wheel(256)}
      <path d="M31 150 a21 21 0 0 1 42 0" fill="none" stroke="#2A323F" strokeWidth="4" />
      <path d="M185 150 a21 21 0 0 1 42 0" fill="none" stroke="#2A323F" strokeWidth="4" />
      <path d="M235 150 a21 21 0 0 1 42 0" fill="none" stroke="#2A323F" strokeWidth="4" />
    </g>
  );
}

export function House({ show }) {
  return (
    <Prop show={show}>
      <g transform="translate(-58 -18)">
        <ellipse cx="62" cy="150" rx="86" ry="10" fill="url(#contact)" />
        <path d="M14 56 L14 148 L110 148 L110 56 Z" fill="url(#wall)" />
        <path d="M86 56 L110 56 L110 148 L86 148 Z" fill="#C9D5E8" opacity=".5" />
        <path d="M0 60 L62 12 L124 60 L116 67 L62 24 L8 67 Z" fill="url(#roof)" />
        <path d="M62 12 L124 60 L116 67 L62 24 Z" fill="#4C1D95" opacity=".45" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${10 + i * 4} ${63 - i * 5} L62 ${21 - i * 5} L${114 - i * 4} ${63 - i * 5}`}
            stroke="#EDE9FE" strokeWidth="1" fill="none" opacity=".22" />
        ))}
        <path d="M92 30 L104 30 L104 44 L92 35 Z" fill="#6D28D9" />
        <rect x="48" y="104" width="28" height="44" rx="2" fill="#5B21B6" />
        <rect x="52" y="108" width="20" height="17" rx="1.5" fill="#7C3AED" opacity=".55" />
        <circle cx="70" cy="128" r="1.9" fill="#FDE68A" />
        <rect x="43" y="146" width="38" height="5" rx="2" fill="#D3DCEC" />
        {[[22, 72], [82, 72], [22, 110]].map(([wx, wy], i) => (
          <g key={i}>
            <rect x={wx} y={wy} width="24" height="22" rx="2" fill="url(#glass)" stroke="#fff" strokeWidth="2.4" />
            <path d={`M${wx + 2} ${wy + 20} L${wx + 20} ${wy + 2}`} stroke="#fff" strokeWidth="2.4" opacity=".5" />
            <path d={`M${wx + 12} ${wy} L${wx + 12} ${wy + 22}`} stroke="#fff" strokeWidth="1.6" opacity=".85" />
          </g>
        ))}
        <path d="M4 148 q12 -14 24 0 Z" fill="#7FB98A" />
        <circle cx="120" cy="134" r="14" fill="#77B383" />
        <rect x="118" y="134" width="4" height="15" fill="#8B6A4A" />
      </g>
    </Prop>
  );
}

/* ---------- background ---------- */

function Birds() {
  const bird = (k) => (
    <path key={k} d="M0 0 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#54658A" strokeWidth="1.7" strokeLinecap="round" />
  );
  return (
    <g className="scene-birds" opacity=".6">
      <g transform="translate(-140 -246) scale(.9)">{bird(1)}</g>
      <g transform="translate(-104 -230) scale(.72)">{bird(2)}</g>
      <g transform="translate(-118 -212) scale(.6)">{bird(3)}</g>
    </g>
  );
}

function Tree({ x, y, s: sc = 1, dark }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} className="scene-tree">
      <path d="M-3.5 0 C-3 -14 -4 -24 -2.5 -36 L2.5 -36 C4 -24 3 -14 3.5 0 Z" fill="#7A5B3E" />
      <path d="M-2 -22 L-9 -30" stroke="#7A5B3E" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M2 -26 L9 -33" stroke="#7A5B3E" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="-46" r="21" fill={dark ? '#25392C' : '#6DAE7C'} />
      <circle cx="-14" cy="-37" r="14" fill={dark ? '#203226' : '#5F9E6F'} />
      <circle cx="14" cy="-38" r="15" fill={dark ? '#2B4433' : '#79BC88'} />
      <circle cx="-2" cy="-58" r="13" fill={dark ? '#2F4B37' : '#86C795'} />
      <circle cx="9" cy="-52" r="9" fill={dark ? '#345239' : '#93D2A0'} opacity=".85" />
    </g>
  );
}

function Rain({ on }) {
  if (!on) return null;
  const drops = Array.from({ length: 52 }, (_, i) => ({
    x: -420 + (i * 33) % 840,
    d: (i % 8) * 0.24,
    l: 12 + (i % 4) * 7,
  }));
  return (
    <g className="scene-rain" opacity=".45">
      {drops.map((r, i) => (
        <line key={i} x1={r.x} y1="-260" x2={r.x - 6} y2={-260 + r.l}
          stroke="#8FA2C4" strokeWidth="1.3" strokeLinecap="round"
          style={{ animationDelay: `${r.d}s` }} />
      ))}
    </g>
  );
}

/* Small things that move on their own, so the frame is never still even
   while the story pauses: grass in the wind, a butterfly over the garden
   and a kite when there are children in the household. */
function Foreground({ dark, kids }) {
  const tufts = [-330, -268, -196, -128, -52, 36, 128, 214, 296, 358];
  return (
    <g opacity={dark ? .35 : 1} style={{ transition: 'opacity 1.8s ease' }}>
      {tufts.map((x, i) => (
        <g key={x} className="scene-grass" style={{ animationDelay: `${(i % 5) * -0.9}s` }}>
          <path d={`M${x} 142 q-4 -13 -9 -19`} stroke={dark ? '#28402F' : '#5E9C6D'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d={`M${x + 5} 142 q1 -15 4 -22`} stroke={dark ? '#2E4936' : '#6BAE7B'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d={`M${x + 11} 142 q5 -12 11 -17`} stroke={dark ? '#28402F' : '#5E9C6D'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ))}

      <g className="scene-butterfly" opacity={dark ? 0 : .9} style={{ transition: 'opacity 1.4s ease' }}>
        <g className="scene-wing-l"><ellipse cx="-4" cy="0" rx="5.5" ry="4" fill="#F5A623" /></g>
        <g className="scene-wing-r"><ellipse cx="4" cy="0" rx="5.5" ry="4" fill="#F2C14E" /></g>
        <ellipse cx="0" cy="0" rx="1.4" ry="4" fill="#5A4326" />
      </g>

      {kids > 0 && (
        <g className="scene-kite" opacity={dark ? 0 : .85} style={{ transition: 'opacity 1.4s ease' }}>
          <path d="M0 -168 L15 -148 L0 -122 L-15 -148 Z" fill="#EF6F6C" />
          <path d="M0 -168 L0 -122 M-15 -148 L15 -148" stroke="#B94E4B" strokeWidth="1.4" />
          <path d="M0 -122 q9 14 -4 26 q-11 12 1 26" stroke="#EDF3FC" strokeWidth="1.4" fill="none" opacity=".55" />
        </g>
      )}
    </g>
  );
}

function Backdrop({ dark, drift, progress = 0.5 }) {
  /* The sun tracks the plan: low in the east at the first year, high and
     to the west by the last. It is the one piece of the frame that says
     "time is passing" without a caption. */
  const p = Math.min(1, Math.max(0, progress));
  const sunX = -320 + p * 650;
  const sunY = -168 - Math.sin(p * Math.PI) * 74;
  return (
    <g style={{ transform: `translateX(${drift * -0.25}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
      <rect x="-900" y="-420" width="1800" height="900" fill={dark ? 'url(#sky-dusk)' : 'url(#sky-day)'} style={{ transition: 'all 1.8s ease' }} />

      <g
        opacity={dark ? 0 : 1}
        style={{ transform: `translate(${sunX}px, ${sunY}px)`, transition: 'opacity 1.8s ease, transform 2.2s cubic-bezier(.33,1,.68,1)' }}
      >
        <circle cx="0" cy="0" r="155" fill="url(#sun)" />
        <g className="scene-rays">
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="-2" y="-102" width="4" height="32" rx="2" fill="#FDE68A" opacity=".3"
              transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle cx="0" cy="0" r="33" fill="#FFFDF0" opacity=".95" />
      </g>

      <g opacity={dark ? .75 : 0} style={{ transition: 'opacity 2.2s ease' }}>
        {[[-380, -300], [-210, -350], [-60, -270], [120, -330], [280, -290], [430, -350], [-500, -230], [520, -240], [200, -390], [-300, -390]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.1 : 1.3} fill="#DCE4F2" />
        ))}
      </g>

      <Birds />

      <g opacity={dark ? .1 : .95} style={{ transition: 'opacity 1.8s ease' }}>
        <g className="scene-cloud a" transform="translate(-420 -250)">
          <ellipse cx="0" cy="0" rx="54" ry="20" fill="#fff" />
          <ellipse cx="38" cy="6" rx="38" ry="15" fill="#fff" />
          <ellipse cx="-34" cy="7" rx="32" ry="13" fill="#fff" />
          <ellipse cx="4" cy="-8" rx="26" ry="14" fill="#fff" />
        </g>
        <g className="scene-cloud b" transform="translate(360 -300) scale(.75)">
          <ellipse cx="0" cy="0" rx="52" ry="20" fill="#fff" />
          <ellipse cx="40" cy="6" rx="36" ry="14" fill="#fff" />
          <ellipse cx="-2" cy="-9" rx="24" ry="13" fill="#fff" />
        </g>
        <g className="scene-cloud c" transform="translate(60 -196) scale(.55)">
          <ellipse cx="0" cy="0" rx="48" ry="18" fill="#fff" />
          <ellipse cx="34" cy="5" rx="32" ry="13" fill="#fff" />
        </g>
      </g>
    </g>
  );
}

function Hills({ drift }) {
  return (
    <>
      <g style={{ transform: `translateX(${drift * -0.5}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
        <path d="M-900 130 Q-620 10 -360 96 Q-120 172 120 84 Q380 -12 640 96 Q820 168 900 120 L900 480 L-900 480 Z" fill="url(#hill-far)" />
      </g>
      <g style={{ transform: `translateX(${drift * -0.8}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
        <path d="M-900 190 Q-600 96 -300 168 Q-40 232 260 156 Q560 76 900 176 L900 480 L-900 480 Z" fill="url(#hill-mid)" />
      </g>
    </>
  );
}

/* ============================================================
   The life being built
   ============================================================ */

export default function CinematicScene({
  mood = 'neutral',
  household = {},
  /* What the client is saving for, drawn by the caller and dropped in on
     the ground plane behind the family. The scene owns the world; the film
     owns which dreams have arrived in it. */
  stage = null,
  /* Which of them are in cap and gown. "My higher studies" belongs to the
     client, so the lead figure wears it; the children's education puts it
     on the children. Nothing is stood beside them — they put it on. */
  graduated = {},
  drift = 0,
  dark = false,
  breathing = true,
  accident = false,
  progress = 0.5,
}) {
  const { couple = false, children = 0, leadIsFemale = false } = household;
  const kids = Math.min(Number(children) || 0, 3);
  const spread = couple ? 52 : 0;
  const kidStart = spread + 48;

  return (
    <svg className="scene-svg" viewBox="-366 -232 732 378" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <SceneDefs />
      <Backdrop dark={dark} drift={drift} progress={progress} />
      <Hills drift={drift} />

      <g style={{ transform: `translateX(${drift * -1}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
        <path d="M-900 200 Q0 168 900 200 L900 480 L-900 480 Z" fill="url(#ground)" opacity={dark ? .2 : 1} style={{ transition: 'opacity 1.8s ease' }} />

        <Tree x={-398} y={130} s={1} dark={dark} />
        <Tree x={330} y={134} s={.85} dark={dark} />
        <Tree x={92} y={126} s={.55} dark={dark} />

        <Foreground dark={dark} kids={kids} />
      </g>

      {/* What they are saving for stands still, like the family does. The
          sky, hills and ground slide under the camera push; a house that
          drifted away from the people living in it would not.

          It takes the light of the scene with it. Left at full brightness
          once the sky turns, the dreams read as stickers pasted over a
          night, which is the one thing this act cannot look like. */}
      <g
        transform="translate(0 8)"
        opacity={dark ? .3 : 1}
        style={{ transition: 'opacity 1.8s ease' }}
      >
        {stage}
      </g>

      <Rain on={dark} />

      {/* The collision, staged on a road in front of the family: their own
          car enters from the left, the lorry closes from the right, and
          they meet head-on in the middle of the frame. Only the vehicles
          are involved — no person is ever shown being struck. */}
      {accident && (
        <g className="accident-stage">
          {/* the road they are both on */}
          <g className="accident-road">
            <path d="M-460 118 L460 118 L520 196 L-520 196 Z" fill="url(#asphalt)" />
            <path d="M-460 118 L460 118" stroke="#5D6875" strokeWidth="2" opacity=".7" />
            {[-360, -200, -40, 120, 280].map((x) => (
              <path key={x} d={`M${x} 156 l46 0`} stroke="#E8EDF5" strokeWidth="5" opacity=".5" strokeLinecap="round" />
            ))}
          </g>

          {/* their car, coming from the left */}
          <g className="accident-car-in">
            <g transform="translate(0 84) scale(.86)"><Car headlights /></g>
            <g className="speed-lines" opacity=".5">
              {[104, 122, 140].map((y, i) => (
                <path key={y} d={`M${-70 - i * 26} ${y} l${-52 - i * 14} 0`} stroke="#F3F7FF" strokeWidth="2.4" strokeLinecap="round" />
              ))}
            </g>
          </g>

          {/* the lorry, closing from the right */}
          <g className="accident-lorry">
            <g transform="translate(0 -6) scale(.86)"><Lorry /></g>
            <g className="speed-lines" opacity=".45">
              {[70, 96, 122].map((y, i) => (
                <path key={y} d={`M${300 + i * 24} ${y} l${56 + i * 16} 0`} stroke="#DDE5F2" strokeWidth="2.6" strokeLinecap="round" />
              ))}
            </g>
          </g>

          {/* the tyres letting go, a beat before they meet */}
          <g className="accident-skid" opacity=".55">
            <path d="M-104 168 L-24 158" stroke="#1C2331" strokeWidth="6" strokeLinecap="round" />
            <path d="M-104 182 L-24 172" stroke="#1C2331" strokeWidth="6" strokeLinecap="round" />
            <path d="M152 160 L64 152" stroke="#1C2331" strokeWidth="7" strokeLinecap="round" />
            <path d="M152 178 L64 170" stroke="#1C2331" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* the moment of contact */}
          <g className="accident-burst">
            <circle cx="20" cy="132" r="86" fill="url(#burst)" />
            {[[-64,-46],[-30,-72],[10,-84],[52,-70],[84,-42],[-78,-8],[96,-6],[-56,26],[74,30],[16,42],[-20,-96],[46,-98]].map(([dx, dy], i) => (
              <rect key={i} x={20 + dx} y={132 + dy} width={i % 3 === 0 ? 7 : 4.5} height={i % 3 === 0 ? 5 : 3.5}
                rx="1" fill={i % 2 ? '#D8E2F0' : '#F2A93B'} transform={`rotate(${i * 37} ${20 + dx} ${132 + dy})`} />
            ))}
            {/* windscreen glass, thrown further and lighter than the panels */}
            {[[-108,-70],[-52,-116],[24,-128],[96,-104],[132,-58],[-132,-14],[146,20],[-88,54],[112,62]].map(([dx, dy], i) => (
              <path key={`g${i}`} d={`M${20 + dx} ${132 + dy} l4 -3 l3 5 z`} fill="#BFE0F5" opacity=".85" />
            ))}
          </g>

          {/* what is left of it hanging in the air afterwards */}
          <g className="accident-smoke">
            {[[-26, 0.0], [10, 0.5], [44, 1.0]].map(([dx, delay], i) => (
              <circle key={i} cx={20 + dx} cy="120" r={26 + i * 7} fill="url(#smoke)"
                style={{ animationDelay: `${delay}s` }} />
            ))}
          </g>
        </g>
      )}

      <g transform="translate(-250 8)">
        <g className={breathing ? 'scene-cast breathe' : 'scene-cast'}>
          <Person
            x={-spread} mood={mood} long={leadIsFemale} dress={leadIsFemale}
            graduated={!!graduated.lead}
            shirt={leadIsFemale ? '#59C08A' : '#5AA9E6'}
            shirtDark={leadIsFemale ? '#3E9A6B' : '#3E86C4'}
          />
          {couple && (
            <Person
              x={spread} mood={mood} long={!leadIsFemale} dress={!leadIsFemale} scale={.97}
              shirt={leadIsFemale ? '#5AA9E6' : '#59C08A'}
              shirtDark={leadIsFemale ? '#3E86C4' : '#3E9A6B'}
            />
          )}
          {Array.from({ length: kids }).map((_, i) => (
            <Child
              key={i} x={kidStart + i * 44} mood={mood} long={i % 2 === 1}
              graduated={!!graduated.children}
              shirt={['#F59E0B', '#10B981', '#06B6D4'][i % 3]}
              shirtDark={['#C2740B', '#0B7A4E', '#0891B2'][i % 3]}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

/* ============================================================
   The welcome scene
   ------------------------------------------------------------
   A life that worked, at golden hour: the house behind, the car
   on the drive, the family standing in front of it. It carries
   no client data — it is the same picture for everyone, and it
   exists to say what the product is about before a single
   question is asked.
   ============================================================ */

export function SuccessScene() {
  return (
    <svg className="scene-svg" viewBox="-420 -250 840 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <SceneDefs />

      <rect x="-900" y="-460" width="1800" height="980" fill="url(#sky-golden)" />

      {/* the low sun doing all the work */}
      <circle cx="150" cy="26" r="230" fill="url(#sun-golden)" />
      <circle cx="150" cy="26" r="46" fill="#FFF1CE" opacity=".92" />

      <g opacity=".5">
        {[[-330,-190],[-210,-150],[-90,-206],[60,-168],[220,-198],[330,-140],[-380,-118],[380,-96]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.9 : 1.2} fill="#E7EDFA" />
        ))}
      </g>

      <g className="scene-cloud a" transform="translate(-330 -150)" opacity=".5">
        <ellipse cx="0" cy="0" rx="76" ry="17" fill="#F6C9A4" />
        <ellipse cx="52" cy="7" rx="48" ry="12" fill="#F3BE94" />
      </g>
      <g className="scene-cloud b" transform="translate(250 -184) scale(.8)" opacity=".42">
        <ellipse cx="0" cy="0" rx="70" ry="15" fill="#F6C9A4" />
      </g>

      {/* hills, then the ground they all stand on */}
      <path d="M-900 66 Q-560 -24 -230 46 Q60 108 340 24 Q620 -46 900 48 L900 520 L-900 520 Z" fill="url(#hill-golden)" />
      <path d="M-900 116 Q0 78 900 116 L900 520 L-900 520 Z" fill="url(#ground-golden)" />

      {/* the sun laid across the ground */}
      <ellipse cx="150" cy="128" rx="330" ry="30" fill="#FFC57E" opacity=".18" />

      <g transform="translate(78 -34) scale(1.02)"><House show /></g>
      <g transform="translate(-352 -46) scale(.7)"><Tree x={0} y={0} s={1.5} /></g>
      <g transform="translate(352 -22) scale(.56)"><Tree x={0} y={0} s={1.5} /></g>
      <g transform="translate(238 46) scale(.72)"><Car /></g>

      {/* the family, lit from behind */}
      <g transform="translate(126 26) scale(.74)">
        <g className="scene-cast breathe">
          <Person x={-52} mood="happy" />
          <Person x={16} mood="happy" long dress scale={.97} />
          <Child x={80} mood="happy" shirt="#F59E0B" shirtDark="#C2740B" />
        </g>
      </g>

      {/* a warm haze over the whole frame */}
      <rect x="-900" y="-460" width="1800" height="980" fill="#FFB870" opacity=".07" />
    </svg>
  );
}

/* ============================================================
   The hospital
   ============================================================ */

export function HospitalScene({ flatline = false, household = {} }) {
  const { couple = false, children = 0 } = household;
  const kids = Math.min(Number(children) || 0, 2);

  return (
    <svg className="scene-svg" viewBox="-366 -232 732 378" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <SceneDefs />

      <rect x="-900" y="-420" width="1800" height="900" fill="url(#ward)" />
      <rect x="-900" y="120" width="1800" height="360" fill="#0E1826" />
      <path d="M-900 120 L900 120" stroke="#1E2C42" strokeWidth="2" />

      {/* window onto the night */}
      <g opacity=".55">
        <rect x="-370" y="-170" width="150" height="120" rx="6" fill="#101B2E" stroke="#22314A" strokeWidth="3" />
        <path d="M-295 -170 L-295 -50 M-370 -110 L-220 -110" stroke="#22314A" strokeWidth="3" />
        {[[-340, -140], [-260, -130], [-310, -80], [-245, -70]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.5" fill="#93A6C6" />
        ))}
      </g>

      {/* pool of light over the bed */}
      <ellipse cx="20" cy="30" rx="330" ry="180" fill="#5B7CA8" opacity=".13" />

      {/* drip stand */}
      <g transform="translate(-170 -110)">
        <rect x="-2" y="0" width="4" height="230" rx="2" fill="url(#steel)" />
        <path d="M-22 230 L22 230" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        <path d="M-14 0 L14 0" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        <path d="M8 4 h26 a4 4 0 0 1 4 4 v46 a4 4 0 0 1 -4 4 h-26 Z" fill="#DCE9F7" opacity=".9" />
        <path d="M8 30 h34 v24 a4 4 0 0 1 -4 4 h-26 a4 4 0 0 1 -4 -4 Z" fill="#8FD1F0" opacity=".85" />
        <path d="M25 58 q6 40 -14 70 q-18 26 -10 52" stroke="#9FB4CE" strokeWidth="2" fill="none" />
        <circle className="drip" cx="25" cy="66" r="2.4" fill="#8FD1F0" />
      </g>

      {/* bed */}
      <g transform="translate(-60 -6)">
        <ellipse cx="120" cy="152" rx="205" ry="13" fill="#000" opacity=".35" />
        <rect x="-70" y="-10" width="10" height="120" rx="5" fill="url(#steel)" />
        <rect x="-70" y="-10" width="70" height="8" rx="4" fill="url(#steel)" />
        <rect x="-64" y="60" width="330" height="16" rx="6" fill="url(#steel)" />
        <rect x="-52" y="76" width="8" height="66" rx="4" fill="#7C8899" />
        <rect x="242" y="76" width="8" height="66" rx="4" fill="#7C8899" />
        <circle cx="-48" cy="146" r="7" fill="#334155" />
        <circle cx="246" cy="146" r="7" fill="#334155" />

        <path d="M-60 60 L262 60 L262 40 Q150 24 40 34 Q-20 40 -60 46 Z" fill="url(#sheet)" />
        <path d="M40 34 Q150 24 262 40 L262 48 Q150 32 40 42 Z" fill="#B7C6DA" opacity=".7" />
        <path d="M96 30 q26 -8 54 -4" stroke="#AEBFD4" strokeWidth="2" fill="none" opacity=".8" />
        <path d="M150 40 q40 -6 78 2" stroke="#AEBFD4" strokeWidth="2" fill="none" opacity=".6" />

        <path d="M-52 44 q28 -22 62 -10 q10 4 6 14 q-34 10 -68 6 Z" fill="#EEF3FA" />
        <g transform="translate(4 24) rotate(-74)">
          <Face mood="sad" long={false} eyesClosed />
        </g>
        <path d="M18 16 q16 6 14 22" stroke="#CBD5E1" strokeWidth="2" fill="none" opacity=".8" />
        <path d="M46 46 q34 -6 64 -2" stroke={SKIN.mid} strokeWidth="11" fill="none" strokeLinecap="round" />
        <rect x="100" y="38" width="12" height="8" rx="2" fill="#E2E8F0" />
      </g>

      {/* monitor */}
      <g transform="translate(120 -186)">
        <rect x="0" y="0" width="184" height="120" rx="10" fill="#0B1524" stroke="#25344C" strokeWidth="3" />
        <rect x="10" y="10" width="164" height="78" rx="6" fill="#061019" />
        <path
          className={flatline ? 'ecg flat' : 'ecg'}
          d={flatline
            ? 'M12 49 L172 49'
            : 'M12 49 L44 49 L52 27 L60 71 L68 49 L92 49 L100 41 L108 57 L116 49 L172 49'}
          stroke={flatline ? '#F87171' : '#34D399'} strokeWidth="2.6" fill="none"
          strokeLinecap="round" strokeLinejoin="round"
        />
        <circle cx="160" cy="100" r="4" fill={flatline ? '#F87171' : '#34D399'} className={flatline ? '' : 'pulse-dot'} />
        <rect x="14" y="94" width="40" height="6" rx="3" fill="#1E3350" />
        <rect x="60" y="94" width="26" height="6" rx="3" fill="#1E3350" />
        <rect x="88" y="120" width="8" height="46" fill="#1B2738" />
      </g>

      {/* family at the foot of the bed */}
      <g transform="translate(276 40) scale(.6)" opacity=".92">
        <Person x={0} mood="sad" shirt="#2F3E5C" shirtDark="#26324A" long={!couple} />
        {couple && <Person x={58} mood="sad" shirt="#4A3550" shirtDark="#3A2940" long dress scale={.97} />}
        {Array.from({ length: kids }).map((_, i) => (
          <Child key={i} x={112 + i * 44} mood="sad" shirt="#3B4A66" shirtDark="#2E3A50" long={i % 2 === 1} />
        ))}
      </g>
    </svg>
  );
}
