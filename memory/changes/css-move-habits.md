---
bump: none
title: Habits' styles live in their own file
---
CSS architecture T7, last screen (Habits). No visible change.

- 67 rules from `sidebar.css` (daily-task mark and link, edit row actions, the daily-task
  editor) and 59 from `index.html` (rows, check, history dots, strength, countdown,
  edit and add rows, phone layout) move to `assets/habits.css` (precached), in their
  original order. `sidebar.css` keeps only the shared panel-swap animation. Rules shared
  with task rows (focus outline, drag, touch, hover handle) and the focus-mode and
  Explore rules that mention a habit stay inline: they apply while Habits is closed.
- Habits still opens at once: `habits.css` warms at idle. The sidebar gains `styles` on
  a panel registration; `sidebar.open` opens at once when that file is in, otherwise
  waits for it (a second tap does not double up; a close or another panel in the
  meantime wins), and if it cannot load the panel stays closed with "Could not open
  Habits. Try again."
- Lazy files' fixed order gains habits (after connections).
- css-compare: new `habits-states`, `habits-edit` and `habit-editor` views. Views now pin
  the clock to noon unless they ask for evening, so the 8pm bar cannot appear depending
  on when the tool runs. 39 views identical; dropping one moved rule fails 7.
- `styles-loader-test`: failed load keeps Habits closed; an early double tap opens it
  once, styled, after one request.
