---
bump: patch
title: Focus tells you when a habit task is a step up
about: On days a habit suggestion steps up, Focus says so beside the timer, like "one more than last time".
---
`stepNote` in `habit-task-policy.js` compares today's step with the last completed one and names the difference only when both carry one amount of the same thing. `focus.js` shows it in `.focus-timer-note` and adds it to the Focus announcement. The list is unchanged; nothing new is stored.
