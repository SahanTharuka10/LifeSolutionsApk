import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Mic, EyeOff } from 'lucide-react';
import { onVoiceStateChange } from '../utils/voiceover';

export default function VoiceCaptionOverlay({ lang = 'EN' }) {
  const si = lang === 'SI';
  const [state, setState] = useState({ speaking: false, text: null, mode: null });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const unsub = onVoiceStateChange((s) => {
      setState(s);
      if (s.speaking) setDismissed(false);
    });
    return unsub;
  }, []);

  if (!state.speaking || !state.text || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="caption-overlay"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <div className="caption-content">
          <div className="caption-badge">
            <span className="caption-live-dot" />
            <Mic size={13} color="var(--gold)" />
            <span>{state.mode?.toUpperCase() || 'VOICE'}</span>
          </div>

          <div className={si ? 'si caption-text' : 'caption-text'}>
            "{state.text}"
          </div>

          <div className="caption-equalizer">
            <span className="bar b1" />
            <span className="bar b2" />
            <span className="bar b3" />
            <span className="bar b4" />
          </div>

          <button
            className="caption-dismiss"
            onClick={() => setDismissed(true)}
            title={si ? 'උපසිරැසි සඟවන්න' : 'Dismiss caption'}
          >
            <EyeOff size={14} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
