---
bug: Compare voices votes stayed on one device
status: ✅ Verified
summary: A Compare voices vote never reached other devices, and the backup held only the votes of whichever device saved last.
---
**Cause:** `_mergeAppMemory` is written field by field and `nudgeCompare` was never added, so a device neither received other votes nor kept them in the backup it wrote.

**Fix:** votes merge by day, voice and sentence; the later vote wins.

**Verified:** `sync-merge-unit-test` and `dropbox-test`.
