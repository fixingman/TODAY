---
bump: patch
title: Remove the spent other-email action from the focused task
about: The other-email button disappears after its lookup, while the previous email stays recoverable.
---
The existing alternative lookup already permits one attempt per visit, but kept
its disabled try-other-email CTA visible after completion, including alongside
the unavailable message. Render that action only before it is used or while its
lookup is pending. Keep looking… disabled during the request and preserve the
existing failure explanation and Undo/show-email recovery. Restoring and hiding
the source cannot revive the spent action. Search scope, request bounds, source
ownership, feedback and draft behavior retain their existing contracts.

Actual-component regressions assert the control is absent after no-result and
failed lookups, after successful replacement followed by rejection, and after
restoring/rejecting the original. Preserve pending/busy, original recovery,
no-extra-request, desktop/320px and axe checks. The no-result assertion fails
against the prior runtime in `.context/fresh-klcwkk/receipt.json`. Fixtures do
not establish why the user's live lookup failed.

Verification: Gmail feedback, Gmail integration and invariants pass (3/3, no
flaky results) in `.context/fresh-4EVgGS/receipt.json`. This is local fictional
browser evidence, not live account or installed-device acceptance.
