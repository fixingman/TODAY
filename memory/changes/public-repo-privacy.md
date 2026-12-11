---
bump: none
title: Remove the owner's personal name from public files; plain bug status key
---
The repository is public, and a personal name had spread through ~75 docs, notes,
comments and test fixtures. Every use now reads "the owner" (test fixtures use the
fictional name Alex). The Bugs status key returns to plain rows ("✅ Verified — Fixed
and checked", "⏳ Verify — Fix shipped, not checked yet", "🔍 Open — Still being
investigated"); the longer definitions had been added inside an unrelated fix commit
on October 31 and grew from there. `ci-invariants` now fails on a personal name in
any tracked text file and on a changed status key, so neither can drift back.
Commits now use the GitHub no-reply address.
