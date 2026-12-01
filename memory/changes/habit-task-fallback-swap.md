---
bug: Fresh habit task changes after appearing in Today
status: ⏳ Verify
summary: Wait for AI before showing the online habit task.
---
The list used to render the saved action before calling AI, even with a healthy connection. The online path now shows the AI result or, after three failed attempts, the saved action. Offline access still shows the action immediately. Browser fixtures verify the normal online path and disconnected recovery. Verify in regular use on the deployed version.
