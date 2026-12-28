---
bump: patch
title: Copy lines up with the task, and Memory opened from About goes back to About (BUG-{copy-beside-count}, BUG-{memory-back-to-about})
about: Copy lines up with your task, and Memory opened from About now goes back to About.
---

**Focused row (BUG-{copy-beside-count}):** copy is centred on the title's first line, and the count's
reserved room is `--space-2` wider in every state, so titles still never move.
**Explore button:** the ✦ alone in an icon button drops the 2px lift meant for a star beside text.
**Sidebar (BUG-{memory-back-to-about}):** `open(id, ctx, from)` records where a panel was opened from.
The header control and the phone's back gesture then return there, with its scroll position and focus.
About's *see more* uses it; every other way into Memory still hides. *see more* is also visible on
keyboard focus. Tests: `focus-test` (gap and level at 33 widths), `sidebar-test` (star, back, phone back).
