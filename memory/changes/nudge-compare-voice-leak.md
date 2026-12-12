---
bug: Voice comparison showed the saved voice on every card
status: ⏳ Verify
summary: Typed-observation and pool mornings wrote all three comparison cards in the saved voice; the panel also kept the previous build's results.
---
Reported with a screenshot: on a checklist morning the Buddie and Wizard cards both said
"sir" (Butler is the saved voice). `compareVoices` passes a voice override, but
`_fetchTypedNudge` and `_fetchPoolNudge` read `_getNudgeVoice()` directly, so only
the chooser fallback paths honoured it. Separately, the panel cached results in
sessionStorage per day only; updating by reload keeps sessionStorage, so a new build
showed the morning's old cards.

Fix: the override is threaded through both writers (and their currency check stops
comparing against the saved voice while comparing); the cache key adds `APP_VERSION`.
Test: `nudge-test` 3d.2 runs the comparison with Butler saved and requires each card's
request to carry its own voice. It fails on the previous code (`eachVoiceWritten:false`).
