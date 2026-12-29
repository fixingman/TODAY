# Motion & Animation

> Animation timing, easing, and philosophy.

---

## Philosophy

Motion in TODAY communicates state, not decoration. It's calm, functional, and deliberate.

**The Breath Pattern** — signature motion: slow, gentle pulse that says "I'm alive, I'm waiting."

```js
// WAAPI, never CSS — see "Looping animations" rule below
el.animate(
  [{ opacity: 1 }, { opacity: 0.65 }, { opacity: 1 }],
  { duration: 1800, easing: 'ease-in-out', iterations: Infinity }
);
```

Why 1.8s: slower than heartbeat, calmer than urgency, matches breathing rhythm.

**Small elements (≤ ~10px) pair opacity with scale — opacity alone doesn't read at that size.**
A shallow luminance dip on a handful of pixels is imperceptible; the scale component is what makes
a small breathe visible. Established treatment (done-star, AI badge, nudge dot as of v2.18.26):
`[{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.5, transform: 'scale(0.85)' }, { opacity: 1, transform: 'scale(1)' }]`, 2400ms.
The opacity-only 1→0.65→1 / 1800ms form is for larger surfaces where luminance change has enough area to register.

**Looping animations must be WAAPI (`_breathe` / `_pulseComplete` / `_loopPulse`), never CSS** (rule since v2.17.103). `_forceRepaint`'s `display:none/block` wake passes restart CSS animations from keyframe 0 — a guaranteed visible flash for anything mid-pulse; BUG-028 burned four sub-fixes proving suppress/restore can't hide it. A WAAPI timeline ignores display toggles. Both helpers gate on `prefers-reduced-motion` in JS. CSS animations remain correct for **one-shots** (slide-in, pop, ripple) — `_onWake` clears their classes mid-flight. The single CSS-suppression survivor in `_forceRepaint` is `.config-panel.open` (one-shot slide-up that would replay each pass, BUG-023). `#errorIndicator`'s `errorPulse` stays CSS by exception: it sits outside `#main-app`, untouched by repaint. Splash animations (`splashCursorBlink`, `splashStarBreath`) converted to WAAPI in v2.17.107 — migration complete.

---

## Timing Tokens

| Token | Value | Usage |
|---|---|---|
| `--dur-exit` | 0.12s | Quick exits: chrome dimming away, count flick out, glyph bounce |
| `--dur-fast` | 0.15s | Enter snaps, hover, timer open, count flick in |
| `--dur-base` | 0.20s | General UI transitions, fades (v2.106.14 merged 0.18s and the former `--dur-mid` 0.20s) |
| `--dur-slow` | 0.30s | Recede/reveal, slide-up panels, row entry/exit |
| `--dur-emphasis` | 0.60s | Emphasis beats: milestone pulse, idle glyph; ×2 for the accent glow and age settle |

JavaScript-owned motion must resolve these CSS tokens at animation time through
`_motionDuration()` and `_motionEasing()` in `assets/util.js`. Do not duplicate
their current millisecond or cubic-bezier values in WAAPI options.

`design-lint` enforces this (v2.106.14): any literal duration, `cubic-bezier()` or bare easing keyword in a CSS transition/animation, an inline `style.transition` string or WAAPI `duration`/`delay`/`easing` fails the build. Deliberate rhythms (loop breaths, the Pomodoro tick, splash choreography, the undo window, PiP windows without app tokens, reduced-motion collapse) carry `motion-literal: <reason>` on the same or previous line. Derived beats use `calc()` on a token (`calc(var(--dur-exit) / 2)`).

---

## Easing

| Token | Value | Usage |
|---|---|---|
| `--ease-out` | cubic-bezier(0.16, 1, 0.3, 1) | Overshoot-free deceleration |
| `--ease-spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | Subtle overshoot for panels |
| `--ease-std` | ease | Generic |
| `--ease-in` | ease-in | Exits that accelerate away (count flick out, date swap out) |
| `--ease-in-out` | ease-in-out | Symmetric loops and sweeps |

Never write the bare keyword `ease-out`: it is the browser's gentle curve, not `--ease-out`. v2.106.14 moved its last uses onto the token.

---

## Animation Types

### Explore surface (v3.4.0)
Wide: the panel slides in from the right (`exSlideIn`, `--dur-slow` / `--ease-out`; out `--dur-base` / `--ease-in`) while the list column re-centres over `--dur-slow`. Phone (the owner, November 9): panels appear rather than travel: head and content `fadeIn` (rise `--motion-rise`) over `--dur-fast` / `--ease-out`, the composer `fadeInPlain`; closing fades over `--dur-exit` / `--ease-out`. Switching between open panels does not animate. Reduced motion: none of it moves.

**Closing on a phone (2026-12-29):** a full-screen panel leaves whole (`exSheetOut`: fades and sinks `--space-8`, `--dur-base` / `--ease-in`, desktop's exit turned downward). `close()` gives the page back first, so the list shows through instead of appearing after. Inline Habits folds like a list row (`foldAway`, `--dur-slow` / `--ease-out`). Before, only the contents faded and the opaque sheet vanished in one frame.

Desktop panel changes (v3.7.3) retain the mounted shell without replaying its entrance/exit; only replacement content uses the existing fast transition. An active text caret owns its composer across pointer movement. During task Focus, the peer sidebar recedes through its existing pseudo-surface opacity transition to the shared chrome-recede level; reduced motion reaches the same state immediately.

### Rows: one entry, one exit (v2.106.14)
Every list row (task, habit, Trello card, AI breakdown, synced task) uses the two helpers in `util.js`:

- **Enter — `_rowEnter(el)`:** fade in while rising `--motion-rise` over `--dur-slow` / `--ease-out`.
- **Exit — `_rowExit(el, then)`:** add `.removing` at once (callers and selectors skip leaving rows), fade while height, padding and margin close to zero over `--dur-slow` / `--ease-out`, so the rows below glide up. Removal and `then` run on the animation's own `finished`, never on a timer copying its duration.
- Delete, clear-done, sync removal, Trello removal, AI suggestion/breakdown replacement and new-day graduation all call `_rowExit`.
- Both are WAAPI, so wake repaints neither replay nor cut them. Reduced motion: no entry motion; exit removes immediately.

### Entries (v2.106.14)
Three CSS keyframes cover everything that appears: `fadeIn` rises `--motion-rise` (panels, nudge blocks, error panel), `revealDown` opens downward by `--motion-drop` (opened lists, Memory rows, suggestion chips), `fadeInPlain` appears in place (empty state). Use `--ease-out`. Sheets sliding up from an edge (`slideUp`, triage morph) are a different gesture and stay separate.

### Attention and status pulses (v2.106.14)
Header attention buttons (muted↔accent, 2.4s), the error dot ring (2s) and the PWA steps label (2.5s) run on `_loopPulse` (WAAPI, `ease-in-out` between steps). Header buttons follow their attention classes through one `MutationObserver` (`_syncAttentionPulse`). Reduced motion: no pulse; header buttons hold the accent colour.

### Star Arrival (v2.93.20, one star since the shared AI mark)

A task's ✦ uses `_playEnrichmentArrival()` in `util.js`: one flash to accent when a new result arrives, then it settles in the mark's own resting colour. Duration is seven `--dur-base` beats (1.4s), `--ease-out` on each segment. The WAAPI animation releases itself and survives display-toggle repaints in progress. Cached restoration creates no animation; reduced motion skips it.

### Tag Shimmer (task-tag-shimmer)
One-shot gradient glint that fires when a tagged task (e.g. `work: ...`) is newly added to the list.

- **Technique:** `background-clip: text` + `background-size: 400% 100%` + `background-position` sweep
- **Gradient:** `--muted 0–47%, --accent 50%, --muted 53–100%` — tight accent peak so only a narrow band lights up
- **Arrival timing:** `500ms`, `100ms` delay, two alternate passes — lets the task's `fadeIn` get underway, catches light in both directions, then returns to neutral
- **Interaction timing:** `400ms`, no delay, one forward pass — desktop `mouseenter`; touch devices trigger once as the tag scrolls into view
- **Easing:** `ease-in-out` — symmetrical; glint accelerates in and decelerates out
- **Trigger/state:** `_queueTagArrivalShimmer()` reserves `data-tag-shimmer="arrival-pending"` synchronously, then starts in viewport. `_playTagShimmer()` owns both arrival and interaction classes and refuses a second animation while one is pending or active. This exclusivity prevents hover from replacing an arrival animation (BUG-075).
- **Colour parity:** `.task-tag-shimmer` and `._soon-shimmer` share one gradient rule. Their motion differs intentionally; their paint must not drift.
- **CSS rule:** looping animations must use WAAPI (see rule above); this is a one-shot, so CSS is correct here

### Task Completion
- Checkbox fills with accent color
- Checkmark SVG pops in: `scale(0.5)→scale(1)` + `opacity:0→1` (`checkPop`, 150ms, GPU-composited). Replaced `stroke-dashoffset` at v2.17.71 — paint-triggered stroke draw lagged during iOS JIT warmup (~30s window).
- Particles drift upward from the completed checkbox centre (ember drift). `fireEmberDrift()` converts CSS client coordinates through the live canvas rect before drawing, because mobile `100dvh` and the backing-buffer height may differ.
- Haptic feedback (success pattern)
- Sound: soft completion tone

### Task Input Bounce
- The native input remains authoritative; an `aria-hidden` mirror supplies the one-shot character bounce.
- Mirror spans and insertion ranges use Unicode grapheme clusters. Never split input with `value[i]` or raw `.length`: those are UTF-16 units and can break emoji, skin-tone modifiers, flags, and ZWJ sequences across DOM nodes.
- IME composition and bulk input remain unanimated; reduced motion skips the mirror module entirely.

### Quick Voice Capture
- While Shift+Space is actively listening, the 8px red dot uses `_breathe` with `_KF_BREATHE_SMALL`; persistent capture motion is WAAPI, not a CSS keyframe loop.
- Leaving `listening` cancels the dot animation immediately. Opening, transcription, empty, unavailable, and failure states use text and colour without looping motion.
- Only after a task is actually added, the dot's red fill clears and its `::after` corner fades into an accent check (v2.90.40). This one-shot confirmation does not delay capture or task storage; reduced motion shows the check without transition.
- `_breathe` owns the reduced-motion gate, so the red dot stays visible but still when motion is reduced.

### Async Suggestion and Action States
- A newly delivered inline suggestion completes its `slideDown`, then gives one 0.5s accent-glow ring pulse (`chipPulse`, v2.90.39). The pulse uses `box-shadow`, changes no layout, and is disabled by reduced motion.
- The Gmail draft button crossfades its inner label over `--dur-fast` between Draft reply, drafting…, Copy, and Copied ✓ (v2.90.41). Its width is reserved from the initial label so async progress and confirmation do not move neighboring actions. Reduced motion swaps the label directly.

### All-Done Celebration
- Accent glow pulse (radial, 1.2s fade)
- Extra particle burst
- Double haptic (150ms apart)

### Focus Mode
- Recede begins at the selected row and travels outward: the nearest non-focused row starts immediately and the farthest starts one `--dur-fast` later, with intermediate delays derived from visual distance. Each row dims over `--dur-fast` / `--ease-out`; its noise-blur follows one `--dur-fast` beat later. The focused row stays still. Exit reverses without a stagger — blur dissolves before opacity returns, so no opaque-blurry box appears.
- Chrome recedes on the same beat (v2.82.4): morning nudge, triage bar and the sticky header, to 8%. Only the add bar and mic stay crisp
- The header is pinned `position: fixed` for scroll lock (BUG-098). Local v3.5.1 preserves its current viewport top, including an already scrolled-out logo, and its Today-column width beside Explore (BUG-151). It softens in place instead of reappearing or re-centring. Matching body padding still preserves flow; unlock clears the owned top and restores the adjusted document scroll.
- Header blur uses an interpolable CSS blur (v3.5.3): dim first, then soften. A reference filter snaps on and defeats this entry sequence.
- Timer bar pulses gently when complete
- Controls slide up with spring easing
- Reduced motion skips the outward delay and applies the focused state immediately.

### Feeling Choice Continuity (v2.90.15)
- After the evening reflection choice, unselected words and the question recede over `--dur-fast` / `--ease-out`; the selected whole word acknowledges the tap over `--dur-base` / `--ease-spring`.
- The selected word then travels as one fixed-position clone into the confirmation word over `--dur-base` / `--ease-out`. Never split the word into letters: the continuity is semantic, and whole-word motion avoids the Safari shaping failures that character transforms caused elsewhere.
- Storage and haptics happen synchronously. Motion only explains the state change; it never delays or owns it.
- Reduced motion swaps directly to the confirmation.

### Reorder Settle (v2.90.15)
- Mouse, touch, and Option+Arrow moves share one FLIP path. Every affected row is measured before and after the DOM move, then visually settles over `--dur-base`.
- Neighboring rows use `--ease-out`; the moved row uses `--ease-spring`, giving the landing a small acknowledgement without making the list feel elastic.
- Touch keeps the floating row under the finger and, on release, settles that ghost to the real row before fading it away over `--dur-base` / `--ease-spring`.
- Rapid touch moves cancel the preceding FLIP only after measuring its current visual position, so movement continues from what the person saw rather than stacking transforms.
- Reduced motion keeps the reorder and persistence behavior but skips FLIP and ghost-settle animation.

### Date Tag at Midnight (v2.82.2, BUG-097)
- The header date is written once at init and refreshed by `checkNewDay()` at the day boundary via `window._dateTagRefresh(true)`, so a tab left open across midnight follows the day without a reload or a return to the splash.
- Crossfade, deliberately slower than the count flick: fade out `--dur-base` ease-in, swap text, fade in `--dur-slow` `--ease-out` with a 3px rise. Tokens are read from `:root` at call time so JS and CSS share one clock.
- One-shot, so WAAPI is fine (the looping rule does not apply). `fill: forwards` on the exit is cancelled before the enter so it cannot re-assert. Reduced motion swaps the text with no animation; same-day calls are no-ops.

### New-Day Settle (v2.83.0)
- At the midnight boundary the list used to snap: done rows vanished into Past and age buckets stepped in one frame. Now two beats on the same clock as the date crossfade.
- **Graduation:** rows leaving for Past fade and collapse height and padding to zero over `--dur-slow` / `--ease-out`; the re-render waits for the last one. `fill: forwards` is fine because the rows are replaced wholesale.
- **Age:** after the re-render, rows whose bucket changed ease from the old opacity to the new over a deliberately long 1.2s. The old value is read from the stylesheet by briefly restoring the old bucket, so the opacities live in one place. This is the only time age dimming is visible as motion; every other day you only see its result.
- Both WAAPI: midnight often coincides with a wake repaint, whose display toggle would restart a CSS animation from keyframe 0. Reduced motion skips both. Helpers `_newDaySnapshot` / `_newDayCollapse` / `_newDaySettle` in `day-lifecycle.js`, wired in `checkNewDay()`.

### Triage Bar → Sheet Morph (v2.90.42, fixed v2.90.45, v2.90.48, v2.90.51)
- Geometry: both keyframes read `--triage-morph-x/y/sx/sy`, set by `_setMorphGeometry()` from the bar's real box (captured when the bar is tapped) against the panel's untransformed `offset*` box, with `transform-origin: center bottom`. The sheet starts and ends exactly as the bar. CSS defaults (`0, -72px, 0.60, 0.13`) apply only if the bar was never laid out.
- Opening: `#triagePanel.triage-morph-opening` runs `triageMorphUp` (`--dur-slow`, `--ease-out`); the backdrop fades in on the same beat. Title, buttons and list stay hidden (`.triage-morph-active`) until 200ms, then fade in over 130ms. The title is hidden too (v2.90.51): the non-uniform scale squashes text, so the shell travels as a plain shape in both directions.
- `triage-morph-opening` stays on for as long as the sheet is open. The panel's base rule is `animation: slideUp`; removing the class swaps the animation back to `slideUp`, which replays from `translateY(100%)` — the sheet drops off-screen and rises again (the v2.90.42 defect).
- Minimise (outside tap, Escape): the exact reverse. `triageMorphDown` shrinks the opaque sheet (ends at 0.95, matching the opening's start) into the bar's box while the backdrop fades; content hides immediately. After `--dur-slow` the bar appears in the same frame with its fade transition suppressed, the overlay is hidden, and focus returns to Review if it was inside the sheet. `_a11yCloseDialog` is called with `hide: false` — the `hidden` attribute hits `[hidden] { display: none !important }`, which beat the `.triage-morph-closing` override and cut the collapse on its first frame (the v2.90.42–47 defect). Re-opening mid-collapse cancels the pending hand-off.
- Reduced motion: opening falls back to `slideUp`; closing hides instantly and hands off to the bar with no delay.

### Idle Companion
- Fade in over 0.6s
- ASCII animation (creature-specific timing)
- Fade out on activity (0.6s)

### Week Grid Bars (v2.17.59)
- `.week-col-bar-fill` height transitions `--dur-slow` / `--ease-out` — bars settle into
  shape rather than snapping when the About panel opens. Communicates the week's rhythm.

---

### Splash Screen Sequence (v2.65.3)

Strict order — each step gates the next:

1. **Fonts ready, stored season files read (first visit: no wait)** → `startSplash()`; the season picture fades in when it arrives (`season-cover`, `--dur-emphasis`) — star scales in (450ms), typewriter begins (rAF, ~38–60ms/char)
2. **Typewriter done** → cursor blinks 500ms → optional poem coda → `_onSplashAnimDone`
3. **App load done** (`_onAppLoadDone` from window.load sync) → `_doSplashDismiss`
4. **Dismiss fires** — `TO` fades for 250ms; `DAY` starts at 150ms; date starts at 200ms; `sBurst(_burstX, _burstY)` fires at 300ms
5. **Coda exits** — poem lines and author fade for 700ms each with a 250ms stagger, beginning at 300ms
6. **Overlay exits** — after the last coda fade (420ms fallback without coda), splash fades for 420ms
7. **450ms later** — splash DOM and particle canvas are removed; app children reveal with an 80ms stagger

**Canvas coordinate rules:**
- Buffer and drawing coordinates: `innerWidth × innerHeight` CSS pixels; width/height attributes are refreshed on resize
- Never use `inset:0` alone on canvas — some browsers use the `width` attribute as intrinsic CSS size
- Burst origin captured at `startSplash+600ms` (post-transition), not at dismiss time

**Logo reveal = single-unit opacity fade (v2.18.27, BUG-032 seventh pass).** The staggered
per-letter rise (`splashLetterRise`) was removed after six passes of fighting iOS glyph raster.
**Rule: never animate per-letter transforms on text.** Starting a CSS `transform` animation on
iOS/WebKit promotes each letter to its own compositing layer *at animation start* and re-rasters
the glyph at that moment — so glyphs can visibly repaint mid-motion no matter how the reveal is
timed; avoiding `will-change` does not prevent it (the animation itself promotes). Text may fade
(opacity) or appear (typewriter), but per-glyph motion is structurally unsafe. Current model:
`#splash-logo` base `visibility:hidden; opacity:0`; after the fonts gate, `startSplash` flips
visibility (nothing paints — still opacity 0) and fades the whole logo to 1 over `.5s
var(--ease-out)` — one unit, one layer, one raster. Ceiling path (fonts unconfirmed at 2000ms)
reveals statically with no fade.

**Logo exit = two word layers (v2.65.3, BUG-076).** `TO` and `DAY` each have one stable
wrapper and one opacity animation. Never return to separate per-letter opacity animations:
Safari/WebKit could retain `O` and `AY` after later sibling fill states were lost. Exit keyframes
are explicit `1 → 0`, and the underlying inline opacity is also set to zero so a compositor/fill
handoff cannot reveal a completed word. Letter markup remains separate only for the white/accent
colour split; individual letters own no animation.

---

## Rules

1. **Never block interaction** — animations complete async
2. **Meaningful, not decorative** — every motion communicates state
3. **Calm, not urgent** — prefer slow fades over snappy transitions
4. **Respect reduced-motion** — check `prefers-reduced-motion`
5. **Height reveals fit their content** — open with `grid-template-rows: 0fr → 1fr` on a `min-height: 0; overflow: hidden` child, never a fixed `max-height` cap: wrapped content is clipped on phones (BUG-140, an 80px cap hid the strip's reason chips). Hide the collapsed state with `visibility` so its controls leave the tab order.
