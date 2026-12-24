---
bump: none
title: Local suites run four at a time
---
`npm run test:changed` runs four suites at a time, slowest first, instead of one after another; `test:quick` is now the same command. Only `startup-test` and `sound-test` still run alone, at the end: they limit how many milliseconds the app may block, and `startup-test` read 203ms against its 200ms limit in a fourth run. The nine that used to run alone no longer do. A trial of three full runs on a busy machine (219 suite runs) had no failure and took 277–285s, against about 880s one at a time. The random failures recorded on 2 December did not return. A suite may take 180s instead of 120s when it shares the machine. CI still runs one suite at a time on each of its machines.

**Checks:** `ci-tooling-test` proves that suites overlap, that a known slow one starts first, that a speed-limit suite waits for the rest and that the report keeps suite order.
