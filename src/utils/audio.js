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

/* ---------- the score ----------
   Not one loop but five moods, each its own small ensemble of pads, a
   drone, a bell and an arpeggio. Changing mood crossfades: the outgoing
   ensemble fades while the incoming one swells, so the film never
   hard-cuts from one feeling to the next.

     calm       A minor, slow and unobtrusive — it sits behind talking
     building   the same key, quicker bars, an arpeggio that fills out
                as the years are paid for
     full       resolved and wide, for the moment everything is reached
     unease     the same idea soured by a minor second and a detune
     sustained  one held tone, for the hospital

   Bars are scheduled a loop ahead and a timer queues the next loop,
   which keeps the scheduler cheap while the app is open all day. */

const BED = 0.14;   // the level the music bus rests at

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
      [261.63, 329.63, 523.25], // C, open on top
    ],
  },
  unease: {
    bar: 5.5, pad: 0.080, bell: 0, arp: 0, drone: 0.055, pulse: 0,
    filter: 820, filterTop: 820, detune: 17,
    chords: [
      [220.00, 233.08, 329.63], // Am with the minor second held against it
      [207.65, 220.00, 311.13],
    ],
  },
  sustained: {
    bar: 9, pad: 0.055, bell: 0, arp: 0, drone: 0.026, pulse: 0,
    filter: 520, filterTop: 520, detune: 6,
    chords: [[110.00, 164.81]],
  },
};

let bus = null;      // every musical layer passes through here; ducking acts on it
let layers = [];     // more than one only while a crossfade is in flight
let mood = null;
let intensity = 0;   // 0..1 — how much of the arpeggio is playing

/** One bar of one mood, scheduled at an absolute context time. */
function scheduleBar(c, layer, m, chord, t0) {
  const keep = (osc, until) => { osc.start(t0); osc.stop(until); layer.nodes.push({ osc, until }); };

  // Pad: the chord itself, swelling in and back out so bars breathe together.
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

  // Drone: the root an octave down, holding the floor steady under everything.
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

  // Bell: one struck note per bar, an octave above the top of the chord.
  if (m.bell) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = chord[chord.length - 1] * 2;
    envelope(g, t0 + m.bar * 0.2, 0.02, 0.1, m.bar * 0.5, m.bell);
    osc.connect(g).connect(layer.gain);
    keep(osc, t0 + m.bar);
  }

  /* Arpeggio: eight steps to the bar, but only the first few sound until
     the plan fills up. It is the one part of the score that answers to
     what is happening on the timeline. */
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

  // Pulse: a soft low thump on the bar and its half, felt more than heard.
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
    layer.nodes.forEach(({ osc }) => { try { osc.stop(); } catch { /* already ended */ } });
    layer.nodes = [];
    try { layer.gain.disconnect(); } catch { /* already detached */ }
  }, fade * 1000 + 150);
}

/**
 * Crossfades to another mood. The outgoing ensemble keeps sounding while
 * the new one swells, which is what stops a phase change from reading as
 * an edit. 'silent' fades everything out but leaves the bus standing.
 */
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

/**
 * How far through the plan we are, 0 to 1. It opens the filter and fills
 * in the arpeggio, so the music grows with the timeline instead of
 * looping unchanged behind it.
 */
export function setIntensity(value) {
  intensity = Math.min(1, Math.max(0, value));
  if (!ctx) return;
  layers.forEach((l) => {
    const m = MOODS[l.name];
    if (!m) return;
    l.filter.frequency.setTargetAtTime(m.filter + intensity * (m.filterTop - m.filter), ctx.currentTime, 1.2);
  });
}

export function startMusic(name = 'calm') {
  const c = ac(); if (!c) return;
  if (!bus) {
    bus = c.createGain();
    bus.gain.value = 0.0001;
    bus.gain.exponentialRampToValueAtTime(BED, c.currentTime + 3);
    bus.connect(master);
  } else {
    bus.gain.setTargetAtTime(BED, c.currentTime, 0.8);
  }
  setMood(name, layers.length ? 2.6 : 3);
}

export function stopMusic(fade = 1.2) {
  if (!ctx || !bus) return;
  bus.gain.setTargetAtTime(0.0001, ctx.currentTime, Math.max(fade, 0.1) / 3);
  const outgoing = layers;
  const dying = bus;
  layers = [];
  bus = null;
  mood = null;
  intensity = 0;
  outgoing.forEach((l) => stopLayer(l, fade));
  setTimeout(() => { try { dying.disconnect(); } catch { /* already detached */ } }, fade * 1000 + 250);
}

/** Dips the music under a moment of narration or a sound effect. */
export function duckMusic(to = 0.04, seconds = 2) {
  if (!bus || !ctx) return;
  const b = bus;
  b.gain.setTargetAtTime(to, ctx.currentTime, 0.2);
  setTimeout(() => {
    if (bus === b && ctx) b.gain.setTargetAtTime(BED, ctx.currentTime, 0.6);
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
