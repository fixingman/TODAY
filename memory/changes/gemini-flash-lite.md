---
bump: patch
title: Voice notes, meetings and the Gemini option move to Gemini 3.5 Flash-Lite
about: Voice notes and meeting notes now use a current Google model, after the old one was retired.
---
Google retired Gemini 2.5 Flash on 2026-12-01 and redirects its calls. `transcribe.js`, `meeting-extract.js` and `ai-assist.js` now name the replacement, ask for its minimum thinking level, send no sampling settings, allow some tokens for thinking, and read every text part except thoughts. Tests: `ai-assist-unit-test`, `meeting-extract-unit-test`. Not yet tried against the live model: that needs a Gemini key. The email judge was also compared on fictional mail: Haiku 5.5 missed clear matches and once picked a paid invoice, so the judge stays on Sonnet 5; `gmail-judge-eval` gained five cases.
