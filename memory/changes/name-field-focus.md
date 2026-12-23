---
bump: patch
title: A tap right after typing a name in Connections no longer misses (BUG-{name-field-tap})
about: Tapping elsewhere after typing your name in Connections now works the first time.
---
Fixes BUG-{name-field-tap}. Leaving the name field added the name and then pulled focus back, which could scroll the page under the tap. Only Enter now keeps the cursor in the field.
