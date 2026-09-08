import React, { useEffect, useRef } from 'react';
import { t } from '../utils/format';

/* ============================================================
   JENI
   ------------------------------------------------------------
   The assistant, as a face and a thread of messages. She holds no
   logic of her own: whoever renders her decides what she says and
   when. That keeps the conversation in the screen that owns the
   data, and keeps her reusable beside the intake and beside the
   goal table.
   ============================================================ */

/** Her face, the same machine as the full figure, at thread size. */
export function JeniAvatar({ size = 56, speaking = false }) {
  return (
    <span className={`jeni-avatar${speaking ? ' speaking' : ''}`} style={{ width: size, height: size }}>
      <svg viewBox="-34 -34 68 68" aria-hidden="true">
        <defs>
          <linearGradient id="jeni-shell" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#F4F8FF" />
            <stop offset="45%" stopColor="#CBD9F2" />
            <stop offset="100%" stopColor="#8FA6CE" />
          </linearGradient>
          <radialGradient id="jeni-eye" cx="42%" cy="36%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="36%" stopColor="#8FD9FF" />
            <stop offset="100%" stopColor="#2E86D8" />
          </radialGradient>
          <linearGradient id="jeni-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E8BC4E" />
            <stop offset="100%" stopColor="#5B85F5" />
          </linearGradient>
        </defs>

        <circle cx="0" cy="0" r="32" fill="none" stroke="url(#jeni-ring)" strokeWidth="2" opacity=".85" />
        <circle cx="0" cy="0" r="28" fill="#101F3C" />

        {/* antenna */}
        <rect x="-1.4" y="-27" width="2.8" height="7" rx="1.4" fill="#7C93BE" />
        <circle cx="0" cy="-28" r="3.4" fill="#E8BC4E" />

        {/* ear pods */}
        <rect x="-27" y="-8" width="6" height="16" rx="3" fill="#22396E" />
        <rect x="21" y="-8" width="6" height="16" rx="3" fill="#22396E" />

        {/* helmet and visor */}
        <rect x="-21" y="-20" width="42" height="40" rx="14" fill="url(#jeni-shell)" />
        <path d="M-21 -6 q0 -14 11 -14 h20 q11 0 11 14 q-21 -8 -42 0 Z" fill="#FFFFFF" opacity=".55" />
        <rect x="-16" y="-15" width="32" height="29" rx="11" fill="#0A1428" />
        <rect x="-16" y="-15" width="32" height="29" rx="11" fill="none" stroke="url(#jeni-ring)" strokeWidth="1.2" opacity=".7" />

        {/* eyes, and the equaliser that only moves with audio */}
        <ellipse cx="-7" cy="-3.5" rx="4.4" ry="4.8" fill="url(#jeni-eye)" />
        <ellipse cx="7" cy="-3.5" rx="4.4" ry="4.8" fill="url(#jeni-eye)" />
        <circle cx="-8.4" cy="-5.2" r="1.3" fill="#FFFFFF" opacity=".95" />
        <circle cx="5.6" cy="-5.2" r="1.3" fill="#FFFFFF" opacity=".95" />
        <g className="jeni-avatar-eq">
          <rect x="-7.5" y="6" width="2.4" height="4" rx="1.2" fill="#8FD9FF" />
          <rect x="-1.2" y="5" width="2.4" height="6" rx="1.2" fill="#BDEBFF" />
          <rect x="5.1" y="6" width="2.4" height="4" rx="1.2" fill="#8FD9FF" />
        </g>
      </svg>
    </span>
  );
}

/**
 * The message thread.
 *
 * messages: [{ id, from: 'jeni' | 'client', text }] where text is either a
 *           { en, si } pair — resolved here, at render, so a language switch
 *           carries the whole conversation with it — or a plain string for
 *           something the client typed, which belongs to no language.
 * typing:   show the three dots while she is composing
 */
export default function Jeni({ messages, typing = false, lang = 'EN', children, compact = false }) {
  const si = lang === 'SI';
  const threadRef = useRef(null);
  const footRef = useRef(null);

  // Scrolling the thread itself rather than calling scrollIntoView: the
  // latter walks up the ancestors and can drag the whole page sideways.
  const toEnd = () => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  useEffect(toEnd, [messages, typing]);

  // The answer control appears under the thread once Jeni stops talking,
  // and it is taller than the space it took up. Follow it down, or her
  // last line ends up hidden behind it.
  useEffect(() => {
    const foot = footRef.current;
    if (!foot || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(toEnd);
    ro.observe(foot);
    return () => ro.disconnect();
  }, [children]);

  return (
    <div className={`jeni${compact ? ' compact' : ''}`}>
      <div className="jeni-head">
        <JeniAvatar size={compact ? 44 : 56} speaking={typing} />
        <div>
          <div className="jeni-name">Jeni</div>
          <div className={si ? 'si jeni-role' : 'jeni-role'}>
            {si ? 'ඔබේ සහායක' : 'Your assistant'}
          </div>
        </div>
      </div>

      <div className="jeni-thread" ref={threadRef} role="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`jeni-msg from-${m.from}`}>
            <div className={si ? 'si jeni-bubble' : 'jeni-bubble'}>
              {typeof m.text === 'string' ? m.text : t(m.text, lang)}
            </div>
          </div>
        ))}

        {typing && (
          <div className="jeni-msg from-jeni">
            <div className="jeni-bubble jeni-typing" aria-label={si ? 'ලියමින්' : 'Typing'}>
              <span /><span /><span />
            </div>
          </div>
        )}
      </div>

      {children && <div className="jeni-foot" ref={footRef}>{children}</div>}
    </div>
  );
}
