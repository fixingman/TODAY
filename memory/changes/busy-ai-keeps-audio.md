---
bump: minor
title: A busy AI no longer costs you part of a recording (BUG-{chunk-dropped})
about: When the AI is busy, TODAY keeps your recording and tries again. If it still can't be read, you get a Try again button.
---
A chunk was tried twice in a row and dropped. It is now tried again after 1, 5 and 15 seconds, then kept in memory: earlier pieces are read when listening ends, and the review sheet says how much is missing with "Try again". A used-up quota or refused key is not retried but kept too. Closing the sheet still ends the audio. Redraws keep the tasks you tapped. Voice notes ask twice more when the AI answers 5xx. Fixes BUG-{chunk-dropped}.
