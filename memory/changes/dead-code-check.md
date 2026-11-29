---
bump: patch
title: Remove six unused functions and fail CI on new dead code
about: Internal cleanup: removed code nothing used anymore.
---
Can (2026-11-29). New `scripts/dead-code-test.mjs` (tooling group) fails when an app function in `assets/` or `index.html` is called by nothing in the app, or only by tests; a reviewed ALLOWED list holds exceptions (empty). First run removed: `continueTicking` (focus.js), `_getTriageHistory` (triage.js), `_kwCount` (util.js), `_suggestionStableBucket`, and the test-only wrappers `_suggestionOutcomeStats` / `_suggestionPerformanceContext` (insights.js); `suggestion-outcomes-test` now calls `suggestion-policy` directly. Verified the check fails on the previous code with exactly these six.
