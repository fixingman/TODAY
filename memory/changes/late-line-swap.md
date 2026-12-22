---
bump: patch
title: A late morning line no longer replaces one you just touched or dismissed (BUG-{late-line-fade})
about: A morning line that arrives late now stays away if you tap or dismiss the one you see while it fades in.
---
Fixes BUG-{late-line-fade}. The late swap checked its conditions, started a 0.3 s fade, then wrote the new line without checking again. The same check now runs before the fade and before writing, for a late first answer and for a background retry. `nudge-delivery-test` holds the real fade open on desktop and mobile through finish, cancel, touch, dismissal, noon, a new day, sync and the 20-second window.
