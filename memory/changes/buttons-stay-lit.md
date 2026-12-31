---
bug: Buttons stay lit after a tap on a phone
status: ✅ Verified
summary: 66 mouse hover styles also applied to touch, where hover sticks.
---
Found after the checkbox fix: the same mistake was in 66 older rules, the three top buttons included. Tests checked what a tap does, not how the button looks afterwards, and the design lint had no hover rule. Verified by `task-actions-test` with real touch taps; it fails without the fix.
