---
bump: none
title: A style change to one screen runs that screen's tests, not all 72
---
- `scripts/css-owners.mjs` holds the stylesheet ownership map (moved from design-lint,
  which now imports it), which screens show each file's markup, and which index.html
  elements belong to a screen.
- `ci-plan` (local `test:changed` and dev CI) selects contextually:
  - a screen's stylesheet: that screen's suites plus the groups showing its markup
    (Explore for Connections and Habits), plus lint, contrast, loader and precache
    checks; even for groups that are otherwise "run everything" (connections, tasks);
  - index.html: each changed line is placed. A line inside a screen's markup
    (e.g. inside `#configPanel`) or in a rule whose selectors all name one screen's
    tokens maps to that screen. Anything else (scripts, head, shared or spanning
    styles, an element's own opening tag, a change too large to place) runs everything.
- Replaying this week's commits: the morning-voice row fix would have run 14 suites
  (57 s) instead of 72 (~10 min); every commit that also changed JavaScript or shared
  styles still runs all 72. Master promotion keeps the full run.
