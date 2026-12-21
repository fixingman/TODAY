---
bump: none
title: Memory visual baseline includes the Morning snapshots row
---
v3.26.0 added a row to Memory → Kept apart. Linux CI measured 1260 changed pixels against the old picture (limit 1000); macOS stayed below it, so the local run passed. The only region that differs is the new row.
