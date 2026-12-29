---
bump: none
title: The season test tells its browser it has a mouse
---
CI machines report no mouse, so the shared poem page used its touch path in the desktop check of `seasons-test`. The suite now sets the same desktop input flags as the other suites. Reproduced locally with a browser that reports no hover.
