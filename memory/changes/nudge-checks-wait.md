---
bump: none
title: Five morning-line checks wait for the result instead of a fixed pause
---

The v3.30.0 dev run failed twice on "slow AI waits instead of showing the fallback". The app was
right; the check left 30 real milliseconds between the simulated reply and its look at the strip,
and v3.30.0 loads one more file before asking. It now waits until the line is on screen, while the
observer still fails the check if the plain line ever renders. Four neighbours with the same fixed
pause (memory readiness, failure fallback, two ordinary readings) wait for their result too. The
failure check allows 3 seconds, under the 5-second cap, so the cap cannot pass for the failure path.
