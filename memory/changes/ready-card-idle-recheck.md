---
bump: none
title: The ready card test no longer trips over the idle mail recheck
---
Once idle, the app rechecks mail for open tasks. On a slow CI machine that landed while the test was counting lookups, so it failed once and passed on retry. The test now starts with the day's recheck allowance spent; a lookup started by the card is still caught. Test only.
