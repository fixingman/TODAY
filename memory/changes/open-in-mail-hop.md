---
bug: Open in Mail opens the browser before Mail in the installed app
status: 🔧 Local
summary: The installed app's outside-link rule also caught message:, mailto: and tel: links and sent them through the browser.
---
**Report (2026-12-28):** Open in Mail opened Chrome first, then Mail.

**Cause:** `platform.js` listens for link clicks first in the installed app and passed every link of another origin to `window.open(_blank)`. A `message:` link has no web origin, so it matched, and the browser then handed it to Mail. BUG-089 fixed the same symptom for the draft button, which is not a link and never met this rule. The earlier tests ran in a browser tab, where the rule is off.

**Fix:** only http(s) links go to the browser. The regression test runs the page as an installed app and failed before the fix. Whether the installed app on a real Mac now opens Mail with no window in between needs one real click.
