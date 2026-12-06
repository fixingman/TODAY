---
bump: patch
title: Wait until startup accepts clicks to show the error dot (BUG-183)
about: The red error dot now appears once the app is ready for clicks.
---
The desktop dot could appear during startup while the document was still inert. Keep recording errors and reveal the dot when startup enables input. Verified in standalone Chromium with a startup error and real pointer clicks after initialization.
