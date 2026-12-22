---
bug: Compare voices showed the same fixed sentence under two voices
status: ✅ Verified
summary: When the checks rejected what a voice wrote, its card quietly showed the app's own fixed sentence, so two voices could be word for word the same.
---
**Report (the owner, 2026-12-22):** Butler and Wizard had the exact same output, robotic and without tonality. The saved votes confirm it: both notes are identical and are the fixed "On your list this morning is…" sentence.

**Cause:** Compare wrote through two narrow writers, one prompt for plain items and one for typed observations. Strict wording checks fell back to a fixed sentence. Other kinds of list observation always used the fixed sentence. Choosing once for every list (v3.26.2) sent many more lists through this path.

**Fix:** after the shared choice, each voice writes with the daily note's own prompt about that choice. A rejected line gets one more try, then the card says it could not be written. The two narrow writers are gone; the daily note never used them.

**Verified:** `nudge-test` answers with the fixed sentence once for one voice and always for another: the first is retried, the second shows no line. Fifteen live notes on fictional lists were all accepted, none fixed.
