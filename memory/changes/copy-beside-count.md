---
bug: Copy touches the Pomodoro count and sits above the title's line
status: ✅ Verified
summary: In Focus, copy touched the 🍅 count and sat 3px too high.
---
**Cause:** copy was placed from the row's edge, not the title's line, and is 44px wide where the count left 44px of room, so the gap was zero.
**Fix:** centre copy on the first line and keep the count `--space-2` clear of it.
**Verified:** measured in the browser before (0px gap, 3px off) and after (8px, level); `focus-test` checks 33 widths.
