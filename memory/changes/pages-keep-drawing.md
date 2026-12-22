---
bump: none
title: Browser tests keep their pages drawing, and a stuck one says why
---
Of the 31 failed runs among 175 since November 26, the latest 14 were read: 5 passed on their retry. `focus-wording-test` read a row too early (fixed December 21) and `nudge-feedback-test` had found a real app bug (fixed December 12, 628bf82e). The other three were freezes: `platform-test`, `sound-test`, `focus-test`.

CI runs one suite at a time per machine, so overload is unlikely. A local probe showed that a page Chrome takes to be out of view gets no frames, and then clicks and animations never finish, which fits all three. The old logs did not record frames, so this is the likely cause, not a proven one. If a freeze returns, its failure now says whether the page was drawing.

All browser suites share `launchBrowser`; see Test-matrix, "Pages keep drawing". No app code, time limit for a wait, or pass condition changed.
