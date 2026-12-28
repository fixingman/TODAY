---
bug: Memory opened from About closes the sidebar instead of going back
status: ✅ Verified
summary: The header control in Memory hid the whole sidebar after About's *see more*.
---
**Cause:** the sidebar kept no record of the panel another panel was opened from.
**Fix:** it now remembers, shows a back arrow named "Back to About" and returns to the same place.
**Verified:** `sidebar-test` on desktop and phone, including the phone's back gesture.
