---
bump: minor
title: A phone looks again for older tasks, and price cards last 3 days
about: On a phone, older tasks can now get a suggestion too, and suggestions with a price are refreshed after 3 days.
---
A phone has no Focus, so a task without a stored answer never got another lookup. `enrichment-feedback.js` `lookAgain` asks quietly for at most 3 open tasks a day, one at a time, and leaves a row that is being dragged alone. Shown cards with a price expire after 3 days instead of 30; hidden cards keep 30 so they stay hidden. Comments in `platform.js` and `index.html` were shortened to stay inside the startup size limit. Tests: `ready-card-test` (3 a day, no overlap, dragged row untouched, nothing opens, computer unchanged), `task-enrich-test` (price life).
