---
id: nudge-compare
title: "Add nudge voice compare mode in Connections"
date: 2026-12-12
bump: minor
status: ⏳ Verify
---

## What changed

Added a "Compare voices" toggle in the Connections panel (below the voice selector). When on:
- Voice selector is disabled
- Three parallel AI calls fire immediately (Buddie / Butler / Wizard), using today's task list
- Results are shown side by side, each with landed/missed vote buttons
- Compare calls bypass the morning-only time gate so they work any time of day
- Results are cached in `sessionStorage` for the day — reopen doesn't re-fetch
- Votes are stored in `appMemory.nudgeCompare` (`{date, voice, text, reaction}`, 90-entry window), separate from real `spokenLines` votes — removing the feature leaves votes intact

## Files

- `assets/nudge.js` — `_requestNudgeAI` gains `voiceOverride` param; `_fetchDayNudgeAI` gains `compareMode` (derived from `voiceOverride !== null`) that skips the epoch/hour stale checks; `compareVoices()` function added and exported via `Today.define('nudge', ...)`
- `assets/insights.js` — `appMemory.nudgeCompare` initialized; `_memoryRecordCompareReaction(voice, text, reaction, date)` added
- `assets/connections.js` — compare state variables, `_runNudgeCompare()`, `_renderNudgeComparePanel()`, `_escHtml()`, toggle and vote handlers
- `assets/connections.css` — `.nudge-compare-panel`, `.nudge-compare-card`, `.nudge-compare-vote` styles
- `index.html` — compare toggle row + `#nudgeComparePanel` div

## Verification

- Open Connections → voice section → "Compare voices" checkbox
- Check it: voice selector grays out, panel shows loading, then three cards appear
- Each card shows the voice name, its nudge text, and landed/missed buttons
- Vote on one — button highlights; uncheck and re-check — votes persist
- Check `appMemory.nudgeCompare` in console: entries appear with correct date/voice/reaction
- Uncheck toggle: panel hides, voice selector re-enables
