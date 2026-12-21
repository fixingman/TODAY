---
bump: patch
title: Long-press drag can't leave a stuck copy on screen (BUG-{touch-ghost-stuck})
about: A task you long-press to reorder no longer stays stuck on screen if the list refreshes mid-press.
---
Touch drag now ends cleanly when the pressed row is re-rendered or a second finger lands; see BUG-{touch-ghost-stuck}. `drag-test` covers the detached-row and second-finger paths.
