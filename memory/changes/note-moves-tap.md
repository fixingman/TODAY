---
bug: Morning note moves the list under a tap
status: ✅ Verified
summary: The note arrived one to five seconds after opening and pushed every row down, so a tap could land on the wrong task or miss a ✦. It now opens only after finger, pointer and scrolling have rested for a second.
---
**Cause:** the strip opened as soon as its line was ready, whatever the hand was doing. `ready-card-test` missed a star this way on a slow machine, which is how it was found.

**Fix:** `_openStrip` waits for a second without pointer, touch, wheel or drag events.

**Verified:** `nudge-delivery-test` keeps a finger or pointer busy while the line arrives: the rows stay put until the hand rests, and a new day cancels the held strip.
