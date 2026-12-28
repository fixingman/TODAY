---
bump: patch
title: The season picture no longer holds up the morning screen
about: On a slow connection the morning screen starts right away, and the season's picture fades in when it arrives.
---

v3.37.0's dev CI failed the speed gate: the splash waited up to 1.8s for the season picture, so cold FCP was
8.1s (limit 7.0s), and lowering the words for the picture counted as a layout shift (CLS 0.13, limit 0.1).
The logo now waits only for season files the service worker already holds; on a first visit it does not wait.
The picture fades in out of the season's colour whenever it arrives, sized to the logo's position.
`#splash-inner` stays hidden until the reveal.

`seasons-test` holds the picture, and separately the files, back until the logo shows: nothing moves, the
poem is not swapped and no layout shift is recorded.
