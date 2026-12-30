---
bump: patch
title: The error dot is small and sits in the header line (BUG-{big-error-dot})
about: The red dot is smaller and now sits next to your done count.
---
`background` came after `background-clip`, which reset it, so the 24px tap area was painted. The dot is an 8px element inside the button, before the done count on every screen; its log opens under that line. Fixes BUG-{big-error-dot}.
