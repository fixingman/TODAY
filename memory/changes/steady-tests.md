---
bump: none
title: Two checks that failed on slow machines are steady
---
`reflection-feedback-test` opened Memory before its lazily loaded view existed, so Dreams and days stayed folded and a later tap hit nothing (dev CI, v3.45.1 and v3.45.3; reproduced by delaying `memory-view.js`). It now waits for the section. `startup-test` takes the best of three blocking times: 213ms against 200 failed v3.44.1 on a busy runner.
