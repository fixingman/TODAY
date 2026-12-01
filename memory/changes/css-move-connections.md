---
bump: none
title: The Connections panel's styles live in their own file
---
CSS architecture T7, third screen (Connections). No visible change.

- 39 rules from `sidebar.css` and 25 from `index.html` (cards, rows, expanded board picker,
  offline banner, privacy note, AI key inputs, your-name card and chips, the phone
  stacking and check mark, forget hover) move to `assets/connections.css` (precached), in
  their original order. The rule that sizes every text input on phones stays inline.
- The panel never opens unstyled: `connections.css` warms at idle; `toggleConfig` and the
  Trello error path open through `whenStyled` (run now if loaded, otherwise wait; on
  failure stay closed with "Could not open Connections. Try again."). Explore loads it
  together with its own file before it shows, since it mounts the panel.
- Found by css-compare: Explore's overrides tie with Connections rules at equal
  specificity, so whichever file loaded last won. The shared loader now inserts lazy
  files in a fixed order (connections, memory-view, triage, capture, exploration),
  whatever loads first.
- css-compare: new `connections-states` and `explore-connections` views, and the style
  record now includes border, radius, shadow, weight, line height, letter spacing,
  visibility and size (the Explore border change showed only in pixels before).
  33 views identical vs dev.
- `styles-loader-test`: failed load keeps Connections closed; an early open waits and
  opens styled after one request; connections.css stays ahead of exploration.css even
  when Explore's file loaded first.
- Design lint: connections.css owns the panel's classes; exploration.css is a declared
  guest; the all-inputs phone rule is a listed spanning rule.
