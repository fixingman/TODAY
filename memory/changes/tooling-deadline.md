---
bump: none
title: The handled-timeout check no longer fails on a busy computer
---

`ci-tooling-test` stopped its fixture after 150 ms. On a loaded computer Node had not yet installed the
fixture's signal handler, so the signal killed it and the control read the wrong result. That case now
waits 1.5 s; what it asserts is unchanged.
