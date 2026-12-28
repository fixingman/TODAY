---
bump: minor
title: The 24 Chinese solar terms get a day of their own
about: 24 days a year now open on a Chinese solar term, with its own picture, poem and note. All 72 seasons have a poem now too.
---

Backlog 2a and 2b. Each term sits in `season-data.js` as `term` on the micro-season that starts the same day.
It has that day to itself on the splash, in About, in the empty states and on the shared page; the season follows
the next morning, so those 24 seasons start one day later. The other 48 are unchanged.

`seasonOn()` in `season-data.js` is the one rule for what a day shows; `seasons.js` and `_seasonPoem()` read it and
the shared page's edge function mirrors it. It replaces `seasonMomentForDate()` and its `insights.js` wrapper, which
takes the startup payload down slightly. The offline store holds the picture in view and the next one, term or season.

The nine seasons that still used the daily poem (1, 4, 5, 17, 23, 36, 40, 61, 62) have their own. Picture sources and
licences: `docs/season-pictures.md`. Monet's solstice boat is a CC BY-SA photo and is credited in the note.

`seasons-test` now covers terms: 48 more pictures, 366 days of agreement, term day and the day after on the splash,
About on a term day, the offline store across the change, and a broken `?date=`.
