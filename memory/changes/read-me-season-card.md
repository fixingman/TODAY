---
bump: minor
title: The season lives in the Read me card, and a shared poem carries its picture
about: Read me in About now shows the season's picture with the poem, and you can open the note behind it. | A shared poem now looks like the opening screen, with the season's picture in the chat preview, on the page and in the saved image.
---
The day's poem and season share one card in About, every day. It replaces the separate Season block (first days only) and the season line under This week. The share button is always visible and takes one tap; the poem is no longer a click target. `seasons.js` also stores the tall pictures on wide screens for the card.

`poem.html` follows the splash. `scripts/share-cards.mjs` draws 96 JPEG chat previews into `assets/share/`, and the edge function picks one by date. The three pictures that need a credit show it in the note, on the page and in the saved image.

Tests: `seasons-test` (card, note, term day, missing picture, shared page on phone and desktop and without season files, preview for all 366 days), `about-test`, `smoke-test`.
