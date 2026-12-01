---
bump: none
title: Verify the emotional tone prompt in the dream browser test
---
Update the browser fixture to check that the AI reading request distinguishes feelings in the dream from waking reactions, keeps inferences tentative, and ends with one open question. The test still checks the exact retelling sent, provider selection, capture, display, and private storage. This repairs the stale wording assertion that failed in dev CI run 46730653129.
