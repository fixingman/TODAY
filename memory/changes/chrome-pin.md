---
bump: none
title: The release evidence names the test Chrome of the updated tools
---
Dev CI for v3.45.5 passed every suite, then refused its own evidence: `release-evidence.mjs` still named Chrome 152 while the updated Puppeteer uses 158. Both now match, and `release-evidence-test` compares them, so a future update fails locally first.
