---
bug: A time limit in a habit note was read as wanting to do the habit less
status: ✅ Verified
summary: A note such as "less than 20 minutes" made TODAY treat a habit being built as one being cut down, so its daily suggestions were written as replacements for an urge.
---
**Cause:** `REDUCE` in `habit-task-policy.js` matched "less" and "no more" on their own.

**Fix:** "less than" and "no more than" are limits and no longer match.

**Verified:** `habit-task-policy-unit-test` covers both phrases and keeps "Less …", "No …" and "cut down" as reduction goals.
