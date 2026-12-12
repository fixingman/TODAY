---
bump: patch
title: "Fix compare vote visual and voice register (BUG-nudge-compare-vote-voice)"
about: Compare-panel vote buttons now show the accent highlight when clicked, and all three voices stay in their own register.
---
Two bugs in the nudge-compare panel introduced with v3.21.0:

**Vote visual (BUG-nudge-compare-vote-voice)** — `.nudge-compare-vote.active` was added as `btn-sm primary`, but `.btn-sm.primary` is CSS-scoped to `.connection-row-actions`; the compare cards sit outside that container so the class never matched. Fix: reverted to an `active` class and added a 2-declaration `.nudge-compare-vote.active` rule directly on the compare selector.

**Voice register** — Buddie and Wizard both produced "sir" (butler register) because `NUDGE_VOICE_DIRECTION` had no entry for `'quiet-friend'`, leaving Buddie with no direction, and Wizard had no explicit prohibition on formal address. Fix: added a `'quiet-friend'` direction (casual, no formality, never "sir"), appended `'Address the person as "you" — never "sir"'` to Wizard, and tightened Butler's direction to anchor warmth rather than dry wit. The fallback-gate `voiceActive` was also narrowed to only block raw-observation fallbacks for butler and wizard (the elaborate-styled voices), not for quiet-friend, preserving existing test coverage.
