---
bump: none
title: Every test suite uses the pinned test Chrome, locally as in CI
---
Can (2026-11-29). 43 suites defaulted to the installed Google Chrome locally while CI used the Chrome for Testing build pinned by Puppeteer; one suite hard-coded a worktree path. New `scripts/test-browser.mjs` `chromePath()` returns `CHROME_PATH` when set, else the pinned build from the repo or a shared `~/.cache/today-ci-browser` cache, installing it once if missing. Each suite calls it itself, so direct runs match runner runs. The performance tool keeps its own browser setup (CI already passes it the pinned build). Effect: `reflection-feedback-test`, which crashed on the Mac with "Target closed", now passes locally; `triage-test` still fails intermittently on fixed-delay animation checks (separate wait-replacement work). CI behaviour is unchanged (it already set `CHROME_PATH`).
