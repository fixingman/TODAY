---
bug: Tapping a HOW DAYS FELT vote again silently cleared it
status: ⏳ Verify
summary: A second tap on the already-chosen landed / not really answer removed the vote, so repeated votes looked like nothing happened.
---
**Report (Can, 2026-11-29):** after BUG-180, the device probe showed no feeling votes saved between Nov 10 and Nov 29 although Can voted several times; a vote made while probing saved normally.

**Cause:** `reflections.js` `feedbackVote()` toggled: `next = choice === row.reaction ? null : choice`. Tapping "not really" (or "landed") on a reading already carrying that answer cleared it, with no visible signal beyond the button losing its pressed state. Repeating a vote, the natural reaction when an insight keeps returning, erased it.

**Fix:** a repeated tap keeps the vote; clearing stays explicit through undo (after "not really") and "clear vote" in feeling feedback. Test in `reflection-feedback-test.mjs`.
