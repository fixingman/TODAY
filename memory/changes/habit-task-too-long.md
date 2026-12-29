---
bug: A habit gets its default task because the AI's suggestions were a few characters too long
status: ✅ Verified
summary: Good suggestions over 70 characters were thrown away; habit tasks may now be a full sentence.
---
The owner saw a workout habit land with its default task while two other habits got their own. The saved record showed three failed tries within about 4 seconds, and 5 more defaults across the other habits in the previous 14 days. The refused replies are not saved, so today's cause is inferred. On made-up habits with the same prompt, 16 of 40 answers were 72 to 77 characters long and were refused by the 70-character check; nothing else failed.

The 70 limit existed only for these tasks: a person may type 120 for a habit and 500 for a normal task. The owner preferred longer tasks to shortened ones. The prompt now asks for at most 100 characters and the app accepts up to 160. Regression test in `habit-tasks-test`.
