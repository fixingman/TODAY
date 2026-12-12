---
bump: patch
title: "Detect SW updates on window focus and reduce poll interval to 5 min"
about: The app now notices a new version available within seconds of regaining focus, rather than waiting up to 30 minutes.
---
The 30-minute `setInterval` was the only reliable update trigger when the desktop PWA stayed visible (macOS PWAs can keep `visibilityState: 'visible'` while backgrounded, so the `visibilitychange` check never fired). Added a `window.focus` listener so the check fires as soon as the user switches back to the app. Reduced poll interval from 30 min to 5 min as a backstop. Both are gated by a 10-second debounce to avoid duplicate inflight `reg.update()` calls on rapid focus changes.
