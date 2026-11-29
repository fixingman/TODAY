---
bump: none
title: Verify nudge feedback interrupted before an optional reason
---
Extend the actual-startup desktop/touch nudge feedback cases with a real reload
after not really, while reasons are still open and before dismissal. Assert the
saved miss and accepted sentence survive without an invented reason, dismissal
or replacement request. Reopen through the reading without voting again, verify
the selected vote and four usable choices, then exercise both reason submission
and tap-to-close without a reason. Preserve the existing uninterrupted cases
and post-dismissal reload checks. No runtime or UI changes.

Verification: `.context/fresh-dwYnBw/receipt.json` passes nudge-feedback and
invariants (2/2, no flaky results). Four additional actual-reload paths cover
desktop/touch and reason selection/closing without a reason. Earlier receipts
`.context/fresh-tSQCtw/receipt.json` and `.context/fresh-Z7f5L7/receipt.json`
preserve the failure at reason submission after successful vote restoration:
the driver clicked before cached startup entrance settled. Pointer actions now
wait for visibility, non-inert ancestors, completed ancestor animations and a
reachable hit target; completion asserts the handler's persisted outcome.
Deadlines are unchanged. These fictional browser checks do not establish
installed-device acceptance.
