---
bump: none
title: Classify the dev-hours ledger for CI and keep minutes in it
---
v3.17.7 dev CI failed `ci-plan-test`: `memory/dev-hours.json` had no CI classification (`scripts/ci-plan.mjs` now maps it to tooling). The ledger now keeps 4 decimals so rounding to 0.1h cannot drop minutes across many small cuts; About still shows whole hours.
