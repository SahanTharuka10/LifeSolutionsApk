# CLAUDE.md — read this first, every session

Offline Electron + React 18 desktop app. A Sri Lankan life-insurance advisor sits with a
client, hands over the laptop, and the app runs a four-stage session ending in a printed
plan. Two things outrank everything else: **the client must trust it** (a wrong number or
a crash destroys the advisor's credibility in front of a family), and **the film must land
emotionally without being cheap**.

## Prime directives — never violate, not even temporarily

- **D1 Offline absolute.** Zero runtime network calls. No CDN fonts, analytics, telemetry,
  crash reporting or API. Anything external is vendored at build time. Test in aeroplane
  mode before calling anything done.
- **D2 No binary assets.** Artwork is SVG drawn in code; music and SFX are synthesised via
  Web Audio at runtime. Only two exceptions: recorded narration `.mp3` under
  `public/voice/<lang>/`, and vendored font files.
- **D3 Bilingual by construction.** Every client-facing string exists in Sinhala **and**
  English. A hard-coded user-visible string in a component is a build-breaking defect.
  Language switches instantly at any point with zero state loss.
- **D4 Content out of components.** Questions, goals, products, narratives, narration, rate
  tables and talking points are pure data files. A non-programmer must be able to change
  the product range or the script without opening a `.jsx`.
- **D5 Degrade, never fail.** Missing audio device, missing TTS voice, blocked or corrupt
  `localStorage`, missing data, unknown schema version — each reduces the experience and
  none produces a white screen, a thrown error or a dead end.
- **D6 One stage, one writer.** Each stage owns its storage key. Later stages read but never
  rewrite earlier ones. Preserve this through every refactor.
- **D7 No invented authority.** No statistic without a `source` field rendered on screen. No
  monetary figure without its illustrative disclaimer. No implied actuarial or regulatory
  endorsement.
- **D8 Honest persuasion.** Moving, never manipulative. No fear-mongering, no "you will lose
  everything", no guilt, no invented tragedy statistics. The arithmetic is the argument.
  Test: if the client repeated this line to the advisor in front of their spouse, would the
  advisor be embarrassed? If yes, rewrite it.
- **D9 Run the app.** Lint and build passing is **not** done. See "Historical defects".
- **D10 Windows desktop, 1024×680 minimum.** Correct at 1024×680 *and* 1920×1080 on a
  projector. Never rely on the window minimum to hide a layout bug.

## Storage-key contract (D6)

| Key | Owner (sole writer) | Contents |
|---|---|---|
| `life_solution_user` | Login / App shell | Signed-in advisor username |
| `life_solution_accounts` | Admin Central | Advisor accounts |
| `life_solution_lang` | App shell | `EN` \| `SI` |
| `life_solution_sound` | App shell | `on` \| `off` |
| `ls_survey_draft` | Stage 1 Survey | In-progress intake answers |
| `ls_active_client` | Stage 1 Survey | The record the session is working on |
| `ls_dream_plan` | Stage 2 DreamPlan | `{ horizon, clientId, dreams }` |
| `ls_clients` | Stage 1 Survey | Completed records, newest 300 |

Stages 3 and 4 are **read-only** over all of these. No stored object currently carries a
schema version — treat adding one as P0.

## Definition of done — all of it, every task

- Works at 1024×680 and 1920×1080, and at 125% / 150% Windows display scaling
- Works in Sinhala and English, with the **longest** string in each
- Works in light and dark theme
- Full keyboard path, visible focus ring, correct focus order
- Loading / empty / error / offline states designed, not blank
- No layout shift when errors or async content appear
- No console error or warning on the route
- `prefers-reduced-motion` respected
- No timer, animation frame, audio node or event listener leaked on unmount
- Strings in the data/i18n layer, numbers in tokens or config
- Lint clean, build clean, tests green
- CHANGELOG entry written

## Anti-patterns — automatic rejection

`TODO`/`FIXME` in shipped code · commented-out code · stray `console.log` (a scoped debug
logger is fine) · lorem ipsum or placeholder copy on a client-facing surface · empty catch
blocks or swallowed errors · inline hex colours, inline px font sizes, magic numbers outside
config · new dependencies without asking · `window.alert`/`confirm`/`prompt` · unrequested
features added quietly · a component over ~250 lines or a function over ~50 · business logic
inside a component.

## Historical defects — the reason for D9

Both passed `npm run lint` **and** `npm run build`, and both produced a blank white screen:

1. **Const referenced before initialisation.** A module-level array was built from `const`
   components declared *below* it. `const` is not hoisted, so the whole module threw at
   import time and React mounted nothing.
2. **`Map` icon shadowing the global constructor.** `import { Map } from 'lucide-react'`
   shadowed the built-in, so `new Map()` threw `Map is not a constructor`.

**Lesson:** static checks cannot see runtime faults. Loading every route and reading the
console is part of "done", every time. Watch for lucide icon names that collide with
globals — `Map`, `Set`, `Image`, `Text`, `Range`, `Menu`. Phase J adds a lint rule and a
mount-every-route smoke test so neither class can recur.

## Build and run

```
npm run electron:start   build and open the desktop app
npm run electron:dev     dev window with hot reload
npm run dev              browser only, localhost:5173
npm run dist             Windows NSIS installer into release/
npm run lint             ESLint across the project
```

Routing is `HashRouter` — required, because the packaged app loads over `file://` where
path routing cannot resolve. `vite.config.js` sets `base: './'` for the same reason.

## Working agreement

Work in phases (see `PLAN.md`); stop and report at the end of each. Small Conventional
Commits; never mix a refactor with a behaviour change. Write the plan before any refactor
larger than one file. Never delete a working feature to make a refactor easier — ask first.
If the SRS conflicts with the code, **the code is the truth**: log it in `AUDIT.md`, fix the
SRS in Phase L. When uncertain about a domain fact (Sri Lankan insurance practice, PDPA,
actuarial convention) say "I am not certain" and mark it **ASSUMPTION** — a confidently
wrong number here costs someone real money.
