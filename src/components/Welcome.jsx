import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SuccessScene } from './Characters';
import JeniCharacter from './JeniCharacter';
import { WELCOME, HONORIFICS, greetingId } from '../data/jeni';
import { speakLine, stopVoiceover, onSpeechEnd } from '../utils/voiceover';
import { onUtteranceEnd } from '../utils/speech';
import { t } from '../utils/format';
import { startMusic } from '../utils/audio';

const DRAFT_KEY = 'ls_survey_draft';

/**
 * The first thing anyone sees. A life that worked — a house, a car, a
 * family standing in front of it — held for a few seconds before the
 * invitation appears, so the room has a moment to look at it.
 */
export default function Welcome({ lang, soundOn }) {
  const navigate = useNavigate();
  const si = lang === 'SI';
  const [ready, setReady] = useState(false);
  const [honorific, setHonorific] = useState('mr');
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      if (d.honorific) setHonorific(d.honorific);
    } catch { /* start fresh */ }
  }, []);

  // The invitation arrives after the scene has had a moment to land.
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 2600);
    return () => clearTimeout(id);
  }, []);

  /* She is here from the first moment, and she greets the room rather
     than waiting to be clicked. */
  useEffect(() => {
    const done = () => setSpeaking(false);
    onSpeechEnd(done);
    onUtteranceEnd(done);
    const id = setTimeout(() => {
      setSpeaking(true);
      speakLine(`jeni_${greetingId()}`, lang);
    }, 1400);
    return () => {
      clearTimeout(id);
      onSpeechEnd(null);
      onUtteranceEnd(null);
      stopVoiceover();
    };
  }, [lang]);

  const begin = () => {
    if (soundOn) startMusic();
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, honorific }));
    } catch { /* storage blocked — the honorific is asked again later */ }
    navigate('/chat');
  };

  const headline = t(WELCOME.headline, lang).split('\n');

  return (
    <div className="welcome">
      <div className="welcome-scene" aria-hidden="true">
        <SuccessScene />
      </div>
      <div className="welcome-veil" />

      <div className="welcome-jeni">
        <JeniCharacter speaking={speaking} greeting size={250} />
      </div>

      <div className="welcome-body">
        <div className="welcome-eyebrow">{t(WELCOME.eyebrow, lang)}</div>

        <h1 className={si ? 'si welcome-title' : 'welcome-title'}>
          {headline.map((l, i) => (
            <span key={i} style={{ animationDelay: `${0.35 + i * 0.14}s` }}>{l}</span>
          ))}
        </h1>

        <p className={si ? 'si welcome-sub' : 'welcome-sub'}>{t(WELCOME.sub, lang)}</p>

        <div className={`welcome-actions${ready ? ' in' : ''}`}>
          <div className="welcome-honorific">
            <span className={si ? 'si field-label' : 'field-label'}>{t(WELCOME.honorificLabel, lang)}</span>
            <div className="honorific-group" role="radiogroup" aria-label={t(WELCOME.honorificLabel, lang)}>
              {HONORIFICS.map((h) => (
                <button
                  key={h.id}
                  role="radio"
                  aria-checked={honorific === h.id}
                  className={`honorific${honorific === h.id ? ' on' : ''}`}
                  onClick={() => setHonorific(h.id)}
                >
                  <span className={si ? 'si' : ''}>{t(h, lang)}</span>
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-lg btn-gold welcome-cta" onClick={begin}>
            <span className={si ? 'si' : ''}>{t(WELCOME.cta, lang)}</span>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
