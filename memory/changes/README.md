# Release notes

Each session describes its change here instead of editing the version, the About
CHANGELOG, `sw.js`, the top of `memory/Changelog.md` or the `memory/Bugs.md` table.
`npm run release:cut --prefix scripts` turns every note into one release commit and
deletes the notes. See Housekeeping → Publish.

A change note, `memory/changes/<topic>.md`:

```
---
bump: patch            # none | patch | minor | major (Rules → Version Bumping)
title: Habit focus timer survives re-renders (BUG-{habit-timer})
about: The focus timer no longer disappears when a habit is focused.
---
Technical changelog entry: cause, fix, tests. Refer to new bugs as BUG-{slug}.
```

`about` is the one plain-language line users read in About (Rule 31); leave it out
when `bump: none` (documentation, tests, CI).

A new bug, `memory/changes/<slug>.md`, gets the next free number at cut time.
A ✅ Verified bug is filed in `memory/archive/Bugs-archive.md`; any other status in `memory/Bugs.md`:

```
---
bug: Habit focus loses its timer on re-render
status: ✅ Verified    # ✅ Verified (fix ships with a passing regression test) | 🔧 Local | 🚫 Rejected | 🔍 Open
summary: One line for the status table.
---
Report, root cause, fix and how it was verified.
```

A bug note always ships with a change note that names it as `BUG-{slug}`.

Check notes as you write them: `npm run release:check --prefix scripts` (also run first
by `npm run test:changed` and `test:quick`, so a format problem fails in seconds, not after the tests).

Promoting dev to master needs no note: `release:cut -- --full` on the published dev head
writes its own full-validation note.

Status changes to existing bugs (verifying, archiving) are ordinary edits.
