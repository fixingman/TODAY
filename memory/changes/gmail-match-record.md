---
bump: patch
title: Email matches remember whether they helped
about: When you reject an email match, TODAY now remembers it with your backup.
---

Requested by the owner on 2026-12-25; it amends the October decision that kept email feedback on the
device. `appMemory.mailMatches` keeps one row per task: the task's words and whether its email match was
seen, used (opened in mail or drafted from) or rejected. It is saved with the backup, so wrong matches
can be studied. The email, sender, thread and draft wording choices still stay on the device, and
nothing here is sent to a model. Rows merge by latest change, a used match is never lost, rows expire
after one year (cap 400; the owner's choice, so learning has enough to work with), and clearing Memory removes them on every device.
Tests: `gmail-feedback-test`, `sync-merge-unit-test`, `memory-panel-test`.
