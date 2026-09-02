import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Check, Pencil, ArrowRight, Sparkles, RotateCcw } from 'lucide-react';
import { QUESTIONS, GROUPS, visibleQuestions, isAnswered } from '../data/questions';
import { t, num } from '../utils/format';
import { startMusic } from '../utils/audio';

const DRAFT_KEY = 'ls_survey_draft';
const CLIENTS_KEY = 'ls_clients';

/* ---------------- small pieces ---------------- */

function ChoiceGrid({ q, lang, value, onPick }) {
  const cols = q.columns || 2;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 10 }}>
      {q.options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onPick(o.value)}
            className={lang === 'SI' ? 'si' : ''}
            style={{
              textAlign: 'left', padding: '14px 16px', cursor: 'pointer',
              borderRadius: 12, fontFamily: 'inherit', fontSize: '.92rem', fontWeight: on ? 650 : 500,
              border: `1.5px solid ${on ? 'var(--primary)' : 'var(--line)'}`,
              background: on ? 'var(--primary-soft)' : 'var(--surface)',
              color: on ? 'var(--primary-dark)' : 'var(--ink)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
              transition: 'all .14s',
            }}
          >
            <span>{t(o, lang)}</span>
            {on && <Check size={16} strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}

function ChildRows({ lang, count, value, onChange }) {
  const rows = Array.from({ length: count }, (_, i) => value?.[i] || { name: '', age: '' });
  const set = (i, patch) => {
    const next = rows.map((r, j) => (i === j ? { ...r, ...patch } : r));
    onChange(next);
  };
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '34px 1fr 130px', gap: 10, alignItems: 'center' }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10, background: 'var(--primary-soft)',
            color: 'var(--primary-dark)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '.85rem',
          }}>{i + 1}</div>
          <input
            className="input"
            placeholder={lang === 'SI' ? 'දරුවාගේ නම' : "Child's name"}
            value={r.name}
            onChange={(e) => set(i, { name: e.target.value })}
          />
          <input
            className="input"
            type="number" min="0" max="40"
            placeholder={lang === 'SI' ? 'වයස' : 'Age'}
            value={r.age}
            onChange={(e) => set(i, { age: e.target.value })}
          />
        </div>
      ))}
    </div>
  );
}

/** Human-readable version of a stored answer, for the collapsed row. */
function answerText(q, answers, lang) {
  const v = answers[q.id];
  if (q.type === 'choice') {
    const o = q.options.find((x) => x.value === v);
    return o ? t(o, lang) : '';
  }
  if (q.type === 'childAges') {
    return (v || []).map((c, i) => `${c.name || (lang === 'SI' ? 'දරුවා' : 'Child') + ' ' + (i + 1)} · ${c.age}`).join('   |   ');
  }
  if (q.id === 'monthlyIncome') return `LKR ${num(v)}`;
  if (q.id === 'age') return `${v} ${lang === 'SI' ? 'අවුරුදු' : 'years'}`;
  return String(v ?? '');
}

/* ---------------- main ---------------- */

const Survey = ({ lang, advisor, soundOn }) => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; }
  });
  const [editing, setEditing] = useState(null);
  // Typed questions advance only when the client presses Continue, so the
  // next question does not pop up halfway through typing a name.
  const [committed, setCommitted] = useState(() => {
    const draft = (() => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; } })();
    return new Set(QUESTIONS.filter((q) => isAnswered(q, draft)).map((q) => q.id));
  });
  const activeRef = useRef(null);
  const si = lang === 'SI';

  const needsCommit = (q) => q.type === 'text' || q.type === 'number' || q.type === 'childAges';
  const done = (q) => isAnswered(q, answers) && (!needsCommit(q) || committed.has(q.id));

  const vis = useMemo(() => visibleQuestions(answers), [answers]);
  const activeIdx = vis.findIndex((q) => !done(q));
  const complete = activeIdx === -1;
  const revealed = complete ? vis : vis.slice(0, activeIdx + 1);
  const answeredCount = vis.filter(done).length;
  const progress = Math.round((answeredCount / vis.length) * 100);

  const commit = (id) => {
    setCommitted((p) => new Set(p).add(id));
    setEditing(null);
  };

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
  }, [answers]);

  // Calm music behind the form. Browsers only allow audio after a
  // click, so this takes effect from the client's first answer.
  useEffect(() => {
    if (!soundOn) return;
    const kick = () => startMusic();
    window.addEventListener('pointerdown', kick, { once: true });
    return () => window.removeEventListener('pointerdown', kick);
  }, [soundOn]);

  // Bring the newly revealed question into view.
  useEffect(() => {
    const el = activeRef.current;
    if (el) {
      const id = setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
      return () => clearTimeout(id);
    }
  }, [activeIdx, editing]);

  const setValue = (id, value) => setAnswers((p) => ({ ...p, [id]: value }));

  const pick = (q, value) => {
    setAnswers((p) => {
      const next = { ...p, [q.id]: value };
      // Changing the child count resizes the child list.
      if (q.id === 'childrenCount') {
        const n = Number(value) || 0;
        const cur = Array.isArray(p.children) ? p.children : [];
        next.children = n === 0 ? [] : Array.from({ length: n }, (_, i) => cur[i] || { name: '', age: '' });
      }
      return next;
    });
    setEditing(null);
  };

  const finish = () => {
    const record = {
      id: `C${Date.now()}`,
      createdAt: new Date().toISOString(),
      advisor: advisor || 'advisor',
      answers,
    };
    try {
      const all = JSON.parse(localStorage.getItem(CLIENTS_KEY) || '[]');
      all.unshift(record);
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(all.slice(0, 300)));
    } catch { /* storage full or blocked — the report still works */ }
    localStorage.setItem('ls_active_client', JSON.stringify(record));
    navigate('/dreams');
  };

  const restart = () => {
    if (!window.confirm(si ? 'නව සේවාදායකයෙකු සඳහා පිරවීම නැවත ආරම්භ කරන්නද?' : 'Start a fresh form for a new client?')) return;
    setAnswers({});
    setCommitted(new Set());
    setEditing(null);
    document.querySelector('.app-main')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', paddingBottom: 120 }}>
      {/* header + progress */}
      <div style={{ marginBottom: 26 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
          <div>
            <div className="section-label">{si ? 'සේවාදායක තොරතුරු' : 'Client Intake'}</div>
            <h1 className={si ? 'si' : ''} style={{ marginTop: 4 }}>
              {si ? 'ඔබ ගැන කුඩා ප්‍රශ්න කිහිපයක්' : 'A few short questions about you'}
            </h1>
            <p className={si ? 'si muted' : 'muted'} style={{ marginTop: 6, fontSize: '.93rem' }}>
              {si
                ? 'එක් පිළිතුරක් දුන් සැණින් ඊළඟ ප්‍රශ්නය පහළින් දිස්වේ. විනාඩි දෙකකින් අවසන්.'
                : 'Each answer opens the next question below it. Takes about two minutes.'}
            </p>
          </div>
          <button className="btn btn-ghost no-print" onClick={restart} style={{ padding: '9px 14px', fontSize: '.82rem' }}>
            <RotateCcw size={15} /> {si ? 'නැවත' : 'Reset'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ flex: 1, height: 7, background: 'var(--line)', borderRadius: 99, overflow: 'hidden' }}>
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              style={{ height: '100%', background: 'linear-gradient(90deg,var(--primary),var(--navy-700))', borderRadius: 99 }}
            />
          </div>
          <span style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--ink-3)', minWidth: 78, textAlign: 'right' }}>
            {answeredCount} / {vis.length} {si ? 'සම්පූර්ණයි' : 'done'}
          </span>
        </div>
      </div>

      {/* question stack */}
      <div style={{ display: 'grid', gap: 12 }}>
        {revealed.map((q, i) => {
          const answered = done(q);
          const isActive = (!complete && i === activeIdx) || editing === q.id;
          const showGroupHeader = i === 0 || revealed[i - 1].group !== q.group;

          if (answered && !isActive) {
            return (
              <React.Fragment key={q.id}>
                {showGroupHeader && <GroupHeader group={q.group} lang={lang} />}
                <motion.button
                  layout
                  type="button"
                  onClick={() => setEditing(q.id)}
                  style={{
                    textAlign: 'left', background: 'var(--surface)', border: '1px solid var(--line)',
                    borderRadius: 14, padding: '14px 18px', cursor: 'pointer', width: '100%',
                    display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'inherit',
                  }}
                >
                  <span style={{
                    width: 22, height: 22, borderRadius: 99, background: 'var(--success-soft)',
                    color: 'var(--success)', display: 'grid', placeItems: 'center', flexShrink: 0,
                  }}>
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className={si ? 'si' : ''} style={{ display: 'block', fontSize: '.78rem', color: 'var(--ink-3)', marginBottom: 1 }}>
                      {t(q.label, lang)}
                    </span>
                    <span className={si ? 'si' : ''} style={{ display: 'block', fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {answerText(q, answers, lang)}
                    </span>
                  </span>
                  <Pencil size={15} color="var(--ink-3)" />
                </motion.button>
              </React.Fragment>
            );
          }

          return (
            <React.Fragment key={q.id}>
              {showGroupHeader && <GroupHeader group={q.group} lang={lang} />}
              <motion.div
                layout
                ref={isActive ? activeRef : null}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="card"
                style={{ padding: 24, borderColor: isActive ? 'var(--primary)' : 'var(--line)', boxShadow: isActive ? '0 10px 30px rgba(11,95,255,.10)' : 'var(--sh-sm)' }}
              >
                <label className={si ? 'si' : ''} style={{ display: 'block', fontSize: '1.06rem', fontWeight: 650, color: 'var(--ink)', marginBottom: q.hint ? 4 : 14 }}>
                  {t(q.label, lang)}
                </label>
                {q.hint && (
                  <p className={si ? 'si muted' : 'muted'} style={{ fontSize: '.85rem', marginBottom: 14 }}>{t(q.hint, lang)}</p>
                )}

                {q.type === 'choice' && (
                  <ChoiceGrid q={q} lang={lang} value={answers[q.id]} onPick={(v) => pick(q, v)} />
                )}

                {(q.type === 'text' || q.type === 'number') && (
                  <FreeInput
                    q={q} lang={lang}
                    value={answers[q.id] ?? ''}
                    onChange={(v) => setValue(q.id, v)}
                    onCommit={() => commit(q.id)}
                  />
                )}

                {q.type === 'childAges' && (
                  <>
                    <ChildRows lang={lang} count={Number(answers.childrenCount) || 0} value={answers.children} onChange={(v) => setValue('children', v)} />
                    <button
                      className="btn btn-primary"
                      style={{ marginTop: 16 }}
                      disabled={!isAnswered(q, answers)}
                      onClick={() => commit(q.id)}
                    >
                      {si ? 'ඉදිරියට' : 'Continue'} <ArrowRight size={17} />
                    </button>
                  </>
                )}
              </motion.div>
            </React.Fragment>
          );
        })}
      </div>

      {/* finish */}
      <AnimatePresence>
        {complete && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              marginTop: 24, padding: 28, borderRadius: 20, color: '#fff',
              background: 'linear-gradient(135deg,var(--navy-900),var(--navy-700))',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24,
              boxShadow: 'var(--sh-lg)',
            }}
          >
            <div>
              <h3 className={si ? 'si' : ''} style={{ color: '#fff', fontSize: '1.3rem' }}>
                {si ? 'සියල්ල සම්පූර්ණයි. ස්තූතියි!' : 'All done. Thank you!'}
              </h3>
              <p className={si ? 'si' : ''} style={{ color: 'rgba(255,255,255,.72)', marginTop: 5, fontSize: '.92rem' }}>
                {si ? 'දැන් ඔබේ සිහින ගැන කතා කරමු.' : 'Now let us talk about your dreams.'}
              </p>
            </div>
            <button className="btn btn-lg" onClick={finish} style={{ background: '#fff', color: 'var(--navy-900)', flexShrink: 0 }}>
              <Sparkles size={18} /> {si ? 'ඊළඟ පියවර' : 'Next step'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function GroupHeader({ group, lang }) {
  return (
    <div className="section-label" style={{ marginTop: 14, marginBottom: 2, paddingLeft: 2 }}>
      {t(GROUPS[group], lang)}
    </div>
  );
}

function FreeInput({ q, lang, value, onChange, onCommit }) {
  const si = lang === 'SI';
  const err = value !== '' && q.validate ? q.validate(value) : null;
  const ok = q.validate ? !q.validate(value) : String(value).trim() !== '';
  const ref = useRef(null);

  useEffect(() => { ref.current?.focus(); }, []);

  return (
    <>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {q.prefix && (
          <span style={{ position: 'absolute', left: 16, fontWeight: 700, color: 'var(--ink-3)', fontSize: '.9rem', pointerEvents: 'none' }}>{q.prefix}</span>
        )}
        <input
          ref={ref}
          className="input input-lg"
          type={q.type === 'number' ? 'number' : 'text'}
          min={q.min} max={q.max}
          placeholder={t(q.placeholder, lang)}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && ok) onCommit(); }}
          style={{ paddingLeft: q.prefix ? 62 : undefined }}
        />
      </div>
      {err && <p style={{ color: 'var(--danger)', fontSize: '.82rem', marginTop: 8 }}>{t(err, lang)}</p>}
      <button className="btn btn-primary" style={{ marginTop: 16 }} disabled={!ok} onClick={onCommit}>
        {si ? 'ඉදිරියට' : 'Continue'} <ArrowRight size={17} />
      </button>
    </>
  );
}

export default Survey;
