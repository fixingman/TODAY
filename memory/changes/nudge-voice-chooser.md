---
bug: Morning nudge falls back to stats when butler or wizard voice is selected
status: ⏳ Verify
summary: Voice direction injected into the chooser request caused non-JSON output, surfacing the stats fallback instead of AI text on voice mornings.
---
Voice direction (`NUDGE_VOICE_DIRECTION`) was injected via `canShorten=true` into the chooser request (`_requestNudgeAI` with `choose=chooseObservation`). The chooser must return `{"observation":"id"}`; prose instructions in the system prompt caused the model to output prose instead, breaking the selection. When no specific observation could be recovered (plain-list mornings), `text: null` was returned and `_raceAINudge` showed the stats line.

Fix: `_fetchDayNudgeAI` now passes `!canSelect` as `canShorten`, so the chooser (canSelect=true) always gets `canShorten=false` and no voice direction; the typed writer (canSelect=false) keeps `canShorten=true`. A new test verifies that `calls[0].body.systemPrompt` does not carry the butler phrase while a later call does.
