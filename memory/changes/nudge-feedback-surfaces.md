---
bug: Nudge feedback differs between the task list and About
status: ⏳ Verify
summary: Task-list misses hide the optional reasons; Today votes in About leave the daily strip visible.
---
Reported November 29, 2026. The task-list handler dismissed after either vote,
so its optional reason row could not be used. This followed the earlier BUG-155
contract; Can now explicitly wants reasons where the miss is entered. Separately,
the shared reaction event only refreshed the strip's pressed states, so voting
on Today's reading in About did not dismiss the task-list nudge.

The strip now saves a miss immediately and offers the four existing private
reasons. Choosing one or tapping the reading again dismisses it. Closing without
a reason retains the saved miss. No additional button is added. Landed still
dismisses immediately. About's current-day morning vote uses the same daily
dismissal path while keeping its own reason controls available. Other surfaces
and dates do not dismiss today's strip. The accepted sentence, feedback storage,
reason privacy, model inputs and sync engine retain their existing contracts.

The new actual-startup task-list regression fails on the unchanged runtime at
its visible-reasons assertion (`.context/fresh-GUYouj/receipt.json`). The repair
passes nudge-feedback, nudge, About, design, component contracts and invariants
in `.context/fresh-etl3Fl/receipt.json` (6/6, no flaky results). An intermediate
About automation failure remains in `.context/fresh-ahFwr5/receipt.json`: the
driver clicked while the block was entering. It now waits for the actual block
and reaction animations before clicking, without expanding deadlines.

The updated desktop/touch-input browser cases, nudge delivery, private feedback
and invariants pass in `.context/fresh-jWepv0/receipt.json`. That wider run is
failed overall: its 320px pool-wording case still expected a miss to dismiss
immediately. That case now explicitly skips the optional reason while retaining
its independent wording/vote assertions. The rerun passes (2/2, no flaky
results) in `.context/fresh-Cu5A1U/receipt.json`. This is a local repair, not deployed or installed-device acceptance.


**November 29 correction before publication:** the first local implementation
added a skip button on the assistant’s initiative. Can rejected that inconsistent
control. It is removed from the runtime and styles; the existing tap-to-close
gesture completes dismissal after a miss, without requiring a reason. Updated
desktop/touch regressions assert exactly the four existing reason buttons,
reason selection and closing without a reason. They reject the earlier local
version in `.context/fresh-6ujpMN/receipt.json`. The preceding green receipts
cover that superseded local candidate. The corrected flow passes all six scoped
checks (feedback, nudge, pool wording at 320px, design, component contracts and
invariants; no flaky results) in `.context/fresh-kHutX0/receipt.json`. Publication and installed-device acceptance remain separate from these local
checks.
