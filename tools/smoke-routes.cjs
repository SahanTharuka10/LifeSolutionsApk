/* ============================================================
   Mount every route and read the console.
   ------------------------------------------------------------
   Lint and a green build cannot see a runtime fault. Twice now a
   module has thrown at import time and the app has shipped a
   white screen with every static check passing — a `const` read
   before it was initialised, and a lucide `Map` icon shadowing
   the global constructor. This is the check that would have
   caught both.

   It loads the built app in the real Electron runtime, seeds a
   complete session into localStorage, visits every route at both
   supported window sizes and in both languages, and fails on any
   console error, page exception or failed load.

     npm run build
     npx electron tools/smoke-routes.cjs

   Exits non-zero if anything was reported, so it can gate a
   release. Requires dist/ — it tests what actually ships.
   ============================================================ */

const { app, BrowserWindow } = require('electron');
const path = require('path');

const INDEX = path.join(__dirname, '..', 'dist', 'index.html');

const ROUTES = ['/login', '/intro', '/survey', '/dreams', '/journey', '/report', '/problems', '/admin'];

/* 1024x680 is the stated minimum and 1920x1080 is the projector. */
const PASSES = [
  { label: '1024x680 EN', width: 1024, height: 680, lang: 'EN' },
  { label: '1920x1080 SI', width: 1920, height: 1080, lang: 'SI' },
  // Signed out, so the login screen is the one that actually renders and
  // every other route is checked for sending the advisor back to it.
  { label: '1024x680 signed out', width: 1024, height: 680, lang: 'EN', signedOut: true },
];

/* A finished session, so every screen has something real to render rather
   than falling through to its empty state. */
const CLIENT = {
  id: 'C-smoke',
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

const YEAR = new Date().getFullYear();
const PLAN = {
  clientId: CLIENT.id,
  horizon: 10,
  dreams: {
    house: { amount: 8500000, year: YEAR + 5 },
    child_education: { amount: 4000000, year: YEAR + 8 },
    vehicle: { amount: 3500000, year: YEAR + 3 },
    retirement: { amount: 6000000, year: YEAR + 10 },
  },
};

/* Autoplay is blocked until the window has been clicked, and an offscreen
   window never is. That warning is the harness, not the app. */
const EXPECTED = [
  /autoplay/i,
  /play\(\) failed/i,
  /AudioContext was not allowed to start/i,
  /user (didn't|did not) interact/i,
];

const problems = [];
const note = (pass, route, kind, text) => {
  if (EXPECTED.some((re) => re.test(text))) return;
  problems.push({ pass, route, kind, text: text.split('\n')[0].slice(0, 300) });
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function seedScript(lang, signedOut) {
  if (signedOut) {
    return `
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('life_solution_lang', ${JSON.stringify(lang)});
      true;
    `;
  }
  return `
    localStorage.setItem('life_solution_user', ${JSON.stringify(JSON.stringify({ username: 'sahantharu2003' }))});
    localStorage.setItem('life_solution_lang', ${JSON.stringify(lang)});
    localStorage.setItem('ls_active_client', ${JSON.stringify(JSON.stringify(CLIENT))});
    localStorage.setItem('ls_clients', ${JSON.stringify(JSON.stringify([CLIENT]))});
    localStorage.setItem('ls_dream_plan', ${JSON.stringify(JSON.stringify(PLAN))});
    sessionStorage.setItem('ls_intro_watched', 'true');
    true;
  `;
}

/** What the user would actually see: is there text on the screen? */
const PROBE = `(() => {
  const root = document.getElementById('root');
  return {
    nodes: root ? root.querySelectorAll('*').length : 0,
    text: (root ? root.innerText || '' : '').trim().length,
    hash: location.hash,
  };
})()`;

/* The three bundled families, and proof that Sinhala is being drawn by Noto
   rather than by whatever the laptop happened to have. Two Sinhala glyphs
   rendered in Noto and in a font that cannot possibly have them will differ
   in width; if they match, the bundled face never loaded. */
const FONT_PROBE = `(async () => {
  /* A face is fetched only when something on screen needs it, so each is
     asked for by name over text it actually covers. An empty result or a
     throw means the bundled file is missing or will not parse. */
  const families = [
    { name: 'Inter', sample: 'Ag1' },
    { name: 'Outfit', sample: 'Ag1' },
    { name: 'Noto Sans Sinhala', sample: 'ඔබේ' },
  ];
  const loaded = [];
  const missing = [];
  for (const f of families) {
    try {
      const faces = await document.fonts.load('16px "' + f.name + '"', f.sample);
      (faces.length ? loaded : missing).push(f.name);
    } catch {
      missing.push(f.name);
    }
  }
  await document.fonts.ready;

  const width = (family) => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = '32px ' + family;
    return c.measureText('ඔබේ සිහින').width;
  };
  const noto = width('"Noto Sans Sinhala", monospace');
  const bare = width('monospace');

  return { loaded, missing, sinhalaDrawnByNoto: noto !== bare };
})()`;

async function run() {
  /* One window for every pass. A second offscreen window fails to load the
     same file:// document, so the size and the language are changed under
     the one that is already up. */
  const win = new BrowserWindow({
    width: PASSES[0].width,
    height: PASSES[0].height,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'electron', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      offscreen: true,
    },
  });

  let label = 'startup';
  let route = 'startup';
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 2) note(label, route, level === 3 ? 'error' : 'warn', message);
  });
  win.webContents.on('render-process-gone', (_e, details) => {
    note(label, route, 'crash', `render process gone: ${details.reason}`);
  });
  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    note(label, route, 'load', `${code} ${desc} ${url}`);
  });
  win.webContents.on('preload-error', (_e, file, err) => {
    note(label, route, 'preload', `${file}: ${err.message}`);
  });

  await win.loadFile(INDEX);

  for (const pass of PASSES) {
    label = pass.label;
    route = 'startup';
    win.setContentSize(pass.width, pass.height);
    await win.webContents.executeJavaScript(seedScript(pass.lang, pass.signedOut));
    await win.webContents.executeJavaScript('location.hash = "#/login"; true;');
    await win.webContents.reload();
    await wait(1400);

    console.log(`\n${pass.label}`);

    try {
      const f = await win.webContents.executeJavaScript(FONT_PROBE, true);
      if (f.missing.length) note(pass.label, 'fonts', 'font', `not loaded: ${f.missing.join(', ')}`);
      if (!f.sinhalaDrawnByNoto) note(pass.label, 'fonts', 'font', 'Sinhala is not being drawn by Noto Sans Sinhala');
      const ok = !f.missing.length && f.sinhalaDrawnByNoto;
      console.log(`  ${ok ? '+' : 'x'} ${'fonts'.padEnd(22)} ${f.loaded.join(', ') || 'none'}`);
    } catch (err) {
      note(pass.label, 'fonts', 'font', err.message);
    }

    for (const r of ROUTES) {
      route = r;
      const before = problems.length;
      await win.webContents.executeJavaScript(`location.hash = ${JSON.stringify('#' + r)}; true;`);
      await wait(2200);

      let probe = { nodes: 0, text: 0, hash: '?' };
      try {
        probe = await win.webContents.executeJavaScript(PROBE);
      } catch (err) {
        note(pass.label, r, 'probe', err.message);
      }

      const blank = probe.nodes < 5 || probe.text < 2;
      if (blank) note(pass.label, r, 'blank', `nothing rendered (${probe.nodes} nodes, ${probe.text} chars)`);

      const added = problems.length - before;
      const mark = added || blank ? 'x' : '+';
      const landed = probe.hash.replace(/^#/, '');
      const via = landed && landed !== r ? ` -> ${landed}` : '';
      console.log(`  ${mark} ${(r + via).padEnd(22)} ${String(probe.nodes).padStart(4)} nodes, ${String(probe.text).padStart(5)} chars${added ? `  (${added} reported)` : ''}`);
    }
  }

  win.destroy();
}

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  let failed = false;
  try {
    await run();
  } catch (err) {
    console.error(`\nharness failed: ${err.stack}`);
    failed = true;
  }

  if (problems.length) {
    console.log(`\n${problems.length} problem(s):\n`);
    for (const p of problems) console.log(`  [${p.pass}] ${p.route} ${p.kind}: ${p.text}`);
  } else if (!failed) {
    console.log('\nEvery route mounted and rendered, console clean.');
  }

  app.exit(problems.length || failed ? 1 : 0);
});
