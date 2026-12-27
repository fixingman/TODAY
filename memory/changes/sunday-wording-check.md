---
bug: Sunday recap showed only totals although an observation was ready
status: ✅ Verified
summary: The recap's wording check knew one phrasing per observation and dropped good sentences, so Sunday showed "N done · focus time" alone.
---
**Cause:** `_weekReflectionCarriesInsight` looked for fixed words. For "let go, mostly replaced" it wanted "room for something else"; the writer said "something new". With fictional findings, 12 of 12 replies failed for that observation, and one other observation could never pass.

**Fix:** the check accepts ordinary phrasings. A reply that still fails is replaced by the finding's own sentence.

**Verified:** 48 of 52 fresh model replies about fictional findings now pass, across all observations; the other four fall back. `observation-pool-test` and `about-test` cover both.
