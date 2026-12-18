---
bump: patch
title: Compare voices picks the fact once and every voice writes about it
about: Compare voices now picks what to say once and has each voice write that same thing, so the cards are comparable and fewer requests can time out.
---
Owner report (2026-12-18, production v3.23.6): Buddie and Butler timed out in Compare while
Wizard answered; Butler is the saved voice and its morning note works. Compare ran the whole
morning pipeline per voice, so when there are facts to weigh (deadlines, choices, clashes) the
voice-free choosing request went out three times beside three writers: six thinking requests
at once, each cut at 12 s on that build (24 s since v3.23.7), and each voice could pick a
different fact. The morning strip hides this with its 5 s plain line and background retries.
Compare now shares one choosing request (`sharedChoice`), then writes in all three voices in
parallel: four requests, one fact. nudge-test 3c.2 fails without the change.

Voice wording: the line appended after every voice direction asked to keep the reading "calm and
brief", which flattened Butler and Wizard. It now says the voice shapes wording, rhythm and
imagery and never the facts or their uncertainty. Live trial (fictional fixtures, CLI login):
voiced Wizard lines kept their facts and carried more image. Several fact kinds (recipient,
time clash, recorded focus) are shown as fixed sentences in every voice; that is unchanged.
