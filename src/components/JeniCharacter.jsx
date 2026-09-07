import React from 'react';

/* ============================================================
   JENI, drawn
   ------------------------------------------------------------
   The assistant as a person rather than an avatar: head, torso
   and hands, on screen from the first moment and animated even
   when she is not saying anything.

   Three layers of life, in order of how much they matter:

     idle      she breathes and blinks whether or not anyone is
               talking to her, which is what stops her reading as
               a graphic
     speaking  the mouth works, the head moves a little, one hand
               lifts — driven by a prop, not a timer, so it is
               always truthful about whether audio is playing
     greeting  a wave, used once when she first appears

   Everything is SVG and CSS. No rig, no video, nothing to ship.
   ============================================================ */

export default function JeniCharacter({ speaking = false, greeting = false, size = 260 }) {
  return (
    <div
      className={`jc${speaking ? ' speaking' : ''}${greeting ? ' greeting' : ''}`}
      style={{ width: size }}
      aria-hidden="true"
    >
      <svg viewBox="-100 -140 200 230" className="jc-svg">
        <defs>
          <radialGradient id="jc-skin" cx="38%" cy="26%">
            <stop offset="0%" stopColor="#FFE3C8" />
            <stop offset="58%" stopColor="#F3C098" />
            <stop offset="100%" stopColor="#D79C6F" />
          </radialGradient>
          <linearGradient id="jc-hair" x1="0.2" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#4A3550" />
            <stop offset="45%" stopColor="#2E2136" />
            <stop offset="100%" stopColor="#1B1220" />
          </linearGradient>
          <linearGradient id="jc-jacket" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#2F4C9A" />
            <stop offset="52%" stopColor="#22386F" />
            <stop offset="100%" stopColor="#182A55" />
          </linearGradient>
          <linearGradient id="jc-shell" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4F8FF" />
            <stop offset="100%" stopColor="#D7E2F2" />
          </linearGradient>
          <radialGradient id="jc-glow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#5B85F5" stopOpacity=".30" />
            <stop offset="60%" stopColor="#5B85F5" stopOpacity=".08" />
            <stop offset="100%" stopColor="#5B85F5" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* the light she stands in */}
        <ellipse className="jc-glow" cx="0" cy="-16" rx="96" ry="104" fill="url(#jc-glow)" />

        <g className="jc-body">
          {/* hair behind the shoulders */}
          <path d="M-44 -44 C-52 -6 -50 30 -44 54 L-28 50 C-34 26 -36 -6 -32 -30 Z" fill="url(#jc-hair)" />
          <path d="M44 -44 C52 -6 50 30 44 54 L28 50 C34 26 36 -6 32 -30 Z" fill="url(#jc-hair)" />

          {/* torso: a blazer over a shell top */}
          <path d="M-56 90 C-56 46 -34 24 0 24 C34 24 56 46 56 90 Z" fill="url(#jc-jacket)" />
          <path d="M-15 26 C-9 44 9 44 15 26 C24 30 30 38 32 48 L26 90 L-26 90 L-32 48 C-30 38 -24 30 -15 26 Z" fill="url(#jc-shell)" />
          <path d="M-16 25 L0 52 L16 25 L22 28 L0 66 L-22 28 Z" fill="#1B2E5C" opacity=".55" />
          {/* lapels */}
          <path d="M-17 26 L-3 56 L-20 62 L-30 40 Z" fill="#27407C" />
          <path d="M17 26 L3 56 L20 62 L30 40 Z" fill="#1E3364" />

          {/* the hand that lifts when she speaks */}
          <g className="jc-arm">
            <path d="M-50 62 C-64 70 -70 82 -68 92" stroke="#22386F" strokeWidth="17" fill="none" strokeLinecap="round" />
            <ellipse cx="-69" cy="92" rx="10" ry="11" fill="url(#jc-skin)" />
          </g>
          <path d="M50 62 C64 70 70 82 68 92" stroke="#1E3364" strokeWidth="17" fill="none" strokeLinecap="round" />
          <ellipse cx="69" cy="92" rx="10" ry="11" fill="url(#jc-skin)" />

          {/* neck */}
          <path d="M-10 4 h20 v22 q-10 7 -20 0 Z" fill="#E7B48B" />
          <path d="M-10 4 h20 v7 q-10 6 -20 0 Z" fill="#C98F65" opacity=".5" />

          <g className="jc-head">
            {/* ears */}
            <ellipse cx="-33" cy="-24" rx="6" ry="9" fill="#EFB88F" />
            <ellipse cx="33" cy="-24" rx="6" ry="9" fill="#EFB88F" />
            <circle cx="-33" cy="-17" r="3" fill="#E8BC4E" />
            <circle cx="33" cy="-17" r="3" fill="#E8BC4E" />

            {/* face */}
            <ellipse cx="0" cy="-28" rx="32" ry="35" fill="url(#jc-skin)" />
            <ellipse cx="-12" cy="-42" rx="14" ry="11" fill="#FFF0DE" opacity=".32" />

            {/* hair: crown and a soft side sweep */}
            <path d="M-34 -30 C-36 -66 -20 -80 0 -80 C20 -80 36 -66 34 -30 C30 -52 18 -60 0 -60 C-18 -60 -30 -52 -34 -30 Z" fill="url(#jc-hair)" />
            <path d="M-34 -32 C-40 -60 -24 -78 -4 -79 C-18 -68 -28 -52 -30 -30 Z" fill="#513A58" opacity=".55" />
            <path d="M-24 -60 C-12 -72 10 -73 24 -62" stroke="#6A4C72" strokeWidth="2.4" fill="none" opacity=".5" strokeLinecap="round" />

            {/* brows */}
            <path d="M-20 -38 Q-13 -43 -6 -38.5" stroke="#3A2A32" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M6 -38.5 Q13 -43 20 -38" stroke="#3A2A32" strokeWidth="2.8" fill="none" strokeLinecap="round" />

            {/* eyes — the lids drop on the blink */}
            <g className="jc-eyes">
              <ellipse cx="-12" cy="-28" rx="7" ry="7.6" fill="#FFFFFF" />
              <ellipse cx="12" cy="-28" rx="7" ry="7.6" fill="#FFFFFF" />
              <circle cx="-11.4" cy="-27.4" r="4.4" fill="#5A3A24" />
              <circle cx="12.6" cy="-27.4" r="4.4" fill="#5A3A24" />
              <circle cx="-11.4" cy="-27.4" r="2.2" fill="#1E1209" />
              <circle cx="12.6" cy="-27.4" r="2.2" fill="#1E1209" />
              <circle cx="-9.6" cy="-30" r="1.8" fill="#fff" />
              <circle cx="14.4" cy="-30" r="1.8" fill="#fff" />
              <path d="M-19 -32 q7 -6 14 0" stroke="#3A2A32" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M5 -32 q7 -6 14 0" stroke="#3A2A32" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
            <g className="jc-lids">
              <ellipse cx="-12" cy="-35" rx="7.6" ry="8" fill="url(#jc-skin)" />
              <ellipse cx="12" cy="-35" rx="7.6" ry="8" fill="url(#jc-skin)" />
            </g>

            {/* nose and cheeks */}
            <path d="M0 -24 Q3 -17 -1.5 -15" stroke="#C98F65" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="-21" cy="-15" rx="6" ry="4" fill="#EE9080" opacity=".34" />
            <ellipse cx="21" cy="-15" rx="6" ry="4" fill="#EE9080" opacity=".34" />

            {/* mouth: a resting smile that opens while she speaks */}
            <g className="jc-mouth">
              <path className="jc-lips" d="M-9 -8 Q0 -2 9 -8 Q0 -4 -9 -8 Z" fill="#9A4A44" />
              <ellipse className="jc-open" cx="0" cy="-6" rx="7" ry="5" fill="#7E322F" />
              <ellipse className="jc-teeth" cx="0" cy="-8.6" rx="5.6" ry="1.9" fill="#FFF7F2" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
