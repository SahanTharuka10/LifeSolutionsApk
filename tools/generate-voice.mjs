#!/usr/bin/env node
/* ============================================================
   Generate the narration voice files.
   ------------------------------------------------------------
   Reads every scripted line (film, Jeni, intake questions) and
   writes one mp3 per line into public/voice/<lang>/<id>.mp3,
   which is exactly where the app looks for them.

   Run it once. The app then speaks with those files and needs no
   internet and no key on the advisor's laptop.

     node tools/generate-voice.mjs           # both languages
     node tools/generate-voice.mjs si
     node tools/generate-voice.mjs en --force
     node tools/generate-voice.mjs --list

   Voices are Microsoft neural engines, fetched at build time:

     English  en-US-AvaNeural          (override with VOICE_EN)
     Sinhala  si-LK-ThiliniNeural      (override with VOICE_SI)

   If AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are set, Azure's
   official Speech REST API is used. Otherwise the same engines
   are reached through Edge TTS (tools/render-neural-voice.py).
   One-time: `pip install edge-tts`. The key is never written to
   any file in this project.

   Prefer a real human voice? Skip this script and drop your own
   recordings in as public/voice/<lang>/<id>.mp3, using the ids
   this script prints with --list.
   ============================================================ */

import { writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const execFileAsync = promisify(execFile);

const VOICES = {
  si: process.env.VOICE_SI || 'si-LK-ThiliniNeural',
  en: process.env.VOICE_EN || 'en-US-AvaNeural',
};

const RATE = {
  si: process.env.VOICE_RATE_SI || '-6%',
  en: process.env.VOICE_RATE_EN || '-8%',
};

const PITCH = process.env.VOICE_PITCH || '+0Hz';
const ROOT = process.cwd();
const RENDER = path.join(ROOT, 'tools', 'render-neural-voice.py');

const args = process.argv.slice(2);
const listOnly = args.includes('--list');
const force = args.includes('--force');
const langs = args.filter((a) => !a.startsWith('--'));
const targets = langs.length ? langs : ['en', 'si'];

for (const lang of targets) {
  if (!['si', 'en'].includes(lang)) {
    console.error(`Unknown language "${lang}". Use si or en.`);
    process.exit(1);
  }
}

const { LINES } = await import(pathToFileURL(path.join(ROOT, 'src/data/narration.js')).href);
const { VOICE_LINES } = await import(pathToFileURL(path.join(ROOT, 'src/data/jeni.js')).href);
const { QUESTIONS } = await import(pathToFileURL(path.join(ROOT, 'src/data/questions.js')).href);

const ALL = { ...LINES };
for (const [k, v] of Object.entries(VOICE_LINES)) ALL[`jeni_${k}`] = v;
for (const q of QUESTIONS) {
  ALL[`q_${q.id}`] = { en: q.label.en, si: q.label.si, siSay: q.labelSay || null };
}
const ids = Object.keys(ALL);

if (listOnly) {
  for (const lang of targets) {
    console.log(`${ids.length} lines — file names for public/voice/${lang}/\n`);
    for (const id of ids) {
      const line = ALL[id];
      const text = lang === 'si' ? (line.si || line.siSay || '') : (line.en || '');
      console.log(`${id}.mp3\n   ${text}\n`);
    }
  }
  process.exit(0);
}

const azureKey = process.env.AZURE_SPEECH_KEY;
const azureRegion = process.env.AZURE_SPEECH_REGION;
const useAzure = Boolean(azureKey && azureRegion);

if (!useAzure && !existsSync(RENDER)) {
  console.error('Missing tools/render-neural-voice.py');
  process.exit(1);
}

function lineText(line, lang) {
  if (lang === 'si') return line.si || line.siSay || null;
  return line.en || null;
}

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function ssml(lang, text) {
  const xmlLang = lang === 'si' ? 'si-LK' : 'en-US';
  const voice = VOICES[lang];
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"
  xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${xmlLang}">
  <voice name="${voice}">
    <prosody rate="${RATE[lang]}" pitch="${PITCH}">${escapeXml(text)}</prosody>
  </voice>
</speak>`;
}

async function renderAzure(lang, text, dest) {
  const endpoint = `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': azureKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
      'User-Agent': 'life-solution',
    },
    body: ssml(lang, text),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

async function renderEdge(lang, text, dest) {
  const dir = await mkdtemp(path.join(tmpdir(), 'ls-voice-'));
  const src = path.join(dir, 'line.txt');
  try {
    await writeFile(src, text, 'utf8');
    await execFileAsync('python', [
      RENDER,
      '--file', src,
      '--voice', VOICES[lang],
      `--rate=${RATE[lang]}`,
      `--pitch=${PITCH}`,
      '--out', dest,
    ], { windowsHide: true, timeout: 60000 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function render(lang, text, dest) {
  let last = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      if (useAzure) await renderAzure(lang, text, dest);
      else await renderEdge(lang, text, dest);
      return;
    } catch (err) {
      last = err;
      const wait = 800 * attempt;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw last;
}

console.log(useAzure
  ? `Azure Speech (${azureRegion}) — 24 kHz / 96 kbps`
  : 'Microsoft neural voices via Edge TTS — 24 kHz / 96 kbps');

for (const lang of targets) {
  const outDir = path.join(ROOT, 'public', 'voice', lang);
  await mkdir(outDir, { recursive: true });

  let written = 0;
  let skipped = 0;
  let failed = 0;
  let bytes = 0;

  console.log(`\n${lang} — ${VOICES[lang]}  rate ${RATE[lang]}`);

  for (const id of ids) {
    const text = lineText(ALL[id], lang);
    if (!text) {
      console.warn(`  - ${id}: no ${lang} text, skipped`);
      skipped++;
      continue;
    }

    const file = path.join(outDir, `${id}.mp3`);
    if (existsSync(file) && !force) { skipped++; continue; }

    try {
      await render(lang, text, file);
      const size = readFileSync(file).length;
      bytes += size;
      written++;
      console.log(`  + ${id}.mp3  ${(size / 1024).toFixed(0)} kB`);
    } catch (err) {
      failed++;
      console.error(`  x ${id}: ${err.message.split('\n')[0]}`);
    }
  }

  console.log(`  ${written} written, ${skipped} skipped, ${failed} failed — ${(bytes / 1048576).toFixed(2)} MB`);
}

console.log('\nRun "npm run build" and the film speaks with these files.');
