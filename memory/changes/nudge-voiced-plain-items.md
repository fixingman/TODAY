---
bump: patch
title: Voiced lines about waiting tasks keep to the facts, and a retried note reaches the screen (BUG-{nudge-retry-never-shown})
about: Morning notes about a waiting task now say only what is known (days on the list, last focus session) in every voice, and a note written on a retry now replaces the default line.
---
From live trials on the owner's real list (2026-12-13): Butler wrote "two days'
progress" because the item said "last worked on"; `lastActive` only moves on a focus
session, so it now reads "Last focus session N days ago; progress unknown", and progress
words are rejected. Wizard and Butler write numbers as words, which a digits-only check
rejected; numbers in words are now checked against the facts. A two-word task can be named
by its main noun ("the decoration"). The verdict moved to `listedAllows` with checks in
`nudge-evidence-checks.mjs`; the writer aims under 20 words. Final real-list trial: all
three voices accepted. Also BUG-{nudge-retry-never-shown}.
