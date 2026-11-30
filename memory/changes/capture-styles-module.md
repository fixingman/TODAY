---
bump: none
title: Capture-style loader is a Today module, not a new global
---
v3.17.11 dev CI failed `component-contract-test`: the new `_captureStyles()` was a top-level function, growing the global compatibility surface to 121 (cap 120). It is now `Today.define('capture-styles', { load })` in util.js; meeting.js and voice-capture.js call `Today.use('capture-styles').load()`. Behaviour unchanged.
