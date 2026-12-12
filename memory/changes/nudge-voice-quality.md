---
bump: patch
title: Fix morning nudge fallback and voice direction when AI reading is rejected (BUG-nudge-voice-fallback)
about: Morning nudge no longer shows a voiceless observation template when butler or wizard voice is active.
---
Two fixes to morning nudge voice quality:

1. When voice (butler/wizard) is selected and the AI reading fails grounding checks, the fallback now returns the rejected status rather than the raw `qualifiedLine` template. `_raceAINudge` then shows the stats line (task count / yesterday summary) rather than a voiceless "You have already given X some recorded focus." line.

2. Both voice direction prompts were revised to remove language that pushes the AI toward forward-projecting statements blocked by `broadAllows`/`alternateAllows`. Butler's "anticipate what they will need" replaced with "let what is here speak; your voice warms the manner, not the matter." Wizard's "what has been waiting, what the day quietly holds" replaced with "the small weight things carry on their own."

BUG-nudge-voice-fallback filed.
