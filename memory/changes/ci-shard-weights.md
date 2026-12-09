---
bump: none
title: Rebalance CI shards with current suite timings
---
Use the median suite duration from four completed Linux dev runs that executed all 72 functional suites. Replaying a fifth run estimates 160 seconds for the slowest shard, down from 190 seconds. The change updates scheduling weights only.
