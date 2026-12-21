---
bump: minor
title: The 72 Japanese micro-seasons get their own Season block in About
about: About now follows Japan's 72 micro-seasons, a new one about every five days, in its own season block, and Noticed keeps its own lines on those days.
---
The 24 solar terms previously returned from `_noticedLines()` and took over the whole Noticed block on their day, under a "Noticed" label, although a calendar term is not something TODAY learned about the person. They now render in a new `#seasonBlock` (About, between Today and Noticed).

`noticed-model.js` gains all 72 micro-seasons (七十二候, 1874 略本暦 names and meanings; English as plain renderings with Nippon.com as reference): each `seasonMoments` entry carries `ko` (three labels) and `next` (the second and third start dates), flattened into `microSeasons`. On a term's day the block shows the term as its label, the first micro-season small, then the term's line. On the other two micro-season days the micro-season is the line. The Southern Hemisphere shift moves from 12 terms to 36 micro-seasons.

The block is stateless. Noticed filters season objects out of older `noticed_lines_<date>` caches, and `noticed.seasonDate` and `season:` eligibility stamps are left inert. `.noticed-term` CSS was removed, and the `runtimeShellRaw` ceiling moved to 1224 KB (Performance-audit).

Tests: `noticed-model-unit-test` (72 unique start dates, label shape, a later micro-season has no term line, hemisphere), `insights-test` (northern and southern micro-season), `about-test` (term day with Noticed kept and the legacy cache entry dropped, a later micro-season day, hidden on an ordinary day). Docs: Components.md Season Block, Performance-audit row.
