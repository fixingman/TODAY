---
bug: HOW DAYS FELT shows the same insight for weeks despite "not really" votes
status: ⏳ Verify
summary: A "not really" hid a feeling comparison only until one new evening on each side, so the same insight returned within days; no number of votes retired it.
---
**Report (Can, 2026-11-28):** HOW DAYS FELT has shown the same item for weeks although he voted on it several times.

**Evidence (backup, counts only):** 26 reflections Oct 28–Nov 26; 3 feedback records (landed Nov 4 on feeling-vs-focus; not really Nov 10 and one cleared vote on feeling-vs-revive); nothing saved after Nov 10. A local simulation on the backup shows feeling-vs-revive is again the only qualifying comparison and is shown; a "not really" tap saves locally. Why later votes are missing from the backup is not yet known (device/sync); a read-only console probe (counts only) was prepared.

**Cause:** `feedback-policy.js` `suppressed()` lifted a "not really" hold as soon as one new evening fell on each side of the comparison; with near-daily reflections the same claim returned in a day or two with fresh wording, and repeated votes never retired it.

**Fix:** a "not really" now holds the comparison until 4 new evenings on each side, or 14 days with at least one new evening each side; two "not really" votes on the same comparison retire it while the votes are kept (30 days); a later "landed" or a cleared vote lifts the hold. When nothing else qualifies, HOW DAYS FELT stays quiet. Tests in `feedback-policy-unit-test.mjs`.
