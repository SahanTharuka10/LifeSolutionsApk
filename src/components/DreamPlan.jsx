import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Home, Map as MapIcon, Car, Heart, BookOpen, Gift, HeartPulse,
  Users, Plane, Briefcase, Unlock, Sunset, Check, ArrowRight, Sparkles,
} from 'lucide-react';
import Jeni from './Jeni';
import MoneyInput from './MoneyInput';
import { availableDreams, selectedDreams, dreamTotal } from '../data/dreams';
import { PICK_REACTIONS, REMOVE_REACTION, FIRST_PICK, READY_TO_WATCH } from '../data/jeni';
import { t, num, firstName } from '../utils/format';
import {
  stopMusic, sfxClick, sfxHover, sfxDreamAdd, sfxDreamRemove,
  sfxCardSelect, sfxSparkle, sfxPageTransition
} from '../utils/audio';
import { speakLine } from '../utils/voiceover';

const ICONS = { GraduationCap, Home, Map: MapIcon, Car, Heart, BookOpen, Gift, HeartPulse, Users, Plane, Briefcase, Unlock, Sunset };

const PLAN_KEY = 'ls_dream_plan';

export default function DreamPlan({ lang }) {
  const navigate = useNavigate();
  const si = lang === 'SI';
  const L = si ? 'si' : 'en';
  const thisYear = new Date().getFullYear();

  const record = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('ls_active_client') || 'null'); } catch { return null; }
  }, []);
  const a = record?.answers || {};

  const [horizon, setHorizon] = useState(10);
  const [dreams, setDreams] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [chat, setChat] = useState([]);
  const reactionAt = useRef(0);
  const msgId = useRef(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PLAN_KEY) || 'null');
      if (saved && saved.clientId === record?.id) {
        setHorizon(saved.horizon || 10);
        setDreams(saved.dreams || {});
      }
    } catch { /* start fresh */ }
    setHydrated(true);
  }, [record?.id]);

  // Nothing plays behind Jeni. The film is the only scored screen.
  useEffect(() => { stopMusic(0.8); }, []);

  const hasClient = !!record?.answers?.fullName;
  useEffect(() => {
    if (!hasClient) return;
    setChat([{ id: 'j0', from: 'jeni', text: FIRST_PICK }]);
  }, [hasClient]);

  const jeniSays = (pair, voiceKey = null) => {
    msgId.current += 1;
    setChat((c) => [...c.slice(-6), { id: `j${msgId.current}`, from: 'jeni', text: pair }]);
    if (voiceKey) speakLine(voiceKey, L);
  };

  const plan = useMemo(() => ({ horizon, dreams }), [horizon, dreams]);
  const chosen = useMemo(() => selectedDreams(plan), [plan]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PLAN_KEY, JSON.stringify({ ...plan, clientId: record?.id }));
  }, [plan, record?.id, hydrated]);

  useEffect(() => {
    if (chosen.length === 3) {
      sfxSparkle();
      jeniSays(READY_TO_WATCH, 'jeni_ready_to_watch');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen.length]);

  if (!hasClient) {
    return (
      <div className="card card-pad" style={{ maxWidth: 520, margin: '80px auto', textAlign: 'center' }}>
        <h3>{si ? 'මුලින්ම තොරතුරු පුරවන්න' : 'Fill the intake form first'}</h3>
        <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => navigate('/chat')}>
          {si ? 'ප්‍රශ්නාවලියට යන්න' : 'Go to the form'}
        </button>
      </div>
    );
  }

  const catalogue = availableDreams(a);
  const total = dreamTotal(plan);
  const years = Array.from({ length: horizon }, (_, i) => thisYear + i + 1);

  const setField = (id, patch) =>
    setDreams((p) => ({ ...p, [id]: { ...(p[id] || {}), ...patch } }));

  const toggle = (d) => {
    if (dreams[d.id]) {
      sfxDreamRemove();
      jeniSays(REMOVE_REACTION, 'jeni_removed');
    } else {
      sfxDreamAdd();
      const rIdx = reactionAt.current % PICK_REACTIONS.length;
      jeniSays(PICK_REACTIONS[rIdx], `jeni_react_${rIdx}`);
      reactionAt.current += 1;
    }
    setDreams((p) => {
      if (p[d.id]) { const n = { ...p }; delete n[d.id]; return n; }
      const used = Object.values(p).map((v) => Number(v?.year) || 0);
      const next = used.length ? Math.max(...used) + 1 : thisYear + 2;
      return {
        ...p,
        [d.id]: {
          amount: d.typical ? Math.round(d.typical(a) / 50000) * 50000 : 500000,
          year: Math.min(next, thisYear + horizon),
        },
      };
    });
  };

  const proceed = () => {
    sfxClick();
    sfxPageTransition();
    localStorage.setItem(PLAN_KEY, JSON.stringify({ ...plan, clientId: record.id }));
    navigate('/journey');
  };

  return (
    <div className="dreams-layout">
      <aside className="dreams-aside no-print">
        <Jeni messages={chat} lang={lang} compact />
      </aside>

      <div className="dreams-main">
        {/* header */}
        <div style={{ marginBottom: 22 }}>
          <div className="section-label">{si ? 'දෙවන පියවර' : 'Stage 2'}</div>
          <h1 className={si ? 'si' : ''} style={{ marginTop: 4, fontSize: '2.15rem' }}>
            {si ? `${firstName(a.fullName)}ගේ සිහින ජීවිතය` : `${firstName(a.fullName)}'s dream life`}
          </h1>
          <p className={si ? 'si muted' : 'muted'} style={{ marginTop: 6, maxWidth: 660 }}>
            {si
              ? 'ඉටු කරගන්නට අවශ්‍ය දේ තෝරන්න. තෝරූ සැණින් මුදලත් වර්ෂයත් එතැනම දිස්වේ — අවශ්‍ය නම් වෙනස් කරන්න.'
              : 'Tick everything you want to reach. The money and the year appear right there — change them to suit.'}
          </p>
        </div>

        {/* horizon */}
        <div className="card" style={{ padding: '18px 24px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <div className="section-label">{si ? 'සැලසුම් කාලය' : 'Planning horizon'}</div>
            <p className={si ? 'si muted' : 'muted'} style={{ fontSize: '.86rem', marginTop: 3 }}>
              {si ? 'කොපමණ කාලයක් ඉදිරියට බලනවාද?' : 'How far ahead are we looking?'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[5, 10].map((h) => (
              <button
                key={h}
                onClick={() => { sfxCardSelect(); setHorizon(h); }}
                className={`horizon-btn${horizon === h ? ' on' : ''}`}
                onMouseEnter={sfxHover}
              >
                {si ? `අවුරුදු ${h}` : `${h} years`}
                <span>{thisYear + 1}–{thisYear + h}</span>
              </button>
            ))}
          </div>
        </div>

        {/* dream table */}
        <div className="card dream-table" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="dream-head">
            <span className="section-label" style={{ flex: 1 }}>{si ? 'ඔබේ සිහින' : 'Your dreams'}</span>
            <span className="section-label dream-col-amt">{si ? 'අවශ්‍ය මුදල' : 'Money needed'}</span>
            <span className="section-label dream-col-year">{si ? 'වර්ෂය' : 'By year'}</span>
          </div>

          {catalogue.map((d) => {
            const Icon = ICONS[d.icon] || Sparkles;
            const val = dreams[d.id];
            const picked = !!val;

            return (
              <motion.div
                key={d.id}
                className={`dream-row${picked ? ' picked' : ''}`}
                whileHover={{ scale: 1.002, backgroundColor: 'rgba(23, 38, 74, 0.4)' }}
                transition={{ duration: 0.15 }}
              >
                <button
                  className="dream-pick"
                  onClick={() => toggle(d)}
                  onMouseEnter={sfxHover}
                  aria-pressed={picked}
                >
                  <span className={`dream-tick${picked ? ' on' : ''}`} style={picked ? { background: d.color, borderColor: d.color } : undefined}>
                    {picked && <Check size={13} strokeWidth={3.5} />}
                  </span>
                  <span className="dream-icon" style={{ background: picked ? d.color : `${d.color}18`, color: picked ? '#fff' : d.color }}>
                    <Icon size={19} />
                  </span>
                  <span className="dream-label">
                    <span className={si ? 'si dream-name' : 'dream-name'}>{t(d.name, lang)}</span>
                    <span className={si ? 'si dream-note' : 'dream-note'}>{t(d.note, lang)}</span>
                  </span>
                </button>

                {picked ? (
                  <motion.div
                    className="dream-fields"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: .22 }}
                  >
                    <div className="dream-col-amt money-field">
                      <span>LKR</span>
                      <MoneyInput
                        className=""
                        aria-label={`${t(d.name, lang)} — LKR`}
                        value={val.amount ?? ''}
                        onChange={(amount) => setField(d.id, { amount })}
                      />
                    </div>
                    <select
                      className="dream-col-year year-field"
                      value={val.year ?? ''}
                      onChange={(e) => { sfxClick(); setField(d.id, { year: Number(e.target.value) }); }}
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y} · {si ? `වයස ${Number(a.age) + (y - thisYear)}` : `age ${Number(a.age) + (y - thisYear)}`}
                        </option>
                      ))}
                    </select>
                  </motion.div>
                ) : (
                  <div className="dream-fields empty">
                    <span className="dream-col-amt">—</span>
                    <span className="dream-col-year">—</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* running total */}
        <AnimatePresence>
          {chosen.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="dream-total-bar"
            >
              <div>
                <div className="dream-total-label">{si ? 'මුළු සිහින වටිනාකම' : 'Total dream value'}</div>
                <div className="dream-total-value">LKR {num(total)}</div>
                <div className={si ? 'si dream-total-sub' : 'dream-total-sub'}>
                  {si
                    ? `සිහින ${chosen.length}ක් · ${thisYear + 1} සිට ${thisYear + horizon} දක්වා`
                    : `${chosen.length} dream${chosen.length > 1 ? 's' : ''} · ${thisYear + 1} to ${thisYear + horizon}`}
                </div>
              </div>
              <button
                className="btn btn-lg dream-cta"
                onMouseEnter={sfxHover}
                onClick={proceed}
              >
                <Sparkles size={18} /> {si ? 'චිත්‍රපටය බලන්න' : 'Play the film'} <ArrowRight size={18} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
