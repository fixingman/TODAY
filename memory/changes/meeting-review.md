---
bump: patch
title: The capture review screen loads separately from startup
about: TODAY has a little less to load when it opens.
---
Moved the review shown after a recording (tasks, dream reading, titles) from `assets/meeting.js` to `assets/meeting-review.js`, about 6 KB off the startup size limit. It loads when the page is idle and again when a recording starts, and is precached for offline use. Recording, adding and discarding stay in `meeting.js`: if the review file cannot load, the tasks still show and can be added, and the failure is logged. `meeting-test` covers a late file and a missing one.
