---
bug: A wrapped due chip on a Trello task is indented on a phone
status: ✅ Verified
summary: The gap after the title stayed as a left indent when the chip moved to its own line.
---
Reported from an iPhone. `.task-meta` and its first badge carried 12px of left margin. Verified by `trello-test` at 390px.
