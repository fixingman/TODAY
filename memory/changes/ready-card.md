---
bump: minor
title: Tap the ✦ to open what is ready for a task
about: Tap the ✦ on a task to see what TODAY found for it, from your email or the web, on phone and desktop. It replaces Ask in Focus.
---
The ✦ on a task is now a button everywhere. It opens one card under the task with the email match and the web answer, answer first, source after. Until now the web answer had no star on a phone, and on desktop both needed a Focus session. Opening the card starts no session, no lookup and no draft; a second tap or Esc closes it, and Focus still shows the same blocks under its timer.

At most three tasks show an unopened star at a time, newest answers first. Pressing the star never starts a drag, and the card stays under its task when rows move. `mailMatches` now also keeps web answers and whether an answer was opened, for the two-week check.

Ask in Focus is removed with its prompt, votes and wording store; `today_focus_wording_v1` is deleted at startup. Focus makes no AI request of its own. The app shell is about 13 KB smaller.

A delete check in `task-actions-test` waited a fixed time and failed once on a slow CI machine; it now waits for the row to go.
