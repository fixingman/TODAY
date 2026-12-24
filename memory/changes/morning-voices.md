---
bump: minor
title: Butler, Wizard and Buddie each write the morning line in a voice of their own
about: Butler, Wizard and Buddie now each write your morning line in a voice of their own.
---
**Morning voices** — the three voices were one sentence added to a shared, rule-heavy prompt, so they read alike, and the line came out as a dry fact with a remark after it. `assets/nudge-voices.js` (lazy, precached) now gives each voice its own prompt with five fictional example lines in which the fact travels inside the voice. The writer sends four drafts and its favourite; the app shows the favourite, or the next draft that passes the existing length, grounding, deadline and repeated-miss checks, without another request. Broken JSON never reaches the strip.

The morning line alone moves from `claude-sonnet-5` to `claude-opus-5-6` at low effort (about twice the price per token, for one short request a day). Other AI features keep Sonnet. The provider row in Connections says "Claude" instead of "Claude Sonnet".

Bench: `--list` replays the everyday path, and each build now writes with the model its own proxy asks for. On ten private mornings: judged true 48% → 80%, voice matched blind 41% → 93%, restating the screen 28% → 25%. Details: `docs/morning-line-rebuild.md` → Phase 1 as built.

Tests: `nudge-test` covers favourite, refused favourite, odd reply and broken JSON; `ai-assist-unit-test` pins the model and effort to this surface.
