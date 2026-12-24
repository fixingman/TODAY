---
bump: minor
title: The morning line tells you something your list doesn't
about: The morning line now picks up on yesterday, your habits and special dates, not just your task list.
---
**Morning subjects** — the morning writer saw the same list as the reader, so it often repeated it. `assets/morning-subjects.js` now offers it a few true things that are not on screen (yesterday's finished work, habits that came back, unusual days, tasks returning from Soon), with deadlines and dated occasions first. The spoken line remembers its subject as a family and a hash, so it does not return within two weeks. How long a task has waited is only the fallback.

Finished tasks no longer reach this writer as unlabelled examples of the person's writing style; they appear only as finished yesterday.

If Claude refuses the Opus request for the morning line (400, 403 or 404), the proxy asks Sonnet 5 once, so the line still arrives. Limits, outages and bad keys keep their own status.

Bench on ten private mornings: restates the screen 23% → 7%, judged true 57% → 77%.

Tests: `morning-subjects-unit-test` (new), `nudge-test` (finished tasks, remembered subject, dated tasks), `ai-assist-unit-test` (fallback).
