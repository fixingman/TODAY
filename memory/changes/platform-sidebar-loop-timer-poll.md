---
bump: none
title: Platform sidebar theme loop observes motion on a timer
---
`platform-test`'s theme-witness loop opens and closes each sidebar twice. It waited for `entering` to clear and for the root to hide with Puppeteer's default frame polling, which a ready background tab can stop. It timed out once in a 14-suite parallel local run and then passed alone. Both waits now poll every 50 ms, inside the unchanged 30-second default deadline. The pass condition is the same: the real entry animation must finish and the sidebar must hide. No timeout increase, retry or application change.
