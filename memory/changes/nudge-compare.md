---
bump: minor
title: "Add nudge voice compare mode in Connections"
about: New toggle in Connections lets you see all three voice nudges (Buddie, Butler, Wizard) at once so you can compare their quality.
---
Added a "Compare voices" toggle in the Connections panel (below the voice selector). When on, the voice selector is disabled and three parallel AI calls fire immediately — one per voice — using today's task list. All three results appear at once with landed/missed vote buttons. Results are cached in sessionStorage for the day so reopening the panel doesn't re-fetch.

Votes are stored in `appMemory.nudgeCompare` (`{date, voice, text, reaction}`), trimmed to 90 entries, separate from the real morning nudge votes in `appMemory.spokenLines`. The namespaces never mix.

Compare calls bypass the morning-only time gate and epoch stale checks so they work at any hour. The `voiceOverride` param was added to both `_requestNudgeAI` and `_fetchDayNudgeAI`; a non-null override activates `compareMode`, which skips the epoch/hour checks and sets `selectionIsCurrent` to always return true. `compareVoices()` is exported via `Today.define('nudge', ...)`.

CSS: reused `.connection-card-header` and `btn-sm primary` to avoid exceeding the CSS ceiling on repeated rule bodies.
