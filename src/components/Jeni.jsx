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

/** Her face. Drawn, like everything else here, rather than shipped. */
export function JeniAvatar({ size = 56, speaking = false }) {
  return (
    <span className={`jeni-avatar${speaking ? ' speaking' : ''}`} style={{ width: size, height: size }}>
      <svg viewBox="-34 -34 68 68" aria-hidden="true">
        <defs>
          <radialGradient id="jeni-skin" cx="36%" cy="28%">
            <stop offset="0%" stopColor="#FFE6CE" />
            <stop offset="60%" stopColor="#F4C49B" />
            <stop offset="100%" stopColor="#D9A175" />
          </radialGradient>
          <radialGradient id="jeni-hair" cx="34%" cy="22%">
            <stop offset="0%" stopColor="#4A3550" />
            <stop offset="60%" stopColor="#2E2136" />
            <stop offset="100%" stopColor="#1D1424" />
          </radialGradient>
          <linearGradient id="jeni-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E8BC4E" />
            <stop offset="100%" stopColor="#5B85F5" />
          </linearGradient>
        </defs>

        <circle cx="0" cy="0" r="32" fill="none" stroke="url(#jeni-ring)" strokeWidth="2" opacity=".85" />
        <circle cx="0" cy="0" r="28" fill="#132444" />

        {/* hair behind */}
        <path d="M-22 2 C-24 -20 -12 -27 0 -27 C12 -27 24 -20 22 2 C22 12 18 20 14 24 L-14 24 C-18 20 -22 12 -22 2 Z" fill="url(#jeni-hair)" />
        {/* face */}
        <ellipse cx="0" cy="-1" rx="15.5" ry="16.5" fill="url(#jeni-skin)" />
        {/* fringe */}
        <path d="M-16 -4 C-17 -18 -9 -24 0 -24 C9 -24 17 -18 16 -4 C13 -13 8 -16 0 -16 C-8 -16 -13 -13 -16 -4 Z" fill="url(#jeni-hair)" />
        {/* brows and eyes */}
        <path d="M-9.5 -6.5 Q-6 -9 -2.5 -6.5" stroke="#3A2C26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M2.5 -6.5 Q6 -9 9.5 -6.5" stroke="#3A2C26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <ellipse cx="-5.6" cy="-1" rx="3.2" ry="3.6" fill="#fff" />
        <ellipse cx="5.6" cy="-1" rx="3.2" ry="3.6" fill="#fff" />
        <circle cx="-5.4" cy="-.6" r="2.2" fill="#4A3324" />
        <circle cx="5.8" cy="-.6" r="2.2" fill="#4A3324" />
        <circle cx="-4.7" cy="-1.6" r=".9" fill="#fff" />
        <circle cx="6.5" cy="-1.6" r=".9" fill="#fff" />
        {/* cheeks and a small, steady smile */}
        <ellipse cx="-10" cy="4" rx="3" ry="2" fill="#F0907F" opacity=".38" />
        <ellipse cx="10" cy="4" rx="3" ry="2" fill="#F0907F" opacity=".38" />
        <path d="M-4.5 7.5 Q0 11 4.5 7.5" stroke="#8E4038" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        {/* collar */}
        <path d="M-15 24 Q0 30 15 24 L15 30 L-15 30 Z" fill="#2C4680" />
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
