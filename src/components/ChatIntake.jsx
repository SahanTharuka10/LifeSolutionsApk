import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, Send } from 'lucide-react';
import Jeni from './Jeni';
import JeniCharacter from './JeniCharacter';
import { QUESTIONS, visibleQuestions, isAnswered } from '../data/questions';
import { greeting, greetingId, OPENING, honorificById, reflection, TO_DREAMS } from '../data/jeni';
import { speakLine, speakDynamic, stopVoiceover, onSpeechEnd } from '../utils/voiceover';
import { startMusic } from '../utils/audio';
import { onUtteranceEnd } from '../utils/speech';
import { t, num } from '../utils/format';

const DRAFT_KEY = 'ls_survey_draft';
const CLIENTS_KEY = 'ls_clients';

let seq = 0;
const nextId = () => `m${++seq}`;

/**
 * Stage 1, as a conversation.
 *
 * The questions, their conditions and their validation are unchanged —
 * this reads the same `questions.js` the form did and writes the same
 * three storage keys. Only the surface is different: Jeni asks, the
 * client answers, and the answers stack up as a thread rather than a
 * column of fields.
 */
export default function ChatIntake({ lang, advisor, soundOn = true }) {
  const navigate = useNavigate();
  const si = lang === 'SI';
  const L = si ? 'si' : 'en';

  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch { return {}; }
  });
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState('name');   // name -> questions -> done
  const [draftText, setDraftText] = useState('');
  const [childRows, setChildRows] = useState([]);
  /* True while audio is actually playing, so her mouth only moves when
     there is something to hear. Both routes report back when they end. */
  const [speaking, setSpeaking] = useState(false);
  const [waving, setWaving] = useState(true);

  const timers = useRef([]);
  const inputRef = useRef(null);
  const at = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => {
    const pending = timers.current;
    const done = () => setSpeaking(false);
    onSpeechEnd(done);
    onUtteranceEnd(done);
    return () => {
      pending.forEach(clearTimeout);
      onSpeechEnd(null);
      onUtteranceEnd(null);
      stopVoiceover();
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setWaving(false), 3200);
    return () => clearTimeout(id);
  }, []);

  /* Music behind the conversation. Arriving from the welcome screen it is
     already playing; landing here directly, browsers only allow audio
     after a click, so it starts on the client's first touch. */
  useEffect(() => {
    if (!soundOn) return undefined;
    startMusic('calm');
    const kick = () => startMusic('calm');
    window.addEventListener('pointerdown', kick, { once: true });
    return () => window.removeEventListener('pointerdown', kick);
  }, [soundOn]);

  const honorific = honorificById(answers.honorific);
  const say = (text) => setMessages((m) => [...m, { id: nextId(), from: 'jeni', text }]);
  const client = (text) => setMessages((m) => [...m, { id: nextId(), from: 'client', text }]);

  /**
   * Jeni pauses, then speaks and posts the same line. `voiceId` picks
   * the pre-rendered audio where one exists; without it the line
   * carries a name or a number and goes to the system voice.
   */
  const says = (text, delay = 700, voiceId = null) => {
    setTyping(true);
    at(delay, () => {
      setTyping(false);
      say(text);
      setSpeaking(true);
      if (voiceId) speakLine(voiceId, L);
      else speakDynamic(text, L);
    });
  };

  /* ---- the opening ---- */
  useEffect(() => {
    const g = t(greeting(), lang);
    const h = t(honorific, lang);
    says(`${g}, ${h}`, 900, `jeni_${greetingId()}`);
    at(2800, () => says(t(OPENING.askName, lang), 300, 'jeni_ask_name'));
    at(1300, () => inputRef.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => visibleQuestions(answers), [answers]);
  const current = stage === 'questions'
    ? visible.find((q) => q.id !== 'fullName' && !isAnswered(q, answers))
    : null;

  /* ---- ask the next question whenever one becomes current ---- */
  const askedRef = useRef(new Set());
  useEffect(() => {
    if (stage !== 'questions' || !current) return;
    if (askedRef.current.has(current.id)) return;
    askedRef.current.add(current.id);
    says(t(current.label, lang), 620, `q_${current.id}`);
    if (current.type === 'childAges') {
      const n = Number(answers.childrenCount) || 0;
      setChildRows(Array.from({ length: n }, (_, i) => answers.children?.[i] || { name: '', age: '' }));
    }
    at(900, () => { if (current.type === 'text' || current.type === 'number') inputRef.current?.focus(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, current?.id]);

  /* ---- everything answered ---- */
  useEffect(() => {
    if (stage !== 'questions' || current) return;
    if (!visible.every((q) => isAnswered(q, answers))) return;
    setStage('done');
    says(t(reflection(answers), lang), 900);
    at(4200, () => says(t(TO_DREAMS, lang), 400, 'jeni_to_dreams'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, current]);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
  }, [answers]);

  const commitName = () => {
    const name = draftText.trim();
    if (name.length < 3) return;
    client(name);
    setDraftText('');
    setAnswers((p) => ({ ...p, fullName: name }));
    const first = name.split(/\s+/)[0];
    says(t(OPENING.hello, lang).replace('{name}', first), 800);
    at(2000, () => says(t(OPENING.intro, lang), 500, 'jeni_intro'));
    at(4200, () => setStage('questions'));
  };

  const answerChoice = (q, opt) => {
    client(t(opt, lang));
    setAnswers((p) => {
      const next = { ...p, [q.id]: opt.value };
      if (q.id === 'childrenCount') {
        const n = Number(opt.value) || 0;
        const cur = Array.isArray(p.children) ? p.children : [];
        next.children = n === 0 ? [] : Array.from({ length: n }, (_, i) => cur[i] || { name: '', age: '' });
      }
      return next;
    });
  };

  const answerTyped = (q) => {
    const v = draftText.trim();
    if (!v || (q.validate && q.validate(v))) return;
    client(q.id === 'monthlyIncome' ? `LKR ${num(v)}` : v);
    setDraftText('');
    setAnswers((p) => ({ ...p, [q.id]: v }));
  };

  const answerChildren = () => {
    const ok = childRows.every((c) => String(c.age).trim() !== '' && Number(c.age) >= 0);
    if (!ok) return;
    client(childRows.map((c, i) => `${c.name || `#${i + 1}`} · ${c.age}`).join(',  '));
    setAnswers((p) => ({ ...p, children: childRows }));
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
    } catch { /* storage full or blocked — the session still continues */ }
    localStorage.setItem('ls_active_client', JSON.stringify(record));
    navigate('/dreams');
  };

  const err = current?.validate && draftText.trim() ? current.validate(draftText.trim()) : null;

  return (
    <div className="chat-stage">
      <JeniCharacter speaking={speaking} greeting={waving} size={300} />
      <Jeni messages={messages} typing={typing} si={si}>
        {/* ---- what the client can do right now ---- */}

        {stage === 'name' && (
          <div className="chat-entry">
            <input
              ref={inputRef}
              className="input input-lg"
              value={draftText}
              placeholder={t(OPENING.namePlaceholder, lang)}
              onChange={(e) => setDraftText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') commitName(); }}
            />
            <button className="btn btn-gold" onClick={commitName} disabled={draftText.trim().length < 3}>
              <Send size={17} />
            </button>
          </div>
        )}

        {current?.type === 'choice' && (
          <div className="chat-choices" style={{ '--cols': current.columns > 3 ? 3 : current.columns || 2 }}>
            {current.options.map((o) => (
              <button key={o.value} className={si ? 'si chat-choice' : 'chat-choice'} onClick={() => answerChoice(current, o)}>
                {t(o, lang)}
              </button>
            ))}
          </div>
        )}

        {(current?.type === 'text' || current?.type === 'number') && (
          <>
            <div className="chat-entry">
              {current.prefix && <span className="chat-prefix">{current.prefix}</span>}
              <input
                ref={inputRef}
                className="input input-lg"
                type={current.type === 'number' ? 'number' : 'text'}
                min={current.min} max={current.max}
                value={draftText}
                placeholder={t(current.placeholder, lang)}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') answerTyped(current); }}
              />
              <button className="btn btn-gold" onClick={() => answerTyped(current)} disabled={!draftText.trim() || !!err}>
                <Send size={17} />
              </button>
            </div>
            {err && <p className={si ? 'si chat-error' : 'chat-error'}>{t(err, lang)}</p>}
          </>
        )}

        {current?.type === 'childAges' && (
          <div className="chat-children">
            {childRows.map((r, i) => (
              <div key={i} className="chat-child-row">
                <span className="chat-child-n">{i + 1}</span>
                <input
                  className="input"
                  placeholder={si ? 'දරුවාගේ නම' : "Child's name"}
                  value={r.name}
                  onChange={(e) => setChildRows((p) => p.map((x, j) => (i === j ? { ...x, name: e.target.value } : x)))}
                />
                <input
                  className="input" type="number" min="0" max="40"
                  placeholder={si ? 'වයස' : 'Age'}
                  value={r.age}
                  onChange={(e) => setChildRows((p) => p.map((x, j) => (i === j ? { ...x, age: e.target.value } : x)))}
                />
              </div>
            ))}
            <button className="btn btn-gold" onClick={answerChildren}>
              <Check size={17} /> {si ? 'හරි' : 'Done'}
            </button>
          </div>
        )}

        {stage === 'done' && (
          <button className="btn btn-lg btn-gold chat-next" onClick={finish}>
            {si ? 'මගේ සිහින ගැන කතා කරමු' : 'Let us talk about my dreams'} <ArrowRight size={18} />
          </button>
        )}
      </Jeni>
    </div>
  );
}
