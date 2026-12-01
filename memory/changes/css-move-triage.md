---
bump: none
title: The evening review sheet's styles live in their own file
---
CSS architecture T7, second screen (triage sheet). No visible change.

- 41 sheet rules (overlay, panel and its bar-to-sheet morph, header, rows, badges, finished
  state, countdown, undo) and the reflection prompt shown inside it, with its reduced-motion
  rule, move from `index.html` to `assets/triage.css` (precached). The 8pm bar, its buttons
  and the reason rows the task list reuses stay inline.
- The sheet still opens instantly: `triage.css` warms as soon as the 8pm bar appears. The
  shared loader gains `ready(name)`; if a tap beats the file, the sheet waits for it and
  then opens, and if the file cannot load the sheet stays closed with "Could not open the
  review. Try again." It never opens unstyled.
- `styles-loader-test` proves a failed load keeps the sheet closed, an early tap (file
  delayed 600ms, tapped twice) opens it styled after one request, and the service worker's
  precache requests are no longer counted as page loads.
- css-compare gains a `triage-done` view (decided rows, reasons, summary, undo, reflection
  prompt in each state). 29 views identical vs dev; dropping one moved rule fails it.
- Design lint: triage.css owns the sheet's ids, `.triage-*` (except the bar's shared
  pieces) and the reflection prompt classes.
