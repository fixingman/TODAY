---
bump: patch
title: Stop syncing the two pre-2.19.0 nudge-dismiss fields
about: Internal cleanup: backups no longer carry two fields only very old versions used.
---
Can approved (2026-11-29) after a read-only review of `dropbox.js`: of all legacy branches, only `trello_nudge_dismissed` / `morning_nudge_dismissed` in `_DISMISS_SYNC` were clearly dead (pre-2.19.0 devices, August 2026; the code said "remove once all devices are past 2.19.0"; every device is on v3). Removed both rows; old backups carrying them are ignored. Kept on purpose, because Can's backup still needs them: the `_legacy` keyword/reason formats (3,104 of 3,552 keywords), the single-name fallback, habit dates without events and the legacy-token guard. `dropbox-test` now checks the retired alias is ignored and no longer written; `nudge.js` keeps its one-time local prune of the old keys. Sync.md updated.
