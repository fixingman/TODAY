---
bump: none
title: Publishing rides out brief GitHub outages
---
`release:publish` no longer stops on a passing GitHub hiccup (it stopped on an HTTP 500
while watching CI on 2026-12-02, and on network drops before that).
- Read-only calls (GitHub API reads, `git fetch`, `git ls-remote`) retry up to three
  times, after 15, 30 and 60 s, when the error is a GitHub/network outage (HTTP 5xx or
  429, timeouts, refused, reset or unreachable connections). Any other error still stops
  at once.
- The CI watch only waits: if it drops while the run is still going, it resumes up to
  three times; the run's own conclusion still decides. After that it stops and says to
  resume with `--run <id>`.
- `git push` is never retried automatically.
- `release-publish-test` covers outages that recover, a long outage, a failed push, a
  404 and a failed run after a resumed watch.
