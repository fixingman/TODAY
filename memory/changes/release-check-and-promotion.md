---
bump: none
title: Release notes are checked before the tests; promoting to master writes its own note
---
- `npm run release:check --prefix scripts` (`release:cut -- --check`) reads the notes
  only and reports format problems: a missing body, a bug note with no change note to
  ship it, a `BUG-{slug}` reference with no bug note. `npm run test:changed` and `test:quick` run the same check
  first and stops in a fraction of a second, instead of failing at cut time after the
  full test run (happened twice on 2026-12-02).
- `release:cut -- --full` on the published dev head with no notes writes the
  full-validation promotion note itself (one commit on top of dev), instead of a
  hand-written note and an extra commit. On an unpublished plain cut it re-cuts with
  `CI-Validation: full`; on a cut that already has it, it does nothing.
- `release-cut-test` covers both.
- `reflection-episode-test` found its helper relative to the current folder, so it failed
  under `npm run … --prefix scripts`; it now finds it from its own location.
