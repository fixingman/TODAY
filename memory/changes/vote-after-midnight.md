---
bump: patch
title: A morning note left open past midnight can still be voted on (BUG-{vote-after-midnight-bug})
about: Landed and not really now work on a note that was still open when the day changed. Before, tapping them did nothing.
---
See BUG-{vote-after-midnight-bug}. Votes and reasons use the date of the line shown (`about.js`, `nudge.js`, `insights.js`).
