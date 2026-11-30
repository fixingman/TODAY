---
bump: patch
title: Voice and meeting styles load on their own, outside the start-up page
about: Internal: the voice note, quick-capture and meeting/dream review styles now load separately, making the start-up page smaller. Nothing looks different.
---
Can (2026-11-30), step 1 of moving CSS out of index.html one screen at a time. The ~284-line voice note / quick-capture / meeting and dream review section moved to `assets/capture.css` (precached in sw.js, CI group `meeting`). `util.js` `_captureStyles()` loads it once: warmed at idle when the meeting module starts, started at the beginning of a meeting and a voice note, and awaited before the voice pill and the quick-capture pill unhide; all three elements carry the `hidden` attribute, so nothing can show unstyled. A failed load resolves anyway so recording never blocks. The splash was not needed for this. Verified: 14 views (main, Connections, Memory, Habits, Explore, About and the capture UI forced open, at 1200 and 375px) are pixel-identical with unchanged computed styles.
