---
bump: patch
title: Explore's button is marked as open while Explore is still loading (BUG-{explore-button-late})
about: The Explore button lights up right away when you open it.
---
`sidebar.prepare()` opened the frame without updating the header, so the button stayed off until Explore's code arrived. Fixes BUG-{explore-button-late}. Found by repeating suites on a busy machine: `accessibility-test` failed 1 time in 5. It now checks the state in the same moment as the click, and waits for panels whose styles load late.
