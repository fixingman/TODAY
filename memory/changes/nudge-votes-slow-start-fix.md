---
bump: patch
title: The morning note keeps your votes on a slow start (BUG-{nudge-votes-slow-start})
about: On a slow start the morning note could be written without your earlier landed / not really votes. It now waits for them.
---
`_morningFeedbackPolicy` waits up to 2.5s (was 300ms) for `feedback-policy.js`. See
BUG-{nudge-votes-slow-start}. Regression in `nudge-feedback-test` with a delayed,
service-worker-bypassed load.
