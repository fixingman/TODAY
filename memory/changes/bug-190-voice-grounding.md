---
bump: patch
title: "Fix BUG-190: butler/wizard voice no longer shows voiceless orientation card on grounding failure"
about: The app no longer shows an unstyled "You have already given X some recorded focus." line in butler or wizard voice when the AI response fails the grounding check.
---
BUG-190 fix was incomplete. The `voiceActive` gate at the AI-fallback branch blocked `rejected-inferred-evidence` for butler/wizard but not `rejected-grounding`, `empty-response`, or `unreadable-response`. When a task had recorded focus (`canSelect = true`), a grounding failure caused `specificOnly = false`, which allowed the orientation-card pool to include the "You have already given … recorded focus." template — a voiceless plain-text line that ignored the active voice register entirely.

Fix: extended the gate condition from `rejectedDraft && voiceActive` to `(rejectedDraft || missingWording) && voiceActive`, returning the AI failure result directly for any AI output problem when a styled voice is active. The morning stays quiet rather than showing an unstyled fallback.

Test: added nudge-test 8d — seeds focus time on a task (makes the orientation card eligible), sets voice=butler, stubs AI to return grounding-rejected text, and asserts the morning shows no orientation card and audit status is `rejected-grounding`.
