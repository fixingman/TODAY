---
bug: Morning note could ignore your landed / not really votes on a slow start
status: ⏳ Verify
summary: The vote helper had 300ms to load; on a slow start the morning was written without past votes.
---
Found from a CI flake (`nudge-feedback-test`, "next morning automatically labels the
saved positive", passed on retry). `_morningFeedbackPolicy` raced the
`feedback-policy.js` import against a 300ms timer. Normally the file comes from the
service-worker cache in a few ms, but on a busy machine or a cold phone it can take
longer; the morning request then went out with only the legacy "not really" list and
none of the landed votes or the newer feedback rules.

Fix: the cap is 2.5s. It runs alongside `nudge-evidence.js`, which the request
already waits for, and a stuck load still gives up (the hanging-helper case passes).
Test: the next-morning scenario on desktop now loads the helper over the network
(service worker bypassed) with a 1.5s delay. With the old 300ms cap it fails with the
same assertion CI hit; with 2.5s it passes.
