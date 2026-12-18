---
bump: patch
title: Compare voices waits long enough, retries after a miss, and uses the app's own switch and dropdown arrow
about: Compare voices no longer times out after 12 seconds or replays a failed result, its toggle is the app's own switch, and the voice dropdown's arrow sits inside the field.
---
Owner report (2026-12-18, desktop): all three Compare cards showed "request timeout"; the
dropdown arrow sat on the border; the checkbox was the browser's own.

Timeout: daily-nudge requests run with adaptive thinking, and each voice makes a chooser and a
writer call in turn; the client aborted at 12 s while the function allows 26 s. The limit is now
24 s. The morning strip still shows its plain line at 5 s, so mornings do not wait longer.
Replay: Compare cached its results for the browser session even when cards failed, so switching
off and on showed the same timeouts. Only an all-accepted set is cached now.

Controls: the habit editor's switch becomes the shared `.switch` (index.html shared components;
`habits.css` drops its copy, the editor keeps `ht-switch` as its hook); Compare voices uses it as
`button[role=switch]`. The voice dropdown sits in `.select-field`, which draws an inset chevron
(the native arrow cannot be moved off the border). A missing card says what happened in plain
words, and its class no longer collides with the task list's `.empty` padding.
Payload: decoded shell budget 1244160 → 1245184 bytes for the switch moving into the shell.
Checks: connections-test 14b (new), nudge-test, habit-tasks-test, design-lint, token-parity,
ci-invariants; before/after render of the rows.
