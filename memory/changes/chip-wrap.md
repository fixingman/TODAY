---
bump: patch
title: Due and checklist chips line up with the task name when they wrap (BUG-{chip-wrap-indent})
about: On a phone, a due date that moves to a second line now lines up with the task name.
---
The gap before the chips was a left margin on the chips, which stayed when they wrapped. It now belongs to the link or star before them. Fixes BUG-{chip-wrap-indent}. Test: trello-test measures the gap, the wrapped position, and the same with a star.
