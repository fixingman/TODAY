---
bug: Undo drops below the assistant's message when a side panel is open
status: ✅ Verified
summary: A wrap rule for the docked panel let the button fall to its own line.
---
Reported from desktop with a screenshot. With a panel open, `.undo-main` could wrap, so a long message pushed Undo to a second line, indented by its own padding. Verified by `assistant-inbox-test` at four sizes; it fails without the fix.
