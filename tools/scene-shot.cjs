/* ============================================================
   Photograph the film while it runs.
   ------------------------------------------------------------
   The scene is drawn in SVG at coordinates that are reasoned
   about rather than seen, so a prop can be perfectly valid and
   still stand in front of somebody's face. This plays the film
   in the real runtime and saves frames to tools/shots/ so the
   composition can be looked at instead of imagined.

     npm run build
     npx electron tools/scene-shot.cjs

   The seeded plan puts every dream that has scenery in the same
   year, which is the most crowded the frame can ever get. If it
   reads at 1024x680 with all of them up, it reads.
   ============================================================ */

const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const INDEX = path.join(__dirname, '..', 'dist', 'index.html');
const OUT = path.join(__dirname, 'shots');

const LANG = process.argv.includes('--si') ? 'SI' : 'EN';
const WIDTH = process.argv.includes('--wide') ? 1920 : 1024;
const HEIGHT = process.argv.includes('--wide') ? 1080 : 680;

const CLIENT = {
  id: 'C-shot',
  createdAt: new Date().toISOString(),
  advisor: 'sahantharu2003',
  answers: {
    fullName: 'Kasun Tharuka Perera',
    age: 34,
    gender: 'male',
    maritalStatus: 'married',
    spouseWorking: 'no',
    childrenCount: '2',
    children: [{ name: 'Sanuli', age: 7 }, { name: 'Minul', age: 3 }],
    dependentParents: 'one',
    occupation: 'private',
    monthlyIncome: 145000,
  },
};

const AMOUNTS = {
  house: 8500000,
  land: 2500000,
  vehicle: 3500000,
  travel: 900000,
  higher_studies: 1200000,
  child_education: 4000000,
  wedding: 1500000,
  child_wedding: 2000000,
  retirement: 6000000,
};

/* --few is the plan an advisor actually builds. The default is every dream
   that has scenery at once, which no real client would pick but which is the
   only way to see whether two props can ever land on top of each other. */
const PICKED = process.argv.includes('--few')
  ? ['house', 'land', 'vehicle', 'travel', 'higher_studies']
  : Object.keys(AMOUNTS);
const MODE = process.argv.includes('--few') ? 'few' : 'all';

const AT = new Date().getFullYear() + 2;
const PLAN = {
  clientId: CLIENT.id,
  horizon: 10,
  /* All in one year: the film then reaches every prop inside a minute
     instead of walking ten years to get there. */
  dreams: Object.fromEntries(PICKED.map((id) => [id, { amount: AMOUNTS[id], year: AT }])),
};

/* The first dream lands about 16s in and one follows every 3.1s after it.
   After the last one the film walks out the remaining empty years — 1.15s
   each — before the closing acts. */
const FILLED = 16200 + (PICKED.length - 1) * 3100;
const EMPTY_YEARS = (PLAN.horizon - 2) * 1150;
const ACHIEVED = FILLED + 3000 + EMPTY_YEARS;
const FRAMES = [
  { at: 2500, name: '1-title' },
  { at: 12000, name: '2-bare' },
  { at: 19000, name: '3-first-dream' },
  { at: FILLED - 4000, name: '4-filling' },
  { at: FILLED + 2500, name: '5-all-props' },
  { at: ACHIEVED + 2500, name: '6-achieved' },
  /* axis (2.4s) then two cars; contact is 3.6s into the crash. */
  { at: ACHIEVED + 15400, name: '7-impact' },
  /* reverse (10.2s) then the ward. */
  { at: ACHIEVED + 30800, name: '8-hospital' },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const SEED = `
  localStorage.setItem('life_solution_user', ${JSON.stringify(JSON.stringify({ username: 'sahantharu2003' }))});
  localStorage.setItem('life_solution_lang', ${JSON.stringify(LANG)});
  localStorage.setItem('life_solution_sound', 'off');
  localStorage.setItem('ls_active_client', ${JSON.stringify(JSON.stringify(CLIENT))});
  localStorage.setItem('ls_clients', ${JSON.stringify(JSON.stringify([CLIENT]))});
  localStorage.setItem('ls_dream_plan', ${JSON.stringify(JSON.stringify(PLAN))});
  sessionStorage.setItem('ls_intro_watched', 'true');
  true;
`;

async function run() {
  fs.mkdirSync(OUT, { recursive: true });

  const win = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    show: true,
    webPreferences: {
      preload: path.join(__dirname, '..', 'electron', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const errors = [];
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 2) errors.push(message.split('\n')[0].slice(0, 240));
  });

  await win.loadFile(INDEX);
  await win.webContents.executeJavaScript(SEED);
  /* Reload so the seeded session is picked up at mount, then walk to the
     film by hash. Setting the hash before the reload loses it. */
  await win.webContents.executeJavaScript('location.hash = "#/login"; true;');
  await win.webContents.reload();
  await wait(1600);
  await win.webContents.executeJavaScript('location.hash = "#/journey"; true;');
  await wait(1600);

  const started = await win.webContents.executeJavaScript(
    `(() => { const b = document.querySelector('.journey-play'); if (!b) return false; b.click(); return true; })()`,
  );
  if (!started) {
    const seen = await win.webContents.executeJavaScript(
      `({ hash: location.hash, text: (document.getElementById('root')?.innerText || '').slice(0, 400) })`,
    );
    console.error('Could not find the play control — the film never started.');
    console.error(`  at ${seen.hash}\n  ${seen.text.replace(/\n/g, ' | ')}`);
    app.exit(1);
    return;
  }

  const t0 = Date.now();
  for (const frame of FRAMES) {
    await wait(Math.max(0, frame.at - (Date.now() - t0)));
    const image = await win.webContents.capturePage();
    const file = path.join(OUT, `${frame.name}-${MODE}-${WIDTH}x${HEIGHT}-${LANG}.png`);
    fs.writeFileSync(file, image.toPNG());
    console.log(`saved ${file}`);
  }

  /* Two subtitles on one frame was the defect this run exists to prove
     gone, and the deed is the one piece of wording drawn inside the SVG,
     so it is the first place a missed translation shows up. */
  const state = await win.webContents.executeJavaScript(`({
    lang: localStorage.getItem('life_solution_lang'),
    htmlLang: document.documentElement.lang,
    filmCaptions: document.querySelectorAll('.journey-caption').length,
    voiceOverlays: document.querySelectorAll('.caption-overlay').length,
    deedTitle: document.querySelector('.deed-title')?.textContent || null,
  })`);
  console.log(`\nlang=${state.lang} html=${state.htmlLang} `
    + `captions=${state.filmCaptions} overlays=${state.voiceOverlays} `
    + `deed=${JSON.stringify(state.deedTitle)}`);
  if (state.filmCaptions + state.voiceOverlays > 1) {
    errors.push(`two subtitles on screen at once (${state.filmCaptions} film, ${state.voiceOverlays} voice)`);
  }

  if (errors.length) {
    console.error(`\n${errors.length} console error(s) while the film ran:`);
    errors.forEach((e) => console.error(`  ${e}`));
  }
  app.exit(errors.length ? 1 : 0);
}

app.whenReady().then(run).catch((err) => {
  console.error(err);
  app.exit(1);
});
