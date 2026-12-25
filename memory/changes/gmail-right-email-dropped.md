---
bug: The right email was found and then thrown away
status: ✅ Verified
summary: Email context dropped correct matches whose summary was in another language than the email, or whose number sat outside the copied phrase. The copied phrase is now shown instead.
---

Claude picked the right conversation, then the check on its one-line summary refused it: the summary
had to share a word with the copied phrase, which an English summary of a Swedish email never does.
Sometimes the phrase was copied from one candidate and the number beside it named another. The phrase
is an exact copy, so it is now shown when the summary fails the check, and it decides which email is
meant when it is found in exactly one. An invented phrase still shows nothing.
