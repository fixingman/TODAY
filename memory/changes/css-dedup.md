---
bump: none
title: Copied style rules for the same piece are now one rule
---
CSS architecture T8. No visible change.

- Seven rules that were copies for the same piece become one rule each: the focus-mode
  recede for section headers and the Habits panel header; the Gmail and agent focus
  cards' meta line, action row and small links; the fade under the header and under
  pinned section headers; the quiet week blocks (today's nudge, noticed); the two
  Connections card titles.
- Design lint ceilings drop to 173 `#id` rules, 27 `!important`, 20 repeated bodies.
- The other 20 repeats are coincidences (hover states and different components that
  happen to share three declarations); merging them would tie unrelated pieces together,
  so they stay, and the ceiling stops them growing.
- css-compare gains a `focus-cards` view (Gmail and agent card pieces, week blocks).
  41 views identical vs dev.
