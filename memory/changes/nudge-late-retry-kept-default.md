---
bug: A retried morning note that answered after the 5 s wait still left the default on screen
status: ⏳ Verify
summary: BUG-193 covered only a retry answering inside the wait; real retries answer late and were kept as the default.
---
Found by replaying the morning with the owner's real list (backup loaded into a local
browser, every outside request blocked, real Claude answers through the CLI login).
Master and dev both ended `attempt:accepted` → `display:late-kept`: the line was saved,
the plain sentence stayed. A retry runs as a background check and makes two model calls
(about 18 s), so it always settles after the 5 s wait and goes through `onLate`, which
required `canShow` (false for background checks) and the 20 s swap window. BUG-193 fixed
only `onShow`, the path a retry takes when it beats the wait; its test answered instantly.

Fix: in `onLate`, a background retry replaces an untouched, undismissed default before
noon whenever it arrives (`retry-swapped`); the 20 s window still guards a first answer.
Test: `nudge-test` 3d.5 (503, then a retry answering after the wait) failed with
`late-kept` before the fix and passes after. Real-list replay: see the change note.
