---
bump: patch
title: Keep nudge feedback consistent across the task list and About (BUG-{nudge-feedback-surfaces})
about: A missed nudge offers optional reasons on the task list, and voting in About dismisses the daily nudge.
---
Task-list misses now save the vote before offering the existing optional reasons.
Choosing a reason or tapping the reading again completes the daily dismissal;
landed still dismisses immediately. Current-day Today votes in About use that
same dismissal without stealing About focus or closing its optional reason row.
The saved sentence is retained and voting never requests a replacement.

Regression coverage exercises real startup and desktop/touch feedback controls,
reason selection and tap-to-close without a reason, About votes, inert closing controls, focus and
same-day reload. Existing nudge cases retain later-tick dismissal and latest
merged-record controls. BUG-155 remains historical evidence of the prior flow.
