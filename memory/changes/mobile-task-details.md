---
bump: patch
title: Keep mobile task rows evenly spaced (BUG-{mobile-task-row-spacing})
about: Fixed extra gaps around tasks with email context or Pomodoro counts on phones.
---
On touch screens, remove hidden enhancement markers and Pomodoro counts from layout. Keep the 24px email button without increasing the line height, and keep completed tasks' visible counts. The Gmail browser suite checks the gap for short and wrapped titles and verifies the email card still opens.
