/* ============================================================
   VOICE-OVER
   ------------------------------------------------------------
   Speaks one scripted line, choosing the best voice available:

     1. a recorded file at public/voice/<lang>/<id>.mp3
     2. the system speech engine, if it has a voice for that
        language
     3. silence — the caption on screen still carries the line

   Sinhala has no system voice on Windows, so route 1 is how it
   gets a voice. Drop the files in and they play; nothing else
   needs changing. Files are probed once and remembered, so a
   missing file costs one failed request per line per session.
   ============================================================ */

import { lineText, linePhonetic } from '../data/narration';
import { VOICE_LINES } from '../data/jeni';
import { say, stopSpeech, hasVoiceFor } from './speech';

const cache = new Map();   // "si/open_1" -> HTMLAudioElement | null
let current = null;
let muted = false;

const key = (lang, id) => `${lang}/${id}`;

/** Vite serves `public/` from the site root, and so does file:// in Electron. */
const fileFor = (lang, id) => `${import.meta.env.BASE_URL || './'}voice/${lang}/${id}.mp3`;

export function setVoiceoverMuted(next) {
  muted = next;
  if (muted) stopVoiceover();
}

let onDone = null;

/** Told when the current line finishes, so the mouth can close. */
export function onSpeechEnd(fn) { onDone = fn; }
const finished = () => { if (onDone) onDone(); };

export function stopVoiceover() {
  if (current) {
    try { current.pause(); current.currentTime = 0; } catch { /* already stopped */ }
    current = null;
  }
  stopSpeech();
}

/**
 * Play the line with the given id.
 * Returns 'file' | 'tts' | 'silent' so callers can tell what happened.
 */
export function speakLine(id, lang = 'en') {
  if (muted || !id) return 'silent';
  const l = lang === 'SI' || lang === 'si' ? 'si' : 'en';
  const text = lineText(id, l);

  stopVoiceover();

  const cached = cache.get(key(l, id));

  // Known to exist — play it.
  if (cached) {
    const audio = cached.cloneNode();
    current = audio;
    audio.addEventListener('ended', finished, { once: true });
    audio.play().catch(() => fallback(text, l, id));
    return 'file';
  }

  // Known to be missing — do not ask again.
  if (cached === null) return fallback(text, l, id);

  // First time: try the file, fall back the moment it fails.
  const audio = new Audio(fileFor(l, id));
  audio.preload = 'auto';
  let settled = false;

  audio.addEventListener('canplaythrough', () => {
    if (settled) return;
    settled = true;
    cache.set(key(l, id), audio);
  }, { once: true });

  audio.addEventListener('error', () => {
    if (settled) return;
    settled = true;
    cache.set(key(l, id), null);
    fallback(text, l, id);
  }, { once: true });

  current = audio;
  audio.addEventListener('ended', finished, { once: true });
  audio.play().catch(() => {
    if (settled) return;
    settled = true;
    cache.set(key(l, id), null);
    fallback(text, l, id);
  });

  return 'file';
}

/**
 * Speak a line that cannot be pre-recorded because it contains the
 * client's own name. Always goes through the speech engine, and in
 * Sinhala through the English engine, which handles Sinhala names
 * perfectly well since they are written in Latin letters anyway.
 */
export function speakDynamic(text, lang = 'en') {
  if (muted || !text) return 'silent';
  const l = lang === 'SI' || lang === 'si' ? 'si' : 'en';
  stopVoiceover();
  if (hasVoiceFor(l)) { say(text, l); return 'tts'; }
  if (hasVoiceFor('en')) { say(text, 'en', { rate: 0.71, pitch: 1.04 }); return 'phonetic'; }
  return 'silent';
}

/* Jeni's fixed lines and the question labels are rendered to audio by
   tools/build-voice.mjs under the same id, so they resolve through the
   same four routes as the film's narration. Everything she says that
   carries a name or a number is spoken by speakDynamic instead. */
function jeniText(id, lang) {
  const key = id.startsWith('jeni_') ? id.slice(5) : null;
  const line = key ? VOICE_LINES[key] : null;
  if (!line) return null;
  return lang === 'si' ? (line.siSay || null) : line.en;
}

function fallback(text, lang, id) {
  const j = jeniText(id, lang);
  if (j && hasVoiceFor('en')) {
    // her Sinhala is already phonetic, so it always goes to the English engine
    say(j, lang === 'si' ? 'en' : lang, lang === 'si' ? { rate: 0.71, pitch: 1.04 } : undefined);
    return lang === 'si' ? 'phonetic' : 'tts';
  }

  // A real voice for the language, if the machine has one.
  if (hasVoiceFor(lang) && text) {
    say(text, lang);
    return 'tts';
  }

  // Windows has no Sinhala voice, so the Sinhala line is handed to the
  // English engine spelled phonetically. The accent is wrong but the
  // words are understandable, which beats silence.
  if (lang === 'si') {
    const phonetic = linePhonetic(id);
    if (phonetic && hasVoiceFor('en')) {
      say(phonetic, 'en', { rate: 0.71, pitch: 1.04 });
      return 'phonetic';
    }
  }

  return 'silent';
}

/** True when this language can be spoken at all, by any route. */
export function canSpeak(lang) {
  const l = lang === 'SI' || lang === 'si' ? 'si' : 'en';
  if (hasVoiceFor(l)) return true;
  if (l === 'si' && hasVoiceFor('en')) return true; // phonetic route
  return [...cache.entries()].some(([k, v]) => k.startsWith(`${l}/`) && v);
}

export { stopSpeech };
