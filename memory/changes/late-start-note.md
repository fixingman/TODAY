---
bump: patch
title: The morning note also comes on a late start
about: Start your day after noon and the morning note still comes, for two hours.
---
The morning note stopped at 12:00, so a day first opened at 12:21 had none, while Noticed still showed. A day first opened between 12:00 and 17:00 now gets its note for two hours from that opening. Before noon nothing changes, and a day opened in the morning still loses the note at 12:00. `_noteWindow()` in `assets/nudge.js` replaces the separate noon checks.

An opening is a visible page or a hand on it, never a hidden app that syncs, and one before 5:00 counts as the evening before. Yesterday's review is kept until that first opening. The note's line carries `openedMin` (the earliest wins in the merge), so a second device opened after lunch does not repeat the morning's note. The writer is told it is the afternoon, and "this morning" in a fixed line becomes "today".
