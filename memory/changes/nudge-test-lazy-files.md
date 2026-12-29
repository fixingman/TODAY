---
bump: none
title: The nudge test loads the lazy writer files before it starts timing
---
`nudge-test` waited a fixed 30–60 ms for the first morning request, which now loads `nudge-evidence.js`, `nudge-voices.js` and `morning-subjects.js` first. On a slow CI machine they arrived later and v3.41.0 failed twice in two different cases. The fixture loads the three files before any scenario, and the length-repair and rollover cases wait for the request or result itself. With the files delayed by 120 ms the old test fails and this one passes. No app code changed.
