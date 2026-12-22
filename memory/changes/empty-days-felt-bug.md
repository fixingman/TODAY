---
bug: HOW DAYS FELT showed a title with nothing under it
status: ✅ Verified
summary: With no insight to show but an earlier vote on file, Memory drew the section title over an empty section.
---
**Report (the owner, 2026-12-22):** HOW DAYS FELT is still empty.

**Evidence (backup, counts only):** 21 evenings, 20 of them with task outcomes. No comparison qualifies: two have enough evenings, but their biggest differences are 25% and 29% against the 30% rule; two lack evenings on one side. One "not really" vote from November 29 remains.

**Cause (since v2.101.0):** `reflections.js` kept the section whenever earlier feedback existed, even without an insight.

**Fix:** the section is hidden until there is an insight. Earlier feedback stays reachable in the Memory footer.

**Verified:** `reflection-feedback-test` checks that no title shows and the feedback sits in the footer; it fails on the old code.
