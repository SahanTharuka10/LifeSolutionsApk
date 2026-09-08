import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EyeOff } from 'lucide-react';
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
          <span className="caption-live-dot" />
          <div className={si ? 'si caption-text' : 'caption-text'}>
            {state.text}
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
