---
bump: none
title: CSS safety steps before any further CSS moves
---
Implements T1–T4 of the CSS architecture eng review (2026-11-30, plan `can-dev-design-20261130-css-architecture.md`):
- T1: `design-lint` checks `assets/*.css` with the same colour, motion and token checks as inline styles, reporting `file:line` (`design-lint-css-test` proves a raw colour and a raw motion value in a CSS file fail). The four existing CSS files were already clean.
- T2: `scripts/css-compare.mjs` renders 25 views from a base revision and this checkout (6 screens at rest, capture sheet, phone voice pill, focus on a task and a habit, triage bar and sheet, reduced motion; desktop and phone) and compares computed styles exactly and pixels within 2 levels; settles on network idle and loaded stylesheets, freezes looping animations and the live focus timer, and re-renders a differing view once. Verified identical against dev and against itself, and it flags the v3.17.11 phone voice-pill regression.
- T3: one shared loader `Today.use('styles').load(name)` (util.js) replaces three copies (exploration, memory-view, capture): one promise and one link per file, rejects and forgets on failure so the next call retries. The voice pill never unhides without its styles; a meeting or voice note does not start if they fail (`styles-loader-test`).
- T4: `service-worker-test` fails when any `assets/*.css` is missing from `CACHE_APP_SHELL`.
Housekeeping documents running the comparison before CSS changes.
