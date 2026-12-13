---
bump: minor
title: The morning note weighs your whole list, not just one recorded fact
about: The morning note now compares everything on your list, including tasks that have waited for days, instead of always talking about a ticked checklist or past focus. It also names tasks the way a person would, so the voices come through.
---
Found on the owner's real list (run read-only from their browser session, 2026-12-13):
the chooser only ever saw recorded facts (focus time, a partly ticked checklist); plain
tasks were dropped whenever one existed, carried no context, and a single fact skipped
the chooser entirely, so a half-done Trello card won every morning. A habit's daily
step also appeared as a task.

- `offeredOrdinary` offers recorded facts and plain items together; only a deadline due
  soon skips the chooser (`onlyWritten`).
- Plain tasks and cards carry how long they have been on the list and since they were
  last worked on (`listedBasis`); habit steps are not offered; the cap is 8.
- The chooser is told to weigh what has waited against progress already recorded.
- A picked plain item is written by the AI in voice (`_fetchListedNudge`), checked for a
  recognisable name, known numbers only, no pressure; otherwise the plain sentence.
- `wordingAllows` accepts a recognisable name (`namesSubject`: most key words) instead of
  the task's full title verbatim, which had rejected nearly every voiced line.

Live trial on the real list (Claude, three voices): before, every voice gave the plain
built-in focus sentence; after, the chooser picked the task waiting 13 days and two of
three voices wrote it in voice. Checks in `nudge-evidence-checks.mjs` fail on the old
code; `nudge-test` updated where it encoded "a lone fact skips the chooser".
