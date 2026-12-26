---
bump: patch
title: Compare voices votes reach every device and start fresh (BUG-{compare-votes-per-device}, BUG-{compare-votes-survive-clear})
about: Votes in Compare voices are now kept together across your devices, and start fresh from 26 December.
---
`appMemory.nudgeCompare` had no entry in `_mergeAppMemory`. It now merges through `mergeCompareVotes` in `sync-merge.js`: one row per day, voice and sentence, the later vote wins by a new `at` stamp, one year, cap 400. A vote belongs to its sentence, because each device writes its own three cards; before, a vote on another sentence the same day replaced it.

Votes from before 2026-12-26 are dropped on load and on merge, at the owner's request: they judged voices that have since been rewritten. Votes on the morning note itself (`spokenLines`) are untouched.

**Checks:** `sync-merge-unit-test` (both directions give the same result, later vote wins, start date, clear, one year), `dropbox-test` (the real merge), `memory-panel-test` (clear) and `connections-test` (old votes are gone after opening the app).
