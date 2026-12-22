---
bump: patch
title: One yes keeps evenings for a year
about: Letting Memory remember your evenings now simply means a year, with no second question.
---
Removes the one-time "keep a year / stay at 30 days" question from v3.27.0, which never reached production, and its `keepDays` field. A `remember` policy keeps evenings for 365 days whenever it was given; any other policy stays at 30. The owner decided this on 2026-12-22: nobody else had used the feature.
