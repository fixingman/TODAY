---
bump: patch
title: Build hours count again, including the time that was skipped (BUG-{build-hours-stuck})
about: The build hours at the bottom of About count up again, including the time that was missed.
---
`release:cut` reads session logs of any length, and time it can't read is left for the next cut. Tests: `release-cut-test`.
