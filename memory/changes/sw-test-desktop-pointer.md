---
bump: none
title: Service worker test declares a desktop pointer for the update card
---
v3.20.0's dev CI failed: `service-worker-test` waited for `#updateNudge`, but CI's
headless Linux Chrome reports no pointing device, so the desktop-only card's
`(hover: hover) and (pointer: fine)` check never matched (macOS headless passes it).
The test now launches with the same `--blink-settings` hover/fine-pointer flag that
`accessibility-test` uses.
