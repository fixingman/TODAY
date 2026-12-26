---
bug: A Pomodoro makes task titles break in odd places
status: ✅ Verified
summary: The hidden 🍅 count took width at the end of the title, and Focus narrowed it, so words dropped a line for no visible reason.
---
**Report:** after a Pomodoro, task titles sometimes got strange line breaks.

**Root cause:** `.session-count` sat inline after the title at opacity 0 until hover, so its width still pushed the last word down (26 of 252 measured rows moved a word). Focus also added padding to the title. Habit names carried the same count, never shown at all.

**Fix:** on desktop the count is placed right of the text, in constantly reserved room; the Focus padding is gone; habit names no longer lay out their unused count. Phones are unchanged.

**Verified:** 0 of 294 rows move with a count or in Focus; `focus-test` checks 33 widths.
