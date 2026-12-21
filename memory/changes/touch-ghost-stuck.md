---
bug: A long-pressed task stays stuck as a narrow vertical copy at the top-left
status: ⏳ Verify
summary: After a re-render or a second finger during a long-press, the drag copy stayed pinned on screen.
---
Reported from an iPhone screenshot on 2026-12-20 ("Buy orchid fertiliser" stuck as a one-letter-wide column over the header). It couldn't be reproduced on demand.

**Cause.** Touch drag listened for `touchmove`/`touchend`/`touchcancel` on `document` only. When a re-render (sync arrival, rollover, a Soon pull) replaces the pressed row, iOS keeps firing the touch's events on the detached node, and those never bubble to `document`. So the drag never ended, and its ghost (a `position: fixed` clone) stayed. The long-press timer could also fire on a row already detached, cloning it at zero width, which gives the one-letter column. A second `touchstart` while a ghost was live started another ghost and orphaned the first.

**Fix** (`assets/drag.js`). Touch events are relayed from the pressed element while it is detached. A press whose row is gone by the time the timer fires is abandoned. A move or end on a detached source cleans up instead of reinserting the stale node. A multi-finger start, or a start while a ghost exists, clears state and never drags. Cleanup also clears any stale `.dragging` in the list.

**Test.** `drag-test` "a re-rendered row or a second finger never leaves a stuck ghost" fails before the fix (stuck ghosts, `.dragging` left behind) and passes after it. Installed check: long-press reordering still works on the iPhone, and no stuck copy appears over normal use.
