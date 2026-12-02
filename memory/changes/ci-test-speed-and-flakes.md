---
bump: none
title: Two flaky tests wait for the real outcome; nudge test faster; optional parallel local runs
---
- splash-test: the DAY fade is checked on the animation's own clock (wait until it is a
  fifth in, then for both fades to finish) instead of fixed 270 ms / 480 ms marks, which
  failed on a slow CI runner (dev run 46667552391). A fade that does nothing still fails.
- task-actions-test: delete + undo waits for the toast and the removed row (up to 3 s)
  instead of a fixed row-exit time, which failed twice on v3.18.0 dev CI.
- nudge-test: the two AI wait-cap tests run page timers 10x faster with the same order
  and proportions (47 s → 40 s). A wrong cap (1 s instead of 5 s) still fails.
- test-all: `--jobs n` / `npm run test:quick` run suites side by side; timing suites run
  alone afterwards. Default stays one at a time: 4 jobs halved a full run (591 s → 291 s)
  but on a busy machine each of four runs flaked a different timing suite. CI unchanged.
