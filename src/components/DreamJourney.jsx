import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Home, Map as MapIcon, Car, Heart, BookOpen, Gift, HeartPulse, Users, Plane,
  Briefcase, Unlock, Sunset, Play, RotateCcw, ArrowRight, Sparkles, Volume2, VolumeX,
} from 'lucide-react';
import CinematicScene, { CrashScene, HospitalScene } from './Characters';
import DreamStage from './DreamProps';
import BloomCelebration from './BloomCelebration';
import FilmAtmosphere from './FilmAtmosphere';
import GlassCrack from './GlassCrack';
import { selectedDreams, dreamTotal } from '../data/dreams';
import { lineText } from '../data/narration';
import { num, firstName } from '../utils/format';
import {
  startMusic, stopMusic, setMood, setIntensity, setMuted, isMuted,
  sfxMilestone, sfxSuccess, sfxSparkle, sfxCrash, sfxHeartMonitor, sfxFlatline, sfxUndo, sfxDread, sfxTick,
  sfxClick, sfxHover, sfxPageTransition, sfxRoad, sfxGlassCrack,
} from '../utils/audio';
import { speakLine, speakDynamic, stopVoiceover, setVoiceoverMuted } from '../utils/voiceover';

const ICONS = { GraduationCap, Home, Map: MapIcon, Car, Heart, BookOpen, Gift, HeartPulse, Users, Plane, Briefcase, Unlock, Sunset };

/* Chrome that appears mid-film fades rather than popping. Short enough that
   it still lands with the beat, long enough that the eye can follow it. */
const EASE = [0.22, 1, 0.36, 1];
const FADE = { duration: 0.48, ease: EASE };
const FADE_SLOW = { duration: 0.72, ease: EASE };
const STILL = { duration: 0 };

/* The film runs about a minute and a half and is deliberately unhurried:
   the timeline should feel like years passing, not a progress bar
   filling. The dream beats stretch or compress so the running time
   holds whether the client picked three dreams or nine. */
const RUNTIME = {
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
  /* After the years land, the picture goes. Only the axis is left, held
     long enough that the next beat is a new film, not a sticker on the
     last one. */
  axis: 3200,
  accident: 10000,
  hospital: 14000,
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
  const reduce = useReducedMotion();
  const fade = reduce ? STILL : FADE;
  const fadeSlow = reduce ? STILL : FADE_SLOW;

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
  /* Stays true after the shake so the cars hold the wreck instead of
     running their entrance again once impact is cleared. */
  const [wrecked, setWrecked] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [showRecap, setShowRecap] = useState(false);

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

  const showLife = phase === 'ready' || phase === 'intro' || phase === 'building' || phase === 'achieved' || phase === 'axis';
  const showCrash = phase === 'accident' || phase === 'reversing';
  const showWard = phase === 'hospital' || phase === 'zero';
  const dark = phase === 'axis' || phase === 'accident' || phase === 'reversing' || showWard;
  const baseYear = new Date().getFullYear();

  /* Roughly how long the film will run for this plan, so the title card
     tells the client the truth rather than a fixed number. */
  const runtimeLabel = useMemo(() => {
    const years = horizon;
    const withGoals = new Set(dreams.map((d) => Math.max(1, Math.min(years, d.year - baseYear)))).size;
    const ms = RUNTIME.intro
      + withGoals * (RUNTIME.yearMove + RUNTIME.arrivalHold + RUNTIME.dreamHold + RUNTIME.progressHold)
      + (years - withGoals) * (RUNTIME.yearMoveEmpty + RUNTIME.yearEmptyHold)
      + RUNTIME.achieved + RUNTIME.axis + RUNTIME.accident + RUNTIME.hospital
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
    setWrecked(false);
    setShowRecap(false);
    setPhase('intro');
    startMusic('cinematic');

    let t = 0;

    /* ---- opening. The name stays on the title; it is never spoken. ---- */
    at(t + 700, () => beat(lineText('open_1', L), 'open_1'));
    at(t + 4100, () => beat(lineText('open_2', L), 'open_2'));

    t += RUNTIME.intro;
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
          sfxMilestone(i);
          setIntensity(dreams.length > 1 ? i / (dreams.length - 1) : 1);
          /* The prop starts moving first. The name on the badge follows a
             beat later, so the frame does not fill all at once. */
          at(reduce ? 0 : 280, () => setCardIdx(i));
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
      if (!reduce) sfxSparkle();
      setIntensity(1);
      setMood('full', 3);
      beat(line(
        `${horizon} years. LKR ${num(grandTotal)}. And not one promise broken.`,
        `අවුරුදු ${horizon}ක්. රුපියල් ${num(grandTotal)}ක්. එකදු පොරොන්දුවක්වත් කැඩුණේ නැත.`,
      ), 'achieved_1');
    });
    at(t + 4200, () =>       beat(lineText('achieved_2', L), 'achieved_2'));

    t += RUNTIME.achieved;

    /* ---- the axis, alone ----
       The household, the title, the caption all leave. What is left is
       the ten years on a line, held so the collision that follows is a
       new picture rather than something laid over the last one. */
    at(t, () => {
      setPhase('axis');
      setCaption(null);
      stopVoiceover();
      setIntensity(0.12);
      setMood('unease', 1.8);
    });

    t += RUNTIME.axis;

    /* ---- two cars, head-on ----
       The line is dubbed to the picture: cars enter on accident_1,
       contact is at 3.6s, and accident_2 lands on the smash. sfxCrash
       is armed 1.3s early so its impact hits with the burst. The bed
       stays; it ducks under the crash instead of going silent. */
    const CONTACT = 3600;
    at(t, () => {
      setPhase('accident');
      setImpact(false);
      setWrecked(false);
      setMood('unease', 1.4);
      if (!reduce) sfxRoad(3.2);
      beat(lineText('accident_1', L), 'accident_1');
    });
    at(t + CONTACT - 1300, () => {
      sfxCrash();
    });
    at(t + CONTACT - 80, () => stopVoiceover());
    at(t + CONTACT, () => {
      setImpact(true);
      setWrecked(true);
      beat(lineText('accident_2', L), 'accident_2');
    });
    at(t + CONTACT + 2600, () => setImpact(false));

    t += RUNTIME.accident;

    /* ---- blur, then the glass, then the years come off ---- */
    at(t, () => {
      setPhase('reversing');
      setLineFill({ pct: 0, dur: RUNTIME.undoLead + RUNTIME.undoTotal });
      setMood('fracture', 1.2);
      beat(lineText('reverse_1', L), 'reverse_1');
    });
    at(t + 450, () => {
      if (!reduce) sfxGlassCrack();
      beat(lineText('reverse_2', L), 'reverse_2');
    });

    const undoPer = RUNTIME.undoTotal / Math.max(1, dreams.length);
    dreams.forEach((_, i) => {
      at(t + RUNTIME.undoLead + i * undoPer, () => {
        setShown(dreams.length - i - 1);
        sfxUndo(i);
      });
    });

    t += RUNTIME.undoLead + RUNTIME.undoTotal;

    /* ---- the ward, a new picture above the empty axis ---- */
    at(t, () => {
      setPhase('hospital');
      setImpact(false);
      setWrecked(false);
      sfxDread(7);
      startMusic('sustained');
      stopMonitor.current = sfxHeartMonitor();
      if (a.gender === 'female') {
        const said = si
          ? 'ඇය ජීවතුන් අතර. හැබැයි ගොඩක් කාලෙකට වැඩ කරන්න බෑ.'
          : 'She is alive. But she cannot work for a long time.';
        speakDynamic(said, L, { onStart: () => setCaption(said) });
      } else {
        beat(lineText('hospital_1', L), 'hospital_1');
      }
    });
    at(t + 4200, () => beat(lineText('hospital_2', L), 'hospital_2'));
    at(t + 8000, () => beat(lineText('hospital_3', L), 'hospital_3'));

    t += RUNTIME.hospital;

    /* the progress bar spans everything scheduled above */
    setRunFill({ pct: 100, dur: t + RUNTIME.ending });

    /* ---- zero ---- */
    at(t + RUNTIME.ending, () => {
      stopMonitor.current?.();
      sfxFlatline(4);
      stopMusic(3.5);   // the held tone lets go, and the screen is quiet
      setCaption(null);
      setPhase('zero');
      at(1400, () => speakLine('zero_1', L, { onStart: () => setCaption(lineText('zero_1', L)) }));
      /* After the zero lands, the same list the plan is built from is
         read out: the total, then why none of it held. The figures are
         the client's; the last sentence is the argument. */
      at(4800, () => {
        setShowRecap(true);
        const said = si
          ? `සිහින ${dreams.length}ක්. අවුරුදු ${horizon}ක් තුළ රු. ${num(grandTotal)}ක්.`
          : `${dreams.length} dreams. LKR ${num(grandTotal)} over ${horizon} years.`;
        speakDynamic(said, L, { onStart: () => setCaption(said) });
      });
      at(8600, () => beat(lineText('recap_cover', L), 'recap_cover'));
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
    setWrecked(false);
    setShowRecap(false);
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
    <div className="journey-root" data-phase={phase} data-dark={dark ? 'true' : 'false'} data-impact={impact ? 'true' : 'false'} data-wrecked={wrecked ? 'true' : 'false'}>
      <div className={`journey-stage${impact ? ' shake' : ''}`}>

        {/* the illustrated world */}
        <div className={`journey-scene ${phase}`}>
          <AnimatePresence>
            {showWard ? (
              <motion.div
                key="ward"
                className="journey-scene-layer"
                initial={{ opacity: 0, y: -36 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={fadeSlow}
              >
                <HospitalScene flatline={flatline} household={household} si={si} />
              </motion.div>
            ) : showCrash ? (
              <motion.div
                key="crash"
                className="journey-scene-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reduce ? STILL : { duration: 0.22, ease: EASE }}
              >
                <CrashScene />
              </motion.div>
            ) : showLife ? (
              <motion.div
                key="life"
                className="journey-scene-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fadeSlow}
              >
                <CinematicScene
                  mood={mood}
                  household={household}
                  stage={<DreamStage achieved={achievedIds} si={si} />}
                  graduated={{
                    lead: achievedIds.includes('higher_studies'),
                    children: achievedIds.includes('child_education'),
                  }}
                  drift={drift}
                  dark={false}
                  breathing
                  receiving={achievedIds.includes('land')}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="journey-vignette" />
        {phase !== 'ready' && (
          <FilmAtmosphere phase={phase} pulse={pulse} still={reduce} />
        )}

        {/* how far through the film we are */}
        {phase !== 'ready' && (
          <div className="journey-runbar">
            <motion.span
              animate={{ width: `${runFill.pct}%` }}
              transition={{ duration: runFill.dur / 1000, ease: 'linear' }}
            />
          </div>
        )}

        {/* the years are complete — a small garden bloom, not fireworks */}
        {phase === 'achieved' && <BloomCelebration still={reduce} />}

        {/* glass shatters during the reversing */}
        {phase === 'reversing' && <GlassCrack still={reduce} />}

        {/* title */}
        <div className="journey-top no-print">
          <div>
            <motion.div
              key={dark ? 'dusk' : 'day'}
              className="journey-eyebrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={fade}
            >
              {dark
                ? (si ? 'එක් දිනකින්' : 'In a single day')
                : (si ? `ඉදිරි අවුරුදු ${horizon}` : `The next ${horizon} years`)}
            </motion.div>
            <div className="journey-title">{name}</div>
          </div>
          <div className="row gap-8">
            <button className="journey-icon-btn" onClick={toggleMute} title={muted ? 'Unmute' : 'Mute'}>
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <AnimatePresence>
              {phase !== 'ready' && (
                <motion.button
                  key="replay"
                  className="journey-icon-btn"
                  onClick={replay}
                  title="Replay"
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={fade}
                >
                  <RotateCcw size={17} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* which year we are standing in — one badge whose contents
            change, rather than a new element per year, so nothing can
            pile up if an exit animation is ever interrupted */}
        <AnimatePresence>
          {yearMark > 0 && phase === 'building' && (
            <motion.div
              key="yearmark"
              className="journey-yearmark"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={fade}
            >
              <motion.span
                key={yearMark}
                className="journey-yearmark-num"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={fade}
              >
                {baseYear + yearMark}
              </motion.span>
              <motion.span
                key={`yl-${yearMark}`}
                className="journey-yearmark-label"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={fade}
              >
                {si ? `${yearMark} වෙනි අවුරුද්ද` : `Year ${yearMark} of ${horizon}`}
              </motion.span>
              <AnimatePresence>
                {cardIdx >= 0 && dreams[cardIdx] && (
                  <motion.div
                    key={dreams[cardIdx].id}
                    className="journey-yearmark-dream"
                    style={{ borderColor: dreams[cardIdx].color }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={fade}
                  >
                    <div className={si ? 'si journey-card-name' : 'journey-card-name'}>
                      {si ? dreams[cardIdx].name.si : dreams[cardIdx].name.en}
                    </div>
                    <div className="journey-card-amt">LKR {num(dreams[cardIdx].amount)}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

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
              const above = i % 2 === 0;
              return (
                <div
                  key={d.id}
                  className={`journey-node ${above ? 'above' : 'below'} ${on ? 'on' : ''}`}
                  style={{ left: `${positions[i] * 100}%` }}
                >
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
                </div>
              );
            })}
          </div>

          <div className={`journey-total ${phase === 'zero' ? 'zero' : ''}`}>
            <div className={si ? 'si journey-total-label' : 'journey-total-label'}>
              {si ? 'සිහින එකතුව' : 'Dream total'}
            </div>
            <div className="journey-total-value">LKR {num(displayTotal)}</div>
            <div className="journey-total-bar">
              <motion.span
                animate={{ width: `${grandTotal ? (runningTotal / grandTotal) * 100 : 0}%` }}
                transition={reduce ? { duration: 0 } : { duration: .8, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>

        {/* narration caption */}
        <AnimatePresence initial={false}>
          {caption && phase !== 'ready' && phase !== 'axis' && (
            <motion.div
              key={caption}
              className={si ? 'si journey-caption' : 'journey-caption'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={fade}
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
              <div className="journey-overlay-inner journey-overlay-recap">
                {!showRecap ? (
                  <>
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
                  </>
                ) : (
                  <>
                    <h2 className={si ? 'si journey-recap-title' : 'journey-recap-title'}>
                      {si
                        ? `වසර ${horizon}ක් තුළ LKR ${num(grandTotal)}`
                        : `LKR ${num(grandTotal)} over ${horizon} years`}
                    </h2>
                    <div className="journey-recap">
                      {dreams.map((d, i) => (
                        <motion.div
                          key={d.id}
                          className="journey-recap-row"
                          initial={reduce ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ ...fade, delay: reduce ? 0 : i * 0.07 }}
                        >
                          <span className="journey-recap-bar" style={{ background: d.color }} />
                          <span className={si ? 'si journey-recap-name' : 'journey-recap-name'}>
                            {si ? d.name.si : d.name.en}
                          </span>
                          <span className="journey-recap-year">{d.year}</span>
                          <span className="journey-recap-amt">LKR {num(d.amount)}</span>
                        </motion.div>
                      ))}
                    </div>
                    <p className={si ? 'si journey-recap-note' : 'journey-recap-note'}>
                      {si
                        ? 'ඔබ නොසිටියද මේ සෑම එකක්ම දිගටම ඉටු විය හැක්කේ, ඒවා ආවරණය කරන රක්ෂණයක් තිබේ නම් පමණි.'
                        : 'Every one of these survives your absence only if the cover behind it is at least as big as the dream.'}
                    </p>
                  </>
                )}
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
