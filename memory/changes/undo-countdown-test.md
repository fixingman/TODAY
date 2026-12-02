---
bump: none
title: Undo toast countdown and hover pause are tested; the triage accessibility check waits for the settled sheet
---
- task-actions-test: new check that the undo toast hides after its 5 s countdown, that
  hovering it pauses the countdown and its bar, and that leaving resumes it with the time
  left (page timers 10x faster). Removing the hover pause fails it. The existing delete +
  undo check stays: it covers removing the task, showing the toast and restoring the task.
- accessibility-test: the triage dialog's axe audit waits until the sheet's title, Keep
  all and list have finished fading in. A half-faded button read as low contrast once on
  a loaded machine (passed on retry).
