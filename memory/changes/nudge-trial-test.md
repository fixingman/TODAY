---
bump: none
title: Make morning nudge trial fixtures deterministic
---
Build the trial tasks from one clock sample to keep IDs distinct across clock ticks. Prepare the vote and stubbed response before allowing generation. Assert the settled reading and retain the observed nudge and generation status on failure.
