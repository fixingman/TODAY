---
bump: none
title: The missing-file check uses a file every device needs
---
Hosted run 51188852623 failed `browser-fixture-test` twice: it blocked `focus-session.js`, which startup needs only with a mouse, and the Linux runners report none. It now blocks `util.js`.
