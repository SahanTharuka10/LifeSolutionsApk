import React from 'react';
import { Face, Person, Child } from './Cast';

/* ============================================================
   THE SCENE
   ------------------------------------------------------------
   Two illustrated worlds the film moves between:

     CinematicScene — the life being built. Sky, hills, ground, the
                      client's own household, and the things they
                      are saving for arriving one by one.
     CrashScene     — two cars on an empty road, above the timeline.
     HospitalScene  — outside the theatre: trolley, family, empty wallet.

   Everything is SVG. Depth comes from layers that drift at
   different rates under the camera push, and volume comes from
   gradient shading rather than flat fills, so it reads closer to
   an illustration than to a cartoon.
   ============================================================ */

const SKIN = { hi: '#F3C9A4', mid: '#E0A87A', low: '#C48456', line: '#A86B45' };
const HAIR = { dark: '#140C0A', mid: '#2A1812', hi: '#4A3228' };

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
      <linearGradient id="paint-steel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9BB0C8" />
        <stop offset="30%" stopColor="#5B6E86" />
        <stop offset="62%" stopColor="#3A4A5C" />
        <stop offset="100%" stopColor="#243040" />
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

      {/* figures are shaded from the upper left so a face reads as a
          head, not a flat disc */}
      <radialGradient id="skin3d" cx="36%" cy="28%">
        <stop offset="0%" stopColor="#FFE4C8" />
        <stop offset="42%" stopColor="#F0C49A" />
        <stop offset="100%" stopColor="#D08958" />
      </radialGradient>
      <radialGradient id="hair3d" cx="34%" cy="24%">
        <stop offset="0%" stopColor="#4A3228" />
        <stop offset="50%" stopColor="#2A1812" />
        <stop offset="100%" stopColor="#140C0A" />
      </radialGradient>
      <radialGradient id="iris" cx="38%" cy="32%">
        <stop offset="0%" stopColor="#8B5A32" />
        <stop offset="55%" stopColor="#4A2C18" />
        <stop offset="100%" stopColor="#1A0E08" />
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

/* ---------- the things they are saving for ---------- */

export function Prop({ show, children, delay = 0, slideFrom = 0, glide = 1.4, fade = 1.1 }) {
  const hidden = slideFrom ? `translateX(${slideFrom}px) scale(.96)` : 'translateY(14px) scale(.94)';
  return (
    <g
      className={show ? 'scene-prop in' : 'scene-prop'}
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
export function Car({ scale = 1, headlights = false, wheels = true, paint = 'paint', trim = '#A96C0D' }) {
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
        fill={`url(#${paint})`} />
      <path d="M8 44 C30 39 90 39 114 45 L114 49 C90 43 30 43 8 48 Z" fill="#fff" opacity=".3" />
      <path d="M2 56 L118 56 L118 58 C118 60 115 62 111 62 L9 62 C5 62 2 59 2 56 Z" fill={trim} opacity=".55" />

      <path d="M32 32 C39 24 47 19 58 18 L58 33 Z" fill="url(#windshield)" />
      <path d="M62 18 C72 18 82 22 90 29 L62 33 Z" fill="url(#windshield)" />
      <path d="M34 31 C40 25 47 21 55 20 L55 24 C48 25 41 28 37 32 Z" fill="#fff" opacity=".45" />
      <path d="M58 18 L58 33 M62 18 L62 33" stroke={trim} strokeWidth="1.4" opacity=".6" />

      <path d="M58 33 L58 56" stroke={trim} strokeWidth="1.2" opacity=".6" />
      <path d="M30 36 L30 56" stroke={trim} strokeWidth="1" opacity=".4" />
      <rect x="46" y="41" width="9" height="2.6" rx="1.3" fill={trim} opacity=".65" />
      <rect x="70" y="41" width="9" height="2.6" rx="1.3" fill={trim} opacity=".65" />

      <path d="M112 38 q7 3 6 9 l-8 0 Z" fill="#FFF6D8" />
      {headlights && <ellipse cx="132" cy="45" rx="56" ry="16" fill="url(#headlamp)" />}
      <path d="M6 39 q-5 3 -4 8 l7 0 Z" fill="#F87171" />

      {wheel(32)}
      {wheel(92)}
      <path d="M18.5 61 a13.5 13.5 0 0 1 27 0" fill="none" stroke={trim} strokeWidth="2" opacity=".5" />
      <path d="M78.5 61 a13.5 13.5 0 0 1 27 0" fill="none" stroke={trim} strokeWidth="2" opacity=".5" />
    </g>
  );
}

/** Two cars, head-on, drawn in the band above the timeline. */
export function CrashScene() {
  return (
    <svg className="scene-svg" viewBox="-400 -200 800 320" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <SceneDefs />
      <rect x="-900" y="-420" width="1800" height="900" fill="#070B14" />
      <ellipse cx="-40" cy="-140" rx="200" ry="70" fill="#1A2740" opacity=".5" />
      {[[-280, -160], [-60, -178], [160, -150], [300, -170], [20, -190]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 1.4 : 2} fill="#D7E2F2" opacity=".7" />
      ))}

      <path d="M-560 -20 L560 -20 L620 130 L-620 130 Z" fill="url(#asphalt)" />
      <path d="M-560 -20 L560 -20" stroke="#5D6875" strokeWidth="2" opacity=".7" />
      <path d="M-560 118 L560 118" stroke="#3A434F" strokeWidth="3" opacity=".8" />
      {[-320, -160, 0, 160, 320].map((x) => (
        <path key={x} d={`M${x} 48 l56 0`} stroke="#E8EDF5" strokeWidth="7" opacity=".5" strokeLinecap="round" />
      ))}

      <g className="accident-skid" opacity=".55">
        <path d="M-80 72 L12 64" stroke="#1C2331" strokeWidth="7" strokeLinecap="round" />
        <path d="M-80 88 L10 78" stroke="#1C2331" strokeWidth="6" strokeLinecap="round" />
        <path d="M96 70 L12 62" stroke="#1C2331" strokeWidth="7" strokeLinecap="round" />
        <path d="M96 86 L16 76" stroke="#1C2331" strokeWidth="6" strokeLinecap="round" />
      </g>

      <g className="accident-car-in">
        <g transform="translate(-128 18) scale(1.02)">
          <Car headlights />
        </g>
        <g className="speed-lines" opacity=".55">
          {[28, 50, 72].map((y, i) => (
            <path key={y} d={`M${-56 - i * 16} ${y} l${-36 - i * 8} 0`} stroke="#F3F7FF" strokeWidth="2.2" strokeLinecap="round" />
          ))}
        </g>
      </g>

      <g className="accident-car-on">
        <g transform="translate(128 18) scale(-1.02 1.02)">
          <Car headlights paint="paint-steel" trim="#5A6A7C" />
        </g>
        <g className="speed-lines" opacity=".5">
          {[28, 50, 72].map((y, i) => (
            <path key={y} d={`M${56 + i * 16} ${y} l${36 + i * 8} 0`} stroke="#DDE5F2" strokeWidth="2.2" strokeLinecap="round" />
          ))}
        </g>
      </g>

      <g className="accident-burst">
        <circle cx="0" cy="48" r="100" fill="url(#burst)" />
        {[[-54,-40],[-22,-68],[18,-78],[50,-62],[78,-36],[-70,-4],[88,-2],[-48,24],[68,28],[8,38]].map(([dx, dy], i) => (
          <rect key={i} x={dx} y={48 + dy} width={i % 3 === 0 ? 8 : 5} height={i % 3 === 0 ? 5 : 3.5}
            rx="1" fill={i % 2 ? '#D8E2F0' : '#F2A93B'} transform={`rotate(${i * 37} ${dx} ${48 + dy})`} />
        ))}
      </g>

      <g className="accident-smoke">
        {[[-20, 0], [10, 0.4], [36, 0.8]].map(([dx, delay], i) => (
          <circle key={i} cx={dx} cy="36" r={30 + i * 8} fill="url(#smoke)"
            style={{ animationDelay: `${delay}s` }} />
        ))}
      </g>
    </svg>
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

function Backdrop({ dark, drift }) {
  /* The sun holds still. Walking it east-to-west as the years passed
     read as a clock, not as a day, and pulled the light across the
     family's faces. Time is on the axis underneath; the sky stays noon. */
  return (
    <g style={{ transform: `translateX(${drift * -0.25}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
      <rect x="-900" y="-420" width="1800" height="900" fill={dark ? 'url(#sky-dusk)' : 'url(#sky-day)'} style={{ transition: 'all 1.8s ease' }} />

      <g
        opacity={dark ? 0 : 1}
        style={{ transform: 'translate(40px, -196px)', transition: 'opacity 1.8s ease' }}
      >
        <circle cx="0" cy="0" r="155" fill="url(#sun)" />
        <g className="scene-rays">
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x="-1.6" y="-118" width="3.2" height={i % 2 ? 38 : 28} rx="1.6" fill="#FDE68A" opacity={i % 2 ? .22 : .38}
              transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <circle className="scene-sun-core" cx="0" cy="0" r="33" fill="#FFFDF0" opacity=".95" />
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
  receiving = false,
}) {
  const { couple = false, children = 0, leadIsFemale = false } = household;
  const kids = Math.min(Number(children) || 0, 3);
  const spread = couple ? 52 : 0;
  const kidStart = spread + 48;

  return (
    <svg className="scene-svg" viewBox="-366 -232 732 378" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <SceneDefs />
      <Backdrop dark={dark} drift={drift} />
      <Hills drift={drift} />

      <g style={{ transform: `translateX(${drift * -1}px)`, transition: 'transform 2.4s cubic-bezier(.22,1,.36,1)' }}>
        <path d="M-900 200 Q0 168 900 200 L900 480 L-900 480 Z" fill="url(#ground)" opacity={dark ? .2 : 1} style={{ transition: 'opacity 1.8s ease' }} />

        <Tree x={-398} y={130} s={1} dark={dark} />
        <Tree x={330} y={134} s={.85} dark={dark} />
        <Tree x={92} y={126} s={.55} dark={dark} />

        <Foreground dark={dark} kids={kids} />
      </g>

      {/* What they are saving for stands still, like the family does. The
          sky, hills and ground slide under the camera push. The house
          arrives from the left of the household; the deed from the left.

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

      <g transform="translate(0 8)">
        <g className={breathing ? 'scene-cast breathe' : 'scene-cast'}>
          <Person
            x={-spread} mood={mood} long={leadIsFemale} dress={leadIsFemale}
            graduated={!!graduated.lead}
            receiving={receiving}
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

function SeatedPerson({
  x = 0, long = false, dress = false,
  shirt = '#2F3E5C', shirtDark = '#26324A',
  scale = 1, cover = false,
}) {
  const trousers = long ? '#4A3A6A' : '#2F3E5C';
  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <ellipse cx="-10" cy="86" rx="9" ry="3.4" fill="#0B1220" opacity=".45" />
      <ellipse cx="18" cy="86" rx="9" ry="3.4" fill="#0B1220" opacity=".45" />
      <path d="M-16 58 C-18 70 -16 80 -10 86" stroke={trousers} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M10 58 C14 70 16 80 20 86" stroke={long ? '#3A2C54' : '#26324A'} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M-24 52 Q2 62 26 52 L24 66 Q2 76 -22 66 Z" fill={dress ? shirt : trousers} />
      <g transform="translate(2 10) rotate(14)">
        <path d="M-15 -6 C-19 10 -16 28 -10 38 C-2 44 10 44 16 38 C20 22 20 6 14 -6 C6 -14 -8 -14 -15 -6 Z" fill={shirt} />
        <path d="M2 -6 C12 2 14 18 12 38 C6 42 2 42 0 38 C2 18 2 2 2 -6 Z" fill={shirtDark} opacity=".38" />
        {cover ? (
          <>
            <path d="M-12 6 q-4 -20 4 -34" stroke={shirt} strokeWidth="7.2" fill="none" strokeLinecap="round" />
            <ellipse cx="-6" cy="-30" rx="4.2" ry="5" fill="url(#skin3d)" />
          </>
        ) : (
          <>
            <path d="M-14 10 q-6 14 2 24" stroke={shirt} strokeWidth="7.2" fill="none" strokeLinecap="round" />
            <path d="M14 10 q6 14 -2 24" stroke={shirt} strokeWidth="7.2" fill="none" strokeLinecap="round" />
            <ellipse cx="-10" cy="36" rx="4" ry="4.8" fill="url(#skin3d)" />
            <ellipse cx="10" cy="36" rx="4" ry="4.8" fill="url(#skin3d)" />
          </>
        )}
        <path d="M-6 -10 C-7 -6 -6 -2 -4 0 h8 C6 -2 7 -6 6 -10 Z" fill="url(#skin3d)" />
        <g transform="translate(0 -26) rotate(-10)">
          <Face mood="sad" long={long} />
        </g>
      </g>
    </g>
  );
}

function OtDoors({ si }) {
  return (
    <g transform="translate(168 -40)">
      <rect x="-8" y="-150" width="196" height="18" rx="2" fill="#1B2838" />
      <rect x="18" y="-132" width="148" height="22" rx="3" fill="#0B1524" stroke="#C9A24A" strokeWidth="1.6" />
      <text x="92" y="-116" textAnchor="middle" fill="#F4E4B4" fontSize="11" fontFamily="var(--font-ui)" fontWeight="700">
        {si ? 'ශල්‍යාගාරය' : 'OPERATION THEATRE'}
      </text>
      <rect x="4" y="-108" width="86" height="196" rx="3" fill="#243044" stroke="#8FA3BC" strokeWidth="3" />
      <rect x="94" y="-108" width="86" height="196" rx="3" fill="#1E2A3C" stroke="#8FA3BC" strokeWidth="3" />
      <circle cx="72" cy="-20" r="16" fill="#061018" stroke="#6B7C90" strokeWidth="3" />
      <circle cx="116" cy="-20" r="16" fill="#0A1A12" stroke="#6B7C90" strokeWidth="3" />
      <circle cx="116" cy="-20" r="10" fill="#34D399" opacity=".18" />
      <circle cx="20" cy="8" r="3.2" fill="#C9A24A" />
      <circle cx="164" cy="8" r="3.2" fill="#C9A24A" />
    </g>
  );
}

function TheatreTrolley({ female = false }) {
  return (
    <g transform="translate(-40 8)">
      <ellipse cx="90" cy="118" rx="120" ry="10" fill="#000" opacity=".32" />
      <circle cx="18" cy="112" r="9" fill="#1E293B" />
      <circle cx="18" cy="112" r="4" fill="#94A3B8" />
      <circle cx="162" cy="112" r="9" fill="#1E293B" />
      <circle cx="162" cy="112" r="4" fill="#94A3B8" />
      <rect x="8" y="78" width="164" height="10" rx="3" fill="url(#steel)" />
      <rect x="14" y="52" width="152" height="28" rx="5" fill="#E8EEF6" />
      <path d="M20 64 L158 60 L158 76 L20 78 Z" fill="url(#sheet)" />
      <g transform="translate(36 58) rotate(-76)">
        <Face mood="sad" long={female} eyesClosed />
      </g>
      <path d="M52 58 q40 -6 86 2" stroke={SKIN.mid} strokeWidth="10" fill="none" strokeLinecap="round" />
      <rect x="96" y="56" width="10" height="7" rx="2" fill="#E2E8F0" />
      <rect x="-6" y="-36" width="4" height="120" rx="2" fill="url(#steel)" />
      <path d="M-2 -32 h22 a3 3 0 0 1 3 3 v28 a3 3 0 0 1 -3 3 h-22 Z" fill="#DCE9F7" />
      <path d="M-2 -8 h25 v16 a3 3 0 0 1 -3 3 h-22 Z" fill="#8FD1F0" opacity=".85" />
      <circle className="drip" cx="16" cy="-4" r="2.2" fill="#8FD1F0" />
    </g>
  );
}

function EmptyWallet() {
  return (
    <g transform="translate(-248 96) rotate(-18)">
      <rect x="0" y="0" width="28" height="18" rx="3" fill="#3D2A1C" stroke="#C4A574" strokeWidth="1.2" />
      <path d="M2 4 H26" stroke="#C4A574" strokeWidth="1" />
      <path d="M6 14 L22 8" stroke="#8B7355" strokeWidth="1.1" />
    </g>
  );
}

/* ============================================================
   The hospital — outside the theatre, not inside the ward
   ============================================================ */

export function HospitalScene({ flatline = false, household = {}, si = false }) {
  const { couple = false, children = 0, leadIsFemale = false } = household;
  const kids = Math.min(Number(children) || 0, 2);

  return (
    <svg className="scene-svg" viewBox="-366 -232 732 378" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <SceneDefs />
      <rect x="-900" y="-420" width="1800" height="900" fill="url(#ward)" />
      <rect x="-900" y="88" width="1800" height="400" fill="#0C1522" />
      <path d="M-900 88 L900 88" stroke="#1E2C42" strokeWidth="2" />
      <ellipse cx="-40" cy="40" rx="280" ry="120" fill="#5B7CA8" opacity=".1" />

      <g transform="translate(-300 -200)" opacity=".7">
        <rect x="0" y="0" width="70" height="46" rx="4" fill="#0B1524" stroke="#25344C" strokeWidth="2" />
        <path
          className={flatline ? 'ecg flat' : 'ecg'}
          d={flatline ? 'M8 24 L62 24' : 'M8 24 L22 24 L26 12 L30 36 L34 24 L62 24'}
          stroke={flatline ? '#F87171' : '#34D399'} strokeWidth="2" fill="none"
        />
      </g>

      <OtDoors si={si} />
      <TheatreTrolley female={leadIsFemale} />
      <EmptyWallet />

      <g transform="translate(-220 18)" opacity=".96">
        <SeatedPerson x={0} long={!couple} shirt="#2F3E5C" shirtDark="#26324A" cover />
        {couple && (
          <Person x={70} mood="sad" shirt="#4A3550" shirtDark="#3A2940" long dress scale={.78} />
        )}
        {Array.from({ length: kids }).map((_, i) => (
          <Child key={i} x={118 + i * 36} mood="sad" shirt="#3B4A66" shirtDark="#2E3A50" long={i % 2 === 1} />
        ))}
      </g>
    </svg>
  );
}
