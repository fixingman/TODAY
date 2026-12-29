---
bump: patch
title: Daily habit tasks may be a full sentence (BUG-{habit-task-too-long})
about: Daily habit tasks can be a little longer, and fall back to the default less often.
---
`habit-tasks.js` asks for at most 100 characters instead of 70 and accepts up to 160. A longer answer is refused instead of being cut, for fresh tasks and for prepared sets. Tests: `habit-tasks-test`.
