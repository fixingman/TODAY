---
bump: patch
title: HOW DAYS FELT stops repeating an insight you said didn't land (BUG-{how-days-felt-repeats})
about: When you mark a HOW DAYS FELT insight as not really, it now stays away until there's genuinely new evidence, and two "not really" votes retire it.
---
See BUG-{how-days-felt-repeats}. `feedback-policy.js` `suppressed()` gains a 4-evening/14-day return rule and two-miss retirement; `reflections.js` passes today's date. Unit tests added.
