---
bump: patch
title: Undo stays in one place beside its message (BUG-{undo-below})
about: The Undo button stays in the same place, however long the task's name is.
---
The docked-panel `flex-wrap` on `.undo-main` is gone: the message shrinks and takes the lines it needs (`text-wrap: balance`, so no single word is left alone), long unbroken names break, and the buttons keep their place. The last button's label now meets the edge the reasons row uses. The box has one width and Undo sits on the message's last line, so a longer name no longer moves the button. Applies to removed tasks and archived habits too. Fixes BUG-{undo-below}.
