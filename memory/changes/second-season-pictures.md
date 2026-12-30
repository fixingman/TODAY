---
bump: minor
title: Many seasons change their picture partway through
about: 39 of the 72 seasons now have a second picture, which takes over from the season's fourth day.
---
**Added** `later` in `season-data.js`: a second picture (`NNb-wide.webp`, `NNb-tall.webp`) with its own deep colour, optional fade and credit. `seasonOn()` returns it from the season's fourth day, counting a solar term's day; note, poem and name stay. `seasons.js` `datesOf()` now compares season instead of picture, so the note still gives the whole season's dates. `poem.js` mirrors the rule for chat previews, with 39 new files in `assets/share/`. Offline storage is unchanged: the picture in view and the next.

Sources and licences are in `docs/season-pictures.md`. Tests: `seasons-test.mjs` checks the change of day (after a term, in a leap February, in the south, and for a season without a second picture), the files and previews, agreement between app and shared page on all 366 days, and the splash and About on a later day.

`ci-plan.mjs` knows the `NNb` picture and preview names. `drag-test.mjs` waits up to 3 s for the ghost row to leave instead of a fixed 50 ms past its animation, which a busy machine could miss; a stuck ghost still fails.
