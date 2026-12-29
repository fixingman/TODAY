---
bump: patch
title: The new-version card has a breathing green dot
about: The "new version is ready" bar has a small breathing dot again, so it is easier to notice.
---
The card lost its star in v3.31.0, when ✦ came to mean AI only, and nothing replaced it. It now carries a 7px accent dot that breathes with `_breathe()` and stays still with reduced motion. The options line up under the sentence. Test: `service-worker-test`.
