---
bump: minor
title: Morning snapshots work in the everyday app, off by default, with a copy in the person's own Dropbox
about: Memory has a new switch, Morning snapshots. Turn it on to keep your list and the morning note for 30 days, on this device and in your own Dropbox. It is off unless you choose it.
---
The Phase 0 capture was limited to the dev site, which holds no real mornings. A per-device switch in Memory → Kept apart replaces the host and flag check. `morning-snapshot.js` copies its store to `/Morning Snapshots{env}/{device}.json` through the existing `dropbox-files` upload helper: debounced, marked pending until it succeeds, retried on reconnect or next load. Clearing snapshots or all memory empties the file. It stays out of the backup. `morning-bench-extract.mjs` reads that folder and merges devices, voted captures first. Tests: `morning-snapshot-unit-test` (off by default, upload retry, clear, races, merge).
