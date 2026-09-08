import React from 'react';

/* ============================================================
   JENI, BUILT — the assistant as a machine, drawn in code
   ------------------------------------------------------------
   She hovers rather than stands, so nothing about her has to
   pretend to be a person: the eyes and the visor carry every
   expression, and the mouth is an equaliser that moves only
   while audio is genuinely playing.

   Three states arrive as props and become classes; every piece
   of motion lives in chat.css, so the whole performance can be
   turned down in one place when the machine asks for less.

   Nothing here is an asset. It is one SVG at one viewBox, which
   is why she scales from the 150px card in the film to the
   300px column beside the intake without a second drawing.
   ============================================================ */

export default function JeniCharacter({ speaking = false, greeting = false, listening = false, size = 260 }) {
  const state = [
    speaking ? 'speaking' : '',
    greeting ? 'greeting' : '',
    listening && !speaking ? 'listening' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={`jc${state ? ` ${state}` : ''}`} style={{ width: size }} aria-hidden="true">
      {speaking && (
        <div className="jc-voice-halo">
          <span className="halo-ring r1" />
          <span className="halo-ring r2" />
          <span className="halo-ring r3" />
        </div>
      )}

      <svg viewBox="-100 -140 200 230" className="jc-svg">
        <defs>
          <linearGradient id="jc-shell" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#F4F8FF" />
            <stop offset="42%" stopColor="#CBD9F2" />
            <stop offset="100%" stopColor="#8FA6CE" />
          </linearGradient>
          <linearGradient id="jc-plate" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#31518F" />
            <stop offset="55%" stopColor="#1E356B" />
            <stop offset="100%" stopColor="#132348" />
          </linearGradient>
          <linearGradient id="jc-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F6DC9A" />
            <stop offset="45%" stopColor="#E8BC4E" />
            <stop offset="100%" stopColor="#A9822A" />
          </linearGradient>
          <radialGradient id="jc-eye" cx="42%" cy="36%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="34%" stopColor="#8FD9FF" />
            <stop offset="72%" stopColor="#3AA7F0" />
            <stop offset="100%" stopColor="#1B62C8" stopOpacity=".25" />
          </radialGradient>
          <radialGradient id="jc-core-glow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#FFF3D0" stopOpacity=".9" />
            <stop offset="45%" stopColor="#E8BC4E" stopOpacity=".45" />
            <stop offset="100%" stopColor="#E8BC4E" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jc-glow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#5B85F5" stopOpacity=".38" />
            <stop offset="62%" stopColor="#E8BC4E" stopOpacity=".12" />
            <stop offset="100%" stopColor="#5B85F5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jc-thrust" cx="50%" cy="18%">
            <stop offset="0%" stopColor="#BDEBFF" stopOpacity=".85" />
            <stop offset="38%" stopColor="#4FB6F5" stopOpacity=".45" />
            <stop offset="100%" stopColor="#2E86D8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jc-visor-glow" cx="50%" cy="46%">
            <stop offset="0%" stopColor="#2E86D8" stopOpacity=".55" />
            <stop offset="100%" stopColor="#2E86D8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse className="jc-glow" cx="0" cy="-40" rx="98" ry="106" fill="url(#jc-glow)" />
        <ellipse className="jc-shadow" cx="0" cy="80" rx="44" ry="8" fill="#04070F" opacity=".38" />

        <g className="jc-float">
          {/* the hands hover free of the body, cuffs turned in */}
          <g className="jc-hand jc-hand-l">
            <rect x="-70" y="16" width="26" height="30" rx="13" fill="url(#jc-shell)" />
            <path d="M-70 27 q13 -6 26 0 v-3 q-13 -6 -26 0 Z" fill="url(#jc-gold)" opacity=".9" />
            <ellipse cx="-61" cy="34" rx="6" ry="8" fill="#FFFFFF" opacity=".45" />
            <path d="M-64 40 q7 4 14 0" stroke="#6E86AE" strokeWidth="1.2" fill="none" opacity=".55" />
          </g>
          <g className="jc-hand jc-hand-r">
            <rect x="44" y="16" width="26" height="30" rx="13" fill="url(#jc-shell)" />
            <path d="M44 27 q13 -6 26 0 v-3 q-13 -6 -26 0 Z" fill="url(#jc-gold)" opacity=".9" />
            <ellipse cx="63" cy="36" rx="5" ry="8" fill="#6E86AE" opacity=".40" />
            <path d="M50 40 q7 4 14 0" stroke="#6E86AE" strokeWidth="1.2" fill="none" opacity=".55" />
          </g>

          <g className="jc-body">
            {/* shoulders */}
            <rect x="-56" y="-16" width="32" height="30" rx="15" fill="url(#jc-plate)" />
            <rect x="24" y="-16" width="32" height="30" rx="15" fill="url(#jc-plate)" />
            <path d="M-54 -10 q10 -8 22 -4 q-12 -1 -20 6 Z" fill="#FFFFFF" opacity=".18" />
            <path d="M54 -10 q-10 -8 -22 -4 q12 -1 20 6 Z" fill="#FFFFFF" opacity=".10" />
            <path d="M-54 -6 q14 -12 28 -1 v-4 q-14 -10 -28 1 Z" fill="url(#jc-gold)" opacity=".75" />
            <path d="M26 -7 q14 -11 28 -1 v4 q-14 -11 -28 1 Z" fill="url(#jc-gold)" opacity=".75" />

            {/* collar and torso */}
            <path d="M-17 -22 h34 l-6 12 h-22 Z" fill="url(#jc-gold)" opacity=".9" />
            <path d="M-34 54 q-2 -50 14 -64 q20 -6 40 0 q16 14 14 64 q-34 11 -68 0 Z" fill="url(#jc-plate)" />
            <path d="M-34 54 q-2 -50 14 -64 q5 -1 5 -1 q-14 22 -13 67 Z" fill="#FFFFFF" opacity=".12" />
            <path d="M-21 48 q-2 -36 9 -47 q12 -4 24 0 q11 11 9 47 q-21 7 -42 0 Z" fill="#24407B" />
            <path d="M-21 48 q-2 -36 9 -47 q12 -4 24 0 q11 11 9 47 q-21 7 -42 0 Z" fill="none" stroke="url(#jc-gold)" strokeWidth="1.2" opacity=".45" />

            {/* panel lines and the vents either side of them */}
            <path d="M-31 34 q31 9 62 0" stroke="#0E1D3D" strokeWidth="1.2" fill="none" opacity=".55" />
            <g fill="#0E1D3D" opacity=".5">
              <rect x="-30" y="16" width="7" height="2.6" rx="1.3" />
              <rect x="-30" y="22" width="7" height="2.6" rx="1.3" />
              <rect x="-30" y="28" width="7" height="2.6" rx="1.3" />
              <rect x="23" y="16" width="7" height="2.6" rx="1.3" />
              <rect x="23" y="22" width="7" height="2.6" rx="1.3" />
              <rect x="23" y="28" width="7" height="2.6" rx="1.3" />
            </g>

            {/* the core: it breathes with her, and lifts when she speaks */}
            <circle className="jc-core-glow" cx="0" cy="20" r="19" fill="url(#jc-core-glow)" />
            <circle cx="0" cy="20" r="11" fill="#0B1428" />
            <circle cx="0" cy="20" r="11" fill="none" stroke="url(#jc-gold)" strokeWidth="2.4" />
            <circle className="jc-core" cx="0" cy="20" r="5.5" fill="#F6DC9A" />

            {/* the jet she rides on, spilling out from under the hem */}
            <ellipse className="jc-thrust" cx="0" cy="58" rx="30" ry="11" fill="url(#jc-thrust)" />
            <path d="M-24 55 q24 8 48 0" stroke="url(#jc-gold)" strokeWidth="1.6" fill="none" opacity=".55" />

            <rect x="-11" y="-34" width="22" height="16" rx="6" fill="#20335F" />
            <rect x="-11" y="-30" width="22" height="3" rx="1.5" fill="#4E6BA8" opacity=".7" />
          </g>

          <g className="jc-head">
            <g className="jc-antenna">
              <rect x="-2" y="-124" width="4" height="18" rx="2" fill="#7C93BE" />
              <circle className="jc-antenna-bulb" cx="0" cy="-129" r="6" fill="#E8BC4E" />
              <circle cx="-2" cy="-131" r="2" fill="#FFF3D0" opacity=".9" />
            </g>

            <g className="jc-ear jc-ear-l">
              <rect x="-52" y="-92" width="12" height="30" rx="6" fill="url(#jc-plate)" />
              <circle className="jc-ear-ring" cx="-46" cy="-77" r="4.6" fill="none" stroke="url(#jc-gold)" strokeWidth="2" />
              <circle cx="-46" cy="-77" r="1.8" fill="#8FD9FF" opacity=".9" />
            </g>
            <g className="jc-ear jc-ear-r">
              <rect x="40" y="-92" width="12" height="30" rx="6" fill="url(#jc-plate)" />
              <circle className="jc-ear-ring" cx="46" cy="-77" r="4.6" fill="none" stroke="url(#jc-gold)" strokeWidth="2" />
              <circle cx="46" cy="-77" r="1.8" fill="#8FD9FF" opacity=".9" />
            </g>

            <rect x="-42" y="-112" width="84" height="78" rx="26" fill="url(#jc-shell)" />
            <path d="M-42 -86 q0 -26 20 -26 h44 q20 0 20 26 q-42 -14 -84 0 Z" fill="#FFFFFF" opacity=".55" />
            <path d="M-36 -100 q6 -8 16 -9 q-12 6 -14 14 Z" fill="#FFFFFF" opacity=".8" />
            <path d="M-38 -46 q42 14 80 0 q-6 12 -22 12 h-36 q-16 0 -22 -12 Z" fill="#6E86AE" opacity=".28" />
            <rect x="-42" y="-112" width="84" height="78" rx="26" fill="none" stroke="#7C93BE" strokeWidth="1.4" opacity=".7" />

            <rect x="-34" y="-104" width="68" height="56" rx="21" fill="#0A1428" />
            <ellipse className="jc-visor-glow" cx="0" cy="-80" rx="30" ry="22" fill="url(#jc-visor-glow)" />
            <rect x="-34" y="-104" width="68" height="56" rx="21" fill="none" stroke="url(#jc-gold)" strokeWidth="2" opacity=".75" />
            <g className="jc-scan" opacity=".10">
              <rect x="-34" y="-96" width="68" height="1.5" fill="#8FD9FF" />
              <rect x="-34" y="-80" width="68" height="1.5" fill="#8FD9FF" />
              <rect x="-34" y="-64" width="68" height="1.5" fill="#8FD9FF" />
            </g>

            <g className="jc-eyes">
              <ellipse cx="-15" cy="-84" rx="9" ry="9.5" fill="url(#jc-eye)" />
              <ellipse cx="15" cy="-84" rx="9" ry="9.5" fill="url(#jc-eye)" />
              <circle cx="-17.6" cy="-87" r="2.6" fill="#FFFFFF" opacity=".95" />
              <circle cx="12.4" cy="-87" r="2.6" fill="#FFFFFF" opacity=".95" />
            </g>
            <g className="jc-lids">
              <rect x="-25" y="-95" width="20" height="22" fill="#0A1428" />
              <rect x="5" y="-95" width="20" height="22" fill="#0A1428" />
            </g>

            {/* the mouth is an equaliser: five bars, only while there is audio */}
            <g className="jc-mouth">
              <rect className="b1" x="-16" y="-64" width="4" height="8" rx="2" fill="#8FD9FF" />
              <rect className="b2" x="-9" y="-66" width="4" height="12" rx="2" fill="#8FD9FF" />
              <rect className="b3" x="-2" y="-67" width="4" height="14" rx="2" fill="#BDEBFF" />
              <rect className="b4" x="5" y="-66" width="4" height="12" rx="2" fill="#8FD9FF" />
              <rect className="b5" x="12" y="-64" width="4" height="8" rx="2" fill="#8FD9FF" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
