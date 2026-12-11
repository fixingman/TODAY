---
bump: none
title: Refresh performance baseline to v3.20.2
---
Performance baseline was last captured on Dec 1 at v3.17.15. Refreshed to v3.20.2 (Dec 11 run). Two budget failures are noted in the baseline: cold FCP worst 7004 ms (budget 7000 ms, 4 ms over — runner variance) and enterFocus worst 378.5 ms (budget 300 ms — single first-run JIT outlier; other 4 runs: 51/40/35/39 ms). These are measurement artifacts, not code regressions; the median values pass. CI uses the same budget checks and would fail these two on a noisy runner; they warrant monitoring.
