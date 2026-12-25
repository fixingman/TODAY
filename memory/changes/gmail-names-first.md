---
bump: patch
title: Tasks find their email more often
about: Tasks find the right email more often, including emails in Swedish.
---

Fourteen of the owner's real tasks were run through the real searches and the real judge (counts only
here), twice each. Before, 2 showed an email. Now 8 show the right one both times, one shows a loose match,
one shows its email in one run of two, and four show nothing. Previews of the latest message only, so the
app, which reads up to three messages per conversation, may differ.

- **Search:** names outrank longer words, so a short name such as an airline's is no longer dropped
  from a long task. The wider second search uses the task's names and skips newsletters, job alerts and
  other bulk mail, which filled the five places. Links in a task are ignored.
- **Check:** BUG-gmail-right-email-dropped.
- **Fewer AI requests:** a habit's daily task is no longer looked up, and a loose search that only
  matched bulk mail now ends without asking the AI.
- `gmail-test` covers names, the bulk filter, habit tasks, emails in another language and the corrected pick.
- Docs: the owner approved sending today's Calendar event names with the morning request (not built yet).
