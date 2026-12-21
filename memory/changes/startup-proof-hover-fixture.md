---
bump: none
title: Startup proof emulates the desktop hover hardware Focus requires
---
Dev run 50888883545 failed `browser-fixture-test`: Focus registers only on desktop hover hardware (`focus.js`), and the Linux runner's held-boot page had none. So the Focus and Focus wording conditions in the suspended-frame proof could never hold there. The proof's gated page now emulates the same hover/pointer predicates that `focus-test` and `focus-wording-test` use. The old frame-polled observer must still time out, and all nineteen conditions must still become ready through timer polling. Other gated-page checks keep native input.
