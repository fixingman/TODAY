---
bug: startup-file-cut-off
status: ✅ Verified
summary: Rarely, Chrome cuts off one of the app's own files while TODAY opens (`net::ERR_ABORTED`, only seen through the service worker). Startup then stopped and the page stayed unusable until a manual reload. The page now reloads itself once. Verified with an injected abort in `startup-test`; why Chrome aborts the file is unknown.
---
Seen three times on December 22: `util.js` in `focus-test`, `runtime.js` alone and three files together in a standalone probe. Every later script depends on the missing one, so startup threw, was caught, and never finished. Chrome's own second request rescues some cases; the reload covers the rest. Details in Test-matrix, "A cut-off startup file".
