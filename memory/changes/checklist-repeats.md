---
bump: patch
title: A half-done Trello checklist is mentioned once per two weeks, not every time a box is ticked
about: A Trello card with a partly done checklist no longer returns to the morning note each time you tick a box; it comes up at most once every two weeks.
---
The typed checklist observation keyed on the card plus its done/total counts, so every
tick made it a "new" observation and a card that stays half done could return morning
after morning. The key is now the card alone; the existing 14-day heard window applies.
Check in `scripts/fixtures/nudge-evidence-checks.mjs` (fails on the previous key).

Also adds `nudge-test` 3d.4, a messy-morning case: voice selected, a sync changes the
list during the first request, the window wakes, the next request gets a 503. It must
end within 3 attempts with the accepted line on screen; it fails on v3.22.1.
