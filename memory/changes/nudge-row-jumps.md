---
bug: The vote buttons jump out of the morning note when it closes
status: ✅ Verified
summary: Closing the morning note dropped landed / not really / explore 16px below the card while they were still fading.
---
**Report (the owner, 2026-12-24):** opening and closing the note in the task list, the buttons jump out of its frame.

**Cause:** the card and its button row are siblings drawn as one surface. Closing removed `react-open`, which gave the card its 16px bottom gap and rounded corners back at once, while the row still took 150ms to fold. The row's own bottom padding also switched instantly, an 8px jump on opening. With a mouse, the hover outline went around the sentence only, leaving the buttons outside it.

**Fix:** the gap and corners change only after the row has folded, the padding moves with it, and an open card draws no hover outline.

**Why tests missed it:** `nudge-feedback-test` runs with reduced motion, and the other suites wait for the animation to end before looking. Both resting states were correct.

**Verified:** `nudge-feedback-test` now turns motion on, stops the real animation at four points while opening and closing, and checks at desktop and phone size that the row stays joined to the card and the list below never overshoots. It fails on the old code with a 16px gap.
