# Changelog

All notable changes to Life Solution. Format follows Keep a Changelog;
versions follow Semantic Versioning.

## [Unreleased]

### Added
- `CLAUDE.md` — prime directives, definition of done, anti-patterns, storage-key
  contract, build commands and the two historical runtime-only defects.
- `PLAN.md` — the v2.0 phase plan with a checkbox per deliverable.
- `AUDIT.md` — Phase A audit with measured contrast, flash-rate, audio-loudness and
  re-render findings, and a prioritised P0/P1/P2 backlog.
- Version control: repository initialised, current tree committed as the v1.0.0
  baseline.

### Changed
- Rebuilt the Windows installer from the current source
  (`release/Life Solution Setup 1.0.0.exe`, 82 MB). The previously installed copy
  predated this session's fixes.

### Notes
- No application code changed in Phase 0 or Phase A.
- The rebuilt installer still reports version 1.0.0, the same as the copy already
  installed, despite containing different code. Version stamping is Phase K4.

## [1.0.0] — 2026-09-01

First working release: four-stage advisor session (intake, dreams, film, plan),
narrated ~100-second film, printable plan, NSIS Windows installer, SRS Rev. 1.
