---
bump: none
title: triage-test waits for real animation end instead of guessed delays
---
Can (2026-11-29), CI reliability item 2. `triage-test` failed about 1 in 4 local runs: four fixed delays (250–600 ms) guessed when the sheet morph and title fade were done, so under load the touch or measurement landed mid-animation. A new `animationsSettled()` waits for the element's own animations to finish (child timers such as the countdown are excluded on purpose); deliberate waits (holding past the countdown, mid-animation samples) are unchanged. 6/6 local passes after the change. Measured before touching others: nudge-test, meeting-test, gmail-test and assistant-test passed 3/3 each, and habits-test/sidebar-test had already been fixed by other sessions, so they stay as they are.
