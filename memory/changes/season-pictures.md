---
bump: minor
title: Every five days, a new season picture
about: Your morning opens on a picture for each of Japan's 72 seasons. Tap the season line to read about it.
---

Backlog 2a and 2b. `assets/seasons.js`, `season-data.js` and `seasons.css` load after the main script and
hold the splash picture, the opened Season note and the week line. 63 seasons bring their own poem on
their first day; `_seasonPoem()` and the shared page's edge function read the same data. The frog poem and
Dickinson's "The morns are meeker" moved from `poems.js` (159 → 157) so nothing repeats.

The service worker serves `/assets/seasons/` from the `today-seasons` cache, which holds two pictures and
survives version changes. Without the picture the splash keeps the season's colour; without the files it is
the plain splash. Picture sources and licences: `docs/season-pictures.md`.

New suite `seasons-test`: data, 366 days of agreement between the app and the shared page, splash on
desktop and phone, every fallback, the note, the week line and the offline store.
