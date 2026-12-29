---
bump: none
title: Tests wait for About's panel
---

Dev CI for v3.40.1 failed in `nudge-delivery-test` and `nudge-test`. About's panel now loads just after startup, but tests
opened About and read it at once, which a slower machine lost. The shared readiness check and the suites with their own
fixtures now wait for `about-panel`. The midnight case waits for its two requests instead of a fixed 20 ms. No app change.

`seasons-test`: a blocked picture could come from the memory of a browser that had already loaded it, so those pages now
have their own browser. `pool-wording-test`: two cases that hold back a file now bypass the service worker, which could serve it.
