---
bump: none
title: platform-test says why a side panel did not open or close
---
Dev CI run 51158824571 (v3.26.5) timed out once in `platform-test` while a side panel was opening, and passed on the retry. The wait was already timer-polled, so frame polling was not the cause, and the log could not tell a missed click from an animation that never finished. A timeout now reports the panel, pass, classes, busy state, page visibility, whether frames run, and each animation's state. The limit and pass condition are unchanged. With an animation paused on purpose it names that animation; four parallel local runs passed, so the original cause is still unknown.
