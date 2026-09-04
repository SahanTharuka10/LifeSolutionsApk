/* ============================================================
   SOUND — all of it generated in code.
   ------------------------------------------------------------
   No .mp3 files ship with the app, so nothing to download and
   nothing to break when it runs offline. Every sound here is
   built from oscillators and filtered noise at runtime.

   Browsers block audio until the user interacts with the page,
   so start() is always called from a click.
   ============================================================ */

let ctx = null;
let master = null;
let musicGain = null;
let musicNodes = [];
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isMuted() { return muted; }

export function setMuted(next) {
  muted = next;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  return muted;
}

/* ---------- building blocks ---------- */

function envelope(gain, t0, attack, hold, release, peak) {
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.setValueAtTime(peak, t0 + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
}

function tone({ freq, type = 'sine', at = 0, attack = 0.01, hold = 0.05, release = 0.2, peak = 0.2, glideTo = null }) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + attack + hold + release);
  envelope(g, t0, attack, hold, release, peak);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + attack + hold + release + 0.05);
}

/** Filtered white noise — the basis of the crash and the whooshes. */
function noise({ at = 0, duration = 0.6, peak = 0.3, filterType = 'lowpass', freq = 1200, sweepTo = null }) {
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
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
  src.stop(t0 + duration + 0.05);
}

/* ---------- calm background music ---------- */

/* A slow four-chord loop in A minor — pads plus a sparse bell arpeggio.
   Deliberately soft and unobtrusive: it sits behind conversation. */
const CHORDS = [
  [220.00, 261.63, 329.63], // Am
  [174.61, 220.00, 261.63], // F
  [196.00, 246.94, 293.66], // G
  [164.81, 196.00, 246.94], // Em
];

export function startMusic() {
  const c = ac(); if (!c || musicNodes.length) return;

  musicGain = c.createGain();
  musicGain.gain.value = 0.0001;
  musicGain.gain.exponentialRampToValueAtTime(0.14, c.currentTime + 3);

  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1600;
  musicGain.connect(lp).connect(master);

  const barLength = 6; // seconds per chord
  const loop = CHORDS.length * barLength;
  const start = c.currentTime + 0.2;

  // Two loop cycles are scheduled and then repeated by a timer,
  // which keeps the scheduler light while the app is open.
  const schedule = (base) => {
    CHORDS.forEach((chord, i) => {
      const t0 = base + i * barLength;
      chord.forEach((f, j) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        // Slow swell in and out so chords breathe into each other.
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.11 - j * 0.02, t0 + 1.8);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + barLength);
        osc.connect(g).connect(musicGain);
        osc.start(t0);
        osc.stop(t0 + barLength + 0.1);
        musicNodes.push(osc);
      });

      // One soft bell note per bar, an octave up.
      const bell = c.createOscillator();
      const bg = c.createGain();
      bell.type = 'sine';
      bell.frequency.value = chord[2] * 2;
      envelope(bg, t0 + 1.2, 0.02, 0.1, 2.2, 0.05);
      bell.connect(bg).connect(musicGain);
      bell.start(t0 + 1.2);
      bell.stop(t0 + 4);
      musicNodes.push(bell);
    });
  };

  schedule(start);
  const timer = setInterval(() => {
    if (!musicNodes.length) { clearInterval(timer); return; }
    schedule(ac().currentTime + 0.1);
  }, loop * 1000);
  musicNodes.push({ stop: () => clearInterval(timer), _timer: true });
}

export function stopMusic(fade = 1.2) {
  if (!ctx || !musicNodes.length) return;
  if (musicGain) musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, fade / 3);
  const nodes = musicNodes;
  musicNodes = [];
  setTimeout(() => {
    nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
  }, fade * 1000);
}

/** Dips the music under a moment of narration or a sound effect. */
export function duckMusic(to = 0.04, seconds = 2) {
  if (!musicGain || !ctx) return;
  musicGain.gain.setTargetAtTime(to, ctx.currentTime, 0.2);
  setTimeout(() => {
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(0.14, ctx.currentTime, 0.6);
  }, seconds * 1000);
}

/* ---------- one-shot effects ---------- */

/** A milestone lands on the timeline. */
export function sfxMilestone(step = 0) {
  /* A struck bell with its fifth and octave above it and a long tail —
     warmer than a single sine beep, and it sits better under speech. */
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const f = scale[step % scale.length];
  tone({ freq: f, type: 'sine', attack: 0.006, hold: 0.08, release: 1.5, peak: 0.15 });
  tone({ freq: f * 1.5, type: 'sine', at: 0.012, attack: 0.006, hold: 0.05, release: 1.1, peak: 0.05 });
  tone({ freq: f * 2, type: 'sine', at: 0.02, attack: 0.006, hold: 0.04, release: 0.8, peak: 0.045 });
  tone({ freq: f * 4, type: 'sine', at: 0.03, attack: 0.004, hold: 0.02, release: 0.4, peak: 0.018 });
  noise({ duration: 0.2, peak: 0.03, filterType: 'highpass', freq: 4200 });
}

/** The timeline moves on a year. */
export function sfxTick() {
  tone({ freq: 1200, type: 'sine', attack: 0.004, hold: 0.01, release: 0.08, peak: 0.05 });
}

/** Everything achieved — a short warm rise. */
export function sfxSuccess() {
  /* The arpeggio arrives and then holds as a chord, so the payoff has
     somewhere to rest instead of stopping dead. */
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone({ freq: f, type: 'sine', at: i * 0.11, attack: 0.012, hold: 0.10, release: 1.8, peak: 0.13 })
  );
  [261.63, 392.0, 523.25].forEach((f) =>
    tone({ freq: f, type: 'triangle', at: 0.5, attack: 0.2, hold: 0.6, release: 2.2, peak: 0.055 })
  );
}

/** The accident: announced, then heavy. Never a jump-scare. */
export function sfxCrash() {
  /* Measured before this change: the bed sat at 0.126 linear and the
     impact peaked at 0.45 — an 11 dB jump arriving out of silence,
     which is a jump-scare in a quiet living room. The impact is now
     0.26, the music ducks rather than cuts, and an air-horn leads the
     hit so it is anticipated rather than sprung. */
  duckMusic(0.03, 6);

  // the lorry announces itself first
  tone({ freq: 233, type: 'sawtooth', attack: 0.06, hold: 0.5, release: 0.35, peak: 0.10 });
  tone({ freq: 311, type: 'sawtooth', at: 0.02, attack: 0.06, hold: 0.5, release: 0.35, peak: 0.07 });

  // tyres
  noise({ at: 0.7, duration: 0.6, peak: 0.13, filterType: 'bandpass', freq: 2200, sweepTo: 900 });
  tone({ freq: 900, type: 'sawtooth', at: 0.7, attack: 0.03, hold: 0.28, release: 0.22, peak: 0.05, glideTo: 400 });

  // the impact: weight, not brightness
  noise({ at: 1.3, duration: 1.6, peak: 0.26, filterType: 'lowpass', freq: 1200, sweepTo: 140 });
  tone({ freq: 84, type: 'sine', at: 1.3, attack: 0.012, hold: 0.14, release: 1.4, peak: 0.26, glideTo: 38 });
  tone({ freq: 126, type: 'triangle', at: 1.31, attack: 0.012, hold: 0.08, release: 0.7, peak: 0.08, glideTo: 46 });

  // settling debris, well under the impact
  noise({ at: 1.9, duration: 1.1, peak: 0.05, filterType: 'highpass', freq: 2600 });
}

/** Hospital monitor. Returns a stop() for the caller. */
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

/** The flat line. */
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
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.1);
}

/** A dream being taken back. */
export function sfxUndo(step = 0) {
  const f = 700 - step * 45;
  tone({ freq: Math.max(180, f), type: 'sine', attack: 0.01, hold: 0.05, release: 0.35, peak: 0.1, glideTo: Math.max(120, f * 0.6) });
}

/** Low, quiet drone under the reversal. */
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
    osc.connect(lp).connect(g).connect(master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.1);
  });
}

export function releaseAudio() {
  stopMusic(0.3);
  setTimeout(() => {
    if (ctx) { try { ctx.close(); } catch { /* already closed */ } ctx = null; master = null; }
  }, 500);
}
