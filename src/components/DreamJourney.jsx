import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Home, Map as MapIcon, Car, Heart, BookOpen, Gift, HeartPulse, Users, Plane,
  Briefcase, Unlock, Sunset, Play, RotateCcw, ArrowRight, Sparkles, Volume2, VolumeX,
} from 'lucide-react';
import CinematicScene, { HospitalScene } from './Characters';
import DreamStage from './DreamProps';
import { selectedDreams, dreamTotal } from '../data/dreams';
import { lineText } from '../data/narration';
import { num, firstName } from '../utils/format';
import {
  startMusic, stopMusic, setMood, setIntensity, setMuted, isMuted,
  sfxMilestone, sfxSuccess, sfxCrash, sfxHeartMonitor, sfxFlatline, sfxUndo, sfxDread, sfxTick,
  sfxClick, sfxHover, sfxPageTransition,
} from '../utils/audio';
import { speakLine, speakDynamic, stopVoiceover, setVoiceoverMuted } from '../utils/voiceover';

const ICONS = { GraduationCap, Home, Map: MapIcon, Car, Heart, BookOpen, Gift, HeartPulse, Users, Plane, Briefcase, Unlock, Sunset };

/* The film runs about a minute and a half and is deliberately unhurried:
   the timeline should feel like years passing, not a progress bar
   filling. The dream beats stretch or compress so the running time
   holds whether the client picked three dreams or nine. */
const RUNTIME = {
  greeting: 2900,
  intro: 8000,
  /* The years are walked one at a time. A year with something in it is
     given room to breathe; an empty year is passed over quickly, which
     is what makes the full ones feel like they matter. */
  yearMove: 1700,
  yearMoveEmpty: 900,
  yearEmptyHold: 250,
  /* The year is announced with the client's age in it before anything
     lands on the axis. Long enough that the sentence has finished before
     the dream itself arrives, so the two are never spoken over. */
  arrivalHold: 2400,
  dreamHold: 3100,
  progressHold: 3000,
  achieved: 9000,
  accident: 7000,
  hospital: 11000,
  undoLead: 1200,
  undoTotal: 9000,
  ending: 2000,
};

function useCountTo(target, duration = 900) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    const b = target;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(a + (b - a) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else { from.current = b; setValue(b); }
    };
    raf = requestAnimationFrame(tick);
    // If the window is not compositing, rAF never fires — land on the
    // final value anyway so the figure on screen is never wrong.
    const safety = setTimeout(() => { from.current = b; setValue(b); }, duration + 120);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); };
  }, [target, duration]);
  return value;
}

export default function DreamJourney({ lang }) {
  const navigate = useNavigate();
  const si = lang === 'SI';
  const L = si ? 'si' : 'en';

  const record = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('ls_active_client') || 'null'); } catch { return null; }
  }, []);
  const plan = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('ls_dream_plan') || 'null'); } catch { return null; }
  }, []);

  const a = record?.answers || {};
  const dreams = useMemo(() => selectedDreams(plan), [plan]);
  const grandTotal = useMemo(() => dreamTotal(plan), [plan]);
  const horizon = plan?.horizon || 10;

  const [phase, setPhase] = useState('ready');
  const [shown, setShown] = useState(0);
  const [caption, setCaption] = useState(null);
  const [pulse, setPulse] = useState(-1);
  /* The line grows continuously across the whole act rather than
     jumping from node to node: it is given a target and a duration
     once, and creeps there in a straight line, passing each milestone
     just as that milestone lights. */
  const [lineFill, setLineFill] = useState({ pct: 0, dur: 0 });
  /* how far through the film we are, so the advisor can see how much
     is left without having to guess */
  const [runFill, setRunFill] = useState({ pct: 0, dur: 0 });
  /* which year the film is standing in, shown as a badge */
  const [yearMark, setYearMark] = useState(0);
  /* Only the goal currently being spoken about keeps its card on screen.
     Each one clears as the next year begins, so the frame stays on the
     scene rather than filling up with labels. The lit dot on the axis is
     what records that the goal was reached. */
  const [cardIdx, setCardIdx] = useState(-1);
  /* True only for the moment of contact. The vehicles close on their own
     CSS clock; this is what fires the burst, the shake and the flash so
     all three land together with the impact in the audio. */
  const [impact, setImpact] = useState(false);
  const [muted, setMutedState] = useState(isMuted());

  const timers = useRef([]);
  const stopMonitor = useRef(null);

  const at = (ms, fn) => { timers.current.push(setTimeout(fn, ms)); };
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => () => {
    clearTimers();
    stopMonitor.current?.();
    stopVoiceover();
    stopMusic(0.4);
  }, []);

  const name = firstName(a.fullName);
  /* The scene shows exactly what has been reached so far — nothing is
     shared between two dreams, so every milestone visibly changes the
     frame, and nothing appears before the year it was planned for. */
  const achievedIds = dreams.slice(0, shown).map((d) => d.id);

  const runningTotal = dreams.slice(0, shown).reduce((s, d) => s + d.amount, 0);
  const displayTotal = useCountTo(runningTotal, 900);

  const inHospital = phase === 'hospital' || phase === 'reversing' || phase === 'zero';
  const dark = phase === 'accident' || inHospital;
  const baseYear = new Date().getFullYear();

  /* Roughly how long the film will run for this plan, so the title card
     tells the client the truth rather than a fixed number. */
  const runtimeLabel = useMemo(() => {
    const years = horizon;
    const withGoals = new Set(dreams.map((d) => Math.max(1, Math.min(years, d.year - baseYear)))).size;
    const ms = RUNTIME.greeting + RUNTIME.intro
      + withGoals * (RUNTIME.yearMove + RUNTIME.arrivalHold + RUNTIME.dreamHold + RUNTIME.progressHold)
      + (years - withGoals) * (RUNTIME.yearMoveEmpty + RUNTIME.yearEmptyHold)
      + RUNTIME.achieved + RUNTIME.accident + RUNTIME.hospital
      + RUNTIME.undoLead + RUNTIME.undoTotal + RUNTIME.ending;
    const mins = Math.round(ms / 30000) / 2;   // to the nearest half minute
    return si ? `මිනිත්තු ${mins}` : `${mins} min`;
  }, [dreams, horizon, baseYear, si]);

  /* The timeline is a real time axis: a dream sits at the point of the
     horizon its year falls on, not at an evenly spaced slot. Two dreams
     in the same year would land on top of each other, so duplicates are
     nudged apart just enough to read. */
  const positions = useMemo(() => {
    const seen = new Map();
    return dreams.map((d) => {
      const raw = Math.min(1, Math.max(0.06, (d.year - baseYear) / horizon));
      const n = seen.get(d.year) || 0;
      seen.set(d.year, n + 1);
      return Math.min(0.985, raw + n * 0.052);
    });
  }, [dreams, horizon, baseYear]);
  const mood = dark ? 'sad' : phase === 'achieved' ? 'happy' : 'neutral';
  const flatline = phase === 'zero';
  const drift = phase === 'ready' || phase === 'intro' ? 0 : Math.min(shown, 6) * 22;

  /* ---------- the script ---------- */

  const line = (en, siText) => (si ? siText : en);
  const dreamLabel = (d) => (si ? d.name.si : d.name.en);

  /* The caption carries the client's own names and numbers; the voice
     speaks the fixed scripted line of the same beat. Read together they
     say the same thing, and the fixed wording is what makes a recorded
     Sinhala voice possible at all. */
  /* No duck here: the voice-over manager holds the score down for exactly as
     long as the line runs. Ducking here as well used to arm a second restore
     timer that could lift the music back up mid-sentence.

     The subtitle goes up when the line starts being spoken, not when it is
     queued: lines are read one after another, so a caption set at queue time
     sits on the frame while the previous sentence is still running. */
  const beat = (text, id) => speakLine(id, L, { onStart: () => setCaption(text) });

  /* The timeline is read out plainly rather than hinted at — the year, the
     age the client will be in it, and the dream that sits there by name.
     The age comes from Stage 1; if it was never given, the sentence drops
     that clause rather than guessing at it. */
  const arrival = (yr, y, here) => {
    const now = Number(a.age);
    const age = Number.isFinite(now) && now > 0 ? now + y : null;
    /* The catalogue writes "build / buy a house" because it is a tick-box
       label. Inside a sentence, and read out loud, the slash is a stumble. */
    const names = here
      .map(({ d }) => dreamLabel(d).replace(/\s*\/\s*/g, si ? ' හෝ ' : ' or '))
      .join(si ? ', ' : ' and ');
    if (si) {
      return `${yr}. ${age ? `ඔබට වයස ${age}යි. ` : ''}මේ අවුරුද්දේ ඔබේ සිහිනය — ${names}.`;
    }
    return `${yr}. ${age ? `You are ${age}. ` : ''}Your dream for this year — ${names}.`;
  };

  const play = () => {
    clearTimers();
    stopVoiceover();
    setShown(0);
    setCaption(null);
    setLineFill({ pct: 0, dur: 0 });
    setRunFill({ pct: 0, dur: 0 });
    setYearMark(0);
    setCardIdx(-1);
    setImpact(false);
    setPhase('intro');
    startMusic('calm');

    let t = 0;

    /* ---- opening: greet them by name ---- */
    at(t + 700, () => {
      const hello = line(`Hello ${name}.`, `Aayu-bo-wan, ${name}.`);
      const greeting = si ? `ආයුබෝවන්, ${name}.` : `Hello, ${name}.`;
      speakDynamic(hello, L, { onStart: () => setCaption(greeting) });
    });

    at(t + 3600, () => beat(line(
      `${name}. What you are about to see is not a chart. It is your life, laid out year by year.`,
      `${name}. ඔබ දැන් දකින්නට යන්නේ ප්‍රස්ථාරයක් නොවේ. එය ඔබේ ජීවිතයයි — වසරින් වසර.`,
    ), 'open_1'));
    at(t + 7000, () => beat(line(
      'Every single thing on this line, you are paying for yourself.',
      'මේ රේඛාවේ ඇති සෑම දෙයක්ම, ඔබ විසින්ම ගෙවනවා.',
    ), 'open_2'));

    t += RUNTIME.greeting + RUNTIME.intro;
    at(t, () => {
      setPhase('building');
      setLineFill({ pct: 0, dur: 0 });
      // the arpeggio starts thin and fills in as the plan does
      setIntensity(0);
      setMood('building', 3.2);
    });

    /* ---- the years, one at a time ----
       Each year the line creeps forward to that year's mark. If
       something was planned for it, it lands there and the total on
       screen goes up; if not, the year simply passes. */
    const byYear = {};
    dreams.forEach((d, i) => {
      const y = Math.max(1, Math.min(horizon, d.year - baseYear));
      (byYear[y] = byYear[y] || []).push({ d, i });
    });

    for (let y = 1; y <= horizon; y++) {
      const here = byYear[y] || [];
      const move = here.length ? RUNTIME.yearMove : RUNTIME.yearMoveEmpty;
      const yr = baseYear + y;

      at(t, () => {
        setYearMark(y);
        setCardIdx(-1);
        setLineFill({ pct: (y / horizon) * 100, dur: move });
        if (here.length) {
          const said = arrival(yr, y, here);
          speakDynamic(said, L, { onStart: () => setCaption(said) });
        } else {
          sfxTick();
          setCaption(null);
        }
      });

      t += move;

      if (!here.length) { t += RUNTIME.yearEmptyHold; continue; }

      // whatever was planned for this year arrives now
      here.forEach(({ d, i }, k) => {
        at(t + RUNTIME.arrivalHold + k * RUNTIME.dreamHold, () => {
          setShown(i + 1);
          setPulse(i);
          setCardIdx(i);
          sfxMilestone(i);
          setIntensity(dreams.length > 1 ? i / (dreams.length - 1) : 1);
          beat(`${dreamLabel(d)} — ${lineText(`dream_${d.id}`, L) || ''}`.trim(), `dream_${d.id}`);
        });
      });

      t += RUNTIME.arrivalHold + here.length * RUNTIME.dreamHold;

      // and this is how far along the plan now is
      at(t, () => {
        const done = dreams.slice(0, here[here.length - 1].i + 1).reduce((sum, x) => sum + x.amount, 0);
        beat(line(
          `LKR ${num(done)} of your plan is real.`,
          `ඔබේ සැලසුමෙන් රු. ${num(done)}ක් දැන් ඇත්ත.`,
        ), 'progress');
      });

      t += RUNTIME.progressHold;
    }

    /* ---- everything reached ---- */
    at(t, () => {
      setPhase('achieved');
      setCardIdx(-1);
      sfxSuccess();
      setIntensity(1);
      setMood('full', 3);
      beat(line(
        `${horizon} years. LKR ${num(grandTotal)}. And not one promise broken.`,
        `අවුරුදු ${horizon}ක්. රුපියල් ${num(grandTotal)}ක්. එකදු පොරොන්දුවක්වත් කැඩුණේ නැත.`,
      ), 'achieved_1');
    });
    at(t + 4200, () => beat(line(
      'Look at them. This is the life you built. Hold on to that picture.',
      'ඔවුන් දෙස බලන්න. ඔබ ගොඩනැගූ ජීවිතය මෙයයි. ඒ චිත්‍රය මතක තබාගන්න.',
    ), 'achieved_2'));

    t += RUNTIME.achieved;

    /* ---- the accident ----
       Contact is at 3.6s. sfxCrash lands its impact 1.3s after it is
       called, so it is called at 2.3s; the burst, the shake and the
       flash are all switched on at 3.6s. */
    const CONTACT = 3600;
    at(t, () => {
      setPhase('accident');
      setImpact(false);
      setMood('unease', 2.2);
      beat(line(
        'And then comes a morning that looks like every other morning.',
        'ඊට පස්සේ, හැම දවසක්ම වගේ උදෑසනක් එනවා.',
      ), 'accident_1');
    });
    at(t + CONTACT - 1300, () => {
      setCaption(null);
      stopVoiceover();
      sfxCrash();
      stopMusic(0.8);
    });
    at(t + CONTACT, () => setImpact(true));
    at(t + CONTACT + 2600, () => setImpact(false));
    at(t + CONTACT + 1400, () => beat(line(
      'Four seconds. That is all it takes.',
      'තත්පර හතරයි. යන්නේ ඒ විතරයි.',
    ), 'accident_2'));

    t += RUNTIME.accident;

    /* ---- the hospital ---- */
    at(t, () => {
      setPhase('hospital');
      sfxDread(10);
      startMusic('sustained');
      stopMonitor.current = sfxHeartMonitor();
      beat(line(
        'He is alive. But he will not work again for a very long time.',
        'ඔහු ජීවතුන් අතර සිටී. නමුත් බොහෝ කලකට ඔහුට නැවත වැඩ කරන්නට බැරි වේ.',
      ), 'hospital_1');
    });
    at(t + 4200, () => beat(line(
      'On the first of the month, the salary does not come. The bills still do.',
      'මාසයේ පළමුවැනිදා වැටුප එන්නේ නැත. බිල් නම් එනවා.',
    ), 'hospital_2'));
    at(t + 8000, () => beat(line(
      'And in the corridor outside, the family starts doing the arithmetic.',
      'පිටත කොරිඩෝවේ, පවුල ගණන් හදන්නට පටන් ගනී.',
    ), 'hospital_3'));

    t += RUNTIME.hospital;

    /* ---- taking it all back ---- */
    at(t, () => {
      setPhase('reversing');
      setLineFill({ pct: 0, dur: RUNTIME.undoLead + RUNTIME.undoTotal });
      beat(line('The savings go first.', 'මුලින්ම ඉතුරුම් යයි.'), 'reverse_1');
    });

    const undoPer = RUNTIME.undoTotal / Math.max(1, dreams.length);
    dreams.forEach((_, i) => {
      at(t + RUNTIME.undoLead + i * undoPer, () => {
        setShown(dreams.length - i - 1);
        sfxUndo(i);
        if (i === 1) {
          beat(line('Then, one by one, the promises.', 'ඉන්පසු, එකින් එක, පොරොන්දු.'), 'reverse_2');
        }
      });
    });

    t += RUNTIME.undoLead + RUNTIME.undoTotal;

    /* the progress bar spans everything scheduled above */
    setRunFill({ pct: 100, dur: t + RUNTIME.ending });

    /* ---- zero ---- */
    at(t + RUNTIME.ending, () => {
      stopMonitor.current?.();
      sfxFlatline(4);
      stopMusic(3.5);   // the held tone lets go, and the screen is quiet
      setCaption(null);
      setPhase('zero');
      at(1400, () => speakLine('zero_1', L));
    });
  };

  const replay = () => {
    stopMonitor.current?.();
    stopVoiceover();
    clearTimers();
    stopMusic(0.8);
    setPhase('ready');
    setShown(0);
    setCaption(null);
    setLineFill({ pct: 0, dur: 0 });
    setRunFill({ pct: 0, dur: 0 });
    setYearMark(0);
    setCardIdx(-1);
    setImpact(false);
  };

  const toggleMute = () => {
    const next = setMuted(!muted);
    setMutedState(next);
    setVoiceoverMuted(next);
  };

  if (!record?.answers?.fullName || dreams.length === 0) {
    return (
      <div className="card card-pad" style={{ maxWidth: 540, margin: '80px auto', textAlign: 'center' }}>
        <h3 className={si ? 'si' : ''}>{si ? 'සිහින තෝරා නැත' : 'No dreams selected yet'}</h3>
        <p className="muted" style={{ margin: '10px 0 22px' }}>
          {si ? 'දෙවන පියවරේදී අවම වශයෙන් එක් සිහිනයක් තෝරන්න.' : 'Pick at least one dream in Stage 2 first.'}
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/dreams')}>
          {si ? 'සිහින සැලසුමට යන්න' : 'Go to the dream plan'}
        </button>
      </div>
    );
  }

  const household = {
    couple: a.maritalStatus === 'married',
    children: Number(a.childrenCount || 0),
    leadIsFemale: a.gender === 'female',
  };

  return (
    <div className="journey-root" data-phase={phase} data-dark={dark ? 'true' : 'false'} data-impact={impact ? 'true' : 'false'}>
      <div className={`journey-stage${impact ? ' shake' : ''}`}>

        {/* the illustrated world */}
        <div className={`journey-scene ${phase}`}>
          {inHospital ? (
            <HospitalScene flatline={flatline} household={household} />
          ) : (
            <CinematicScene
              mood={mood}
              household={household}
              stage={<DreamStage achieved={achievedIds} si={si} />}
              graduated={{
                lead: achievedIds.includes('higher_studies'),
                children: achievedIds.includes('child_education'),
              }}
              drift={drift}
              dark={dark}
              breathing={phase !== 'accident'}
              accident={phase === 'accident'}
              progress={horizon ? yearMark / horizon : 0}
            />
          )}
        </div>

        <div className="journey-vignette" />

        {/* how far through the film we are */}
        {phase !== 'ready' && (
          <div className="journey-runbar">
            <motion.span
              animate={{ width: `${runFill.pct}%` }}
              transition={{ duration: runFill.dur / 1000, ease: 'linear' }}
            />
          </div>
        )}

        {/* the payoff moment */}
        {phase === 'achieved' && (
          <div className="journey-sparkles" aria-hidden="true">
            {Array.from({ length: 26 }).map((_, i) => (
              <span
                key={i}
                style={{
                  left: `${6 + (i * 37) % 88}%`,
                  top: `${12 + (i * 23) % 52}%`,
                  animationDelay: `${(i % 9) * 0.16}s`,
                  background: ['#FBBF24', '#F472B6', '#818CF8', '#34D399'][i % 4],
                }}
              />
            ))}
          </div>
        )}

        {/* title */}
        <div className="journey-top no-print">
          <div>
            <div className="journey-eyebrow">
              {dark
                ? (si ? 'එක් දිනකින්' : 'In a single day')
                : (si ? `ඉදිරි අවුරුදු ${horizon}` : `The next ${horizon} years`)}
            </div>
            <div className="journey-title">{name}</div>
          </div>
          <div className="row gap-8">
            <button className="journey-icon-btn" onClick={toggleMute} title={muted ? 'Unmute' : 'Mute'}>
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            {phase !== 'ready' && (
              <button className="journey-icon-btn" onClick={replay} title="Replay">
                <RotateCcw size={17} />
              </button>
            )}
          </div>
        </div>

        {/* which year we are standing in — one badge whose contents
            change, rather than a new element per year, so nothing can
            pile up if an exit animation is ever interrupted */}
        {yearMark > 0 && phase === 'building' && (
          <div className="journey-yearmark">
            <motion.span
              key={yearMark}
              className="journey-yearmark-num"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .3 }}
            >
              {baseYear + yearMark}
            </motion.span>
            <span className="journey-yearmark-label">
              {si ? `${yearMark} වෙනි අවුරුද්ද` : `Year ${yearMark} of ${horizon}`}
            </span>
          </div>
        )}

        {/* running total */}
        <div className={`journey-total ${phase === 'zero' ? 'zero' : ''}`}>
          <div className="journey-total-label">{si ? 'ඉටු වූ සිහින' : 'Dreams achieved'}</div>
          <div className="journey-total-value">LKR {num(displayTotal)}</div>
          <div className="journey-total-bar">
            <motion.span
              animate={{ width: `${grandTotal ? (runningTotal / grandTotal) * 100 : 0}%` }}
              transition={{ duration: .8, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* timeline */}
        <div className="journey-timeline">
          <div className="journey-line">
            <motion.span
              className="journey-line-fill"
              animate={{ width: `${lineFill.pct}%` }}
              transition={{ duration: lineFill.dur / 1000, ease: 'linear' }}
            />
          </div>

          {/* the years themselves */}
          <div className="journey-years">
            {Array.from({ length: horizon }, (_, i) => i + 1).map((y) => (
              <div key={y} className="journey-year" style={{ left: `${(y / horizon) * 100}%` }}>
                <span className="journey-year-tick" />
                <span className="journey-year-label">
                  {si ? `${y} වසර` : `${y} yr`}
                </span>
              </div>
            ))}
          </div>

          <div className="journey-nodes">
            {dreams.map((d, i) => {
              const Icon = ICONS[d.icon] || Sparkles;
              const on = i < shown;
              const showCard = i === cardIdx;
              const above = i % 2 === 0;
              return (
                <div
                  key={d.id}
                  className={`journey-node ${above ? 'above' : 'below'} ${on ? 'on' : ''}`}
                  style={{ left: `${positions[i] * 100}%` }}
                >
                  <div className={`journey-card${showCard ? ' show' : ''}`}>
                    <div className="journey-card-year" style={{ color: d.color }}>{d.year}</div>
                    <div className={si ? 'si journey-card-name' : 'journey-card-name'}>{si ? d.name.si : d.name.en}</div>
                    <div className="journey-card-amt">LKR {num(d.amount)}</div>
                  </div>

                  <div className="journey-dot-wrap">
                    {pulse === i && on && (
                      <motion.span
                        key={`p${i}`}
                        className="journey-pulse"
                        style={{ borderColor: d.color }}
                        initial={{ scale: .6, opacity: .7 }}
                        animate={{ scale: 2.4, opacity: 0 }}
                        transition={{ duration: 1.1, ease: 'easeOut' }}
                      />
                    )}
                    <motion.div
                      className="journey-dot"
                      style={{ background: on ? d.color : 'var(--line)', color: on ? '#fff' : 'var(--ink-3)' }}
                      animate={on ? { scale: 1 } : { scale: .72 }}
                      transition={{ type: 'spring', stiffness: 250, damping: 15 }}
                    >
                      <Icon size={19} />
                    </motion.div>
                  </div>
                  <div className="journey-index">{String(i + 1).padStart(2, '0')}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* narration caption */}
        <AnimatePresence initial={false}>
          {caption && phase !== 'ready' && (
            <motion.div
              key={caption}
              className={si ? 'si journey-caption' : 'journey-caption'}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: .35 }}
            >
              {caption}
            </motion.div>
          )}
        </AnimatePresence>

        {/* overlays */}
        <AnimatePresence>
          {phase === 'ready' && (
            <motion.div key="ready" className="journey-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="journey-overlay-inner">
                <div className="journey-eyebrow" style={{ marginBottom: 10 }}>
                  {si ? 'කෙටි චිත්‍රපටයක්' : 'A short film'} · {runtimeLabel}
                </div>
                <h2 className={si ? 'si' : ''}>
                  {si ? `${name}ගේ ඉදිරි අවුරුදු ${horizon}` : `${name}'s next ${horizon} years`}
                </h2>
                <p className={si ? 'si' : ''}>
                  {si
                    ? `සිහින ${dreams.length}ක්. මුළු වටිනාකම LKR ${num(grandTotal)}.`
                    : `${dreams.length} dreams. LKR ${num(grandTotal)} in total.`}
                </p>
                <button className="btn btn-lg journey-play" onMouseEnter={sfxHover} onClick={() => { sfxClick(); play(); }}>
                  <Play size={20} fill="currentColor" /> {si ? 'චිත්‍රපටය ධාවනය කරන්න' : 'Play the film'}
                </button>
              </div>
            </motion.div>
          )}

          {impact && (
            <motion.div
              key="flash" className="journey-flash"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, .92, .12, .34, 0] }}
              transition={{ duration: 1.6, times: [0, .05, .3, .46, 1] }}
            />
          )}

          {phase === 'zero' && (
            <motion.div key="zero" className="journey-overlay dark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .5, duration: 1 }}>
              <div className="journey-overlay-inner">
                <div className="journey-flatline">
                  <svg viewBox="0 0 320 40" width="280">
                    <motion.path
                      d="M0 20 L120 20 L128 8 L136 32 L144 20 L320 20"
                      stroke="#EF4444" strokeWidth="2.5" fill="none"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: .5 }}
                    />
                  </svg>
                </div>
                <h2 className={si ? 'si' : ''}>
                  {si ? 'සියල්ල නැවත ශුන්‍යයට.' : 'All of it, back to zero.'}
                </h2>
                <p className={si ? 'si' : ''}>
                  {si
                    ? `සිහින ${dreams.length}ක්, අවුරුදු ${horizon}ක වෙහෙස, LKR ${num(grandTotal)}ක් — කිසිවක් ඉතිරි නොවීය. සිහින වැරදි නිසා නොවේ; ඒවාට පිටුපසින් කිසිවක් නොතිබූ නිසාය.`
                    : `${dreams.length} dreams, ${horizon} years of work, LKR ${num(grandTotal)} — none of it survived. Not because the dreams were wrong, but because nothing was standing behind them.`}
                </p>
                <div className="row gap-12" style={{ justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost" onMouseEnter={sfxHover} onClick={() => { sfxClick(); replay(); }}>
                    <RotateCcw size={17} /> {si ? 'නැවත' : 'Replay'}
                  </button>
                  <button className="btn btn-lg journey-play" onMouseEnter={sfxHover} onClick={() => { sfxClick(); sfxPageTransition(); navigate('/report'); }}>
                    <ArrowRight size={18} /> {si ? 'මේ සිහින ආරක්ෂා කරන ආකාරය' : 'How to protect these dreams'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
