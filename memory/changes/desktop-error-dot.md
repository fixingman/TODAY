---
bug: Desktop red error dot remains difficult to click
status: ⏳ Verify
summary: Desktop error indicator has a 12px hit target and no painted content under border-box sizing.
---
Reported again November 29, 2026. The earlier v3.13.0 border increase assumed
content-box sizing. The global border-box reset instead includes the two 6px
borders within the declared 12px dimensions: the actual pointer target remains
12×12px and its painted content is zero-sized. The earlier changelog's claimed
24px target was incorrect; retain that historical entry as evidence.

Set the desktop border-box to 24×24px, leaving the existing 6px transparent
borders and a 12px painted center. Mobile and titlebar offsets retain their
existing rules. No error-log, sync, focus or handler logic changes.

The real Chromium standalone fixture in platform-test reproduces the old
12×12/zero-content geometry in `.context/fresh-VGnT8L/receipt.json`. It measures
rendered bounds and painted interior, then uses actual mouse clicks at the
center and both transparent edges to open and close the fictional error log.
Corrected platform, design-lint and invariant checks pass (3/3, no flaky results)
in `.context/fresh-97DiST/receipt.json`. Installed-candidate acceptance remains
separate; the live app was not replaced or reloaded.

The existing installed production app's log opened through its accessibility
target and showed expired Gmail sign-in; this does not establish reliable
pointer targeting or verification of the local repair. That diagnostic click
also exited a paused focus view; no further installed-app action was taken.
