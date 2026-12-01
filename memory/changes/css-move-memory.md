---
bump: none
title: Memory's styles live in their own file
---
CSS architecture T7, first screen (Memory). No visible change.

- 25 Memory-only rules (blocks, headers, footer, clear and confirm actions, dream and
  memory row actions, new-dot, reveal animation) and 7 reflection rules shown inside
  Memory move from `index.html` to `assets/memory-view.css`, ahead of its existing rules
  so their order is unchanged. Memory already awaits that file before rendering.
- The rows and actions Explore also uses (`.memory-item`, `.memory-item-text`,
  `.memory-type-name`, `.memory-item-btn`) stay inline and start the "Shared components"
  section.
- Design lint: memory-view.css now owns `.memory-*` (except the shared four), the Memory
  reflection classes and `.dream-recurrence`.
- css-compare gains a `memory-rows` view (desktop and phone) that injects every Memory row,
  action and reflection state with the real classes, since the seed has none. 27 views
  identical vs dev; dropping one moved rule fails 6 views.
