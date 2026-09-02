#!/usr/bin/env node
/* ============================================================
   Generate the narration voice files.
   ------------------------------------------------------------
   Reads every line from src/data/narration.js and writes one mp3
   per line into public/voice/<lang>/<id>.mp3, which is exactly
   where the app looks for them.

   Run it once. The app then speaks with those files and needs no
   internet and no key on the advisor's laptop.

     # Sinhala, with an Azure Speech key (free tier is plenty)
     set AZURE_SPEECH_KEY=xxxxxxxx
     set AZURE_SPEECH_REGION=southeastasia
     node tools/generate-voice.mjs si

     # English too, if you prefer a recorded voice over the
     # Windows one
     node tools/generate-voice.mjs en

   Azure has two Sinhala neural voices:
     si-LK-ThiliniNeural   female   (default here)
     si-LK-SameeraNeural   male

   The key is read from the environment and is never written to
   any file in this project. Do not paste it into the source.

   Prefer a real human voice? Skip this script entirely and drop
   your own recordings in as public/voice/si/<id>.mp3, using the
   ids this script prints with --list.
   ============================================================ */

import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VOICES = {
  si: process.env.VOICE_SI || 'si-LK-ThiliniNeural',
  en: process.env.VOICE_EN || 'en-US-AriaNeural',
};

const lang = (process.argv[2] || 'si').toLowerCase();
const listOnly = process.argv.includes('--list');
const force = process.argv.includes('--force');

if (!['si', 'en'].includes(lang)) {
  console.error(`Unknown language "${lang}". Use si or en.`);
  process.exit(1);
}

/* narration.js is plain ESM with no imports of its own, so it loads directly. */
const narrationPath = path.resolve('src/data/narration.js');
const { LINES } = await import(pathToFileURL(narrationPath).href);
const ids = Object.keys(LINES);

if (listOnly) {
  console.log(`${ids.length} lines — file names for public/voice/${lang}/\n`);
  for (const id of ids) console.log(`${id}.mp3\n   ${LINES[id][lang]}\n`);
  process.exit(0);
}

const key = process.env.AZURE_SPEECH_KEY;
const region = process.env.AZURE_SPEECH_REGION;

if (!key || !region) {
  console.error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION first.\n');
  console.error('  set AZURE_SPEECH_KEY=your-key-here');
  console.error('  set AZURE_SPEECH_REGION=southeastasia\n');
  console.error('Run with --list to see the lines and file names without a key.');
  process.exit(1);
}

const outDir = path.resolve('public', 'voice', lang);
await mkdir(outDir, { recursive: true });

const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
const voice = VOICES[lang];

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* A slower rate and a slightly warmer pitch, to match the film. */
const ssml = (text) => `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"
  xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${lang === 'si' ? 'si-LK' : 'en-US'}">
  <voice name="${voice}">
    <prosody rate="-12%" pitch="+4%">${escape(text)}</prosody>
  </voice>
</speak>`;

let written = 0;
let skipped = 0;
let failed = 0;

for (const id of ids) {
  const text = LINES[id]?.[lang];
  if (!text) { console.warn(`- ${id}: no ${lang} text, skipped`); skipped++; continue; }

  const file = path.join(outDir, `${id}.mp3`);
  if (existsSync(file) && !force) { skipped++; continue; }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
        'User-Agent': 'life-solution',
      },
      body: ssml(text),
    });

    if (!res.ok) {
      console.error(`x ${id}: ${res.status} ${res.statusText}`);
      failed++;
      continue;
    }

    await writeFile(file, Buffer.from(await res.arrayBuffer()));
    console.log(`+ ${id}.mp3`);
    written++;
  } catch (err) {
    console.error(`x ${id}: ${err.message}`);
    failed++;
  }
}

console.log(`\n${written} written, ${skipped} already there, ${failed} failed`);
console.log(`-> public/voice/${lang}/`);
if (written) console.log('Run "npm run build" and the film will use them.');
