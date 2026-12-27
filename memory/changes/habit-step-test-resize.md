---
bump: none
title: The step-up test opens at its width instead of resizing
---
Dev CI measured the step-up words and the Focus time side by side (66, 260, 260, 297). The same numbers appear locally when hover is off: a `setViewport` after loading resets hover to the machine's real hardware, and dev CI has no mouse, so the desktop-only Focus styles dropped out. `habit-tasks-test` now sets the width before the page loads and asserts the mouse is present. The app was correct; the right edge added in v3.35.2 stays as a safeguard.
