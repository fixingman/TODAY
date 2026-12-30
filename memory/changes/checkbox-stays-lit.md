---
bump: patch
title: Checkboxes no longer stay lit after a tap on a phone (BUG-{box-stays-lit})
about: On a phone, a task or habit you uncheck no longer keeps a green glow around its box.
---
`.task-check:hover` and `.habit-check:hover` had no `hover: hover` guard. A phone keeps the last tapped element in `:hover`, so the green border and tint stayed until the next tap elsewhere; while checked, the fill hid it. Guarded, with the rows of the recording sheet. Fixes BUG-{box-stays-lit}.
