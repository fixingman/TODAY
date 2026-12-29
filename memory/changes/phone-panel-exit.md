---
bump: patch
title: Panels on a phone close with motion instead of vanishing; every number uses full-height digits (BUG-{phone-panel-vanish}, BUG-{low-digits})
about: On a phone, Memory, About, Explore, Connections and Habits now close smoothly, and numbers like the done count are easier to read.
---
Phone panels: only the contents faded while the opaque sheet stayed, then went in one frame. The sheet now leaves whole over the page it returns to; inline Habits folds up. Fixes BUG-{phone-panel-vanish}.

Digits: `font-variant-numeric: lining-nums` on the page, so Syne's low default digits are gone from the done count, versions and the focus timer. Fixes BUG-{low-digits}.

Feelings in Memory: opening Dreams and days no longer redraws the block (`readingShown`), which could swallow a tap; the feedback test waits for the late wording controls. That race failed dev CI once for v3.45.1. Tests: sidebar-test pauses each panel halfway out at 390px.
