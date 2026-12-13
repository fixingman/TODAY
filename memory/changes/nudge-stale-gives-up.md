---
bug: Morning note gave up for the day when the list changed during the AI request
status: ⏳ Verify
summary: A sync or edit landing mid-request made the answer stale; the stale result was terminal, so the default line stayed all day.
---
Reported 2026-12-13 01:43 with the device audit `attempt started, attempt started,
task stale-request, attempt stale-request, display default`; the console showed a
Dropbox restore and a network change at the same time. The chooser checks that the
list it chose from still matches; a sync landing during the request changes it, the
answer is correctly discarded as `stale-request`, but that status was
`retryable:false` and the state terminal, so no further attempt ran.

Fix: a stale answer schedules a retry 3 s later from the current list, within the
existing 3-attempt budget (both the result path and the pool-currency path).
Test: `nudge-test` 3d.3 adds a task during the first request; it requires a second
attempt that is accepted. On the previous code it stops at one attempt, `stale-request`.
