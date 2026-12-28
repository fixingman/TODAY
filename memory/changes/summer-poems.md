---
bump: patch
title: Three more summer poems, and a lighter start
about: Three new summer poems, and TODAY has a little less to load when it opens.
---

Kālidāsa, Li Po and Suiriū, already approved as season poems, join the summer rotation; their season days stay.
The source notes, half of `poems.js` and never shown, moved to `docs/poem-sources.json`: about 22 KB less raw
startup code after the three additions. All 157 earlier poems are unchanged, in the same order, so only summer
days get a different poem. `smoke-test` pairs every poem with its source; `seasons-test` keeps the shared three identical; the source file is mapped to the poem checks.
