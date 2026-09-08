/* ============================================================
   VOICE-OVER MANAGER
   ------------------------------------------------------------
   Speaks scripted lines, one at a time, in the order they were
   asked for. Each line picks the best route available:

     1. Pre-recorded audio file (`public/voice/<lang>/<id>.mp3`)
     2. System speech synthesis
     3. Sinhala written phonetically, read by the English voice
     4. Silence, with the words still on screen as a caption

   Two rules hold the whole thing together:

   A line always finishes. Every route reports back exactly once —
   through its own end event, or through a watchdog when the engine
   goes quiet without telling anyone. Nothing else in the app can
   stall waiting for a line that never ends.

   A line never starts on top of another. Anything asked for while
   she is talking waits its turn, so a scripted conversation plays
   through in full instead of each line cutting off the last.
   ============================================================ */

import { voiceLineText, voiceLinePhonetic } from '../data/voiceLines';
import { toSpokenSinhala } from './sinhala';
import { say, stopSpeech, hasVoiceFor, onUtteranceStart, onUtteranceEnd } from './speech';
import { duckForVoice } from './audio';

const cache = new Map();
let current = null;
let muted = false;
let voiceMode = 'auto'; // 'auto' | 'recorded' | 'tts' | 'phonetic' | 'silent'
let activeState = { speaking: false, text: null, id: null, mode: null };
const stateListeners = new Set();

const STORAGE_KEY = 'life_solution_voiceover_config';

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.voiceMode) voiceMode = parsed.voiceMode;
    if (typeof parsed.muted === 'boolean') muted = parsed.muted;
  }
} catch {
  /* defaults */
}

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ voiceMode, muted }));
  } catch {
    /* storage unavailable */
  }
}

const key = (lang, id) => `${lang}/${id}`;
const fileFor = (lang, id) => `${import.meta.env.BASE_URL || './'}voice/${lang}/${id}.mp3`;
const norm = (lang) => (lang === 'SI' || lang === 'si' ? 'si' : 'en');

/** Roughly how long a line takes to read aloud, in milliseconds. */
function readingTime(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.min(14000, Math.max(1100, 700 + words * 340));
}

export function getVoiceMode() { return voiceMode; }

export function setVoiceMode(mode) {
  voiceMode = mode;
  saveConfig();
  if (voiceMode === 'silent') stopVoiceover();
}

export function isVoiceoverMuted() { return muted; }

export function setVoiceoverMuted(next) {
  muted = next;
  saveConfig();
  if (muted) stopVoiceover();
}

export function onVoiceStateChange(fn) {
  stateListeners.add(fn);
  fn(activeState);
  return () => stateListeners.delete(fn);
}

function notifyState(speaking, text = null, id = null, mode = null) {
  activeState = { speaking, text, id, mode };
  stateListeners.forEach((fn) => {
    try { fn(activeState); } catch { /* one bad listener must not stop the rest */ }
  });
}

/* ---------------- the queue ---------------- */

let queue = [];
let job = null;   // the line being spoken right now
let token = 0;    // rises on every start and every stop, so a late end event
                  // from a line we walked away from is ignored
let watchdog = null;

/* The score is held down for as long as the line actually runs, rather than
   for a guessed number of seconds. Held here, at the one place that knows
   when a line starts and when it has finished by any of its four routes. */
let releaseDuck = null;

function unduck() {
  if (releaseDuck) { releaseDuck(); releaseDuck = null; }
}

function clearWatchdog() {
  if (watchdog) { clearTimeout(watchdog); watchdog = null; }
}

function armWatchdog(ms) {
  clearWatchdog();
  const mine = token;
  watchdog = setTimeout(() => finish(mine), ms);
}

/** A line has ended — by its own event, or because the watchdog gave up. */
function finish(forToken) {
  if (!job || forToken !== job.token) return;
  const ended = job;
  job = null;
  clearWatchdog();
  unduck();
  current = null;
  notifyState(false, null, null, null);
  try { ended.onEnd?.(); } catch { /* the caller's problem, not ours */ }
  if (queue.length) setTimeout(drain, 180);
}

function drain() {
  if (job || !queue.length) return;
  const next = queue.shift();
  token += 1;
  job = { ...next, token };
  releaseDuck = duckForVoice();
  /* Here, not when the line was queued. A caller that puts its subtitle up
     at queue time has it on screen while the previous line is still being
     spoken — the words on the frame run ahead of the voice reading them. */
  try { job.onStart?.(); } catch { /* the caller's problem, not ours */ }
  if (job.kind === 'line') routeLine(job);
  else routeDynamic(job);
}

export function stopVoiceover() {
  token += 1;            // anything still in flight is now stale
  queue = [];
  job = null;
  clearWatchdog();
  unduck();
  if (current) {
    try { current.pause(); current.currentTime = 0; } catch { /* already stopped */ }
    current = null;
  }
  stopSpeech();
  notifyState(false, null, null, null);
}

// The speech engine reports through the shared listener registry. Both of
// these are subscriptions, so a screen adding its own listener can no longer
// unhook the manager — which is exactly how lines used to go missing.
onUtteranceStart(({ text }) => {
  if (!job) return;
  notifyState(true, text || job.text, job.id, activeState.mode || 'tts');
});

onUtteranceEnd(() => {
  if (job) finish(job.token);
});

/* ---------------- speaking ---------------- */

/**
 * Speak a scripted line by id.
 * `options.onEnd` runs once the line has finished, whichever route it took —
 * including the silent one, so a conversation still paces correctly on a
 * machine with no voice at all.
 */
export function speakLine(id, lang = 'en', options = {}) {
  const text = id ? voiceLineText(id, lang) : null;
  if (muted || voiceMode === 'silent' || !id) return silently(text, id, options);
  queue.push({ kind: 'line', id, text, lang, onStart: options.onStart, onEnd: options.onEnd });
  drain();
  return 'queued';
}

/** Speak words that could not be pre-recorded — a name, a number, a total. */
export function speakDynamic(text, lang = 'en', options = {}) {
  if (muted || voiceMode === 'silent' || !text) return silently(text, null, options);
  queue.push({ kind: 'dynamic', id: null, text, lang, onStart: options.onStart, onEnd: options.onEnd });
  drain();
  return 'queued';
}

/** No audio, but the words still take their time so the script keeps pace.
    The subtitle still goes up: on a machine with no voice the caption is the
    only thing carrying the line, so it is the last thing to drop. */
function silently(text, id, { onStart, onEnd } = {}) {
  notifyState(false, null, id, 'silent');
  try { onStart?.(); } catch { /* caller's problem */ }
  if (onEnd) {
    setTimeout(() => { try { onEnd(); } catch { /* caller's problem */ } }, readingTime(text));
  }
  return 'silent';
}

function routeLine(active) {
  const l = norm(active.lang);
  const { id, text, token: mine } = active;

  stopSpeech();

  if (voiceMode === 'tts') { speakAloud(active, l); return; }

  const cached = cache.get(key(l, id));
  if (cached === null) { speakAloud(active, l); return; }

  const audio = cached ? cached.cloneNode() : new Audio(fileFor(l, id));
  audio.preload = 'auto';
  current = audio;
  notifyState(true, text, id, 'file');
  armWatchdog(20000);

  audio.addEventListener('loadedmetadata', () => {
    if (job?.token !== mine) return;
    if (!cached) cache.set(key(l, id), audio);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      armWatchdog(audio.duration * 1000 + 2500);
    }
  }, { once: true });

  audio.addEventListener('ended', () => finish(mine), { once: true });

  const toSpeech = () => {
    if (job?.token !== mine) return;
    cache.set(key(l, id), null);
    current = null;
    speakAloud(active, l);
  };
  audio.addEventListener('error', toSpeech, { once: true });
  audio.play().catch(toSpeech);
}

function routeDynamic(active) {
  stopSpeech();
  speakAloud(active, norm(active.lang));
}

/**
 * The speech-engine routes, in order of how close each gets to the language
 * asked for. Falls through to silence, never to nothing.
 */
function speakAloud(active, l) {
  const { id, text } = active;
  const phonetic = id ? voiceLinePhonetic(id) : null;
  const slow = { rate: 0.64, pitch: 1.04 };

  /* The syllable hyphens in a written phonetic are there for whoever
     maintains the line. The engine reads each one as the start of a new
     word and stresses it, which is measurably further from the Sinhala —
     71.8% against 62.6% over the lines that carry both — so they come out
     on the way past. */
  const runOn = (words) => String(words).replace(/-/g, '');

  const engage = (words, engineLang, mode, options) => {
    notifyState(true, text || words, id, mode);
    armWatchdog(readingTime(words) * 2.2 + 4000);
    say(words, engineLang, options);
    return mode;
  };

  if (l === 'si' && phonetic && hasVoiceFor('en')) return engage(runOn(phonetic), 'en', 'phonetic', slow);
  if (text && hasVoiceFor(l)) return engage(text, l, 'tts');
  if (text && hasVoiceFor('en')) {
    /* A name, a figure, a total — words no one could write phonetics for in
       advance. Sinhala script would reach the engine as letters, so it is
       spelled out on the way past. */
    if (l === 'si') return engage(runOn(toSpokenSinhala(text)), 'en', 'phonetic', slow);
    return engage(text, 'en', 'tts');
  }

  // No voice on this machine: hold for as long as reading would have taken,
  // so the caption stays up and the conversation keeps its rhythm.
  notifyState(true, text, id, 'silent');
  armWatchdog(readingTime(text));
  return 'silent';
}

export function canSpeak(lang) {
  const l = norm(lang);
  if (hasVoiceFor(l)) return true;
  if (l === 'si' && hasVoiceFor('en')) return true;
  return [...cache.entries()].some(([k, v]) => k.startsWith(`${l}/`) && v);
}

export { stopSpeech };
