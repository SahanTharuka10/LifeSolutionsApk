# Life Solution — Advisor Console

A desktop application for an insurance advisor. The advisor opens it on a
laptop and hands it to the client. The client answers a short set of
questions, lists the dreams they are saving for, and then watches those
dreams play out on a timeline — and watches what one bad day does to them.

Built with React + Vite, packaged for Windows with Electron.

---

## Running it

### As a desktop app (what the client sees)

```bash
npm run electron:start
```

Builds the app and opens it in its own window. No browser, no address bar.

### While developing (hot reload)

```bash
npm run electron:dev
```

Starts Vite and opens the Electron window pointed at it. Edits to `src/`
appear immediately.

### In a browser instead

```bash
npm run dev
```

Then open http://localhost:5173.

### Checking it before you ship

```bash
npm run smoke
```

Builds, then loads the real app in Electron and visits every route at
1024×680 in English, at 1920×1080 in Sinhala, and signed out. It fails on any
console error, uncaught exception, blank render or missing font.

Lint and a green build cannot see a runtime fault — this app has shipped a
white screen twice with both passing. Run this as well.

If you have touched the film's scenery, photograph it too:

```bash
npm run shots            # every dream at once, 1024×680, English
npm run shots -- --few   # the five a real plan tends to hold
npm run shots -- --wide --si
```

It plays the actual film and writes frames to `tools/shots/`. The scene is SVG
positioned by arithmetic, so a prop can be perfectly valid and still stand in
front of somebody's face — the only way to know is to look at the picture.

### Building the installer

```bash
npm run dist
```

Produces a Windows installer in `release/`, with a desktop shortcut.

> Put a 256×256 `icon.ico` in `build/` to give the installer a proper icon.

---

## The client session, stage by stage

### 1 · Details — `src/data/questions.js`

Ten questions, shown one at a time: answer one and the next slides in below
it. Answered questions collapse to a single line that can be clicked to edit.

The form adapts as it goes. `showIf(answers)` hides anything irrelevant — the
spouse question appears only for married clients, and each child's name and
age is asked individually rather than as a count.

### 2 · Dreams — `src/data/dreams.js`

The client picks a 5- or 10-year horizon, then works down a table of dreams:
higher studies, a house, land, a vehicle, their wedding, children's education,
children's wedding, a family health fund, their parents, foreign travel, a
business, clearing every loan, retirement.

Clicking a row opens two fields in place — **money needed** and **year to
achieve** — seeded with a realistic figure seeded from the client's income, so
the advisor adjusts a number instead of inventing one. Dreams that do not
apply never appear: no wedding for a married client, no school fees for
someone without children.

A running total follows along at the bottom of the screen.

### 3 · Journey — `src/components/DreamJourney.jsx`

A narrated film of about a minute and a half, generated from everything above.

The film walks the horizon **one year at a time**. A badge shows the year it
is standing in, the line creeps forward to that year's mark, and then:

- if something was planned for that year, it lands — the dot lights, the total
  on screen climbs, and the narration says the year, the dream, and how much
  of the plan is now real
- if nothing was planned, the year simply passes, quickly

which is what makes the full years feel like they matter.

The timeline is a real time axis. It is marked off in years across the
horizon ("1 yr" to "10 yr"), and each dream sits at the point its target year
falls on rather than in an evenly spaced slot — so three dreams in the same
year cluster together, and a gap of five years reads as a gap. The line grows
continuously across the whole horizon, and **a dream is only revealed at the
moment the line reaches it**, never before.

It opens on the client's own household — one figure or a couple, plus their
children — drawn as SVG cartoons in `src/components/Characters.jsx`. Then the
timeline draws itself left to right. Each dream lands on its year with its own
icon and colour, the total climbs from zero, and a house, a car, a graduation
cap or a plane fades in behind the family as those dreams are reached. At the
end the family is standing there happy with everything they worked for.

Then the screen shakes, there is a crash, and the picture goes dark. A heart
monitor starts. The timeline runs backwards — every dream lifted off it one by
one, the total counting down — until it reaches zero and the line goes flat.

**Narration.** Every beat has a spoken line and an on-screen caption, in
Sinhala and English. The script lives in `src/data/narration.js`, one entry
per line with a stable id.

The voice for a line is chosen in this order:

1. a recorded file at `public/voice/<lang>/<id>.mp3`
2. the system speech engine, if Windows has a voice for that language
3. silence — the caption still carries the line

Both languages ship as recorded files (step 1): English as `en-US-AvaNeural`,
Sinhala as native `si-LK-ThiliniNeural`. Anything without a file — a name, a
figure — still falls to step 2. Windows has no Sinhala voice, so those live
lines stay on the caption unless an English phonetic fallback is available.

To rebuild the recordings:

```bash
node tools/generate-voice.mjs --list
node tools/generate-voice.mjs --force
```

That hits Microsoft's neural engines at build time (Edge TTS, or Azure Speech
if `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` are set). The key is never
written into the project. Override the voices with `VOICE_EN` / `VOICE_SI`
(`si-LK-SameeraNeural` is the Sinhala male). Once the files are in
`public/voice/`, run `npm run build` — the advisor's laptop needs no internet
and no key. For a fully offline rebuild, `tools/build-voice.mjs` still runs
Piper locally.

The scripted lines are deliberately free of names, totals and years, because
those change from client to client and could never be pre-recorded. The
caption on screen carries the personal numbers while the voice speaks the
fixed sentence; read together they say the same thing.

**The cut**, in order: a greeting by name ("Hello Kasun."), opening, the years arriving one by one, everything
reached, the accident, the hospital, the reversal, zero. The accident plays as
an animation — a car crossing the frame at speed with its headlights on, the
impact, the screen shaking — and the film then cuts to a hospital ward: the
bed, the drip, the monitor tracing a heartbeat, and the family standing at the
foot of it. The monitor flatlines on the last beat.

**Running time** is about ninety seconds, paced so the timeline reads as years
passing rather than a progress bar filling. `RUNTIME` at the top of the file
holds every beat, and the per-dream beat stretches or compresses so three
dreams and nine dreams fill the same running time.

**The picture** is drawn in `src/components/Characters.jsx` — sky, sun, hills,
the household, and the props. Depth comes from three layers drifting at
different speeds as the camera pushes in.

### 4 · Plan — `src/components/SummaryReport.jsx`

The printable summary: a story chosen for this client, the dreams the cover
has to carry, and the recommended products. The headline cover is never less
than the client's own dream total, so the number on the page is the number
they just watched disappear.

---

## Sound

Everything is generated in code with the Web Audio API — `src/utils/audio.js`.
No audio files ship with the app, so nothing to download and nothing to break
offline.

- A calm four-chord bed on the screens the client is talked through — thirty-
  two seconds round, warm rather than bright. Intake and the dream table stay
  silent: those are data entry, and anything repeating under someone typing
  your income reads as a machine beeping at you
- Soft chimes as each milestone lands
- Tyre screech, impact and debris for the accident
- A heart monitor, then a flat line
- A low drone under the reversal

The film is scored separately and louder; the intro carries the audio of its
own video. **Nothing ever plays over the voice** — the score is held down from
the moment a line starts until it has finished, however long it runs, rather
than for a guessed number of seconds. A limiter across the output stops the
crash, the drone, the monitor and the score summing into distortion.

The speaker button in the top bar silences all three sound paths together:
synthesised audio, the recorded narration and the speech engine. The journey
has its own mute button too. Browsers only allow audio after a click, so the
score starts from the advisor's first tap and the login screen is silent.

---

## Type

Three faces ship inside the app, one variable file each, 206 kB for the set:

| Family | Used for |
|---|---|
| Inter | body text, buttons, inputs |
| Outfit | headings, figures, the step numbers |
| Noto Sans Sinhala | every Sinhala glyph |

Each is declared over the range of characters it actually covers, and every
stack ends in Noto — so the browser picks the face per character and Sinhala
renders correctly even where a surface forgot to mark itself as Sinhala.
Nothing is fetched at runtime and nothing depends on what the advisor's
laptop happens to have installed.

```bash
npm run fonts          # re-vendor into src/fonts/
```

All three are SIL Open Font License 1.1, which permits redistribution inside
an application.

---

## What you should edit

**`src/data/packages.js`** holds the products — names, cover amounts, benefit
lists and premium rates. Replace them with your company's real products and
the whole app follows.

**`src/data/dreams.js`** holds the dream catalogue and the starting amounts.

**`COSTS`** at the top of `src/data/stories.js` holds the illustrative
treatment and education figures used in the stories.

---

## Signing in

Advisor accounts are checked in `src/components/Login.jsx`, where the built-in
admin account is defined.

**This is client-side only.** The username and password sit inside the
JavaScript bundle and anyone with the app can read them. Fine for one
advisor's laptop — not for a shared or public deployment.

---

## Where client data goes

Everything stays in local storage on that machine — nothing is uploaded.
Completed intakes are kept under `ls_clients` (most recent 300), the
in-progress form under `ls_survey_draft`, and the dream plan under
`ls_dream_plan`.

---

## Project layout

```
electron/            desktop wrapper (main + preload)
src/
  data/
    questions.js     stage 1 — the intake form
    dreams.js        stage 2 — the dream catalogue
    packages.js      insurance products  ← edit for real products
    stories.js       the ten client stories
  components/
    Login.jsx        advisor sign-in
    Survey.jsx       stage 1 — progressive intake
    DreamPlan.jsx    stage 2 — dream table
    DreamJourney.jsx stage 3 — the cinematic
    Characters.jsx   SVG family, three moods, background props
    SummaryReport.jsx stage 4 — printable plan
    AdminDashboard.jsx / ProblemBoard.jsx
  utils/
    audio.js         all sound, synthesised
    voiceover.js     the narration queue and its four routes
    format.js        currency and name formatting
  fonts/             the three bundled typefaces  ← generated
  index.css          design system
  journey.css        the film
  dreams.css         stage 2 table
  polish.css         shell and stepper
tools/
  generate-voice.mjs neural voice renderer (Ava / Thilini)
  render-neural-voice.py  Edge TTS helper for generate-voice.mjs
  build-voice.mjs    offline Piper fallback
  fetch-fonts.mjs    vendors the three typefaces into src/fonts/
  smoke-routes.cjs   mounts every route and reads the console
```

`npm run lint` is clean. Run it before shipping a change.

A thin bar across the top of the film shows how far through it is, so the
advisor can see what is left without guessing.
