---
bump: minor
title: One quiet star marks everything the AI made; task titles keep their line breaks (BUG-{pomodoro-line-breaks})
about: One quiet ✦ now marks everything AI in TODAY: white when something is ready for a task, grey once you've seen it. Task titles no longer rewrap after a Pomodoro.
---
**One mark.** Email ↩, web ↗, two habit icons, the hollow ✧ and several text glyphs all meant "AI". They are now one drawn `.ai-star` (CSS shape, 9px on tasks, 12px elsewhere). On a task it is soft white until its card is shown, then grey; a new answer flashes green once. AI-written daily habit tasks carry the grey star; the owner's own set lines and reworded ones don't. The morning line shows ✦ only when the AI wrote it, and the "new version" strip has none. The web star is now visible without hovering. The ↩ and ↗ in front of open cards are gone: ↗ only means "opens outside". Opened state lives in `today_ai_seen` on this device as short hashes. Rule: Design.md → The AI mark.

**Line breaks.** The Pomodoro count sits right of the title in room every desktop row always keeps, clear of × and copy; Focus no longer narrows the title. Windows up to 480px behave like the phone and reserve nothing. Copying a task no longer adds the ↩ to the text.

Tests: wrapping across 33 widths with a count and in Focus (`focus-test`), seen and new-again states (`task-enrich-test`), which daily tasks carry the star (`habit-tasks-test`).
`dropbox-test` counts its year of days from noon; between midnight and 2am the summer-time change gave two days one date.
