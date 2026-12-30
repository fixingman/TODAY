---
bump: none
title: The sound check watches an untouched page; fresh checks find the shared test browser
---
`sound-test` read the page through Puppeteer, whose code counts as a tap. Chrome 158 can still be preparing the audio output then, and the "tap" started it: one failure on dev CI for v3.45.5. The check now reads without a tap and asserts there was none. In both Chrome versions the untouched page stayed silent in 120 of 120 tries. `workspace-tools` also looks in the shared browser cache that the suites install into.
