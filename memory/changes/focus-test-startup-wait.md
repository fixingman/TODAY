---
bump: none
title: focus-test allows 30 s for a test page to start on a busy CI runner
---
Dev CI run 48652220439 (the v3.19.1 master promotion) failed when the 21st focus-test
page took over 15 s to start on a shared runner; the retry passed. First focus-test
flake in 30 dev runs. Its three start-up waits (page load, app ready) now allow 30 s;
a real start-up stall still fails, and app speed is gated separately by the
performance budgets. Test-only change.
