---
bump: none
title: The ready card test ignores the morning note's own request
---
On a slow machine before noon the app's morning note request landed while `ready-card-test` was checking that opening the card starts no lookup. The check now looks past that one request; anything else still fails it.
