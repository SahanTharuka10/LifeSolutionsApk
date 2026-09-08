import React from 'react';

/* The household in the film. Drawn as people rather than toons: an oval
   with a jaw, open eyes, a neck, and clothes that follow a waist. The
   graduation kit still uses the same coordinates as before — hem on the
   shoe line, board on the crown — so a change of clothes does not move
   the figure. */

const KIT_FADE = { transition: 'opacity 1.1s ease' };

function Sneaker({ x, y, flip = false, colour = '#E9EDF3' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-7 -6 q8 -3 14 1 q3.5 2 3.5 5.5 h-24 q0 -4.5 6.5 -6.5 Z" fill={colour} />
      <path d="M-11 0.5 h21 a3 3 0 0 1 0 6 h-21 a3 3 0 0 1 0 -6 Z" fill="url(#sole)" />
      <path d="M-3 -5.5 l2.5 5.5 M1.5 -6.5 l2.5 6.5" stroke="#fff" strokeWidth="1.2" opacity=".8" strokeLinecap="round" />
    </g>
  );
}

function GraduationGown() {
  return (
    <g>
      <path
        d="M-23 28 C-36 32 -40 48 -43 70 C-46 94 -47 110 -47 118 Q0 128 47 118 C47 110 46 94 43 70 C40 48 36 32 23 28 Z"
        fill="url(#gown)"
      />
      <path d="M8 28 C24 32 32 46 36 70 C40 94 42 110 43 118 Q22 124 6 126 Z" fill="#170A36" opacity=".45" />
      {[-26, -13, 0, 13, 26].map((px) => (
        <path key={px} d={`M${px * 0.55} 34 C${px * 0.78} 64 ${px * 0.95} 94 ${px} 118`}
          stroke="#150932" strokeWidth="1.7" fill="none" opacity=".38" />
      ))}
      <path d="M-22 32 C-42 40 -52 62 -54 88 L-34 92 C-32 68 -28 48 -18 40 Z" fill="url(#gown)" />
      <path d="M22 32 C42 40 52 62 54 88 L34 92 C32 68 28 48 18 40 Z" fill="url(#gown)" />
      <path d="M22 32 C42 40 52 62 54 88 L46 90 C42 66 34 48 20 38 Z" fill="#170A36" opacity=".4" />
      <ellipse cx="-44" cy="94" rx="5.2" ry="6.4" fill="url(#skin3d)" />
      <ellipse cx="44" cy="94" rx="5.2" ry="6.4" fill="url(#skin3d)" />
      <g transform="translate(50 90) rotate(-22)">
        <rect x="-6" y="-22" width="12" height="44" rx="6" fill="url(#paper)" stroke="#D6C7A4" strokeWidth="1.2" />
        <rect x="-7.5" y="-5" width="15" height="8" rx="1.6" fill="#DC2626" />
        <path d="M-6 -16 h12 M-6 -9 h12 M-6 10 h12 M-6 17 h12" stroke="#CFC0A0" strokeWidth="1" />
      </g>
      <path d="M-20 28 q20 14 40 0 l6 10 q-26 16 -52 0 Z" fill="#F59E0B" />
      <path d="M-16 40 l5 48 h11 l-4 -46 Z" fill="#F59E0B" />
      <path d="M16 40 l-5 48 h-11 l4 -46 Z" fill="#D98209" />
    </g>
  );
}

function Mortarboard() {
  return (
    <g>
      <path d="M-20 -40 q20 12 40 0 q-2 14 -20 16 q-18 -2 -20 -16 Z" fill="#241056" />
      <path d="M-38 -42 L0 -58 L38 -42 L0 -26 Z" fill="#3B1E78" />
      <path d="M0 -58 L38 -42 L0 -26 Z" fill="#2A1258" />
      <circle cx="0" cy="-42" r="3.4" fill="#F59E0B" />
      <path d="M0 -42 L34 -40 L36 -12" stroke="#F59E0B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M36 -12 l-4 14 M36 -12 l0 14 M36 -12 l4 14" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function FaceHair({ long, child }) {
  if (long) {
    return (
      <g>
        <path d="M-19 -8 C-22 -26 -12 -34 0 -34 C12 -34 22 -26 19 -8 C16 -18 8 -24 0 -24 C-8 -24 -16 -18 -19 -8 Z" fill="url(#hair3d)" />
        <path d="M-19 -8 C-21 -20 -14 -28 -4 -30 C-10 -22 -14 -14 -16 -6 Z" fill="#3A2418" opacity=".45" />
        <path d="M-14 -18 C-6 -28 8 -30 16 -22" stroke="#6B4A38" strokeWidth="1.6" fill="none" opacity=".4" strokeLinecap="round" />
      </g>
    );
  }
  const crown = child ? -32 : -33;
  return (
    <g>
      <path d={`M-19 -6 C-21 -24 -12 ${crown} 0 ${crown} C12 ${crown} 21 -24 19 -6 C16 -18 8 -23 0 -23 C-8 -23 -16 -18 -19 -6 Z`} fill="url(#hair3d)" />
      <path d="M-18 -10 C-14 -24 -4 -28 8 -26 C-2 -20 -10 -14 -16 -6 Z" fill="#3A2418" opacity=".4" />
      <path d="M-12 -20 C-4 -26 8 -26 14 -20" stroke="#6B4A38" strokeWidth="1.5" fill="none" opacity=".4" strokeLinecap="round" />
    </g>
  );
}

function Eye({ cx, mood, closed, lashes }) {
  const sad = mood === 'sad';
  const glad = mood === 'happy';
  if (closed) {
    return (
      <g>
        <path d={`M${cx - 6.2} ${sad ? 1 : -0.5} Q${cx} ${sad ? 4 : -4.5} ${cx + 6.2} ${sad ? 1 : -0.5}`}
          stroke="#3A2418" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  const open = glad ? 3.1 : sad ? 3.4 : 3.8;
  return (
    <g>
      <ellipse cx={cx} cy={glad ? -0.4 : 0} rx="5.4" ry={open} fill="#FBF7F2" />
      <path d={`M${cx - 5.6} ${glad ? -1.2 : -1.4} q5.6 ${glad ? -3.2 : -3.8} 11.2 0`}
        stroke="#2A1812" strokeWidth="1.25" fill="none" strokeLinecap="round" />
      <ellipse cx={cx + 0.25} cy={glad ? 0.2 : 0.35} rx="2.9" ry={glad ? 2.5 : 2.9} fill="url(#iris)" />
      <circle cx={cx + 0.25} cy={glad ? 0.45 : 0.6} r="1.35" fill="#140C0A" />
      <circle cx={cx + 1.3} cy={glad ? -0.8 : -1} r="0.9" fill="#fff" />
      <circle cx={cx - 1} cy={glad ? 1.3 : 1.5} r="0.4" fill="#fff" opacity=".7" />
      {lashes && (
        <g stroke="#2A1812" strokeWidth="1" strokeLinecap="round">
          <path d={`M${cx - 4.8} -3.2 l-0.8 -1.4`} />
          <path d={`M${cx - 1.2} -4.2 l0 -1.5`} />
          <path d={`M${cx + 2.4} -4 l0.7 -1.3`} />
        </g>
      )}
    </g>
  );
}

export function Face({ mood, long, eyesClosed = false, child = false }) {
  const closed = eyesClosed;
  const brow = mood === 'sad'
    ? { l: 'M-14.5 -9.5 Q-9 -6.5 -4 -9', r: 'M4 -9 Q9 -6.5 14.5 -9.5' }
    : { l: 'M-14.5 -11.5 Q-9 -14.5 -3.5 -11.8', r: 'M3.5 -11.8 Q9 -14.5 14.5 -11.5' };
  const head = child
    ? 'M0 -24 C12 -24 19.5 -16 19.5 -4 C19.5 10 12 20 0 22 C-12 20 -19.5 10 -19.5 -4 C-19.5 -16 -12 -24 0 -24 Z'
    : 'M0 -25 C11.5 -25 19 -17 19.5 -5 C20 8 13 18 0 21 C-13 18 -20 8 -19.5 -5 C-19 -17 -11.5 -25 0 -25 Z';

  return (
    <g>
      <ellipse cx="-20" cy="1" rx="3.6" ry="5.4" fill="url(#skin3d)" />
      <ellipse cx="20" cy="1" rx="3.6" ry="5.4" fill="url(#skin3d)" />
      <path d={head} fill="url(#skin3d)" />
      <ellipse cx="-6" cy="-10" rx="8" ry="6" fill="#FFF1E0" opacity=".28" />
      <FaceHair long={long} child={child} />
      <path d={brow.l} stroke="#3A2418" strokeWidth={long ? 1.7 : 2} fill="none" strokeLinecap="round" />
      <path d={brow.r} stroke="#3A2418" strokeWidth={long ? 1.7 : 2} fill="none" strokeLinecap="round" />
      <Eye cx={-8.2} mood={mood} closed={closed} lashes={long} />
      <Eye cx={8.2} mood={mood} closed={closed} lashes={long} />
      <path d="M0 1.5 C-0.6 6 -1.4 9.2 0 10.4 C1.4 9.2 0.6 6 0 1.5" fill="#D08958" opacity=".55" />
      <path d="M-2.4 10.2 Q0 12 2.4 10.2" stroke="#C48456" strokeWidth="1.05" fill="none" opacity=".7" strokeLinecap="round" />
      <ellipse cx="-13.5" cy="8.5" rx="4" ry="2.4" fill="#E07068" opacity={mood === 'sad' ? '.18' : '.32'} />
      <ellipse cx="13.5" cy="8.5" rx="4" ry="2.4" fill="#E07068" opacity={mood === 'sad' ? '.18' : '.32'} />
      {mood === 'happy' && (
        <path d="M-6.5 14.2 Q0 19.2 6.5 14.2 Q0 16.4 -6.5 14.2 Z" fill="#C45C58" />
      )}
      {mood === 'neutral' && (
        <path d="M-5 14.5 Q0 16.2 5 14.5" stroke="#B85A52" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      )}
      {mood === 'sad' && (
        <>
          <path d="M-5.5 16.5 Q0 13.4 5.5 16.5" stroke="#B85A52" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M-12 3.5 q-1.4 4.8 0 7.2 q1.4 -2.4 0 -7.2 Z" fill="#8FD6F2" opacity=".88" />
        </>
      )}
    </g>
  );
}

function HairFall({ long }) {
  if (!long) return null;
  return (
    <g>
      <path d="M-10 -20 C-26 -12 -28 22 -16 64 C-8 70 -4 48 -6 22 C-7 4 -4 -12 -10 -20 Z" fill="url(#hair3d)" />
      <path d="M6 -18 C20 -8 24 28 14 76 C6 70 8 40 10 16 C10 -2 8 -14 6 -18 Z" fill="url(#hair3d)" />
      <path d="M-8 6 C-14 28 -10 50 -6 64" stroke="#1A100C" strokeWidth="1.2" fill="none" opacity=".3" />
    </g>
  );
}

function Clothes({ long, dress, shirt, shirtDark, armsUp, reach, trousers, trousersDark }) {
  const skirt = dress || long;
  const leftArm = reach ? 'M-16 36 q-22 2 -36 -14' : armsUp ? 'M-18 36 q-16 -10 -20 -24' : 'M-18 38 q-8 18 -6 34';
  const leftSkin = reach ? 'M-50 18 q-4 -6 -5 -10' : armsUp ? 'M-36 4 q-2 -5 -2 -9' : 'M-24 68 q0 7 1 12';
  const leftHand = reach ? { cx: -56, cy: 4 } : armsUp ? { cx: -38, cy: -8 } : { cx: -23, cy: 82 };
  const rightArm = armsUp ? 'M18 36 q16 -10 20 -24' : 'M18 38 q8 18 6 34';
  const rightSkin = armsUp ? 'M36 4 q2 -5 2 -9' : 'M24 68 q0 7 -1 12';
  const rightHand = armsUp ? { cx: 38, cy: -8 } : { cx: 23, cy: 82 };
  return (
    <g>
      {skirt ? (
        <>
          <path d="M-22 30 C-26 36 -24 44 -16 52 L-22 110 Q0 120 22 110 L16 52 C24 44 26 36 22 30 C12 22 -12 22 -22 30 Z" fill={shirt} />
          <path d="M2 28 C16 34 18 48 14 54 L20 108 Q10 114 2 116 Z" fill={shirtDark} opacity=".35" />
        </>
      ) : (
        <>
          <path d="M-11 74 C-13 94 -12 108 -10 116 h9 C-1 98 -1 84 0 74 Z" fill={trousers} />
          <path d="M11 74 C13 94 12 108 10 116 h-9 C1 98 1 84 0 74 Z" fill={trousersDark} />
          <path d="M-22 30 C-26 38 -24 58 -20 74 C-8 80 8 80 20 74 C24 58 26 38 22 30 C12 22 -12 22 -22 30 Z" fill={shirt} />
          <path d="M2 28 C16 34 20 50 18 74 C8 78 2 78 0 74 C2 52 2 36 2 28 Z" fill={shirtDark} opacity=".38" />
          <path d="M-8 24 L0 34 L8 24" fill="#F4F7FB" />
          <path d="M0 34 L0 74" stroke={shirtDark} strokeWidth="1.2" opacity=".55" />
          {[48, 58, 68].map((cy) => <circle key={cy} cx="0" cy={cy} r="1.35" fill="#fff" opacity=".85" />)}
        </>
      )}
      <path d={leftArm} stroke={shirt} strokeWidth="7.5" fill="none" strokeLinecap="round" />
      <path d={rightArm} stroke={shirt} strokeWidth="7.5" fill="none" strokeLinecap="round" />
      <path d={leftSkin} stroke="#E0A87A" strokeWidth="6.5" fill="none" strokeLinecap="round" />
      <path d={rightSkin} stroke="#E0A87A" strokeWidth="6.5" fill="none" strokeLinecap="round" />
      <ellipse cx={leftHand.cx} cy={leftHand.cy} rx="4.2" ry="5.2" fill="url(#skin3d)" />
      <ellipse cx={rightHand.cx} cy={rightHand.cy} rx="4.2" ry="5.2" fill="url(#skin3d)" />
    </g>
  );
}

function Board({ show }) {
  return (
    <g
      className="scene-prop"
      style={{
        opacity: show ? 1 : 0,
        transform: show ? 'translate(0,0) scale(1)' : 'translateY(10px) scale(.96)',
        transition: 'opacity 0.7s ease 0.28s, transform 0.9s cubic-bezier(.22,1,.36,1) 0.28s',
        transformOrigin: 'center bottom',
      }}
    >
      <Mortarboard />
    </g>
  );
}

export function Person({
  x = 0, mood = 'neutral', shirt = '#5AA9E6', shirtDark = '#3E86C4',
  long = false, scale = 1, dress = false, graduated = false, receiving = false,
}) {
  const armsUp = mood === 'happy';
  const reach = receiving && !armsUp && !graduated;
  const trousers = long ? '#5B4A8A' : '#3F5C8A';
  const trousersDark = long ? '#45366C' : '#314872';
  const shoe = long ? '#C45C58' : '#E6EAF0';
  const faceMood = graduated && mood !== 'sad' ? 'happy' : mood;

  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <ellipse cx="0" cy="128" rx="32" ry="6.5" fill="url(#contact)" />
      <Sneaker x={-8} y={116} colour={shoe} />
      <Sneaker x={8} y={116} flip colour={shoe} />
      <g opacity={graduated ? 0 : 1} style={KIT_FADE}>
        <Clothes long={long} dress={dress} shirt={shirt} shirtDark={shirtDark}
          armsUp={armsUp} reach={reach} trousers={trousers} trousersDark={trousersDark} />
      </g>
      <g opacity={graduated ? 1 : 0} style={KIT_FADE}><GraduationGown /></g>
      <HairFall long={long} />
      <path d="M-8 18 C-9 22 -8 26 -6 28 h12 C8 26 9 22 8 18 Z" fill="url(#skin3d)" />
      <g transform="translate(0 2)"><Face mood={faceMood} long={long} /></g>
      <g transform="translate(0 10)"><Board show={graduated} /></g>
    </g>
  );
}

export function Child({
  x = 0, mood = 'neutral', shirt = '#59C08A', shirtDark = '#3E9A6B',
  long = false, graduated = false,
}) {
  const faceMood = graduated && mood !== 'sad' ? 'happy' : mood;
  return (
    <g transform={`translate(${x} 46) scale(.62)`}>
      <ellipse cx="0" cy="128" rx="28" ry="6" fill="url(#contact)" />
      <Sneaker x={-7} y={116} colour={long ? '#C45C58' : '#E6EAF0'} />
      <Sneaker x={7} y={116} flip colour={long ? '#C45C58' : '#E6EAF0'} />
      <g opacity={graduated ? 0 : 1} style={KIT_FADE}>
        <path d="M-9 76 C-11 96 -10 110 -8 116 h8 C0 100 0 86 1 76 Z" fill={long ? '#C45C58' : '#3F5C8A'} />
        <path d="M9 76 C11 96 10 110 8 116 h-8 C0 100 0 86 -1 76 Z" fill={long ? '#A34440' : '#314872'} />
        <path d="M-15 34 C-18 46 -17 62 -14 76 C-5 82 5 82 14 76 C17 62 18 46 15 34 C8 26 -8 26 -15 34 Z" fill={shirt} />
        <path d="M4 32 C11 38 14 52 13 76 C7 80 3 80 2 76 C4 56 4 40 4 32 Z" fill={shirtDark} opacity=".38" />
        <path d="M-15 40 q-9 16 -10 30" stroke={shirt} strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M15 40 q9 16 10 30" stroke={shirt} strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M-24 64 q-1 6 -1 9" stroke="#E0A87A" strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <path d="M24 64 q1 6 1 9" stroke="#E0A87A" strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <ellipse cx="-25" cy="75" rx="4" ry="5" fill="url(#skin3d)" />
        <ellipse cx="25" cy="75" rx="4" ry="5" fill="url(#skin3d)" />
      </g>
      <g opacity={graduated ? 1 : 0} style={KIT_FADE}><GraduationGown /></g>
      <HairFall long={long} />
      <path d="M-8 18 C-9 22 -8 26 -6 28 h12 C8 26 9 22 8 18 Z" fill="url(#skin3d)" />
      <g transform="translate(0 2)"><Face mood={faceMood} long={long} child /></g>
      <g transform="translate(0 10)"><Board show={graduated} /></g>
    </g>
  );
}
