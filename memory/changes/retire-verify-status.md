---
bump: none
title: Retire the waiting-to-be-checked bug status; archive BUG-091, 105, 117, 145; the morning bench judges see the app's own evidence
---
A shipped fix is now ✅ Verified by its regression test. `release-cut.mjs` no longer accepts the hourglass status, and `ci-invariants` rejects it in Bugs.md. BUG-091/105/117 (gmail-test) and BUG-145 (exploration-test) pass on dev v3.25.0 and move to the archive; real-use behaviour is not separately confirmed.

Morning bench: the truth judge now receives the messages the app sent its writer, so app-derived facts are no longer marked false for missing evidence. The restating judge also sees the last seven morning notes. Model inputs are used for judging only and never written to reports.
