---
bump: none
title: A frozen sound test stops after 15 seconds and names the step
---
`sound-test` froze once in dev CI (run 50930906552, 2026-12-22) and was cut off at the 2-minute suite limit with nothing in the log to show where; the retry passed. Each browser call now has a 15-second limit, and every run prints how long each step took. The slowest step took 1.4 s on a Mac, also with six copies at once. Lower the limit once CI logs show normal times there. A page frozen on purpose failed after 17 s with the right step named.
