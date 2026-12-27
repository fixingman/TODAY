---
bump: minor
title: Tap the task, not the star, to see what TODAY found
about: The ✦ is only a mark now. Tap the task to see the email or web answer TODAY found: in Focus on desktop, right under the task on your phone.
---
**Why:** the owner found a tappable star inconsistent; what TODAY finds used to open in Focus.

`ready-card` decides once with focus.js's own hover test. With hover the star is a mark and Focus fills its two blocks; the card never opens, so the borrowed block ids (`_lent`) and Focus's exceptions for the card are gone. Without hover, a tap on the task's words opens the card when a star shows. `opened()` records both ways in; Focus also lets a waiting star through. `gmail-feedback-test` runs its card check as a phone.

BUG-{ready-card-stays-after-done} ships with it.
