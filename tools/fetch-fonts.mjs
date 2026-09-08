#!/usr/bin/env node
/* ============================================================
   Vendor the typefaces.
   ------------------------------------------------------------
   Downloads every weight the design system asks for and writes
   them into src/fonts/, together with the @font-face sheet that
   points at them. Run once; the files are committed and the app
   never reaches the network again (D1).

     node tools/fetch-fonts.mjs
     node tools/fetch-fonts.mjs --force

   Fonts are the second of the two binary exceptions D2 allows.
   All three families are SIL Open Font License 1.1, which permits
   redistribution inside an application:

     Inter              UI text
     Outfit             headings and figures
     Noto Sans Sinhala  every Sinhala glyph in the app

   Sinhala is the reason this script exists. Without a bundled
   Sinhala face the app depends on the advisor's laptop happening
   to carry Iskoola Pota, and a missing glyph in front of a client
   is not something to leave to chance.
   ============================================================ */

import { writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

/* Google serves woff2 only to a browser that says it can take it. */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  + ' (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

/* Latin comes from Inter and Outfit, Sinhala from Noto. Nothing in the app
   is written in an accented European language, so `latin-ext` is left out,
   and Noto's own Latin is left out with it — a Latin character inside a
   Sinhala sentence falls through to Inter, which is what should render it. */
const FAMILIES = [
  { name: 'Inter', weights: [400, 500, 600, 700], keep: ['latin'] },
  { name: 'Outfit', weights: [400, 500, 600, 700], keep: ['latin'] },
  { name: 'Noto Sans Sinhala', weights: [400, 500, 600, 700], keep: ['sinhala'] },
];

const OUT_DIR = path.resolve('src', 'fonts');
const SHEET = path.join(OUT_DIR, 'fonts.css');

const force = process.argv.includes('--force');

const slug = (s) => s.replace(/\s+/g, '');

function cssUrl(family, weights) {
  const q = new URLSearchParams();
  q.set('family', `${family}:wght@${weights.join(';')}`);
  q.set('display', 'swap');
  return `https://fonts.googleapis.com/css2?${q}`;
}

/** Google's sheet marks each subset with a comment above its @font-face. */
function parseFaces(css) {
  const faces = [];
  const re = /\/\*\s*([a-z0-9-]+)\s*\*\/\s*@font-face\s*\{([^}]+)\}/gi;
  let m;
  while ((m = re.exec(css)) !== null) {
    const [, subset, body] = m;
    const weight = body.match(/font-weight:\s*(\d+)/)?.[1];
    const style = body.match(/font-style:\s*(\w+)/)?.[1] || 'normal';
    const src = body.match(/url\((https:\/\/[^)]+\.woff2)\)/)?.[1];
    const range = body.match(/unicode-range:\s*([^;]+);/)?.[1]?.trim();
    if (weight && src) faces.push({ subset, weight, style, src, range });
  }
  return faces;
}

await mkdir(OUT_DIR, { recursive: true });

const existing = new Set(existsSync(OUT_DIR) ? await readdir(OUT_DIR) : []);
const wanted = new Set();
const blocks = [];
let downloaded = 0;
let reused = 0;

for (const family of FAMILIES) {
  const res = await fetch(cssUrl(family.name, family.weights), { headers: { 'User-Agent': UA } });
  if (!res.ok) {
    console.error(`x ${family.name}: ${res.status} ${res.statusText}`);
    process.exit(1);
  }

  const faces = parseFaces(await res.text())
    .filter((f) => family.keep.includes(f.subset));

  if (!faces.length) {
    console.error(`x ${family.name}: no ${family.keep.join('/')} subset in the sheet`);
    process.exit(1);
  }

  /* All three families are variable: Google answers every weight we ask for
     with the same file and lets the `font-weight` descriptor pin the axis.
     Naming the file after the weight would put four identical copies in the
     repository, so files are keyed by what they actually point at and only
     carry a weight in the name when that weight has a file of its own. */
  const fileFor = new Map();
  for (const face of faces) {
    if (fileFor.has(face.src)) continue;
    const shared = faces.filter((f) => f.src === face.src).length > 1;
    const stem = shared ? face.subset : `${face.weight}-${face.subset}`;
    fileFor.set(face.src, `${slug(family.name)}-${stem}.woff2`);
  }

  console.log(`\n${family.name} — ${faces.length} weights over ${fileFor.size} file(s)`);

  for (const [src, file] of fileFor) {
    wanted.add(file);
    if (existing.has(file) && !force) { reused++; continue; }

    const bin = await fetch(src, { headers: { 'User-Agent': UA } });
    if (!bin.ok) {
      console.error(`  x ${file}: ${bin.status}`);
      process.exit(1);
    }
    const bytes = Buffer.from(await bin.arrayBuffer());
    await writeFile(path.join(OUT_DIR, file), bytes);
    downloaded++;
    console.log(`  + ${file}  ${(bytes.length / 1024).toFixed(0)} kB`);
  }

  for (const face of faces) {
    const file = fileFor.get(face.src);
    blocks.push([
      '@font-face {',
      `  font-family: '${family.name}';`,
      `  font-style: ${face.style};`,
      `  font-weight: ${face.weight};`,
      '  font-display: swap;',
      `  src: url('./${file}') format('woff2');`,
      face.range ? `  unicode-range: ${face.range};` : null,
      '}',
    ].filter(Boolean).join('\n'));
  }
}

const header = `/* ============================================================
   THE TYPEFACES — generated by tools/fetch-fonts.mjs, do not edit
   ------------------------------------------------------------
   Inter for text, Outfit for headings and figures, Noto Sans
   Sinhala for every Sinhala glyph. All three are SIL OFL 1.1.

   Each family is one variable file. The four rules per family are
   what pins its weight axis, which is why they share a src.

   The files sit beside this sheet and are bundled by Vite, so the
   app renders identically on a laptop that has none of them
   installed and never asks the network for one (D1).

   Re-run: node tools/fetch-fonts.mjs --force
   ============================================================ */

`;

await writeFile(SHEET, header + blocks.join('\n\n') + '\n');

/* A subset dropped from FAMILIES would otherwise sit in the repo for ever,
   bundled by Vite and referenced by nothing. */
let removed = 0;
for (const file of existing) {
  if (file.endsWith('.woff2') && !wanted.has(file)) {
    await rm(path.join(OUT_DIR, file));
    removed++;
    console.log(`  - ${file} (no longer used)`);
  }
}

console.log(`\n${downloaded} downloaded, ${reused} already there, ${removed} removed`);
console.log(`-> ${path.relative(process.cwd(), SHEET)}  (${blocks.length} faces)`);
console.log('Import it first in src/main.jsx, then "npm run build".');
