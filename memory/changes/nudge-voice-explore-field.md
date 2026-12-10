---
bump: patch
title: Morning nudge voice dropdown matches Explore's fields; its arrow stays inside the box
about: In Connections inside Explore, the voice choice is now the same height as the key field and its arrow no longer touches the edge.
---
In Explore's Connections view the voice dropdown kept the panel's 8px right padding and a
32px height (sized like Explore's buttons) while Explore's key field is 48px. Stretched to
the full column in narrow desktop windows, the browser's arrow sat against the border.
It now uses Explore's field sizing (padding, text size, 48px height, 16px text on
phones) with 24px of right padding for the arrow. The Connections panel is unchanged.
Measured: 48/48px at 1200 and 760px, 52/52px at 390px. `platform-test` (narrow desktop
window) now checks the height matches the key field, the text size matches, and the
arrow has at least 20px of room.
