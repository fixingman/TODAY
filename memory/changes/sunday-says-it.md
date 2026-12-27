---
bump: patch
title: The Sunday recap says what it noticed
about: The Sunday recap now tells you what it noticed about your week, instead of only the totals.
---
BUG-{sunday-wording-check}: the wording check in `week-reflection-policy.js` accepts ordinary phrasings, and `about.js` shows the finding's own sentence when a reply still fails it. Selection, cooldowns and the prompt are unchanged.
