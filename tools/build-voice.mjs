#!/usr/bin/env node
/* ============================================================
   Build the narration audio.
   ------------------------------------------------------------
   Offline fallback. Prefer `tools/generate-voice.mjs`, which records
   Microsoft neural voices (Ava in English, Thilini in Sinhala). Use
   this script when there is no network at all: it runs Piper locally
   over every scripted line and writes public/voice/<lang>/<id>.mp3 —
   which is exactly where the app looks first.

   Nothing here ships. Piper and the voice model live in
   .voicebuild/ (git-ignored); only the generated mp3 files go into
   the installer, which is the one binary exception the project
   allows. The app makes no network call at runtime either way.

   Setup, once:

     mkdir .voicebuild && cd .voicebuild
     # piper_windows_amd64.zip  -> extract so .voicebuild/piper/piper.exe exists
     # en_GB-cori-high.onnx      -> cori.onnx
     # en_GB-cori-high.onnx.json -> cori.onnx.json

   VOICE below names the model. `cori` is en_GB at Piper's "high"
   quality tier; `jenny` (en_GB medium) and `alba` (en_GB medium,
   Scottish) are the two it was chosen over. Change the one word
   and re-run with --force to hear a different one.

   Then:

     node tools/build-voice.mjs        # both languages
     node tools/build-voice.mjs en     # one language
     node tools/build-voice.mjs --force

   Sinhala is read from the Sinhala itself. There is no Sinhala
   Piper voice, but Piper turns text into phonemes with eSpeak NG,
   which does speak Sinhala — so the words are phonemised as
   Sinhala and then voiced by the English model. Measured over
   every line in the script, 99.8% of the phonemes eSpeak produces
   for Sinhala are phonemes this model already knows; the two it
   does not are the prenasal marks, and the consonant under them
   still sounds. That is a different thing from romanising first:
   ඔබේ නම is /ˈobeː nˈɐmə/ rather than "oh-bay nah-mah".

   The romanised `siSay` is still what the app's live voice uses,
   because a Windows voice cannot be handed Sinhala script. A line
   with neither is spelled out by src/utils/sinhala.js.

   Node loads those source modules directly, which is why the few
   imports inside them carry an explicit .js — do not take it out.
   ============================================================ */

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as lamejs from '@breezystack/lamejs';

const ROOT = process.cwd();
const BUILD = path.join(ROOT, '.voicebuild');
/** The voice everything is recorded in. See the setup notes above. */
const VOICE = 'cori';

const PIPER = path.join(BUILD, 'piper', 'piper.exe');
const MODEL = path.join(BUILD, `${VOICE}.onnx`);
const CONFIG = path.join(BUILD, `${VOICE}.onnx.json`);

/* The same voice, phonemised as Sinhala. Written next to the model rather
   than kept in the repository: it is derived from the model's own config,
   and it belongs to the build, not to the app. */
const SI_CONFIG = path.join(BUILD, `${VOICE}-si.onnx.json`);

/* Unhurried and warm: a storyteller's pace, not a announcement.
   length_scale stretches every phoneme; sentence_silence is the beat
   between sentences; the noise settings add the small irregularities
   that stop a synthetic voice sounding metronomic.

   The stretch was raised from 1.22 because the client is listening in
   their second language, often to figures — a word missed is a point
   missed, and there is no way to ask her to say it again. */
const PACE = {
  length_scale: '1.36',
  sentence_silence: '0.70',
  noise_scale: '0.72',
  noise_w: '0.90',
};

const MP3_KBPS = 64;

function writeSinhalaConfig() {
  const cfg = JSON.parse(readFileSync(CONFIG, 'utf8'));
  writeFileSync(SI_CONFIG, JSON.stringify({ ...cfg, espeak: { ...cfg.espeak, voice: 'si' } }));
}

const args = process.argv.slice(2);
const force = args.includes('--force');
const langs = args.filter((a) => !a.startsWith('--'));
const targets = langs.length ? langs : ['en', 'si'];

for (const p of [PIPER, MODEL, CONFIG]) {
  if (!existsSync(p)) {
    console.error(`Missing: ${path.relative(ROOT, p)}`);
    console.error('See the setup notes at the top of this file.');
    process.exit(1);
  }
}

/* Three sources feed the voice: the film's narration, Jeni's fixed
   lines, and the question labels she reads out during the intake. They
   are merged into one flat id -> text map so the renderer below does
   not care where a line came from. */
const { LINES } = await import(pathToFileURL(path.join(ROOT, 'src/data/narration.js')).href);
const { VOICE_LINES } = await import(pathToFileURL(path.join(ROOT, 'src/data/jeni.js')).href);
const { QUESTIONS } = await import(pathToFileURL(path.join(ROOT, 'src/data/questions.js')).href);

const ALL = { ...LINES };
for (const [k, v] of Object.entries(VOICE_LINES)) ALL[`jeni_${k}`] = v;
for (const q of QUESTIONS) {
  ALL[`q_${q.id}`] = { en: q.label.en, si: q.label.si, siSay: q.labelSay || null };
}
const ids = Object.keys(ALL);

writeSinhalaConfig();

/** Piper writes 16-bit mono WAV; lamejs turns it into a small mp3. */
function wavToMp3(wavPath) {
  const buf = readFileSync(wavPath);

  // walk the RIFF chunks rather than assuming a 44-byte header
  let pos = 12;
  let fmt = null;
  let data = null;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const size = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(pos + 10), rate: buf.readUInt32LE(pos + 12) };
    if (id === 'data') { data = buf.subarray(pos + 8, pos + 8 + size); break; }
    pos += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error(`unreadable wav: ${wavPath}`);

  const samples = new Int16Array(data.buffer, data.byteOffset, Math.floor(data.length / 2));
  const enc = new lamejs.Mp3Encoder(fmt.channels, fmt.rate, MP3_KBPS);
  const out = [];
  const BLOCK = 1152;
  for (let i = 0; i < samples.length; i += BLOCK) {
    const chunk = enc.encodeBuffer(samples.subarray(i, i + BLOCK));
    if (chunk.length) out.push(Buffer.from(chunk));
  }
  const tail = enc.flush();
  if (tail.length) out.push(Buffer.from(tail));
  return { mp3: Buffer.concat(out), seconds: samples.length / fmt.rate / fmt.channels };
}

for (const lang of targets) {
  const outDir = path.join(ROOT, 'public', 'voice', lang);
  mkdirSync(outDir, { recursive: true });

  let made = 0;
  let skipped = 0;
  let total = 0;
  let bytes = 0;

  console.log(`\n${lang} — ${ids.length} lines`);

  for (const id of ids) {
    const line = ALL[id];
    // Sinhala is spoken from its phonetic transcription; English from the text.
    /* Sinhala script goes to the Sinhala phonemiser; anything else — an
       English line, or a Sinhala one that exists only as a transcription —
       goes to the English one. */
    const sinhala = lang === 'si' && !!line.si;
    const text = lang === 'si'
      ? (line.si || line.siSay || null)
      : line.en;
    if (!text) {
      if (lang === 'si') console.warn(`  - ${id}: nothing to read, left to the caption`);
      skipped++;
      continue;
    }

    const mp3Path = path.join(outDir, `${id}.mp3`);
    if (existsSync(mp3Path) && !force) { skipped++; continue; }

    const wavPath = path.join(BUILD, `${lang}-${id}.wav`);
    try {
      execFileSync(PIPER, [
        '--model', MODEL,
        '--config', sinhala ? SI_CONFIG : CONFIG,
        '--output_file', wavPath,
        '--length_scale', PACE.length_scale,
        '--sentence_silence', PACE.sentence_silence,
        '--noise_scale', PACE.noise_scale,
        '--noise_w', PACE.noise_w,
      ], { input: text, stdio: ['pipe', 'ignore', 'ignore'] });

      const { mp3, seconds } = wavToMp3(wavPath);
      writeFileSync(mp3Path, mp3);
      rmSync(wavPath, { force: true });

      made++;
      total += seconds;
      bytes += mp3.length;
      console.log(`  + ${id}.mp3  ${seconds.toFixed(1)}s  ${(mp3.length / 1024).toFixed(0)} kB`);
    } catch (err) {
      console.error(`  x ${id}: ${err.message.split('\n')[0]}`);
    }
  }

  console.log(`  ${made} written, ${skipped} skipped — ${total.toFixed(0)}s of audio, ${(bytes / 1048576).toFixed(2)} MB`);
}

console.log('\nRun "npm run build" and the film speaks with these files.');
