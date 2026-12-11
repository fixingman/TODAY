---
bump: patch
title: Morning nudge shows AI text with butler or wizard voice (BUG-nudge-voice-chooser)
about: Selecting the butler or wizard voice now shows an AI-written morning nudge instead of the stats fallback.
---
Voice direction was injected into the chooser request, which needs JSON output; the model returned prose instead, leaving voice mornings on the stats fallback. See BUG-nudge-voice-chooser.
