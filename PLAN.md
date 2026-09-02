# PLAN.md — Life Solution v1.0.0 → v2.0

Working state across sessions. Tick a box only when it meets the Definition of Done in
`CLAUDE.md`. Phases run in order; each ends with a report and a go-ahead before the next.

**Status:** Phase 0 complete. Awaiting approval of the Phase A backlog.

---

## Phase 0 — Memory and plan *(no feature code)*

- [x] 0.1 Read the codebase in the prescribed order
- [x] 0.2 `CLAUDE.md` — directives, DoD, anti-patterns, storage contract, commands, historical defects
- [x] 0.3 `PLAN.md` — this file
- [ ] 0.4 **Blocked on you:** repo is not under version control (see report)

## Phase A — Audit *(no feature code)*

- [ ] A1 Architecture drift vs SRS §6, with file:line
- [ ] A2 Component health; concrete split for `Characters.jsx` (753) and `DreamJourney.jsx` (638)
- [ ] A3 Every hard-coded user-visible string, file:line
- [ ] A4 Every magic number outside RUNTIME / tokens / data
- [ ] A5 Timer and effect hygiene in the film
- [ ] A6 Re-render analysis during playback
- [ ] A7 Accessibility audit vs WCAG 2.1 AA, contrast **measured**
- [ ] A8 Photosensitivity — flash frequency and luminance delta vs the three-flash threshold
- [ ] A9 Audio safety — peak loudness and dynamic range per SFX
- [ ] A10 `localStorage` failure modes; schema versioning (expected **P0**)
- [ ] A11 Security findings with file:line
- [ ] A12 **Domain correctness** — independent review before reconciling with yours
- [ ] A13 Prioritised backlog P0/P1/P2 with estimates, phase and risk
- [ ] `AUDIT.md` delivered → **your approval gate**

## Phase B — Domain correctness *(highest value)*

- [ ] B1 Extend intake: existing cover · debts · savings/assets · spouse income · dependency years · health boolean
- [ ] B2 `utils/needs.js` — DIME and Human Life Value, pure, unit-tested, intermediates exposed
- [ ] B3 Cover gap = need − existing cover − liquid assets; **adequately-covered client is told so**
- [ ] B4 Show-the-working block, every term sourced and advisor-editable
- [ ] B5 Assumptions register as data + rendered appendix
- [ ] B6 Rate-table integrity; `PRODUCTION_RATES` build-time check
- [ ] B7 Sanity guards (warn, never block)
- [ ] `NEEDS-MODEL.md` · `ASSUMPTIONS.md`

## Phase C — Design system

- [ ] C1 `styles/tokens.css` — semantic colour, 3 themes, type scale, Sinhala metrics, spacing, motion scale, density
- [ ] C2 Primitives (Button, Field, CurrencyInput, ChoiceCard, Modal, ErrorBoundary, …)
- [ ] C3 Universal rules — 48×48 targets, focus-visible, no Sinhala truncation
- [ ] C4 `/styleguide` dev route — every primitive × state × language × theme × viewport
- [ ] C5 `DESIGN.md`

## Phase D — Screens rebuilt on the system *(one screen per commit)*

- [ ] D1 Shell: stage rail · **handover mode** · presenter mode · privacy blur · session timer · shortcuts · ErrorBoundary
- [ ] D2 `/login` — offline badge, caps-lock warning, rate limiting
- [ ] D3 `/survey` — group rail, ChoiceCards, currency helper, **consent step**, **sensitivity check**, draft restore
- [ ] D4 `/dreams` — live timeline strip, inflation view, goal priority, sticky summary
- [ ] D5 `/journey` → Phase E
- [ ] D6 `/report` — needs analysis, product comparison, affordability, what-if slider, advisor notes, PDF export
- [ ] D7 `/problems` — sourced figures, objection-handling set
- [ ] D8 `/admin` — record browser, privacy panel, encrypted backup/restore, local stats

## Phase E — The film

- [ ] E1 Split `DreamJourney.jsx`; `useFilmSchedule` pure and testable; one timer registry
- [ ] E2 Transport controls — pause/resume, scrub, speed, shortcuts, **advisor cue track**
- [ ] E3 Scene quality — **household ages**, phase backdrops, parallax, per-goal landings, restrained accident, **wireframe outlines on reversal**
- [ ] E4 Timeline — collision handling, "you are here", sub-900px fixed properly
- [ ] E5 Audio — scored motifs, crossfades, loudness normalisation, no node leaks over 20 replays
- [ ] E6 Captions as the **primary** channel, `aria-live`
- [ ] E7 Dev debug panel (dev builds only)

## Phase F — The script

- [ ] F1 `SCRIPT.md` beat sheet first
- [ ] F2 Rewrite all 36 lines, Sinhala first; RUNTIME fitted to measured TTS duration
- [ ] F3 Rewrite the ten narratives; unsourced figures removed or labelled
- [ ] F4 Scoring table + test proving no profile scores zero on all ten
- [ ] F5 Third simplified variant for low-literacy clients

## Phase G — Localisation depth

- [ ] G1 **Lakh/crore formatting** everywhere, unit-tested at boundaries
- [ ] G2 Sinhala number words for narration
- [ ] G3 Locale dates and Sinhala month names
- [ ] G4 i18n module, typed keys, build fails on a missing Sinhala value, real pluralisation
- [ ] G5 Tamil-ready architecture, font vendored, shipped behind a flag
- [ ] G6 Longest-string test on every screen in every language

## Phase H — Security, privacy, compliance

- [ ] H1 Credential verification out of the renderer (scrypt/argon2 in main)
- [ ] H2 Encrypt records with `safeStorage`; migrate; refuse PII if unavailable
- [ ] H3 Schema version + migration; quarantine unknown versions
- [ ] H4 Retention — 12 months or 300 records
- [ ] H5 First-run admin password change; rate limiting
- [ ] H6 Electron hardening + audit output pasted into the report
- [ ] H7 `npm audit` + licence check
- [ ] H8 `PRIVACY.md` (PDPA wording flagged ASSUMPTION where unverified)
- [ ] H9 In-app statement of what the app does **not** do

## Phase I — Reliability and performance

- [ ] I1 Performance budget enforced in CI; profile at 4× CPU throttle
- [ ] I2 Soak test — 20 consecutive sessions, no growth in heap / DOM / timers / audio nodes
- [ ] I3 Crash recovery verified by killing the process mid-intake and mid-film
- [ ] I4 Local rotating diagnostics log, no PII, bounded
- [ ] I5 Startup breakdown; lazy-load film and styleguide
- [ ] I6 No audio device · TTS disabled · storage full/disabled · 125%/150% scaling

## Phase J — Tests and QA

- [ ] J1 Vitest units — schedule, needs model, cover gap, premium banding, scoring, conditionals, lakh, migrations
- [ ] J2 Property-based tests on the schedule
- [ ] J3 Mount-every-route smoke test that **fails on any console error**
- [ ] J4 ESLint rule forbidding imports shadowing global constructors
- [ ] J5 Playwright happy path asserting beat order from the DOM
- [ ] J6 12-persona matrix with golden-file plan output
- [ ] J7 `QA.md` manual checklist
- [ ] J8 Wired into `npm test`, documented

## Phase K — Packaging and operations

- [ ] K1 Icon at all sizes, SVG rasterised at build
- [ ] K2 Per-user NSIS install, no admin rights, clean uninstall
- [ ] K3 Code signing wired and documented
- [ ] K4 SemVer; version + build date in About and in the printed footer
- [ ] K5 Offline update path; tested upgrade from v1.0.0 with 50 records
- [ ] K6 `RUNBOOK.md` written for an advisor

## Phase L — Documentation and SRS Rev. 2

- [ ] L1 SRS Rev. 2 — close 5 gaps, add new requirements, traceability matrix, risk register, film state diagram
- [ ] L2 Full doc set current
- [ ] L3 `TRAINING.md`

---

## Acceptance criteria — checked by you at the end

1. [ ] Lint · build · tests green; soak test flat over 20 sessions
2. [ ] Zero console errors/warnings on every route × language × theme
3. [ ] Full session, no dead end, at 1024×680 and 1920×1080, at 125% and 150% scaling
4. [ ] Language switches anywhere with zero state loss
5. [ ] Film pauses, resumes, scrubs, replays, mutes; nothing leaked after mid-play navigation
6. [ ] Aeroplane mode: everything works
7. [ ] No hard-coded user-visible string; build fails on a missing Sinhala key
8. [ ] Credentials and records unreadable from the package and from storage inspection — demonstrated
9. [ ] Every monetary figure disclaimed on screen and in print
10. [ ] An adequately-covered client is told so
11. [ ] Accident passes the flash threshold; respects sensitivity flag and reduced-motion
12. [ ] Bundle < 500 kB pre-compression, excluding voice files
13. [ ] Upgrade from v1.0.0 with 50 records preserves and migrates all of them
14. [ ] Every SRS Rev. 2 requirement traces to a file and a test
