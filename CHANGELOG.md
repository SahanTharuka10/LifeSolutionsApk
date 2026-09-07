# Changelog

All notable changes to Life Solution. Format follows Keep a Changelog;
versions follow Semantic Versioning.

## [Unreleased]

### Added
- **Jeni is a person now.** A drawn half-body character (`JeniCharacter.jsx`) who is on
  screen from the first frame of the welcome and stands beside the intake thread. She
  breathes, blinks and sways when nobody is talking to her; the mouth, head and one hand
  move only while audio is genuinely playing, driven by `onSpeechEnd` / `onUtteranceEnd`
  rather than a timer.
- **She speaks from the start**, rather than posting messages. Sixteen fixed lines plus the
  ten question labels are rendered to audio at build time by `tools/build-voice.mjs`
  (en 62 files, si 52 files, 3.9 MB) and resolve through the existing four-route chain;
  anything carrying a name or a number goes to the system voice instead.
- **A scored soundtrack** replacing the single background loop. Five moods — `calm`,
  `building`, `full`, `unease`, `sustained` — each its own ensemble of pads, drone, bell,
  arpeggio and pulse. `setMood()` crossfades between them, so the film never hard-cuts
  from one feeling to the next, and `setIntensity()` opens the filter and fills in the
  arpeggio as the plan is paid for. Silence at zero.
- **More motion in the film**: the sun now crosses the sky as the years pass, tied to
  `yearMark / horizon`; grass sways, a butterfly crosses the garden and a kite flies when
  the household has children. The crash lays skid marks a beat before contact, throws
  windscreen glass with the panels, and leaves smoke hanging afterwards.
- Music behind the conversation on `/chat`, which was silent on a direct load.
- `CLAUDE.md` — prime directives, definition of done, anti-patterns, storage-key
  contract, build commands and the two historical runtime-only defects.
- `PLAN.md` — the v2.0 phase plan with a checkbox per deliverable.
- `AUDIT.md` — Phase A audit with measured contrast, flash-rate, audio-loudness and
  re-render findings, and a prioritised P0/P1/P2 backlog.
- Version control: repository initialised, current tree committed as the v1.0.0
  baseline.

### Fixed
- Jeni's message rows carried `m.from` verbatim as a class, so every line she spoke also
  matched the `.jeni` panel rule and inherited its border, shadow and `height: 100%` —
  a 48px bubble sitting in a 154px card. Rows are now `from-jeni` / `from-client`.
- She greeted and asked for the name in one breath and then asked for it again. The
  greeting and the question are now one line each, and `OPENING.askName` reads as the
  sentence the rendered audio already spoke.
- At the supported minimum of 1024×680 the header brand wrapped onto three lines into the
  stepper, and Jeni was hidden outright by a 1060px breakpoint. The brand no longer
  shrinks, the stepper tightens instead, and she narrows to fit rather than disappearing.
- Grass tufts were drawn at y=214 in a viewBox whose bottom edge is y=146, so they never
  rendered.

### Changed
- Rebuilt the Windows installer from the current source
  (`release/Life Solution Setup 1.0.0.exe`, 82 MB). The previously installed copy
  predated this session's fixes.

### Notes
- Verified by running the film end to end and reading the audio graph: 252 oscillators
  across ~95 seconds, all stop-scheduled, no leak. Frequency capture confirms each mood
  actually plays — `full` on C/F/G (349.23, 392, 523.25), `unease` on the minor second
  (233.08, 311.13), `sustained` on 55/110/164.81 — and that the phases cross-fade.
- The rebuilt installer still reports version 1.0.0, the same as the copy already
  installed, despite containing different code. Version stamping is Phase K4.

## [1.0.0] — 2026-09-01

First working release: four-stage advisor session (intake, dreams, film, plan),
narrated ~100-second film, printable plan, NSIS Windows installer, SRS Rev. 1.

## Premium pass — UI, film and sound

### Design system
- New palette: deep indigo ground, warm brass accent, blue-biased neutrals,
  replacing the generic violet/blue gradients. Every text pair measured
  against WCAG 2.1 AA before shipping.
- Fixed 9 of 9 previously failing contrast pairs. Muted text went from
  3.66:1 to 6.08:1; interactive borders from 1.22:1 to 3.37:1.
- Gold is now an accent, never a button fill under white text (it could
  only reach 3.22:1). Indigo carries the actions at 9.71:1.
- Tinted elevation, refined radii, 44px minimum control height,
  focus-visible rings throughout.
- `prefers-reduced-motion` now honoured app-wide through a single
  `--motion` token; previously it was respected nowhere.

### The film
- Goal cards now clear one by one as the next year opens, so the frame
  stays on the family rather than filling with labels.
- The accident is now a ten-wheel lorry bearing down from the right with
  its headlights leading. The frame cuts at contact; the impact is heard,
  never depicted.
- Warmer grading at the payoff, colder and darker through the accident.
- Vignette, fine grain, glass cards and deeper shadows on the stage.

### Sound
- The crash was measured at 11.1 dB above the music bed, arriving out of
  a hard cut to silence — a jump-scare in a quiet room. It is now 5.4 dB
  over the bed, the music ducks instead of cutting, and an air-horn leads
  the impact so it is anticipated.
- Milestones are a struck bell with fifth and octave rather than a single
  sine beep; the payoff arpeggio now settles onto a held chord.

### Unchanged
- No logic touched: storage contract, schedule structure, needs figures,
  narration script and routing all as they were.

## Narration voice

### Added
- The film is now narrated by a real neural voice (Piper, en_GB Jenny)
  rather than the Windows SAPI voice. 36 lines in each language,
  pre-generated to `public/voice/<lang>/*.mp3` — 2.4 MB total.
- `tools/build-voice.mjs` regenerates the audio from `narration.js`.
  Piper and the 60 MB voice model live in `.voicebuild/`, which is
  git-ignored and never ships. The app makes no network call at runtime.
- Delivery is deliberately unhurried: phonemes stretched 1.22x, 0.55s
  between sentences, and slight noise on duration so it does not sound
  metronomic. 112s of English, 185s of Sinhala.
- Sinhala is read from the phonetic transcription already in the script.
  Far better than the Windows voice, still not a native recording.

### Fixed
- Vite no longer watches `release/`; packaging used to kill the dev
  server with an EBUSY on electron-builder's temp files.

## Dark blue console, welcome scene and Jeni

### Added
- A welcome screen that opens the session: a life that worked, at golden
  hour — house, car, family — held for a beat before the invitation
  appears. Mr./Ms./Ven. is chosen here and carried into the record.
- **Jeni**, an assistant who runs the intake as a conversation. She
  greets by the hour, asks for a name, then walks the same ten questions
  the form used, and closes with one observation drawn from the answers
  the client just gave.
- Jeni sits beside the goal table in Stage 2 and acknowledges each
  choice, cycling through seven reactions so none repeats back to back.
- Every word she says lives in `src/data/jeni.js`, in both languages.

### Changed
- The whole product is now a deep blue console; the film and the money
  are the only bright things on it. All 18 measured pairs pass AA.
- Gold is the accent and the only warm colour on screen.
- The film's picture gains height and the axis loses it.
- The printed plan stays light: print overrides the palette.

### Unchanged
- The questions, their conditions and their validation; the storage
  contract; the needs figures; the narration and the film schedule.
