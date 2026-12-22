---
bump: patch
title: TODAY recovers when a startup file is cut off (BUG-{startup-file-cut-off})
about: If part of TODAY fails to load when you open it, it now reloads itself once instead of staying stuck.
---
Fixes BUG-{startup-file-cut-off}: a classic script that fails while the page is loading triggers one reload before startup begins, at most once a minute. Covered by `startup-test`.

Tests: clicks from the shared launcher wait until a moving button holds still (the header slides back when a side panel closes, which matches the December 22 platform-test failure on CI). Every test page records failed files and errors from the moment it opens, and a failed wait prints them; that is what found this bug.
