---
bump: patch
title: A late retried note reaches the screen, and a Trello card's stamped due time is not read as an appointment (BUG-{nudge-late-retry-kept-default})
about: When the first try fails, the retried morning note now replaces the plain line, and a Trello card with an odd due time like 21:07 is called "due today" instead of an appointment.
---
BUG-{nudge-late-retry-kept-default}: background retries that answer after the 5 s wait
now replace an untouched default (`onLate`), completing BUG-193.

Trello due times: the voice comparison on 2026-12-14 built all three lines on a card
"due tonight at 21:07". TODAY never writes due dates; Trello's picker can stamp the time
the date was set. A card due time now counts only when its minute is a multiple of 5;
otherwise the card is "due today" (or tomorrow) with no clock, and it is not treated as
passed until the day ends. Checks in `nudge-evidence-checks.mjs`.
