---
bump: patch
title: Show the AI habit task first when online (BUG-{habit-task-fallback-swap})
about: When you're online, fresh habit tasks wait for AI before they appear.
---
Fresh habit tasks previously showed the saved action while the AI request was running, so the wording could change on a healthy connection. Wait for up to three attempts before showing the saved action. When offline, show the saved action immediately and retry on reconnect if the task is still untouched. Dropbox merges the other device's suggestion before local reconnect retries. A checked fallback remains an explicit choice, and a stale fallback does not reopen exhausted retries. Browser fixtures cover a slow successful response, retry exhaustion, reload, reconnect and Dropbox merge ordering.
