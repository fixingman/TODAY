---
bump: patch
title: The step-up line always stops before the Focus time
about: In Focus on desktop, the step-up line always leaves room for the timer, even in a narrow window.
---
`.focus-timer-note` had no right edge, so its room depended on the font. It now ends at `--space-20` with an ellipsis. `habit-tasks-test` failed on dev CI (Linux) at 320px after resizing an open Focus; it now sets the width first and reports the measured positions. The cause of that one measurement was not seen locally: 32px of room with four fonts.
