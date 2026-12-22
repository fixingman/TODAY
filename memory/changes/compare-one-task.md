---
bump: patch
title: Compare voices always picks one task for all three voices
about: Compare voices now shows all three voices talking about the same task, so the only difference is how they say it.
---
Before, a list with nothing clear to pick (no deadline, stated choice or shared word) let each voice read the whole list and pick for itself, so the cards could be about different tasks. The choice is now made once for any list (`canSelect` in `nudge.js`). The daily note is unchanged. `nudge-test` covers a plain list and fails on the old code.
