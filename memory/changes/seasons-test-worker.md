---
bump: none
title: The season test's blocked pictures stay blocked
---
`seasons-test` failed now and then on a busy machine: the service worker, whose requests pass by the page's blocking, took over in time and fetched the blocked picture, which TODAY then rightly showed. Pages without a worker case now bypass it. The failing step passed 96 of 96 repeats under load.
