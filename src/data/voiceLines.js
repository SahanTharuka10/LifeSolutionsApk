/* ============================================================
   THE SPOKEN LINE REGISTRY
   ------------------------------------------------------------
   One place that answers "what are the words behind this voice
   id?", whichever data file they were written in:

     narration.js   the film                    open_1, year_3 …
     jeni.js        what Jeni says out loud     jeni_intro …
     questions.js   the intake questions        q_age, q_gender …

   Without this the voice manager could only resolve film lines,
   so every question and every one of Jeni's lines reached the
   fallback with no text to fall back to — they were skipped in
   silence and never appeared as a caption.
   ============================================================ */

import { LINES } from './narration';
import { VOICE_LINES } from './jeni';
import { QUESTIONS } from './questions';

const REGISTRY = { ...LINES };

Object.entries(VOICE_LINES).forEach(([id, line]) => {
  REGISTRY[`jeni_${id}`] = line;
});

QUESTIONS.forEach((q) => {
  REGISTRY[`q_${q.id}`] = { en: q.label.en, si: q.label.si, siSay: q.labelSay };
});

/** The whole line record, or null when the id is unknown. */
export const voiceLine = (id) => REGISTRY[id] || null;

/** The words, in the language asked for. */
export const voiceLineText = (id, lang) =>
  REGISTRY[id]?.[lang === 'SI' || lang === 'si' ? 'si' : 'en'] || null;

/** Sinhala written phonetically, for the English speech engine. */
export const voiceLinePhonetic = (id) => REGISTRY[id]?.siSay || null;

/** Every id that can be spoken — the studio lists these. */
export const voiceLineIds = () => Object.keys(REGISTRY);
