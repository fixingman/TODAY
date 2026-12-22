---
bug: late-line-fade
status: ✅ Verified
summary: A tap, a dismissal or noon during the 0.3 s fade to a late morning line did not stop the swap, so the line changed under the finger. The conditions are now checked again after the fade.
---
Found in a November 28 review and fixed in a working copy that was never shipped; found again on December 23 while clearing old copies. The recovered test failed on v3.27.2 (a touched line was still replaced) and passes with the fix.
