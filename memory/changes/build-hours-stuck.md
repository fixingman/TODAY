---
bug: The build hours in About stopped going up
status: ✅ Verified
summary: Release cuts added 0h once a session log passed 512 MB, and skipped that time for good.
---
**Report:** v3.44.2 was cut with "could not read local session logs … adding 0h"; About stayed at 613h.

**Cause:** `dev-hours.mjs` read each log into one string, and Node's longest string is 512 MB; one session log had reached 555 MB. The cut then still moved `through` forward, so the unread time was lost.

**Fix:** logs are read in 16 MB pieces, and logs not written since `through` are skipped. A cut that can't read the logs leaves `through` where it was. The ledger's `through` went back to the last good reading (2026-12-29 12:02 UTC), so the lost time is counted.

**Verified:** `release-cut-test` (unread stretch kept; lines and letters split at any point), and a measurement over the real 555 MB log.
