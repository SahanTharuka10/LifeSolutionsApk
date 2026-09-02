# AUDIT.md — Life Solution v1.0.0

Phase A. Measured, not estimated. Every number below came from running the code or
computing over the shipped values; where I could not measure, I say so.

**Headline:** the product works and the film is good. What is wrong is underneath — the
recommendation is not a needs analysis, the client's data is readable by anyone with the
laptop, half the palette fails contrast, and the film re-renders a 753-line SVG about
sixty times a second while the total counts up.

---

## A1 · Architecture drift from SRS §6

| # | Finding | Evidence |
|---|---|---|
| A1.1 | **Dev and installed builds share one user-data directory.** Both resolve to `%APPDATA%\life-solution`, so a development session reads and writes the *production* client records and advisor accounts. Testing pollutes real data. | Confirmed live: the installed `Life Solution.exe` held the single-instance lock and the dev build silently quit (exit 0) until the installed copy was closed. |
| A1.2 | `src/App.css` — 184 lines, imported by nothing. | `src/main.jsx` imports `index.css`, `journey.css`, `dreams.css`, `polish.css` only. |
| A1.3 | SRS §7.1 lists eight storage keys; the code writes seven. `ls_clients` is documented but `life_solution_sound` was added later without an SRS entry. | `App.jsx:77`, SRS §7.1 |
| A1.4 | Five stylesheets with no ownership boundary. `polish.css` overrides `index.css` by load order, and `.nav-link.active::after` is defined in one file and disabled in another. | `polish.css` last import in `main.jsx:6` |
| A1.5 | The preload bridge exposes three values (`isDesktop`, `platform`, `version`) that nothing in the renderer consumes. | `electron/preload.cjs:8-12`; zero references in `src/` |

Nothing here contradicts the SRS's *description* of the architecture. A1.1 is the one
that matters and the SRS does not mention it at all.

---

## A2 · Component health

| File | LOC | Verdict |
|---|---|---|
| `components/Characters.jsx` | 753 | Split by **subject**, not line count |
| `components/DreamJourney.jsx` | 638 | Split by **responsibility** — genuinely overloaded |
| `data/stories.js` | 449 | Fine. Content, not logic |
| `components/Survey.jsx` | 387 | Borderline; extract the field renderers |
| `utils/audio.js` | 270 | Fine, but see A5 and A9 |
| `components/SummaryReport.jsx` | 262 | Extract the needs-analysis block in Phase B |
| `components/DreamPlan.jsx` | 223 | Fine |

### DreamJourney.jsx — proposed split

It currently holds the schedule, all playback state, the scene, the timeline, the
captions, the controls and two overlays. Eleven `useState` calls and a hand-rolled timer
registry in one function.

```
hooks/useFilmSchedule.js    PURE. (plan, client, runtime) -> [{ at, phase, action, lineId, caption }]
                            No React, no DOM. This is what Phase J tests.
hooks/useFilmClock.js       Owns the timer registry, pause/resume, seek. One place to clear.
FilmStage.jsx               Chooses CinematicScene | HospitalScene from phase.
FilmTimeline.jsx            Axis, year ticks, nodes, collision handling.
FilmCaptions.jsx            Caption layer with aria-live.
FilmControls.jsx            Transport, mute, replay, run bar.
DreamJourney.jsx            ~120 lines of composition.
```

The win is not tidiness — it is that `useFilmSchedule` becomes testable without a DOM,
which is the only way to satisfy J1 and J2.

### Characters.jsx — proposed split

```
scene/SceneDefs.jsx      gradients and shared paint
scene/Backdrop.jsx       sky, sun, stars, clouds, birds
scene/Landscape.jsx      hills, ground, trees, rain
people/Face.jsx          the face, all moods
people/Person.jsx        adult figure
people/Child.jsx         child figure
props/House.jsx  props/Car.jsx  props/GradCap.jsx  props/Plane.jsx
scenes/CinematicScene.jsx
scenes/HospitalScene.jsx
```

**I disagree with applying the 250-line rule literally here.** Splitting SVG path data to
satisfy a line count buys nothing. Splitting it so `Car` can be reused by the accident
sequence, and so a designer can find the house without scrolling past a hospital ward,
buys something real. That is the reason to do it.

---

## A3 · Hard-coded user-visible strings — D3/D4 violations

**102 inline bilingual ternaries** across five components, plus two screens with no
Sinhala at all.

| File | `si ? …` ternaries | Note |
|---|---|---|
| `SummaryReport.jsx` | 30 | Whole plan is inline |
| `DreamJourney.jsx` | 23 | Includes narration captions |
| `DreamPlan.jsx` | 19 | |
| `Survey.jsx` | 18 | Includes the `window.confirm` text |
| `Login.jsx` | 12 | |
| `ProblemBoard.jsx` | **0** | **English only — D3 violation** |
| `AdminDashboard.jsx` | **0** | **English only — D3 violation** |

`ProblemBoard.jsx` is the worse of the two: its four cards carry Sinhala *category*
labels but the problem and solution text — the part the advisor reads to the client — is
English only. Sample: `ProblemBoard.jsx:11` "Most people lose 30-50% of their savings…".

**This is also a D7 violation.** Those four cards state four statistics — "30–50% of
savings", "lifestyle drops by 80% within 3 months", "over 5M for modern treatment", "10
years of business growth in 10 minutes" — and **not one carries a source**. They are
presented to a client as fact. Per D7 they must be sourced or removed. I would remove
them; I cannot verify any of the four and I am not prepared to guess at a source.

---

## A4 · Magic numbers outside config

| Location | Value | Should live in |
|---|---|---|
| `SummaryReport.jsx:69` | `/ 100000) * 100000` cover rounding | needs model config |
| `DreamPlan.jsx:84` | `/ 50000) * 50000` amount rounding | assumptions register |
| `DreamPlan.jsx:80` | `thisYear + 2` first-goal offset | assumptions register |
| `data/packages.js:169` | `* 12 * 10` — ten years of income | **assumptions register (Phase B)** |
| `data/packages.js:171` | `0.6` and `3` cover clamps | assumptions register |
| `data/packages.js:163` | `/ 50) * 50` premium rounding | rate table config |
| `data/stories.js:30-31` | `RETIRE_AGE = 60`, `UNI_AGE = 19` | assumptions register |
| `Survey.jsx:173` | `slice(0, 300)` retention | retention policy (Phase H4) |
| `voiceover.js:106,123` | `rate: 0.71`, `pitch: 1.04` | speech config |
| `journey.css` | 11 hard-coded animation durations | motion tokens |

`RUNTIME` in `DreamJourney.jsx:23-40` is done correctly and is the model for the rest.

---

## A5 · Timer and effect hygiene

**The film's own registry is correct.** Every `at()` pushes to `timers.current`, the
unmount effect clears them, and nested timers are registered too (`DreamJourney.jsx:104,
108-113`). Credit where due.

**The leaks are all in `utils/audio.js`,** which has no unmount contract at all:

| Line | Timer | Behaviour on unmount |
|---|---|---|
| `audio.js:145` | `setInterval` re-scheduling the music loop | Self-clears only when `musicNodes` empties. Survives navigation. |
| `audio.js:157` | `setTimeout` stopping nodes after a fade | Untracked; fires after the component is gone |
| `audio.js:166` | `setTimeout` restoring music gain after a duck | **Untracked. Restores music volume after the film has been left.** |
| `audio.js:217` | `setInterval` heart-monitor beep | Tracked via `stopMonitor` ✔ |
| `audio.js:267` | `setTimeout` closing the AudioContext | Untracked |

**A5.1 (P1)** — `duckMusic()` at `audio.js:163-169` schedules an untracked restore. Leave
the film mid-duck and the music ramps back up 2–5 seconds later on whatever screen the
advisor is now on.

**A5.2 (P1)** — module-level mutable state (`ctx`, `master`, `musicGain`, `musicNodes`,
`muted`) is never reset. `releaseAudio()` exists and **is never called from anywhere**.

**A5.3 (P2)** — `voiceover.js:20` caches `HTMLAudioElement` objects in a module-level
`Map` that is never cleared. Bounded by line count (36), so not a real leak, but it does
survive sign-out.

**A5.4 (P2)** — eleven infinite CSS animations run on `/journey` from mount, including
before the film is played and after it ends: clouds, sun rays, birds, breathing, tree
sway, wheels, rain, sparkles, ECG, monitor blip, drip. Compositing work with nothing on
screen that needs it.

---

## A6 · Re-render analysis — the worst finding in this section

**`React.memo`: 0. `useCallback`: 0.** In either film file.

`DreamJourney` holds eleven pieces of state. Every one of them re-renders the whole
component, and the whole component includes `<CinematicScene>` — the 753-line SVG with
several hundred nodes.

The specific problem is `useCountTo` (`DreamJourney.jsx:42-65`). It calls `setValue` on
**every animation frame** for 900 ms after each goal lands. That is roughly **54
re-renders of the entire scene per goal**, at frame rate, to animate one number.

With four goals that is ~216 full re-renders of several hundred SVG nodes, during the
exact phase where the brief wants 60 fps on integrated graphics. I have not profiled it
on throttled hardware, but this is the first thing I would fix before believing any
performance budget.

Minimum fix: `React.memo` on `CinematicScene`, `HospitalScene` and the timeline nodes;
move the counting number into its own leaf component so the rAF loop re-renders one
`<span>` instead of the film.

---

## A7 · Accessibility — WCAG 2.1 AA, measured

Ratios computed over the shipped token values.

| Ratio | Need | | Where |
|---|---|---|---|
| 16.37 | 4.5 | PASS | Body text on canvas |
| 17.56 | 4.5 | PASS | Body text on surface |
| 8.07 | 4.5 | PASS | Secondary text on surface |
| **3.66** | 4.5 | **FAIL** | `.muted` text on surface |
| **3.41** | 4.5 | **FAIL** | `.muted` text on canvas |
| 3.39 | 3.0 | PASS | Section label (small bold) |
| 5.13 | 4.5 | PASS | Primary button label |
| 5.70 | 4.5 | PASS | Violet button label |
| 7.75 | 4.5 | PASS | Link / accent on surface |
| 6.20 | 4.5 | PASS | Active nav on primary-soft |
| **3.83** | 4.5 | **FAIL** | Danger text on danger-soft |
| **3.10** | 4.5 | **FAIL** | Success text on success-soft |
| **2.64** | 4.5 | **FAIL** | Gold accent on surface |
| **2.39** | 4.5 | **FAIL** | Year label on the film axis |
| **3.66** | 4.5 | **FAIL** | Input placeholder text |
| **1.22** | 3.0 | **FAIL** | Border against surface |
| **3.66** | 4.5 | **FAIL** | Dream note text |

**9 of 18 fail.** `--ink-3: #7A869F` is the single worst offender — it is the muted text
colour, the placeholder colour and the dream-note colour, and it fails everywhere it is
used. Darkening it to roughly `#5A6478` clears four failures at once.

Other accessibility findings:

- **A7.1 (P0)** — `prefers-reduced-motion` appears **nowhere in the codebase**. Not in
  any of the five stylesheets, not in the film. The accident shake, the parallax, the
  rain and eleven infinite animations all run regardless. This is an explicit line in the
  Definition of Done and it is currently false on every screen.
- **A7.2 (P1)** — captions have no `aria-live`. A screen-reader user gets nothing from the
  film, which for Sinhala users is the *primary* channel.
- **A7.3 (P1)** — the running total animates with no `aria-live`, so the number changes
  silently.
- **A7.4 (P1)** — both SVG scenes carry `aria-hidden="true"` with no text alternative.
  Defensible for decoration; not defensible when the scene *is* the content.
- **A7.5 (P2)** — no `:focus-visible` rule anywhere except `.toc a` in the SRS document.
  Keyboard focus is browser-default or invisible on custom controls.
- **A7.6 (P2)** — `window.confirm` at `Survey.jsx:180` is unstyled, untranslatable beyond
  its two strings, and traps focus outside the app's own model.

---

## A8 · Photosensitivity — measured, and it passes

The accident flash is `opacity: [0, 0, 1, .15, .6, 0]` over 5 s at
`times: [0, .66, .69, .78, .84, 1]` (`DreamJourney.jsx:598-599`).

Resolved to wall-clock:

| t | opacity |
|---|---|
| 0 – 3.30 s | 0 |
| 3.45 s | 1.00 (full white) |
| 3.90 s | 0.15 |
| 4.20 s | 0.60 |
| 5.00 s | 0 |

That is **two opposing luminance transitions inside 1.55 s ≈ 1.3 flashes per second.**
The WCAG general flash threshold is *more than three* in any one second. The flash covers
more than 25% of the viewport and the luminance delta is large, so it does count as a
flash — but the **rate is under half the threshold. This passes.**

**Do not treat that as permanent.** It passes by rate alone. Any future change that adds
a third transition inside that 1.55 s window breaks it. Phase E3 should keep the
measurement in a comment beside the keyframes.

The 1.5 s shake (`journey.css:11-18`, 3 × 0.5 s) is a vestibular concern, not a
photosensitive one — and it is unguarded by reduced-motion (A7.1).

---

## A9 · Audio safety — this one fails

Linear amplitudes as written, multiplied by the 0.9 master gain.

| Sound | Peak (linear) | Approx dBFS |
|---|---|---|
| Music bed | 0.14 × 0.9 = 0.126 | −18.0 |
| `sfxTick` | 0.045 | −26.9 |
| `sfxMilestone` | 0.144 | −16.8 |
| `sfxSuccess` | 0.144 | −16.8 |
| `sfxHeartMonitor` | 0.108 | −19.3 |
| `sfxUndo` | 0.090 | −20.9 |
| **`sfxCrash` impact** | **0.45** | **−6.9** |

**A9.1 (P0) — the crash is a jump-scare.** `sfxCrash()` calls `duckMusic(0.0, 6)` first,
so the bed goes to *silence*, and the impact then arrives at −6.9 dBFS. That is an
**11 dB jump above the loudest thing the client has heard so far, out of silence**, in a
living room, with children present. It is exactly what A9 was written to catch.

Target: bring the impact to about 0.20 linear (−15 dBFS), roughly 3 dB above the
milestone chime rather than 11 dB above the bed, and duck to 0.02 rather than 0.0 so the
floor never fully drops out.

**A9.2 (P1) — possible clipping.** `sfxCrash` layers five sources (0.5 + 0.18 + 0.12 +
0.09 + 0.06). If their envelopes overlap, the sum approaches 0.95 before the 0.9 master
gain. There is no limiter and no `DynamicsCompressorNode` anywhere in the graph.

**A9.3 (P2)** — no loudness normalisation of any kind. Every peak above was chosen by
ear, one sound at a time.

---

## A10 · Storage failure modes — P0

**There is no schema version on any stored object.** Confirmed: zero occurrences of a
version field in any write site.

| Failure | Current behaviour | Verdict |
|---|---|---|
| Corrupt JSON | `try/catch` returns `{}` or `null`, app starts clean | ✔ Handled |
| Storage disabled | Reads are wrapped; **writes are not** | ✘ `Survey.jsx:171-175` catches, `App.jsx:83` does not |
| Quota exceeded | Unhandled on every write except the client list | ✘ 300 records × PII will hit 5 MB |
| **Schema drift** | **No version, no migration, no quarantine** | ✘ **P0** |
| Two app versions, one profile | Shared silently — see A1.1 | ✘ **P0** |

A10.1 is the compounding one: because dev and installed builds share `%APPDATA%\life-solution`
(A1.1), a schema change in development **corrupts the production store on the same
machine**, and there is no version field to detect it or migration to repair it.

---

## A11 · Security

| # | Finding | Location | Proof |
|---|---|---|---|
| A11.1 | **Admin password in plain text in the shipped bundle.** | `Login.jsx:5` | `grep -c "STharu123#" dist/assets/*.js` → **1** |
| A11.2 | Advisor accounts written to `localStorage` as plaintext `{username, password}` | `AdminDashboard.jsx:20-22` | |
| A11.3 | Credential comparison happens in the renderer, so it is bypassable from DevTools regardless of how the password is stored | `Login.jsx:25-36` | |
| A11.4 | Up to 300 client records — names, ages, incomes, **children's names and ages** — unencrypted | `Survey.jsx:171-175` | |
| A11.5 | No rate limiting on sign-in attempts | `Login.jsx:24` | |
| A11.6 | No CSP in `index.html`; `sandbox` not enabled in `webPreferences` | `index.html`, `electron/main.cjs:18-25` | |
| A11.7 | Shipped default admin credential with no forced change on first run | `Login.jsx:5` | |

`contextIsolation: true` and `nodeIntegration: false` are set correctly
(`main.cjs:22-23`). That part is right.

---

## A12 · Domain correctness — independent reading

This section is my own analysis, written before seeing yours.

### What the app currently does

`suggestedCover()` (`packages.js:167-174`) takes **ten years of income**, clamps it
between 0.6× and 3× a product's nominal cover, rounds to the nearest lakh. Then
`SummaryReport.jsx:69` raises that to at least the client's goal total.

`estimatePremium()` (`packages.js:157-164`) looks up a rate per 1,000 of cover from five
age bands and multiplies.

### Why that is not a needs analysis

A needs analysis asks *how much money does this family need if this income stops*. The
app never asks the questions that determine the answer. Specifically, it cannot know:

1. **Existing cover.** The single most important input. A client with Rs. 5 M of group
   cover through work needs that much less. The app recommends as if every client has
   nothing, which will over-recommend for a meaningful share of clients — and the advisor
   will notice before the client does.
2. **Debt.** A housing loan is the classic reason cover exists. If the client dies with
   Rs. 4 M outstanding, the family loses the house the cover was meant to protect. Not
   asked, not modelled.
3. **Liquid assets.** EPF and ETF balances are real money the family receives. Ignoring
   them overstates need. In Sri Lanka these are often the *only* savings a family has.
4. **Spouse income.** `spouseWorking` is captured at `questions.js:47-55` and **used
   nowhere**. A dual-income household with no children needs materially less replacement
   than a single-earner household with three. The app treats them identically.
5. **Dependency period.** Income replacement needs an end date. The app has no concept of
   one; `RETIRE_AGE = 60` in `stories.js:30` is used for narrative arithmetic only.
6. **Inflation.** A goal of Rs. 5 M in ten years is not a Rs. 5 M problem today. Every
   figure in the app is in today's rupees and silently treated as if it were not.

### The two errors that follow

- **It cannot tell an adequately covered client that they are covered.** There is no
  subtraction anywhere in the model, so the output is always "buy this much". That is
  the behaviour of a sales tool. Your B3 is the correct fix and I would put it above
  everything else in the brief.
- **The premium is presented with more confidence than it has earned.** The rates in
  `packages.js` are five hand-chosen numbers per product. They are labelled illustrative
  on the plan, which is right — but the label sits under a large, precise-looking figure,
  and precision reads as authority.

### What I am not certain about — **ASSUMPTION**

- I do not know how DIME and Human Life Value are conventionally calibrated for Sri
  Lanka: which mortality table, whether EPF/ETF is netted against need, what discount
  rate is normal locally. I can implement both methods correctly as arithmetic. I cannot
  certify the inputs are locally conventional.
- I do not know where illustration ends and regulated advice begins under IRCSL rules,
  nor whether producing a cover recommendation requires a licensed intermediary. This
  needs checking with someone who knows before the needs model ships.
- I have not verified any PDPA obligation. Nothing in this repo should claim compliance.

---

## A13 · Prioritised backlog

Estimates are working days for one engineer. "Risk" is the cost of not doing it.

### P0 — broken or unsafe

| # | Item | Phase | Est. | Risk of not doing it |
|---|---|---|---|---|
| 1 | Credential verification out of the renderer; hash at rest | H1 | 2 | Password is in the bundle today; anyone with the app has admin |
| 2 | Encrypt client records; `safeStorage` | H2 | 2 | 300 families' PII readable on a stolen laptop |
| 3 | Schema version + migration + quarantine | H3 | 2 | A version bump silently corrupts real records |
| 4 | Separate dev and production user-data directories | H3 | 0.5 | Development writes to the advisor's live data |
| 5 | Reduce the crash impact ~8 dB; add a limiter | E5 | 0.5 | Jump-scare in a family living room |
| 6 | `prefers-reduced-motion` across the board | C1 | 1 | Explicit DoD item, currently false everywhere |
| 7 | Cover gap with subtraction; adequately-covered path | B2, B3 | 3 | The app cannot stop selling; advisor stops trusting it |
| 8 | Remove or source the four ProblemBoard statistics | D7 | 0.5 | D7 violation, stated to clients as fact |

**P0 total ≈ 11.5 days.**

### P1 — product quality

| # | Item | Phase | Est. | Risk |
|---|---|---|---|---|
| 9 | Extend intake (existing cover, debts, assets, spouse income, dependency years) | B1 | 2 | Model stays a guess |
| 10 | `React.memo` the scene; isolate the counting number | E1 | 1 | 60 fps target unreachable |
| 11 | Fix the nine failing contrast pairs | C1 | 1 | Unreadable for weak eyesight, which is the target user |
| 12 | Split `DreamJourney.jsx`; pure `useFilmSchedule` | E1 | 3 | Nothing in the film is testable until this lands |
| 13 | i18n module; move 102 ternaries out of components | G4 | 3 | D3/D4 violated on every screen |
| 14 | Translate ProblemBoard and AdminDashboard | G4 | 1 | Two screens are English-only |
| 15 | Untracked timers in `audio.js`; call `releaseAudio` | E5 | 1 | Music restores itself on the wrong screen |
| 16 | `aria-live` on captions and total | C3 | 0.5 | Film inaccessible to a screen reader |
| 17 | Assumptions register + show-the-working | B4, B5 | 2 | Numbers remain unexplainable |
| 18 | Lakh/crore formatting | G1 | 1 | Reads as translated, not local |

**P1 total ≈ 15.5 days.**

### P2 — polish

| # | Item | Phase | Est. |
|---|---|---|---|
| 19 | Split `Characters.jsx` by subject | E1 | 1 |
| 20 | Delete `App.css`; consolidate five stylesheets | C1 | 0.5 |
| 21 | Replace `window.confirm` with `ConfirmDialog` | C2 | 0.5 |
| 22 | Pause eleven infinite animations when not playing | E1 | 0.5 |
| 23 | `:focus-visible` everywhere | C3 | 1 |
| 24 | Magic numbers into tokens and config | C1 | 1 |
| 25 | Bound the voiceover cache; clear on sign-out | E5 | 0.25 |

**P2 total ≈ 4.75 days.**

---

## Recommended order

The brief runs B before H. **I recommend H1–H3 first**, for one reason: B1 collects
outstanding debts, savings, assets and a health flag. That turns today's PII problem — a
name, an age and an income — into a complete financial profile of 300 families, and it
would sit in plaintext `localStorage` until Phase H lands. Encrypt the container before
filling it.

Proposed: **A → H1–H3 → B → G1 → E1/E3/F → J → C/D → I/K/L.**

After H and B you have a product that gives honest numbers on a safe store. That is
shippable. In the brief's original order, that state does not exist until near the end.

---

*Phase A complete. No feature code written. Awaiting approval of this backlog.*
