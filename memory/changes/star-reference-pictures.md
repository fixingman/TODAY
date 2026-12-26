---
bump: none
title: Reference pictures show the new star
---
Dev CI failed `visual-test` on v3.31.0: the Memory scene still held the old heading star. The Mac measured 795 changed pixels, under the 1,000 limit, and Linux 1,473. All six reference pictures are refreshed; the only differences are the star and the default morning line without one. When a shared mark changes, refresh every scene that shows it, not only the one that fails locally.
