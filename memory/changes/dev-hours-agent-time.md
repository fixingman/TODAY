---
bump: patch
title: About's build time now counts agent-active hours (533h)
about: The "built in" hours in About are now measured from actual working sessions and update with every release.
---
Can (2026-11-29): DEV_HOURS should grow with real work, measured as agent-active time only. New `scripts/dev-hours.mjs` reads local Claude Code and Codex session timestamps on TODAY (15-minute idle split, parallel sessions counted once, no multiplier); `release:cut` adds the time since `memory/dev-hours.json` `through`, rewrites DEV_HOURS and commits the ledger. Calibration: from mid-October, when both logs are complete, earlier manual increases tracked measured time about 1:1 (0.7–1.1). Starting value 533h = 501h (Nov 10) + 32h measured to 2026-11-29. Test in `release-cut-test.mjs`; Housekeeping rule updated.
