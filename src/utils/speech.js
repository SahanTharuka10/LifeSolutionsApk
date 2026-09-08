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

/* `tuning` is the version of the defaults below. The pace was lowered after
   advisors said the voice ran ahead of the words, and a stored config from
   before that would have kept every existing machine on the old speed, so a
   config written against older defaults keeps only the choices the advisor
   made by hand. */
const TUNING = 2;

let speechConfig = {
  tuning: TUNING,
  rate: 0.70,
  pitch: 1.06,
  volume: 1.0,
  selectedVoiceName: null,
};

const STORAGE_KEY = 'life_solution_speech_config';

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved) || {};
    const carried = ['selectedVoiceName', 'volume'].filter((k) => parsed[k] !== undefined);
    const kept = parsed.tuning === TUNING
      ? parsed
      : Object.fromEntries(carried.map((k) => [k, parsed[k]]));
    speechConfig = { ...speechConfig, ...kept, tuning: TUNING };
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
  return voices.filter(isLocal).map((v) => ({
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

/* An "Online" voice streams from a server. That is a runtime network call in
   disguise, which the app does not make (D1), so those engines are never
   offered and never chosen — however good they sound. */
const isLocal = (v) => v.localService !== false && !/online/i.test(v.name || '');

/* Windows 11 installs these alongside the older SAPI voices and they are a
   long way ahead of them. All are local; the streaming twins carry "Online"
   in the name and are filtered out above. */
const NATURAL_HINT = /natural|neural/i;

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

  // 1. Explicit user selection, as long as it is an engine on this machine
  if (speechConfig.selectedVoiceName) {
    const custom = voices.find((v) => v.name === speechConfig.selectedVoiceName);
    if (custom && isLocal(custom)) return custom;
  }

  const want = lang === 'si' ? 'si' : 'en';
  const pool = voices.filter((v) => v.lang?.toLowerCase().startsWith(want) && isLocal(v));
  if (!pool.length) return null;

  // 2. The best installed voice, warmest first: a natural female engine, then
  //    a natural one of any voice, then the known-good older names in order.
  const female = pool.filter((v) => FEMALE_HINT.test(v.name || ''));
  const naturalFemale = female.find((v) => NATURAL_HINT.test(v.name || ''));
  if (naturalFemale) return naturalFemale;

  const natural = pool.find((v) => NATURAL_HINT.test(v.name || '') && !MALE_HINT.test(v.name || ''));
  if (natural) return natural;

  for (const name of FEMALE_VOICES) {
    const hit = pool.find((v) => v.name?.toLowerCase().includes(name.toLowerCase()));
    if (hit) return hit;
  }

  // 3. Any female voice, then anything that is not obviously male
  if (female.length) return female[0];
  const neutral = pool.filter((v) => !MALE_HINT.test(v.name || ''));
  return (neutral.length ? neutral : pool)[0];
}

export function voiceName(lang = 'en') {
  return pickVoice(lang)?.name || null;
}

export function hasVoiceFor(lang) {
  return !!pickVoice(lang);
}

/* An amount is grouped for the eye — 1 250 000 — but an engine reads the
   groups as three separate numbers. The separators come out before it speaks,
   so the figure is said as one. */
const forSpeech = (text) => String(text).replace(/(\d)[\u00A0\u202F ](?=\d{3}(\D|$))/g, '$1');

export function say(text, lang = 'en', options = {}) {
  if (!synth || !text) return;
  const voice = pickVoice(lang);
  if (!voice) return;

  const rate = options.rate ?? speechConfig.rate;
  const pitch = options.pitch ?? speechConfig.pitch;
  const volume = options.volume ?? speechConfig.volume;

  const pieces = forSpeech(text)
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
