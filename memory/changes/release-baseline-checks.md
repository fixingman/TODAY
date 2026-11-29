---
bump: none
title: Every push runs lint and the CI-plan check locally; release:cut lints its own copy
---
Can (2026-11-29), CI reliability item 1. Two of the last dev failures were slips the local checks could not see: an emoji-capable ↩ in About copy written by `release:cut` (design-lint) and an unclassified new file (ci-plan-test). `release:publish` now always runs smoke-test, design-lint and ci-plan-test locally, and `--suites` adds to that baseline instead of replacing it. `release:cut` runs design-lint on its output before committing and restores the files on failure. Tests in `release-cut-test.mjs` and `release-publish-test.mjs`.
