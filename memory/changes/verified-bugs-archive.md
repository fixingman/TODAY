---
bump: none
title: Verified bugs go straight to the archive
---
`memory/Bugs.md` kept filling up with finished bugs: `release:cut` added every new bug there whatever its status, and archiving was a separate manual step. A ✅ Verified bug now goes straight into `memory/archive/Bugs-archive.md` (row and detail); any other status still goes to `Bugs.md`. BUG-196–203 moved to the archive. The Bug Lifecycle rules no longer describe the retired waiting status, and leftover number placeholders for BUG-195 and BUG-203 in docs and tests are filled in.

**Checks:** `release-cut-test` covers a verified bug, an open bug, both in one release, an engineering release and two sessions cutting in parallel.
