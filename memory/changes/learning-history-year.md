---
bump: patch
title: TODAY keeps a year of what it learns from
about: Your votes, finished tasks and suggestion results now stay with your backup for a year.
---

Requested by the owner on 2026-12-25, so there is enough history to improve the AI from. Task outcomes
kept 300 rows (about 40 days in real use), morning lines with their votes 120 rows or 30 days, and
suggestion results 100 rows. All three now keep one year, with caps of 4000, 2000 and 500 that only
guard against a runaway list (`sync-merge.keepYear`). At the current pace this adds about 0.5 MB to the
backup over a year.

What reads them stays recent: votes steer the morning line for 14 days, prompts get the last 4 lines,
patterns read 30 to 45 days, suggestion chips judge the newest 100 offers and Memory the newest 300
outcomes. One use looks further back: how often a task came back from Soon is now counted over the year.
Saving a wording choice no longer rewrites the list from its newest 120 rows, and the line merge looks
rows up by key instead of scanning. History already trimmed cannot be recovered. Old comments were
shortened to stay inside the shell size limit.
Tests: `sync-merge-unit-test`, `insights-test`, `dropbox-test`, `pool-wording-test`.
