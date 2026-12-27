---
bug: Ticking off a task left its email and web card open
status: ✅ Verified
summary: On a phone, checking a task while its ready card was open marked it done but left the card under it.
---
**Cause:** checking a task updates its row in place, and the card only closed on a full redraw.

**Fix:** `toggleDone` closes the task's card.

**Verified:** `ready-card-test` checks a task on the phone with its card open; it failed before the fix.
