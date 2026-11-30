---
bug: Moving the capture styles out of the page lowered the phone voice pill and could leave dream text unstyled in Memory
status: ⏳ Verify
summary: v3.17.11 regressions: capture.css beat the inline phone position for #voicePill, and Memory's dream rows depended on capture.css.
---
**Found by** the independent review of the CSS architecture plan (2026-11-30); both verified in code. (1) `assets/capture.css` `#voicePill { bottom: 76px }` loads after the inline phone rule `#voicePill, #meetingPill, #meetingNamePrompt { bottom: calc(env(safe-area-inset-bottom) + 80px) }` at equal specificity, so on phones the voice pill dropped about 38px on a home-bar iPhone, near the add bar. The 14-view check missed it because the forced-open review sheet covered the pill. (2) `.dream-reading` / `.dream-told` render in Memory (dreambank.js) but lived only in capture.css, which Memory does not await.

**Fix:** the phone `#voicePill` position moved into capture.css beside its base rule; the dream styles are shared (Memory and the dream review sheet), so they moved to the page's inline styles. Verified headless at 390px: pill bottom master 80px / v3.17.11 76px / fixed 80px; dream text styled identically with capture.css blocked.
