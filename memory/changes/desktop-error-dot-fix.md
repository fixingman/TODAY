---
bump: patch
title: Give the desktop error dot its actual intended click area (BUG-{desktop-error-dot})
about: The desktop error dot is easier to see and click.
---
Correct the desktop indicator's border-box dimensions to 24×24px. The prior
12px width and height already included its transparent borders, leaving a
12×12px target with no painted center despite the earlier intended 24px area.
The native standalone browser fixture measures the real target and uses center
and transparent-edge mouse clicks to verify the log opens and closes. Keep
installed-device acceptance separate from isolated browser proof.
