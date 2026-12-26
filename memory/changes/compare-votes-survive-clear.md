---
bug: Clearing Memory kept Compare voices votes
status: ✅ Verified
summary: “Clear all memory” left the Compare voices votes and their sentences in place.
---
**Cause:** the clear action resets each record by name and `nudgeCompare` was missing.

**Fix:** it is cleared with the rest, and the clear time removes earlier votes on other devices.

**Verified:** `memory-panel-test` and `sync-merge-unit-test`.
