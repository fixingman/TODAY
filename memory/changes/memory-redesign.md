---
bump: minor
title: Memory is three clear sections instead of a long list
about: Memory is easier to read. Tap your best time, your pace or what you let go to see more. Morning snapshots moved to Connections.
---
Owner: "Memory is hard to read, scan". `memory-view.js` now draws Your patterns (three About tiles as tabs, each with a small chart and sentences), What TODAY noticed (AI readings with "not me") and Dreams and days (folded). Headings are 16px with content in a box. Pace uses the middle task instead of the average; best time is the peak hour with its busier neighbour.

Off the screen, data kept: returning tasks, open have-tos and Soon waits (still in `records()` for Explore), coverage totals, longest streak, and the Explore question with the document read it caused on every visit (`exploration-entry` preview removed). The morning snapshots switch and its export and clear moved to Connections, state unchanged. Memory's icon is a clock, since the star is Explore's and the AI mark. `.info-stat-val` uses Syne's full-height digits, in About too.

Tests: memory-panel (tiles, arrow keys, empty state, same line open or closed, records without a place on screen, snapshots row at both widths), exploration, visual, design-lint ceilings (id rules 170 to 144).
