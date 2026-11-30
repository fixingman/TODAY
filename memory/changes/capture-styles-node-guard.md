---
bump: none
title: util.js registers the capture-style module only inside the app
---
The previous engineering release failed `timezone-test` and `mailto-test`, which load util.js in Node without the `Today` runtime; `Today.define` threw. Registration is now guarded with `typeof Today === 'object'`.
