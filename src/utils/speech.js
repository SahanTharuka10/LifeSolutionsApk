/* ============================================================
   NARRATION — Speech Synthesis Engine
   ------------------------------------------------------------
   The application speaks through Web Speech Synthesis API with
   dynamic voice selection, rate/pitch tuning, and speech event
   callbacks for live animated visualizer coupling.
   ============================================================ */

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

let voices = [];

/* Several parts of the app listen at once — the voice-over manager, the
   caption bar, Jeni's mouth. A single callback slot let whichever mounted
   last silently unhook the others, which is how whole lines went unspoken. */
const startListeners = new Set();
const endListeners = new Set();

let speechConfig = {
  rate: 0.78,
  pitch: 1.06,
  volume: 1.0,
  selectedVoiceName: null,
};

const STORAGE_KEY = 'life_solution_speech_config';

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    speechConfig = { ...speechConfig, ...parsed };
  }
} catch {
  /* use defaults */
}

function saveSpeechConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(speechConfig));
  } catch {
    /* storage unavailable */
  }
}

/** Subscribe to utterance starts. Returns the unsubscribe function. */
export function onUtteranceStart(fn) {
  if (typeof fn !== 'function') return () => {};
  startListeners.add(fn);
  return () => startListeners.delete(fn);
}

/** Subscribe to utterance ends. Returns the unsubscribe function. */
export function onUtteranceEnd(fn) {
  if (typeof fn !== 'function') return () => {};
  endListeners.add(fn);
  return () => endListeners.delete(fn);
}

function emit(listeners, payload) {
  listeners.forEach((fn) => {
    try { fn(payload); } catch { /* one bad listener must not stop the rest */ }
  });
}

function refreshVoices() {
  if (!synth) return;
  voices = synth.getVoices() || [];
}
refreshVoices();
if (synth && typeof synth.addEventListener === 'function') {
  synth.addEventListener('voiceschanged', refreshVoices);
}

export function getAvailableVoices() {
  if (!voices.length) refreshVoices();
  return voices.map((v) => ({
    name: v.name,
    lang: v.lang,
    default: v.default,
    localService: v.localService,
  }));
}

export function getSpeechConfig() {
  return { ...speechConfig };
}

export function setSpeechRate(r) {
  speechConfig.rate = Math.max(0.5, Math.min(1.6, r));
  saveSpeechConfig();
}

export function setSpeechPitch(p) {
  speechConfig.pitch = Math.max(0.5, Math.min(1.5, p));
  saveSpeechConfig();
}

export function setSpeechVolume(v) {
  speechConfig.volume = Math.max(0, Math.min(1.0, v));
  saveSpeechConfig();
}

export function setSelectedVoice(name) {
  speechConfig.selectedVoiceName = name;
  saveSpeechConfig();
}

const FEMALE_VOICES = [
  'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Michelle', 'Microsoft Ana',
  'Google UK English Female', 'Google US English',
  'Microsoft Zira', 'Microsoft Hazel', 'Microsoft Susan', 'Microsoft Linda',
  'Samantha', 'Karen', 'Moira', 'Tessa', 'Fiona', 'Serena', 'Kate', 'Victoria',
];
const FEMALE_HINT = /(female|woman|aria|jenny|zira|hazel|susan|linda|samantha|karen|moira|tessa|fiona|serena|kate|victoria|salli|joanna|amy|emma|nicole|ivy|kendra|kimberly)/i;
const MALE_HINT = /(male|man|david|mark|george|james|ryan|guy|daniel|alex|fred|thomas|brian|matthew|justin|joey)/i;

function pickVoice(lang) {
  if (!voices.length) refreshVoices();

  // 1. Explicit user selection if specified
  if (speechConfig.selectedVoiceName) {
    const custom = voices.find((v) => v.name === speechConfig.selectedVoiceName);
    if (custom) return custom;
  }

  const want = lang === 'si' ? 'si' : 'en';
  const pool = voices.filter((v) => v.lang?.toLowerCase().startsWith(want));
  if (!pool.length) return null;

  // 2. Known-good female voice in preference order
  for (const name of FEMALE_VOICES) {
    const hit = pool.find((v) => v.name?.toLowerCase().includes(name.toLowerCase()));
    if (hit) return hit;
  }

  // 3. Female hint match
  const female = pool.filter((v) => FEMALE_HINT.test(v.name || ''));
  if (female.length) {
    return female.find((v) => /natural|neural|online/i.test(v.name)) || female[0];
  }

  // 4. Fallback neutral/any voice
  const neutral = pool.filter((v) => !MALE_HINT.test(v.name || ''));
  const rest = neutral.length ? neutral : pool;
  return rest.find((v) => /natural|neural|online/i.test(v.name)) || rest[0];
}

export function voiceName(lang = 'en') {
  return pickVoice(lang)?.name || null;
}

export function hasVoiceFor(lang) {
  return !!pickVoice(lang);
}

export function say(text, lang = 'en', options = {}) {
  if (!synth || !text) return;
  const voice = pickVoice(lang);
  if (!voice) return;

  const rate = options.rate ?? speechConfig.rate;
  const pitch = options.pitch ?? speechConfig.pitch;
  const volume = options.volume ?? speechConfig.volume;

  const pieces = String(text)
    .split(/(?<=[.!?…])\s+|\s+—\s+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (!pieces.length) return;

  emit(startListeners, { text, pieces, lang });

  // The end event has to fire exactly once, however the engine ends the
  // line — last piece done, an error, or a cancel part way through.
  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    emit(endListeners, { text, lang });
  };

  let queued = 0;
  pieces.forEach((piece, i) => {
    const u = new SpeechSynthesisUtterance(piece);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = i === 0 ? rate : rate + 0.02;
    u.pitch = pitch;
    u.volume = volume;

    if (i === 0) {
      u.onstart = () => emit(startListeners, { text: piece, lang });
    }

    if (i === pieces.length - 1) {
      u.onend = settle;
      u.onerror = settle;
    }

    try { synth.speak(u); queued += 1; } catch { /* engine busy */ }
  });

  // Nothing reached the engine, so no end event is ever coming.
  if (queued === 0) settle();
}

export function stopSpeech() {
  // No end event is emitted here on purpose: the caller is the one
  // stopping, and the engine fires its own end event on cancel anyway.
  try { synth?.cancel(); } catch { /* already clear */ }
}
