/* ============================================================
   SOUND — all of it generated in code & multi-channel managed.
   ------------------------------------------------------------
   No .mp3 files ship with the app for sound effects or music;
   everything is synthesized via Web Audio API at runtime.

   Includes multi-channel volume management (Master, Music, SFX),
   state persistence in localStorage, interactive UI feedback
   sounds, and smooth ambient mood crossfading.
   ============================================================ */

const STORAGE_KEY = 'life_solution_audio_config';

let ctx = null;
let limiter = null;
let masterGain = null;
let musicGain = null;
let sfxGain = null;

// Multi-channel volume & mute state
let volumes = {
  master: 0.9,
  music: 0.65,
  sfx: 0.9,
  voice: 1.0,
};

let muted = {
  master: false,
  music: false,
  sfx: false,
  voice: false,
};

// Load saved preferences
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.volumes) volumes = { ...volumes, ...parsed.volumes };
    if (parsed.muted) muted = { ...muted, ...parsed.muted };
  }
} catch {
  /* fallback to defaults */
}

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ volumes, muted }));
  } catch {
    /* storage unavailable */
  }
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    /* A limiter across the whole output. The film can stack the crash, the
       dread drone, the monitor and the score on the same beat, and on a
       laptop speaker that sums into distortion — which reads as a broken
       app, not as drama. It sits after the master gain so pulling the
       volume down never pushes the signal into it. */
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    limiter.connect(ctx.destination);

    // Master Gain
    masterGain = ctx.createGain();
    masterGain.gain.value = muted.master ? 0 : volumes.master;
    masterGain.connect(limiter);

    // Music Gain
    musicGain = ctx.createGain();
    musicGain.gain.value = muted.music ? 0 : volumes.music;
    musicGain.connect(masterGain);

    // SFX Gain
    sfxGain = ctx.createGain();
    sfxGain.gain.value = muted.sfx ? 0 : volumes.sfx;
    sfxGain.connect(masterGain);
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

export function getAudioConfig() {
  return {
    volumes: { ...volumes },
    muted: { ...muted },
    state: ctx ? ctx.state : 'uninitialized',
  };
}

export function isMuted() {
  return muted.master;
}

export function setMuted(next) {
  muted.master = !!next;
  saveConfig();
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(muted.master ? 0 : volumes.master, ctx.currentTime, 0.05);
  }
  return muted.master;
}

export function setMasterVolume(val) {
  volumes.master = Math.max(0, Math.min(1, val));
  saveConfig();
  if (masterGain && ctx && !muted.master) {
    masterGain.gain.setTargetAtTime(volumes.master, ctx.currentTime, 0.05);
  }
}

export function setMusicVolume(val) {
  volumes.music = Math.max(0, Math.min(1, val));
  saveConfig();
  if (musicGain && ctx && !muted.music) {
    musicGain.gain.setTargetAtTime(volumes.music, ctx.currentTime, 0.05);
  }
}

export function setSfxVolume(val) {
  volumes.sfx = Math.max(0, Math.min(1, val));
  saveConfig();
  if (sfxGain && ctx && !muted.sfx) {
    sfxGain.gain.setTargetAtTime(volumes.sfx, ctx.currentTime, 0.05);
  }
}

export function setMusicMuted(next) {
  muted.music = !!next;
  saveConfig();
  if (musicGain && ctx) {
    musicGain.gain.setTargetAtTime(muted.music ? 0 : volumes.music, ctx.currentTime, 0.05);
  }
  return muted.music;
}

export function setSfxMuted(next) {
  muted.sfx = !!next;
  saveConfig();
  if (sfxGain && ctx) {
    sfxGain.gain.setTargetAtTime(muted.sfx ? 0 : volumes.sfx, ctx.currentTime, 0.05);
  }
  return muted.sfx;
}

/* ---------- building blocks ---------- */

function envelope(gain, t0, attack, hold, release, peak) {
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.setValueAtTime(peak, t0 + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
}

function tone({ freq, type = 'sine', at = 0, attack = 0.01, hold = 0.05, release = 0.2, peak = 0.2, glideTo = null, targetBus = null }) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + attack + hold + release);
  envelope(g, t0, attack, hold, release, peak);
  const destination = targetBus || sfxGain || masterGain;
  osc.connect(g).connect(destination);
  osc.start(t0);
  osc.stop(t0 + attack + hold + release + 0.05);
}

function noise({ at = 0, duration = 0.6, peak = 0.3, filterType = 'lowpass', freq = 1200, sweepTo = null, targetBus = null }) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at;
  const frames = Math.floor(c.sampleRate * duration);
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + duration);
  const g = c.createGain();
  envelope(g, t0, 0.01, duration * 0.2, duration * 0.7, peak);
  const destination = targetBus || sfxGain || masterGain;
  src.connect(filter).connect(g).connect(destination);
  src.start(t0);
  src.stop(t0 + duration + 0.05);
}

/* ---------- score & ambient moods ---------- */

/* Two bed levels. The film is scored and the music is part of the drama;
   every other screen carries a quiet room tone under a conversation, which
   has to stay below the point where anyone notices it is there. */
export const BED_SCORE = 0.15;
export const BED_AMBIENT = 0.055;

let bed = BED_SCORE;

const MOODS = {
  calm: {
    bar: 6, pad: 0.11, bell: 0.05, arp: 0, drone: 0.024, pulse: 0,
    filter: 1600, filterTop: 1600, detune: 0,
    chords: [
      [220.00, 261.63, 329.63], // Am
      [174.61, 220.00, 261.63], // F
      [196.00, 246.94, 293.66], // G
      [164.81, 196.00, 246.94], // Em
    ],
  },
  building: {
    bar: 4.5, pad: 0.095, bell: 0.055, arp: 0.042, drone: 0.030, pulse: 0.030,
    filter: 1500, filterTop: 3400, detune: 0,
    chords: [
      [220.00, 261.63, 329.63], // Am
      [174.61, 220.00, 293.66], // Fadd9
      [196.00, 246.94, 293.66], // G
      [174.61, 220.00, 261.63], // F
    ],
  },
  full: {
    bar: 5, pad: 0.115, bell: 0.070, arp: 0.048, drone: 0.042, pulse: 0.022,
    filter: 3200, filterTop: 3800, detune: 0,
    chords: [
      [261.63, 329.63, 392.00], // C
      [174.61, 261.63, 349.23], // F
      [196.00, 246.94, 392.00], // G
      [261.63, 329.63, 523.25], // C
    ],
  },
  unease: {
    bar: 5.5, pad: 0.080, bell: 0, arp: 0, drone: 0.055, pulse: 0,
    filter: 820, filterTop: 820, detune: 17,
    chords: [
      [220.00, 233.08, 329.63],
      [207.65, 220.00, 311.13],
    ],
  },
  sustained: {
    bar: 9, pad: 0.055, bell: 0, arp: 0, drone: 0.026, pulse: 0,
    filter: 520, filterTop: 520, detune: 6,
    chords: [[110.00, 164.81]],
  },
  /* After the smash: thin, cold, no pulse. It has to hold under the
     glass and the undo without turning the reverse into a horror cue. */
  fracture: {
    bar: 7, pad: 0.048, bell: 0.018, arp: 0, drone: 0.038, pulse: 0,
    filter: 640, filterTop: 880, detune: 21,
    chords: [
      [196.00, 207.65],
      [174.61, 185.00],
    ],
  },
  cinematic: {
    bar: 5.2, pad: 0.12, bell: 0.065, arp: 0.038, drone: 0.038, pulse: 0.025,
    filter: 2400, filterTop: 3600, detune: 2,
    chords: [
      [220.00, 329.63, 440.00], // Am
      [174.61, 261.63, 349.23], // F
      [261.63, 329.63, 392.00], // C
      [196.00, 293.66, 392.00], // G
    ],
  },
  /* The bed under the whole session: four slow chords, thirty-two seconds
     round, and warm rather than bright — the lowpass sits at 1.2 kHz so it
     reads as a room the family is sitting in and not as a track playing.

     E carries through all four voicings, so the progression turns over
     without a seam and never announces that it has started again. Two
     detuned cents keep the pad from sounding like a held keyboard note. */
  ambient: {
    bar: 8, pad: 0.085, bell: 0.026, arp: 0, drone: 0.018, pulse: 0,
    filter: 1200, filterTop: 1900, detune: 2,
    chords: [
      [261.63, 329.63, 392.00], // C
      [246.94, 293.66, 392.00], // G/B
      [220.00, 261.63, 329.63], // Am7
      [174.61, 261.63, 329.63], // Fmaj7
    ],
  },
};

let bus = null;
let layers = [];
let mood = null;
let intensity = 0;

function scheduleBar(c, layer, m, chord, t0) {
  const keep = (osc, until) => { osc.start(t0); osc.stop(until); layer.nodes.push({ osc, until }); };

  chord.forEach((f, k) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.value = f;
    if (m.detune) osc.detune.value = k % 2 ? m.detune : -m.detune;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(m.pad - k * 0.018, 0.01), t0 + m.bar * 0.32);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + m.bar);
    osc.connect(g).connect(layer.gain);
    keep(osc, t0 + m.bar + 0.1);
  });

  if (m.drone) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = chord[0] / 2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(m.drone, t0 + m.bar * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + m.bar);
    osc.connect(g).connect(layer.gain);
    keep(osc, t0 + m.bar + 0.1);
  }

  if (m.bell) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = chord[chord.length - 1] * 2;
    envelope(g, t0 + m.bar * 0.2, 0.02, 0.1, m.bar * 0.5, m.bell);
    osc.connect(g).connect(layer.gain);
    keep(osc, t0 + m.bar);
  }

  if (m.arp) {
    const steps = 8;
    const live = Math.max(3, Math.round(3 + intensity * (steps - 3)));
    for (let n = 0; n < live; n++) {
      const f = chord[n % chord.length] * (n >= chord.length ? 2 : 1);
      const osc = c.createOscillator();
      const g = c.createGain();
      const at = t0 + (n / steps) * m.bar;
      osc.type = 'sine';
      osc.frequency.value = f * 2;
      envelope(g, at, 0.01, 0.02, 0.42, m.arp);
      osc.connect(g).connect(layer.gain);
      osc.start(at);
      osc.stop(at + 0.6);
      layer.nodes.push({ osc, until: at + 0.6 });
    }
  }

  if (m.pulse) {
    [0, 0.5].forEach((frac) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const at = t0 + frac * m.bar;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(96, at);
      osc.frequency.exponentialRampToValueAtTime(54, at + 0.22);
      envelope(g, at, 0.01, 0.02, 0.24, m.pulse * (frac ? 0.6 : 1));
      osc.connect(g).connect(layer.gain);
      osc.start(at);
      osc.stop(at + 0.4);
      layer.nodes.push({ osc, until: at + 0.4 });
    });
  }
}

function makeLayer(name) {
  const c = ac(); if (!c || !bus) return null;
  const m = MOODS[name];
  if (!m) return null;

  const gain = c.createGain();
  gain.gain.value = 0.0001;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = m.filter + intensity * (m.filterTop - m.filter);
  gain.connect(filter).connect(bus);

  const layer = { name, gain, filter, nodes: [], timer: 0, stopped: false };

  const schedule = (base) => {
    layer.nodes = layer.nodes.filter((n) => n.until > c.currentTime);
    m.chords.forEach((chord, i) => scheduleBar(c, layer, m, chord, base + i * m.bar));
  };

  schedule(c.currentTime + 0.15);
  layer.timer = setInterval(() => {
    if (layer.stopped || !ctx) return;
    schedule(ctx.currentTime + 0.08);
  }, m.chords.length * m.bar * 1000);

  return layer;
}

function stopLayer(layer, fade) {
  layer.stopped = true;
  clearInterval(layer.timer);
  if (ctx) layer.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, Math.max(fade, 0.1) / 3);
  setTimeout(() => {
    layer.nodes.forEach(({ osc }) => { try { osc.stop(); } catch { /* ended */ } });
    layer.nodes = [];
    try { layer.gain.disconnect(); } catch { /* detached */ }
  }, fade * 1000 + 150);
}

export function setMood(name, fade = 2.6) {
  const c = ac(); if (!c || !bus) return;
  if (!MOODS[name] && name !== 'silent') return;
  if (mood === name && layers.length) return;
  mood = name;

  const outgoing = layers;
  layers = [];
  outgoing.forEach((l) => stopLayer(l, fade));
  if (name === 'silent') return;

  const layer = makeLayer(name);
  if (!layer) return;
  layer.gain.gain.setValueAtTime(0.0001, c.currentTime);
  layer.gain.gain.exponentialRampToValueAtTime(1, c.currentTime + fade);
  layers.push(layer);
}

export function getMood() {
  return mood || 'calm';
}

export function setIntensity(value) {
  intensity = Math.min(1, Math.max(0, value));
  if (!ctx) return;
  layers.forEach((l) => {
    const m = MOODS[l.name];
    if (!m) return;
    l.filter.frequency.setTargetAtTime(m.filter + intensity * (m.filterTop - m.filter), ctx.currentTime, 1.2);
  });
}

export function startMusic(name = 'calm', level = BED_SCORE) {
  const c = ac(); if (!c) return;
  bed = level;
  if (!bus) {
    bus = c.createGain();
    bus.gain.value = 0.0001;
    bus.connect(musicGain || masterGain);
    bus.gain.exponentialRampToValueAtTime(musicTarget(), c.currentTime + 2);
  } else {
    rampBus(1.6);
  }
  setMood(name, layers.length ? 2.6 : 3);
}

export function stopMusic(fade = 1.2) {
  clearTimeout(duckTimer);
  duckLevel = null;
  voiceHolds = 0;
  if (!ctx || !bus) return;
  bus.gain.setTargetAtTime(0.0001, ctx.currentTime, Math.max(fade, 0.1) / 3);
  const outgoing = layers;
  const dying = bus;
  layers = [];
  bus = null;
  mood = null;
  intensity = 0;
  outgoing.forEach((l) => stopLayer(l, fade));
  setTimeout(() => { try { dying.disconnect(); } catch { /* detached */ } }, fade * 1000 + 250);
}

/* ---------- ducking ----------
   Two things pull the score down, and they must not fight each other.

   A voice *holds* the duck: the score drops when a line starts and comes
   back when that same line reports it has finished, however long it ran.
   Guessing the length with a timer is what used to let the music swell
   back up in the middle of a sentence.

   An effect *ducks for a fixed time* — the crash knows exactly how long
   it needs. Its restore is a single tracked timer, so a second duck
   replaces the first rather than racing it.

   Whichever is lower wins, and the level is always recomputed from the
   current state rather than assumed. */

const VOICE_DUCK = 0.034;

let duckLevel = null;
let duckTimer = 0;
let voiceHolds = 0;

function musicTarget() {
  if (voiceHolds > 0) return Math.min(VOICE_DUCK, bed);
  if (duckLevel !== null) return Math.min(duckLevel, bed);
  return bed;
}

function rampBus(seconds) {
  if (!bus || !ctx) return;
  bus.gain.setTargetAtTime(musicTarget(), ctx.currentTime, Math.max(seconds, 0.1) / 3);
}

export function duckMusic(to = 0.04, seconds = 2) {
  if (!bus || !ctx) return;
  clearTimeout(duckTimer);
  duckLevel = to;
  rampBus(0.6);
  duckTimer = setTimeout(() => {
    duckTimer = 0;
    duckLevel = null;
    rampBus(1.8);
  }, seconds * 1000);
}

/** Hold the score under a line for exactly as long as it speaks.
    Returns the release, which is safe to call more than once. */
export function duckForVoice() {
  voiceHolds += 1;
  rampBus(0.5);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    voiceHolds = Math.max(0, voiceHolds - 1);
    rampBus(1.6);
  };
}

/* ---------- interactive UI sound effects ---------- */

/** Crisp tactile click for buttons and selections */
export function sfxClick() {
  tone({ freq: 800, type: 'sine', attack: 0.002, hold: 0.01, release: 0.04, peak: 0.08 });
}

/** Gentle hover sound */
export function sfxHover() {
  tone({ freq: 440, type: 'sine', attack: 0.004, hold: 0.01, release: 0.03, peak: 0.03 });
}

/** Card selection sound */
export function sfxCardSelect() {
  tone({ freq: 523.25, type: 'sine', attack: 0.005, hold: 0.03, release: 0.15, peak: 0.1 });
  tone({ freq: 659.25, type: 'sine', at: 0.03, attack: 0.005, hold: 0.03, release: 0.18, peak: 0.08 });
}

/** Dream card added */
export function sfxDreamAdd() {
  [523.25, 659.25, 783.99].forEach((f, i) => {
    tone({ freq: f, type: 'sine', at: i * 0.04, attack: 0.005, hold: 0.04, release: 0.25, peak: 0.12 });
  });
}

/** Dream card removed */
export function sfxDreamRemove() {
  [659.25, 523.25].forEach((f, i) => {
    tone({ freq: f, type: 'triangle', at: i * 0.05, attack: 0.005, hold: 0.04, release: 0.2, peak: 0.09 });
  });
}

/** Page navigation whoosh */
export function sfxPageTransition() {
  noise({ duration: 0.22, peak: 0.04, filterType: 'bandpass', freq: 1200, sweepTo: 300 });
}

/** Sparkle cascade for achievements */
export function sfxSparkle() {
  [1046.5, 1318.5, 1567.98, 2093.0].forEach((f, i) => {
    tone({ freq: f, type: 'sine', at: i * 0.05, attack: 0.004, hold: 0.03, release: 0.3, peak: 0.08 });
  });
}

/** Milestone landing on timeline */
export function sfxMilestone(step = 0) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const f = scale[step % scale.length];
  tone({ freq: f, type: 'sine', attack: 0.006, hold: 0.08, release: 1.5, peak: 0.15 });
  tone({ freq: f * 1.5, type: 'sine', at: 0.012, attack: 0.006, hold: 0.05, release: 1.1, peak: 0.05 });
  tone({ freq: f * 2, type: 'sine', at: 0.02, attack: 0.006, hold: 0.04, release: 0.8, peak: 0.045 });
  tone({ freq: f * 4, type: 'sine', at: 0.03, attack: 0.004, hold: 0.02, release: 0.4, peak: 0.018 });
  noise({ duration: 0.2, peak: 0.03, filterType: 'highpass', freq: 4200 });
}

/** Timeline year tick */
export function sfxTick() {
  tone({ freq: 1200, type: 'sine', attack: 0.004, hold: 0.01, release: 0.08, peak: 0.05 });
}

/** Everything achieved — short warm rise */
export function sfxSuccess() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone({ freq: f, type: 'sine', at: i * 0.11, attack: 0.012, hold: 0.10, release: 1.8, peak: 0.13 })
  );
  [261.63, 392.0, 523.25].forEach((f) =>
    tone({ freq: f, type: 'triangle', at: 0.5, attack: 0.2, hold: 0.6, release: 2.2, peak: 0.055 })
  );
}

/** Distant road under the two cars, before they meet. */
export function sfxRoad(seconds = 3.2) {
  noise({ duration: seconds, peak: 0.04, filterType: 'lowpass', freq: 260, sweepTo: 400 });
  tone({ freq: 68, type: 'sine', attack: 0.35, hold: seconds * 0.35, release: seconds * 0.4, peak: 0.03 });
}

/** Glass giving way — thin, not a scream. */
export function sfxGlassCrack() {
  duckMusic(0.04, 2.4);
  noise({ duration: 0.16, peak: 0.11, filterType: 'highpass', freq: 3400, sweepTo: 6800 });
  noise({ at: 0.05, duration: 0.32, peak: 0.06, filterType: 'bandpass', freq: 5000, sweepTo: 1600 });
  [2140, 2680, 3180, 1760].forEach((f, i) => {
    tone({ freq: f, type: 'triangle', at: 0.02 + i * 0.028, attack: 0.002, hold: 0.018, release: 0.26, peak: 0.04 });
  });
}

/** The accident impact */
export function sfxCrash() {
  duckMusic(0.03, 6);
  tone({ freq: 233, type: 'sawtooth', attack: 0.06, hold: 0.5, release: 0.35, peak: 0.10 });
  tone({ freq: 311, type: 'sawtooth', at: 0.02, attack: 0.06, hold: 0.5, release: 0.35, peak: 0.07 });

  noise({ at: 0.7, duration: 0.6, peak: 0.13, filterType: 'bandpass', freq: 2200, sweepTo: 900 });
  tone({ freq: 900, type: 'sawtooth', at: 0.7, attack: 0.03, hold: 0.28, release: 0.22, peak: 0.05, glideTo: 400 });

  noise({ at: 1.3, duration: 1.6, peak: 0.26, filterType: 'lowpass', freq: 1200, sweepTo: 140 });
  tone({ freq: 84, type: 'sine', at: 1.3, attack: 0.012, hold: 0.14, release: 1.4, peak: 0.26, glideTo: 38 });
  tone({ freq: 126, type: 'triangle', at: 1.31, attack: 0.012, hold: 0.08, release: 0.7, peak: 0.08, glideTo: 46 });

  noise({ at: 1.9, duration: 1.1, peak: 0.05, filterType: 'highpass', freq: 2600 });
}

/** Hospital monitor */
export function sfxHeartMonitor() {
  const c = ac(); if (!c) return () => {};
  let alive = true;
  const beep = () => {
    if (!alive) return;
    tone({ freq: 880, type: 'sine', attack: 0.005, hold: 0.05, release: 0.12, peak: 0.12 });
  };
  beep();
  const timer = setInterval(beep, 1100);
  return () => { alive = false; clearInterval(timer); };
}

/** Hospital flatline */
export function sfxFlatline(seconds = 3) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = 880;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.05);
  g.gain.setValueAtTime(0.11, t0 + seconds - 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(g).connect(sfxGain || masterGain);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.1);
}

/** Dream reversal step */
export function sfxUndo(step = 0) {
  const f = 700 - step * 45;
  tone({ freq: Math.max(180, f), type: 'sine', attack: 0.01, hold: 0.05, release: 0.35, peak: 0.1, glideTo: Math.max(120, f * 0.6) });
}

/** Low dread drone */
export function sfxDread(seconds = 6) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime;
  [55, 58.27].forEach((f) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.07, t0 + 1.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(lp).connect(g).connect(sfxGain || masterGain);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.1);
  });
}

export function releaseAudio() {
  stopMusic(0.3);
  setTimeout(() => {
    if (ctx) {
      try { ctx.close(); } catch { /* closed */ }
      ctx = null;
      limiter = null;
      masterGain = null;
      musicGain = null;
      sfxGain = null;
    }
  }, 500);
}
