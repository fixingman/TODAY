---
bump: none
title: Full validation for the master promotion of v3.17.6
---
Can asked to push to master (2026-11-29). `release:preflight` found no reusable full proof for the dev head (32a9f0c1), so this engineering cut requests `CI-Validation: full` on identical application code before the exact-SHA fast-forward.
