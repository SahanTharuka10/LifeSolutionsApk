/* ============================================================
   NARRATION
   ------------------------------------------------------------
   The film speaks its script through the browser's own voice
   engine, so nothing has to be recorded or shipped.

   Windows always has an English voice installed; a Sinhala one
   usually is not. When the requested language has no voice the
   line is skipped rather than read out in the wrong accent —
   the on-screen caption still carries it, so the film never
   loses its meaning.
   ============================================================ */

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

let voices = [];
let onEnd = null;

/** Told when the last queued utterance finishes. */
export function onUtteranceEnd(fn) { onEnd = fn; }

function refreshVoices() {
  if (!synth) return;
  voices = synth.getVoices() || [];
}
refreshVoices();
if (synth && typeof synth.addEventListener === 'function') {
  synth.addEventListener('voiceschanged', refreshVoices);
}

/* The film is narrated by a warm female voice. These are the ones
   actually shipped with or commonly installed on Windows, best first;
   anything matching FEMALE_HINT is preferred over an unknown voice. */
const FEMALE_VOICES = [
  'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Michelle', 'Microsoft Ana',
  'Google UK English Female', 'Google US English',
  'Microsoft Zira', 'Microsoft Hazel', 'Microsoft Susan', 'Microsoft Linda',
  'Samantha', 'Karen', 'Moira', 'Tessa', 'Fiona', 'Serena', 'Kate', 'Victoria',
];
const FEMALE_HINT = /(female|woman|aria|jenny|zira|hazel|susan|linda|samantha|karen|moira|tessa|fiona|serena|kate|victoria|salli|joanna|amy|emma|nicole|ivy|kendra|kimberly)/i;
const MALE_HINT = /(male|man|david|mark|george|james|ryan|guy|daniel|alex|fred|thomas|brian|matthew|justin|joey)/i;

/** Warmest available female voice for a language, or null. */
function pickVoice(lang) {
  if (!voices.length) refreshVoices();
  const want = lang === 'si' ? 'si' : 'en';
  const pool = voices.filter((v) => v.lang?.toLowerCase().startsWith(want));
  if (!pool.length) return null;

  // 1. a known-good female voice, in preference order
  for (const name of FEMALE_VOICES) {
    const hit = pool.find((v) => v.name?.toLowerCase().includes(name.toLowerCase()));
    if (hit) return hit;
  }
  // 2. anything that reads as female
  const female = pool.filter((v) => FEMALE_HINT.test(v.name || ''));
  if (female.length) {
    return female.find((v) => /natural|neural|online/i.test(v.name)) || female[0];
  }
  // 3. at least avoid an obviously male voice
  const neutral = pool.filter((v) => !MALE_HINT.test(v.name || ''));
  const rest = neutral.length ? neutral : pool;
  return rest.find((v) => /natural|neural|online/i.test(v.name)) || rest[0];
}

/** What the film is currently speaking with — shown in the UI. */
export function voiceName(lang = 'en') {
  return pickVoice(lang)?.name || null;
}

export function hasVoiceFor(lang) {
  return !!pickVoice(lang);
}

/**
 * Speak one line, unhurried.
 *
 * The line is broken at its sentence and clause breaks and each piece
 * queued separately: the engine leaves a natural gap between
 * utterances, which is what makes the delivery sound like someone
 * telling a story rather than a machine reading a label.
 */
export function say(text, lang = 'en', { rate = 0.78, pitch = 1.06, volume = 1 } = {}) {
  if (!synth || !text) return;
  const voice = pickVoice(lang);
  if (!voice) return; // caption only

  const pieces = String(text)
    .split(/(?<=[.!?…])\s+|\s+—\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  pieces.forEach((piece, i) => {
    const u = new SpeechSynthesisUtterance(piece);
    u.voice = voice;
    u.lang = voice.lang;
    // The opening phrase is a touch slower still, which sets the pace
    // for everything that follows.
    u.rate = i === 0 ? rate : rate + 0.02;
    u.pitch = pitch;
    u.volume = volume;
    if (i === pieces.length - 1) u.onend = () => { if (onEnd) onEnd(); };
    try { synth.speak(u); } catch { /* engine busy or unavailable */ }
  });
}

export function stopSpeech() {
  try { synth?.cancel(); } catch { /* nothing queued */ }
}
