import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ArrowRight } from 'lucide-react';
import JeniCharacter from './JeniCharacter';
import { OPENING } from '../data/jeni';
import { sfxClick } from '../utils/audio';
import { t } from '../utils/format';

/* ============================================================
   THE OPENING FILM, AND THE NAME
   ------------------------------------------------------------
   The film runs to the end, then a single quiet field asks for
   nothing out loud: the client types their name and goes on.
   Jeni saves her greeting for stage one, where she answers the
   name with one fixed line and never reads it back. The name is
   handed over through the router, so the intake screen opens
   already knowing who it is talking to.
   ============================================================ */

const MIN_NAME = 3;

/** The last moments of each film are a held frame; we leave before them. */
const TAIL_TRIM_S = 0.5;

function videoName(hour) {
  if (hour >= 5 && hour < 12) return 'Morning.mp4';
  if (hour >= 12 && hour < 17) return 'Afternoon.mp4';
  return 'Evening.mp4';
}

export default function VideoIntro({ lang }) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const inputRef = useRef(null);
  const tailTimer = useRef(null);
  const [started, setStarted] = useState(false);
  const [asking, setAsking] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [name, setName] = useState('');

  const si = lang === 'SI';
  const src = `${import.meta.env.BASE_URL || '/'}videos/${videoName(new Date().getHours())}`;

  const disarmTail = useCallback(() => {
    if (tailTimer.current) { clearTimeout(tailTimer.current); tailTimer.current = null; }
  }, []);

  const ask = useCallback(() => {
    disarmTail();
    setAsking((was) => {
      if (!was) {
        sfxClick();
        try { videoRef.current?.pause(); } catch { /* already stopped */ }
      }
      return true;
    });
  }, [disarmTail]);

  /* Leave the film half a second before its last frame. `timeupdate` only
     fires four times a second, which is too coarse to cut on, so the moment
     is timed from wherever playback actually is. */
  const armTail = useCallback(() => {
    disarmTail();
    const v = videoRef.current;
    if (!v || v.paused || !Number.isFinite(v.duration) || v.duration <= TAIL_TRIM_S) return;
    const left = (v.duration - TAIL_TRIM_S - v.currentTime) * 1000 / (v.playbackRate || 1);
    tailTimer.current = setTimeout(ask, Math.max(0, left));
  }, [ask, disarmTail]);

  useEffect(() => disarmTail, [disarmTail]);

  /* The field is the only thing on screen, so it takes the caret itself. */
  useEffect(() => { if (asking) inputRef.current?.focus(); }, [asking]);

  const begin = () => {
    sfxClick();
    setStarted(true);
    videoRef.current?.play().catch(ask);   // a blocked or missing file just brings the field forward
  };

  const submit = () => {
    const value = name.trim();
    if (value.length < MIN_NAME || leaving) return;
    sfxClick();
    setLeaving(true);
    sessionStorage.setItem('ls_intro_watched', 'true');
    setTimeout(() => navigate('/survey', { replace: true, state: { name: value } }), 620);
  };

  return (
    <motion.div
      className="intro"
      initial={{ opacity: 0 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.6 }}
    >
      <video
        ref={videoRef}
        src={src}
        onPlaying={armTail}
        onSeeked={armTail}
        onPause={disarmTail}
        onEnded={ask}
        onError={ask}
        playsInline
        className={`intro-video${started ? ' on' : ''}${asking ? ' behind' : ''}`}
      />

      <AnimatePresence>
        {!started && (
          <motion.div
            className="intro-gate"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
          >
            <button className="intro-begin" onClick={begin}>
              <span className="intro-begin-ring"><Play size={24} fill="currentColor" /></span>
              <span className={si ? 'si' : ''}>{si ? 'ආරම්භ කරන්න' : 'Begin Journey'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {started && !asking && (
          <motion.button
            className="intro-skip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 2 }}
            onClick={ask}
          >
            {si ? 'මඟ හරින්න' : 'Skip'}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {asking && (
          <motion.div
            className="intro-portal"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="intro-portal-jeni">
              <JeniCharacter listening size={150} />
            </div>

            <div className="intro-portal-body">
              <label className={si ? 'si intro-portal-label' : 'intro-portal-label'} htmlFor="intro-name">
                {t(OPENING.nameLabel, lang)}
              </label>

              <div className="intro-portal-entry">
                <input
                  id="intro-name"
                  ref={inputRef}
                  className="input input-lg"
                  value={name}
                  placeholder={t(OPENING.namePlaceholder, lang)}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
                />
                <button
                  className="btn btn-lg btn-gold"
                  onClick={submit}
                  disabled={name.trim().length < MIN_NAME}
                >
                  <span className={si ? 'si' : ''}>{si ? 'ඉදිරියට' : 'Continue'}</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
