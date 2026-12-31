---
bump: none
title: Phone tests wait for the app after touch reloads the page
---
Dev CI for v3.47.4 failed in `task-actions-test`: Puppeteer reloads the page when `setViewport` turns touch on, and the test used `Today.use('connections')` before the app was back. Reproduced locally with a slowed page. It and `sidebar-test`, which had the same gap, now wait for the app after the switch. The app itself was not affected.
