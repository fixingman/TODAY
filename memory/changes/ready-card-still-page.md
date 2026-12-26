---
bump: none
title: The ready card test keeps the page still while it taps
---
`ready-card-test` failed twice in dev CI on the phone tap. Before noon the morning note slides in above the list, so on a slow browser the star moved between being measured and being tapped, and the tap landed on the row beside it. The card itself was fine. The fixture now marks the note as dismissed for the day.

**Checks:** reproduced with an 8× slower processor (2 of 10 taps missed); after the change 48 taps at 6× and 8× all opened the card.
