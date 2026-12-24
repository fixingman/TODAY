---
bump: none
title: Two sessions' local checks take turns
---
On 24 December two sessions ran `test:changed` at the same time. With four suites each, both took about twice as long (470s and 500s) and both failed on `nudge-test`. A side-by-side run now takes a turn for the whole computer (`~/.cache/today-suites.lock`); a second one says whose run it is waiting for and starts when that ends. A lock left by a stopped run is ignored. CI and single suites run by hand are not affected.

**Checks:** `ci-tooling-test` starts a second run while another holds the turn, sees it wait, then stops the holder and sees it finish.
