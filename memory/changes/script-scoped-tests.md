---
bump: none
title: Editing a test or dev tool runs the tests that use it, not all 72
---
- `ci-plan` (local `test:changed` and dev CI): a changed `scripts/*.mjs` runs the suites
  whose test file reaches it through static imports or by spawning it. A test edit runs
  that test; `release-cut.mjs` runs the release tests; `design-lint.mjs` runs the lint
  tests; a manual tool such as `css-compare.mjs` runs the base checks.
- Full runs stay for the scripts that select, run or record tests (`RUNNER_CORE`:
  ci-plan, ci-policy, css-owners, test-all, ci-execution, ci-shards, ci-final,
  ci-invariants, release-evidence, test-browser, browser-fixture, install-ci-browser)
  and anything they load, for package files, workflows, renames and new or removed
  scripts. App JavaScript boundaries (foundation, sync, tasks, connections, about…)
  are unchanged: they were reviewed in October with reasons, and narrowing them needs
  evidence first.
- Group dependents now apply to code files, not test files: a test edit cannot break
  a consumer. `ci-plan-test` covers both rules.
- Replaying the last 114 non-release commits: full runs 63 → 42; average suites per
  change 49 → 36. Master promotion keeps the full run.
