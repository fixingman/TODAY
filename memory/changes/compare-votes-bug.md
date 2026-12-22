---
bug: Compare voices votes never showed as selected
status: ✅ Verified
summary: Landed / missed on the Compare voices cards saved a vote without its note and never lit up.
---
**Report (the owner, 2026-12-22, with a screenshot):** landed and missed could not be selected on the Compare voices cards. The backup holds a Compare vote from that day with an empty note, which confirms the path.

**Cause (since 7bd509ad, 2026-12-12):** the cached comparison moved to a key with the app version, but the vote handler still read the old key with only the date. It found nothing, so it saved an empty note and skipped redrawing the cards. A comparison with one missing voice is never cached, so it would have failed the same way.

**Fix:** the vote uses the cards on screen, not the cache, with the day they were drawn.

**Verified:** `connections-test` clicks the real buttons with all three voices and with one missing; it fails on the old code.
