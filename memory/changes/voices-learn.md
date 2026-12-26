---
bump: minor
title: Each morning voice learns from its Compare voices votes
about: Butler, Wizard and Buddie now each learn how to sound from your votes in Compare voices.
---
`voicePrompt` takes the Compare voices votes and adds a short note for the voice being written: up to three recent lines the person liked, up to three marked "voice off", and a request for plainer wording after "unclear wording". Only votes from the last four weeks, only the voice's own, and only the manner: reasons about the subject are ignored. Without such votes the prompt is unchanged. It applies to the daily note, the pattern note and Compare voices.

A live trial with fictional facts and votes (15 pairs, judged blind) put 12 closer to the liked manner than the same line written without votes; reuse of old jokes did not rise.

**Checks:** `nudge-test` covers which votes count, the daily request for each voice and all three Compare cards.

Also fixed: `styles-loader-test` failed now and then on a busy machine. The service worker's precache could use up the one failure planned for the page's own stylesheet request; only the page's requests are failed now.
