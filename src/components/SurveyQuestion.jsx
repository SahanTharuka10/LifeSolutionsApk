import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, Pencil, ArrowRight } from 'lucide-react';
import MoneyInput from './MoneyInput';
import { GROUPS, isAnswered, answerText } from '../data/questions';
import { sfxHover } from '../utils/audio';
import { t } from '../utils/format';

/* ============================================================
   ONE QUESTION, ON A CARD
   ------------------------------------------------------------
   The card is put on screen the moment Jeni starts asking, so
   the words are readable while she says them. Its controls stay
   out until she has finished — the space they will take is
   already reserved, so nothing jumps when they arrive.
   ============================================================ */

export function GroupHeader({ group, lang }) {
  return <div className="q-group">{t(GROUPS[group], lang)}</div>;
}

export function AnsweredRow({ q, answers, lang, onEdit }) {
  const si = lang === 'SI';
  return (
    <motion.button layout type="button" className="q-done" onClick={onEdit} onMouseEnter={sfxHover}>
      <span className="q-done-tick"><Check size={13} strokeWidth={3} /></span>
      <span className="q-done-text">
        <span className={si ? 'si q-done-label' : 'q-done-label'}>{t(q.label, lang)}</span>
        <span className={si ? 'si q-done-value' : 'q-done-value'}>{answerText(q, answers, lang)}</span>
      </span>
      <Pencil size={15} />
    </motion.button>
  );
}

function Choices({ q, lang, value, onPick }) {
  const si = lang === 'SI';
  return (
    <div className="q-choices" style={{ '--cols': Math.min(q.columns || 2, 3) }}>
      {q.options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            className={`q-choice${on ? ' on' : ''}${si ? ' si' : ''}`}
            onMouseEnter={sfxHover}
            onClick={() => onPick(o.value)}
          >
            <span>{t(o, lang)}</span>
            {on && <Check size={16} strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}

function FreeInput({ q, lang, value, onChange, onCommit }) {
  const si = lang === 'SI';
  const ref = useRef(null);
  const err = value !== '' && q.validate ? q.validate(value) : null;
  const ok = q.validate ? !q.validate(value) : String(value).trim() !== '';

  useEffect(() => { ref.current?.focus(); }, []);

  const enterCommits = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (ok) onCommit(); } };

  return (
    <>
      <div className="q-entry">
        {q.prefix && <span className="q-prefix">{q.prefix}</span>}
        {q.money ? (
          <MoneyInput
            ref={ref}
            className="input input-lg"
            placeholder={t(q.placeholder, lang)}
            value={value}
            onChange={onChange}
            onKeyDown={enterCommits}
            style={q.prefix ? { paddingLeft: 'var(--q-prefix-pad)' } : undefined}
          />
        ) : (
          <input
            ref={ref}
            className="input input-lg"
            type={q.type === 'number' ? 'number' : 'text'}
            min={q.min} max={q.max}
            placeholder={t(q.placeholder, lang)}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={enterCommits}
            style={q.prefix ? { paddingLeft: 'var(--q-prefix-pad)' } : undefined}
          />
        )}
      </div>
      {err && <p className={si ? 'si q-error' : 'q-error'}>{t(err, lang)}</p>}
      <button className="btn btn-primary q-next" disabled={!ok} onMouseEnter={sfxHover} onClick={onCommit}>
        {si ? 'ඉදිරියට' : 'Continue'} <ArrowRight size={17} />
      </button>
    </>
  );
}

function ChildRows({ lang, rows, onRow, onCommit, canCommit }) {
  const si = lang === 'SI';
  return (
    <>
      <div className="q-children">
        {rows.map((r, i) => (
          <div key={i} className="q-child-row">
            <span className="q-child-n">{i + 1}</span>
            <input
              className="input"
              placeholder={si ? 'දරුවාගේ නම' : "Child's name"}
              value={r.name}
              onChange={(e) => onRow(i, { name: e.target.value })}
            />
            <input
              className="input" type="number" min="0" max="40"
              placeholder={si ? 'වයස' : 'Age'}
              value={r.age}
              onChange={(e) => onRow(i, { age: e.target.value })}
            />
          </div>
        ))}
      </div>
      <button className="btn btn-primary q-next" disabled={!canCommit} onMouseEnter={sfxHover} onClick={onCommit}>
        {si ? 'ඉදිරියට' : 'Continue'} <ArrowRight size={17} />
      </button>
    </>
  );
}

export default function QuestionCard({
  q, lang, answers, ready, cardRef, onPick, onValue, onCommit, childRows, onChildRow,
}) {
  const si = lang === 'SI';
  return (
    <motion.div
      layout
      ref={cardRef}
      className="q-card on"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      <label className={si ? 'si q-label' : 'q-label'}>{t(q.label, lang)}</label>
      {q.hint && <p className={si ? 'si q-hint' : 'q-hint'}>{t(q.hint, lang)}</p>}

      <div className="q-control">
        {!ready && (
          <div className="q-waiting" aria-label={si ? 'ජෙනී කතා කරමින්' : 'Jeni is speaking'}>
            <span /><span /><span />
          </div>
        )}

        {ready && q.type === 'choice' && (
          <Choices q={q} lang={lang} value={answers[q.id]} onPick={onPick} />
        )}

        {ready && (q.type === 'text' || q.type === 'number') && (
          <FreeInput
            q={q} lang={lang}
            value={answers[q.id] ?? ''}
            onChange={onValue}
            onCommit={onCommit}
          />
        )}

        {ready && q.type === 'childAges' && (
          <ChildRows
            lang={lang}
            rows={childRows}
            onRow={onChildRow}
            onCommit={onCommit}
            canCommit={isAnswered(q, { ...answers, children: childRows })}
          />
        )}
      </div>
    </motion.div>
  );
}
