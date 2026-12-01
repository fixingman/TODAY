---
bump: none
title: Start-up speed baseline re-recorded for the current app
---
The stored performance baseline was from v2.106.0 (2026-10-29), so the local gate refused
to run. Re-recorded on v3.17.15 (five runs, mobile-like CPU, 1.6 Mbps): budgets pass.
Limits in `scripts/performance-budgets.json` are unchanged.

- Cold start: FCP 6564 ms and LCP 9796 ms (median; were 6964 / 10116), total blocking
  0 ms worst (was 511), interactive 6512 ms worst (was 7156).
- Warm start: FCP 132 ms worst (was 1348).
- Add task 3–16 ms, enter focus about 37 ms. One earlier run had a single 112 ms first
  add (over the 100 ms limit); two runs after it passed with every add under 16 ms.
