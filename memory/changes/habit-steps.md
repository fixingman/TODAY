---
bump: minor
title: Daily habit suggestions step up as you keep them
about: Habit suggestions now grow with you. Do three of the last four and the next can be a small step up; miss one and it holds steady.
---
**Why:** the owner said suggestions never got more challenging. 1 of 77 was a step up.

`signals()` in `habit-task-policy.js` steps up after three of the last four suggestions, with two days between steps and on busy days only for a habit that holds on them. `level`, the last completed step, is derived from saved occurrences and sent to the writer; ordinary days hold it. A missed or "too hard" step holds for a week. Doses, dieting and healing are never stepped up, and a step past a limit in the note is rejected (`overLimit`). "Did it my way" no longer counts as the suggestion having worked. Design: `docs/habit-suggestion-progression.md`.

BUG-{habit-limit-read-as-cut-down} ships with it.
