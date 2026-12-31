---
bump: patch
title: An assistant cannot overwrite a note it has not read, tick a habit through its daily task, or mistake a quiet list for a broken one
about: Your assistant can no longer replace a note you changed since it last read it, or tick a habit.
---
Three gaps the assistant found by reading the code. **Notes:** the list shows each note with a code that changes with every edit; replacing or removing a note needs the current code (`note: #id ~code -> words`), otherwise it is refused with the reason and the words stay. Before, a later file won even when written without seeing the person's edit. **Habits:** a habit's daily task is marked read-only and every command on it is refused, because finishing it ticked the habit while the instructions said habits cannot be changed. **Freshness:** the list's first line now has `checked` and `last changed`, and it is written at least once a day TODAY is open. Tests: `assistant-inbox-test`.
