---
bug: Hovering the sidebar in Focus dimmed the task in progress
status: ✅ Verified
summary: With a sidebar open on desktop, moving the pointer over it during Focus dimmed the task in progress, although the sidebar is switched off then.
---
**Cause:** the ordinary hover dimming in `index.html` also applied during Focus. In habit Focus the reverse dimmed the habit's timer.

**Fix:** hovering does not dim either side during Focus. The input bar still follows the pointer: shown over the tasks, hidden over the sidebar.

**Verified:** `sidebar-test` hovers each panel during task Focus and moves back, checks that dimming returns afterwards, and checks both sides during habit Focus.
