---
bug: Votes did nothing on a note left open past midnight
status: ✅ Verified
summary: Landed / not really on a morning or Sunday line drawn before midnight looked for a line dated the new day, found none, and silently did nothing.
---
**Report (the owner, 2026-12-22, about 00:50):** the landed and missed buttons could not be selected. The backup shows the December 21 note without a vote and nothing saved after midnight, which fits this path; the device itself was not inspected.

**Cause (since v2.86.0):** the vote handlers in About and the task-list strip looked the line up by `_localISO()` at the moment of the tap, not by the date of the line on screen. After midnight there is no line for the new day yet, so `_memoryReactToLine` returned null.

**Fix:** the buttons and reason row carry their line's date, and the strip remembers the day its line belongs to. Closing yesterday's line after midnight no longer counts as dismissing the new day's note.

**Verified:** `nudge-feedback-test` votes and gives a reason after midnight, in both places, at desktop and phone size; it fails on the old code.
