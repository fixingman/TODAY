---
bump: none
title: The reconnect test passes the retry its own clock was holding back
---
`assistant-test` replaces timers. When the first request after reconnecting still failed, the app scheduled its 5-second retry and the test never advanced to it: 2 failures in 3 runs on a busy machine. Reproduced by failing that first request. Found by running all 76 suites three times under load (225 of 228 passed; the third was Chrome taking over 30 seconds to start).
