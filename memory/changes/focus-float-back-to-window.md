---
bump: patch
title: The floating Focus timer is its own small window again, without video controls
about: The floating Focus timer is back to its earlier design: no video player controls (LIVE, mute, subtitles, timeline) on hover.
---
Reverts the v3.22.0 switch to canvas-stream Video PiP (bd7f4853) and its follow-ups
(1aa73d49, 5fa1e029, bfcc1ff2). Chrome draws LIVE, mute, captions, a seek bar and
title-bar buttons over a video PiP on hover and a page cannot remove them; the owner
prefers the control Document PiP gives (2026-12-14). Trade-off accepted: Document PiP
always shows Chrome's title bar with the site name and has a larger minimum size.
`focus.js`, `focus-test.mjs`, `util.js`, `token-parity-test.mjs`, `architecture/Focus.md`
and `Test-matrix.md` return to their pre-switch content (no other changes touched them);
the Float button CSS and the v3.23.3 PiP tokens are removed from `index.html`.
Checks: focus-test, token-parity, ci-invariants, test:changed.
