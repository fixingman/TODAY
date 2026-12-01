---
type: engineering
bump: none
title: Design lint knows which file owns each screen's styles and keeps CSS counts falling
---
CSS architecture T5 and T6 (eng review 2026-11-30).

- `scripts/design-lint.mjs` check 10, ownership map: capture.css, exploration.css,
  memory-view.css and sidebar.css list the class/id tokens they own; a rule using an
  owned token in any other file fails with `file:line` and the owner. Shell pieces that
  stay inline (Explore sheet and scrim, the meeting pill) are exceptions.
- Check 11, ceilings at today's counts: 174 `#id` rules, 28 `!important`, 27 repeated
  rule bodies (3+ identical declarations). Rising fails; falling fails until the ceiling
  is lowered, so the counts only go down.
- `design-lint-css-test` proves both: a capture rule in exploration.css fails naming
  capture.css; a new `#id` rule fails; a removed one asks for the ceiling to drop.
- Design.md gains "CSS structure" (layers, ownership, loader, load order, precache, PiP,
  no `@layer` yet, how to move CSS with css-compare); Tokens.md points to it.

No app code or CSS changed.
