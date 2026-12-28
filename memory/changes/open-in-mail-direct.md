---
bump: patch
title: Open in Mail goes straight to Mail in the installed app (BUG-{open-in-mail-hop})
about: Open in Mail now opens your mail app directly, without a browser window first.
---
The installed app's outside-link rule in `platform.js` now covers http(s) links only. The email action row shares one text line: the nested feedback group no longer adds the row's top gap a second time, and links use the buttons' line height. Tests: `gmail-test` (link routing in the installed app, one text line).
