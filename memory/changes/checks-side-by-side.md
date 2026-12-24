---
bump: none
title: The two slowest wording suites run their checks two at a time
---
`focus-wording-test` (66s → 35s) and `gmail-feedback-test` (34s → 19s) run independent checks two at a time through `runSideBySide` in `scripts/browser-fixture.mjs`. Each check already opened its own browser profile and still does, so nothing is shared between them. Three at a time gained little more. Both suites report the same 27 and 37 checks as before, and now fail if any check did not report.

**Checks:** `browser-fixture-test` proves that checks overlap, never more than two at once, that all of them run, and that one failure fails the suite and stops new checks from starting.
