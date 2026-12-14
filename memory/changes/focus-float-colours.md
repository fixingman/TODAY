---
bump: patch
title: The floating Focus timer's progress bar and task name are full strength
about: In the floating Focus timer, the progress bar is now bright accent and the task name easier to read.
---
The video picture-in-picture frame reused in-app fill strengths (bar 20 %, track 8 %,
name 50 % white), which read as dark olive and grey in the floating window. Measured in
headless Chrome: the canvas → video step changes no colour, so the dimness was the palette.
New Focus-only tokens: `--color-pip-fill-bar` full accent, `--color-pip-fill-track`
16 %, `--color-pip-label` 78 % white; meeting PiP keeps `--color-pip-muted`. Chrome's own
hover controls (LIVE, mute, captions, timeline, title bar with the domain) belong to the
video player and cannot be removed from a page. Checks: token-parity (new tokens),
focus-test, before/after frame rendered from the real tokens.
