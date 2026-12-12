---
bug: Morning nudge shows raw observation template when voice is active and AI is rejected
status: ⏳ Verify
summary: Butler/wizard voice shows voiceless "You have already given X some recorded focus." when AI output fails grounding.
---
When butler or wizard voice is selected and the AI produces a reading that fails `broadAllows`/`alternateAllows` grounding checks (`rejected-inferred-evidence`), the `chooseObservation` fallback fires and returns the raw `qualifiedLine` template text (e.g. "You have already given 'Optimise accounting' some recorded focus.") with status `accepted`. This text has no voice styling and reads like a system observation, not a butler or wizard line.

Root cause: `chooseObservation(null, false)` was called unconditionally on `rejectedDraft`, returning any available raw observation line as `{status:'accepted'}`. Voice selection was not considered.

Secondary cause: the butler voice direction said "anticipate what they will need" — this pushed the AI toward forward-projecting language (`before the day catches you`, `worth picking up early`, `should`, `before`) which are exactly the phrases blocked by `broadAllows` and `alternateAllows`, increasing rejection frequency.

Fix:
1. `nudge.js` — before calling `chooseObservation` on `rejectedDraft`, check if voice is active. If so, return the rejected `result` instead; `_raceAINudge` then shows the stats fallback line (neutral and correct) rather than a voiceless template.
2. `nudge.js` — updated both voice direction strings to remove projection-encouraging language. Butler changed "anticipate what they will need" to "let what is here speak; your voice warms the manner, not the matter." Wizard changed "what has been waiting, what the day quietly holds" to "the small weight things carry on their own" (removes "waiting" which is blocked by `alternateAllows`, removes "the day" framing that encourages projective statements).

Verify: morning nudge with butler/wizard voice active shows either a voice-styled AI line or the stats line — never a raw `qualifiedLine` template.
