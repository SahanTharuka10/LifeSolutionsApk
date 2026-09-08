import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, RotateCcw, Info } from 'lucide-react';
import JeniCharacter from './JeniCharacter';
import QuestionCard, { GroupHeader, AnsweredRow } from './SurveyQuestion';
import { QUESTIONS, visibleQuestions, isAnswered } from '../data/questions';
import { OPENING, helloSay, summary, SUMMARY_NOTE, TO_DREAMS } from '../data/jeni';
import { onVoiceStateChange } from '../utils/voiceover';
import { createDialogue } from '../utils/dialogue';
import { stopMusic, sfxClick, sfxHover, sfxCardSelect, sfxPageTransition } from '../utils/audio';
import { t, firstName } from '../utils/format';

/* ============================================================
   STAGE 1 — the details, taken with Jeni in the room
   ------------------------------------------------------------
   The card stack is the client's, the voice is hers. She asks
   each question out loud; the card carrying it appears as she
   starts, and its controls arrive when she stops. Her name for
   the client comes from the intro film, so the first thing she
   says here already knows who she is talking to.
   ============================================================ */

const DRAFT_KEY = 'ls_survey_draft';
const CLIENTS_KEY = 'ls_clients';

const readDraft = () => {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; }
};

const Survey = ({ lang, advisor }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const si = lang === 'SI';

  const introName = location.state?.name;

  /* The name arrives from the film, so it opens as an answered row rather
     than as the first question. Typed answers only count as given once
     they are committed, so it has to be seeded on both sides. */
  const start = useMemo(() => {
    const draft = readDraft();
    const opening = introName ? { ...draft, fullName: introName } : draft;
    return {
      answers: opening,
      committed: new Set(QUESTIONS.filter((q) => isAnswered(q, opening)).map((q) => q.id)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [answers, setAnswers] = useState(start.answers);
  const [committed, setCommitted] = useState(start.committed);
  const [asked, setAsked] = useState(() => new Set(introName ? ['fullName'] : []));
  const [editing, setEditing] = useState(null);
  const [childRows, setChildRows] = useState([]);
  const [awaiting, setAwaiting] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const [finished, setFinished] = useState(false);

  const dialogue = useRef(null);
  const activeRef = useRef(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => onVoiceStateChange((s) => setSpeaking(s.speaking)), []);
  useEffect(() => { stopMusic(0.8); }, []);
  useEffect(() => { localStorage.setItem(DRAFT_KEY, JSON.stringify(answers)); }, [answers]);

  const says = useCallback((...steps) => {
    setAwaiting(false);
    dialogue.current?.say(...steps);
  }, []);

  /* ---- she opens, knowing the name already ---- */
  useEffect(() => {
    const runner = createDialogue({
      lang: () => langRef.current,
      onTyping: () => {},
      onSay: (step) => { if (step.greets) setGreeted(true); },
      onIdle: () => setAwaiting(true),
    });
    dialogue.current = runner;

    const who = firstName(introName || readDraft().fullName);
    runner.say(
      who && {
        text: {
          en: OPENING.hello.en.replace('{name}', who),
          si: OPENING.hello.si.replace('{name}', who),
          siSay: helloSay(who, 'SI'),
        },
        think: 900,
      },
      { text: OPENING.intro, voiceId: 'jeni_intro' },
      { text: OPENING.begin, voiceId: 'jeni_begin', greets: true },
    );

    return () => { runner.cancel(); dialogue.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const needsCommit = (q) => q.type === 'text' || q.type === 'number' || q.type === 'childAges';
  const done = (q) => isAnswered(q, answers) && (!needsCommit(q) || committed.has(q.id));

  const vis = useMemo(() => visibleQuestions(answers), [answers]);
  const activeIdx = vis.findIndex((q) => !done(q));
  const complete = activeIdx === -1;
  const current = complete ? null : vis[activeIdx];
  const answered = vis.filter(done).length;
  const progress = Math.round((answered / vis.length) * 100);

  /* ---- one question, asked out loud, then its controls ---- */
  useEffect(() => {
    if (!current || asked.has(current.id) || editing) return;
    setAsked((p) => new Set(p).add(current.id));
    if (current.type === 'childAges') {
      const n = Number(answers.childrenCount) || 0;
      setChildRows(Array.from({ length: n }, (_, i) => answers.children?.[i] || { name: '', age: '' }));
    }
    says({ text: current.label, voiceId: `q_${current.id}`, think: 600 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, editing]);

  /* ---- the summing-up ---- */
  useEffect(() => {
    if (!complete || finished || !greeted) return;
    setFinished(true);
    says(
      ...summary(answers).map((text, i) => ({ text, think: i === 0 ? 900 : 260 })),
      { text: TO_DREAMS, voiceId: 'jeni_to_dreams', think: 400 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete, greeted]);

  useEffect(() => {
    const el = activeRef.current;
    if (!el) return undefined;
    const id = setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 140);
    return () => clearTimeout(id);
  }, [current?.id, editing, finished]);

  const setValue = (id, value) => setAnswers((p) => ({ ...p, [id]: value }));

  const commit = (q) => {
    sfxClick();
    setAwaiting(false);
    if (q.type === 'childAges') setAnswers((p) => ({ ...p, children: childRows }));
    setCommitted((p) => new Set(p).add(q.id));
    setEditing(null);
  };

  const pick = (q, value) => {
    sfxCardSelect();
    setAwaiting(false);
    setAnswers((p) => {
      const next = { ...p, [q.id]: value };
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
    sfxClick();
    sfxPageTransition();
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
    } catch { /* storage full — the report still works from the active record */ }
    localStorage.setItem('ls_active_client', JSON.stringify(record));
    navigate('/dreams');
  };

  const restart = () => {
    sfxClick();
    dialogue.current?.cancel();
    localStorage.removeItem(DRAFT_KEY);
    sessionStorage.removeItem('ls_intro_watched');
    navigate('/intro', { replace: true });
  };

  const revealed = complete ? vis : vis.slice(0, activeIdx + 1);
  const lines = finished ? summary(answers) : [];

  return (
    <div className="intake-stage">
      <div className="intake-jeni">
        <JeniCharacter speaking={speaking} greeting={!greeted} listening={awaiting} size={300} />
      </div>

      <div className="intake-body">
        <header className="intake-head">
          <div>
            <div className="section-label">{si ? 'සේවාදායක තොරතුරු' : 'Client Intake'}</div>
            <h1 className={si ? 'si' : ''}>
              {si ? 'ඔබ ගැන කුඩා ප්‍රශ්න කිහිපයක්' : 'A few short questions about you'}
            </h1>
          </div>
          <button className="btn btn-ghost btn-sm no-print" onMouseEnter={sfxHover} onClick={restart}>
            <RotateCcw size={15} /> {si ? 'නැවත' : 'Restart'}
          </button>
        </header>

        <div className="intake-progress">
          <div className="intake-bar">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
          <span>{answered} / {vis.length} {si ? 'සම්පූර්ණයි' : 'done'}</span>
        </div>

        <div className="intake-stack">
          {revealed.map((q, i) => {
            const isActive = editing ? editing === q.id : (q === current && asked.has(q.id));
            const header = i === 0 || revealed[i - 1].group !== q.group;

            if (done(q) && !isActive) {
              return (
                <React.Fragment key={q.id}>
                  {header && <GroupHeader group={q.group} lang={lang} />}
                  <AnsweredRow q={q} answers={answers} lang={lang} onEdit={() => setEditing(q.id)} />
                </React.Fragment>
              );
            }

            if (!isActive) return null;

            return (
              <React.Fragment key={q.id}>
                {header && <GroupHeader group={q.group} lang={lang} />}
                <QuestionCard
                  q={q}
                  lang={lang}
                  answers={answers}
                  ready={awaiting || editing === q.id}
                  cardRef={activeRef}
                  childRows={childRows}
                  onPick={(v) => pick(q, v)}
                  onValue={(v) => setValue(q.id, v)}
                  onCommit={() => commit(q)}
                  onChildRow={(idx, patch) =>
                    setChildRows((p) => p.map((x, j) => (idx === j ? { ...x, ...patch } : x)))}
                />
              </React.Fragment>
            );
          })}
        </div>

        <AnimatePresence>
          {finished && (
            <motion.section
              className="intake-summary"
              ref={activeRef}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="intake-summary-lines">
                {lines.map((l, i) => (
                  <p key={i} className={si ? 'si' : ''}>{t(l, lang)}</p>
                ))}
              </div>

              <p className={si ? 'si intake-note' : 'intake-note'}>
                <Info size={13} /> {t(SUMMARY_NOTE, lang)}
              </p>

              <button className="btn btn-lg intake-cta" onMouseEnter={sfxHover} onClick={finish}>
                <Sparkles size={18} />
                <span className={si ? 'si' : ''}>
                  {si ? 'මගේ සිහින ගැන කතා කරමු' : 'Let us talk about my dreams'}
                </span>
              </button>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Survey;
