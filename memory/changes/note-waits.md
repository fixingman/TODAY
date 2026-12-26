---
bump: patch
title: The morning note waits for your hand
about: The morning note no longer pushes the list down while you are tapping or scrolling.
---
BUG-{note-moves-tap}: `_openStrip` in `nudge.js` holds the strip until no pointer, touch, wheel or drag event has arrived for a second; the text, its timing audit and the later upgrade are unchanged. Hiding the strip cancels a held opening.
