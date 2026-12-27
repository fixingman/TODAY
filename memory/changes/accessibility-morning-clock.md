---
bump: none
title: The accessibility test keeps its morning clock until the note is open
---
The morning note opens only after the pointer has rested for a second. `accessibility-test` set the clock to 9 for one call, so after noon the held opening read the real hour and stayed closed, failing dev CI for v3.35.0. The clock now stays at 9 until the note is visible. Test only.
