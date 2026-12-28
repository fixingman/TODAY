---
bump: none
title: Phones skip Focus, and About's panel loads after the first screen
---

Focus needs a mouse, so phones no longer download its two files (about 69 KB raw); desktop keeps the same order, with
preload links so nothing waits. `about.js` keeps only what startup needs (8 KB); the panel (43 KB) moved to
`about-panel.js`, loaded once the app is usable. Dreams, voice notes and meetings still load at the start.

Measured on a simulated slow phone (4x CPU, 1.6 Mbps, first visit, median of 3): first screen 7.46 s before, 6.91 s after.
Tapping About in the saved app, a quarter second after start: 274 ms before, 284 ms after; later taps 50 and 46 ms. A tap at
the first possible instant is about 50 ms slower there. On a first visit over the slow connection the title shows at once
and the rest follows within a second.

A failed panel download shows a message and is tried again at the next open. Tests: `about-test` (opened early, over
another panel, failed download), `startup-test` (phones never ask for Focus; the panel is asked for only after startup).

The two nudge browser suites ran their cases one after another and passed their 3-minute limit on a busy Mac. Cases already
own their storage, so four now run side by side, with every check kept: about 60 s and 40 s with other tests running.
`seasons-test` opened all its pages at once; it now opens four at a time.
