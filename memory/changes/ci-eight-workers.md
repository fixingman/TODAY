---
bump: none
title: CI spreads the suites over eight machines instead of five
---
Full dev runs had grown to 4.0–4.3 minutes. `ci-shards.mjs` now plans up to eight functional workers, one per ten suites, with weights refreshed from four December 22–24 runs. The projection is about 2.8 minutes; a held-out run replays at 93–107 seconds per worker. Every suite still runs exactly once, and the merge, evidence and performance gates are unchanged. `ci-tooling-test` expects four workers for its 36-suite fixture. Details: `docs/ci-release-evidence.md`.
