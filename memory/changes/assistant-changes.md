---
bump: minor
title: ChatGPT can mark tasks done, rename them, and move them between Today and Soon
about: With ChatGPT turned on, it can also mark tasks done, rename them, and move them between Today and Soon. You can undo each change, and it can never delete.
---
Second step of the assistant over Dropbox (Backlog 16). New one-line notes: `done:`, `rename: old -> new`, `soon:`, `today:`. A note must match exactly one task by name, otherwise nothing changes and it is set aside. Changes carry the note's own time, so two devices agree and anything the person did later wins. One message with Undo for the whole batch; notes wait during Focus, a drag, a hidden window or another message. TODAY had no rename, so `textAt` and `sync-merge.keepNewestNames` carry a new name across devices, also against a device that still has the old one. Contract: `architecture/Sync.md` § Assistant folder.

**Checks:** `assistant-inbox-test` (six changes on two devices that both see every note, undo on both, a later uncheck, twins, unknown names, habits, Focus), `sync-merge-unit-test`.
