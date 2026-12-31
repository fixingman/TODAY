---
bump: patch
title: Buttons no longer stay lit after a tap on a phone (BUG-{buttons-stay-lit})
about: On a phone, buttons no longer stay a little lit after you tap them.
---
66 `:hover` rules in `index.html`, `poem.html` and six feature stylesheets now sit inside `@media (hover: hover)`; shared `:focus-visible` and `:active` looks moved to their own rules, so keyboard focus and presses look as before. Design lint fails any `:hover` rule outside `(hover: hover)` or `(pointer: fine)`, with a probe in `design-lint-css-test`. The touch test also taps the three top buttons. "See more" in This week takes its base style from a class; ceilings fall to 141 #id rules and 16 repeated bodies. Fixes BUG-{buttons-stay-lit}.
