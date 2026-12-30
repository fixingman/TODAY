---
bump: patch
title: TODAY no longer keeps counts of the words in finished tasks
about: TODAY no longer keeps counts of words from your finished tasks. Your backup gets smaller.
---
`patterns.taskKeywords` had no reader left, and entries from before the 90-day rule (`_legacy`) never expired: 3,100 of 3,700 words, a third of the backup. Recording and merging are gone, the stored counts are emptied on load, and counts from a device on an older version are not adopted. The key stays as an empty object because older versions write into it.

Test tools: puppeteer-core 25.19.0 and its `ws` and `zod`, which clears four audit warnings. Nothing in the app uses them.

`startup-test` compares which Focus files a page loads, not the number of request events: the updated tool reports a preload and its script separately while the service worker is bypassed. A normal load still fetches each file once.
