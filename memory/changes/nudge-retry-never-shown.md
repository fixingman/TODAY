---
bug: A morning note written on a retry was saved but never shown
status: ⏳ Verify
summary: Background retries could not draw, so the default line stayed on screen while the real note sat in storage.
---
Found while checking the BUG-192 test against a voiced line. A retry runs as a
background check (`checkDayNudge(true, true)`, `canShow=false`). When it accepted a line,
the race had not yet settled for that attempt, so it called `onShow`, which returned on
`!canShow`; `_showNudge` also refused. The line was cached and recorded, but the default
line stayed until the next foreground check. The BUG-192 test had passed only because the
accepted text and the deadline fallback happened to be the same sentence.

Fix: a retry's accepted line replaces an untouched default with the existing fade
(`retry-swapped`); a touched or dismissed note is left alone. Test: `nudge-test` 3d.3
fails without the swap.
