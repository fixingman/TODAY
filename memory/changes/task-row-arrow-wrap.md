---
bump: patch
title: Task rows keep their email and web arrows with the last word and use the full width outside focus
about: Task titles use the full row width again, and the email or web arrow no longer drops onto a line of its own.
---
On desktop the task text reserved 32 px on the right for the focus-mode copy button on
every row, though only the focused row shows it. With the About panel open, a title
plus its TODAY tag wrapped early and the email arrow (↩) fell onto its own line with
space to spare (Can, 2026-12-10, PWA).

- The 32 px are reserved only on the focused row in focus mode (`.focusing .task.focused
  .task-text`). Phones already had no reservation; the × keeps its space there because
  it is always visible.
- `_attachRowIndicator` (util.js) places the email (↩) and web (↗) arrows in a
  non-breaking `.task-end` group with the title's last word, so a wrap moves them
  together. Used by gmail.js and task-enrich.js.
- Measured at the PWA width with About open: the reported title now fits on one line
  (was two); on a 390 px phone the arrow stays beside the last word.
- gmail-test: the arrow and last word share a line when only the arrow would overflow;
  the phone tap-target check undoes the grouping before swapping titles.
