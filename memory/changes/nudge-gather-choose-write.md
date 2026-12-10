---
bump: minor
title: The morning nudge weighs every source, including written deadlines, before choosing what to say
about: The morning line now considers everything at once, including deadlines you wrote like “before 10 Dec 10 PM”, before choosing what to mention, and keeps its point clear in every voice.
---
On 2026-12-10 the morning line came from the first source checked (a task with recorded
focus, reworded by the Wizard voice until the fact was unrecognisable) while "Reset Claude
before 10 Dec 10 PM", due that night, was neither recognised as a deadline nor compared.
Eng review decisions R1–R7 (review record in architecture/AI.md):

- Gather, choose, write: typed observations, the pool pattern, written deadlines, timing
  clashes and list observations are gathered in code; one chooser request sees every
  unheard specific candidate, with the principle that a deadline due today or tomorrow
  carries more weight; the pick goes to its own writer. A single writable candidate
  skips the chooser. At most two requests per morning (was up to three in sequence).
- One clock reader for clashes and deadlines; reads day + month, weekdays, today,
  tonight, tomorrow, 12- and 24-hour clocks, Trello due dates; tentative wording and
  times without a day are not deadlines; a deadline is never cut by the six-option cap.
- A voiced line must keep its fact (focus, Soon/back, checklist, the deadline's day or
  time) or the plain fact line is shown; deadline lines may not urge, order or rank.
- With no AI line in time, the fallback names a deadline due today or tomorrow.
- Bare "on your list" restatements are offered only when nothing specific is left.
- Tests: nudge-evidence checks (deadline reading table, gathering, cap, repeat, fact
  words, deadline wording) and a nudge-test end-to-end case shaped like Dec 10 (chooser
  picks the deadline; picks the focus; slow AI shows the deadline). Existing nudge-test
  expectations updated where the approved flow changes request counts or the offering.
- The live trial against the real model (R7) runs before this reaches Can's mornings.
- Live trial (scripts/nudge-chooser-trial.mjs, real model via the local Claude login, 30
  fictional mornings × current/new): on deadline mornings the new chooser picked the
  deadline 11/12 and once preferred a timing clash; mornings without a deadline behaved
  as before; a deadline a week away was not treated as one. Trial slips led to two
  narrow deadline checks: no free-time claims ("unclaimed", "free", "nothing else") and
  no "has a due". Rerun: Trello due today and the Dec 10 shape both name the deadline.
