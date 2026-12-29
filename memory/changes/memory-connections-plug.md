---
bump: patch
title: Connections opens in the side panel from Memory, as it does in Explore (BUG-{connections-main-column})
about: Memory has the same plug icon as Explore, and Connections now opens in the side panel.
---
Memory's header carries Explore's plug instead of a footer link; "Memory" leads back to it. Connections is now a sidebar panel of its own (`register('connections')`) and shares `placePanel`/`releasePanel` with Explore, so the old version in the main column is gone. A manual Trello load that fails opens it there too, and closes it only when it is that panel. The side-panel styles moved from `exploration.css` to `connections.css`; the header's button row is shared shell CSS. The attention dot shows on both plugs. Fixes BUG-{connections-main-column}.
