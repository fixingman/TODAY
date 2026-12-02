---
bump: none
title: Full validation for the master promotion of v3.18.0
---
Can asked to push to master (2026-12-02). Master is at v3.17.6. The first full candidate (3b2fef6d, v3.17.15) passed full CI but was no longer the dev head when it finished (v3.18.0 landed); Can chose to promote dev including v3.18.0. This engineering cut requests `CI-Validation: full` on the dev head (4f4330b5), whose own dev run failed once in `task-actions-test` (undo toast row not rendered; passes locally on that commit).
