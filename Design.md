# TODAY — Design System

> The single calibration document. Every design decision starts here; every detail file is linked below.

---

## North star

**TODAY is a longitudinal companion.** It accumulates real understanding of you — not productivity stats, but your relationship with your own commitments. Over time it helps you see yourself more clearly, so you can make different choices.

The morning is the signature beat. Everything else supports or follows it.

---

## Philosophy

**One screen. One day. One list.**

- No productivity ledger to maintain. Completed tasks leave Today; bounded Past and Memory records support retrieval and recognition.
- No projects, no labels, no priorities, no due dates.
- No anxiety. Calm, dark, focused.
- Offline-first. Works without internet after first load.
- No preference knobs. Personalization is observed behavior + opt-in connections, never settings.

**The identity sentence:** *TODAY is a list that ends.*

**The one line no one else can say:** the empty state is the reward, not the failure.

**The walls (non-negotiable):** no labels/categories · no stream extraction (Slack/Gmail) · calendar as input only, never output · component modules, no build step · manual task order is intent-encoded by drag, never auto-sorted.

→ Full voice, vocabulary, Wallpaper Test case law: `memory/design/Philosophy.md`
→ Positioning language, pitch beats, copy rules: `memory/design/Positioning.md`

---

## Token index

The canonical tokens live in `:root` in `index.html`; this index and `memory/design/Tokens.md` are references. Aliases (short names) are used in component CSS. Derived values in isolated documents come from the opener’s tokens where possible.

| Category | Key tokens | Alias |
|---|---|---|
| Background | `--color-bg #0e0e10` · `--color-surface #17171a` · `--color-surface2 #1f1f24` | `--bg` · `--surface` · `--surface2` |
| Text | `--color-text #e8e8ec` · `--color-muted #80808d` | `--text` · `--muted` |
| Accent | `--color-accent #c8f060` · `--color-accent-dim rgba(200,240,96,0.12)` | `--accent` · `--accent-dim` |
| Danger | `--color-danger #ff5f5f` | `--danger` |
| Typography | `--font-mono 'DM Mono'` · `--font-display 'Syne'` | — |
| Sizes | `--text-sm 11px` · `--text-task 13.5px` · `--text-md 14px` · `--text-lg 16px` | — |
| Spacing | `--space-1…6`, `--space-8`, `--space-20` (4–80px, 4px base scale) | — |
| Layout | `--add-task-bar-height 72px` · `--panel-max-width 420px` | — |
| Motion | `--dur-exit 0.12s` · `--dur-fast 0.15s` · `--dur-base 0.20s` · `--dur-slow 0.30s` · `--dur-emphasis 0.60s` | — |
| Easing | `--ease-out cubic-bezier(0.16,1,0.3,1)` · `--ease-spring cubic-bezier(0.34,1.56,0.64,1)` · `--ease-std` · `--ease-in` · `--ease-in-out` | — |
| Distance | `--motion-rise 6px` · `--motion-drop -4px` | — |
| Z-index | `--z-header 11` · `--z-modal 100` · `--z-splash 500` | — |

**Rules:** no hardcoded hex/rgba outside `:root` · no `transition: all` · no undefined CSS vars · no hardcoded motion durations/curves (`motion-literal:` marks deliberate rhythms). Enforced by `scripts/design-lint.mjs`.

→ Full token table with usage notes: `memory/design/Tokens.md`

---

## Component conventions

### Runtime ownership
- `assets/runtime.js` loads first. Components publish frozen APIs via `Today.define(name, api)`; consumers resolve via `Today.use(name)`.
- All UI actions declared in markup as `data-today-click` / `data-today-change` / etc. No inline event attributes.
- Compatibility globals are transitional; `scripts/component-contract-test.mjs` owns the enforced inventory. New APIs belong on `Today`.
- Deterministic logic lives outside DOM: `sync-merge.js`, `suggestion-policy.js`, `noticed-model.js`, `focus-session.js`.

→ Full contracts, task row spec, accessibility contract: `memory/design/Components.md`

### CSS structure
Where a style goes (CSS architecture review, 2026-11-30):

| Layer | Holds | Lives |
|---|---|---|
| Tokens | custom properties only | `:root` inline in `index.html` (first paint) |
| Base | reset, type, app shell, anything on screen at start | inline in `index.html` |
| Shared components | pieces two or more screens use (buttons, rows, panels, memory items, dream rows) | the marked "Shared components" section, inline in `index.html` (started with the Memory move: Memory and Explore rows and actions) |
| Features | everything one screen owns, incl. its phone, focus and reduced-motion variants | one lazy file per screen in `assets/` (`capture.css`, `exploration.css`, `memory-view.css`, `triage.css`, `connections.css`, `habits.css`; the shared panel-swap animation is inline) |

- **Ownership follows the screen that renders the markup**, not the module that writes it. A screen's selectors live only in its file; a selector two feature files need moves to the shared section, never into both.
- **Feature files load through one loader:** `await Today.use('styles').load(name)` before the screen shows. If the file fails, the screen stays hidden (and capture does not record). No ad-hoc `<link>` tags.
- **Screens that open instantly keep opening instantly:** warm the file before it is needed (at idle, or when its entry point appears, as the 8pm bar warms `triage.css`; a sidebar panel registered with `styles: name` is waited for by `sidebar.open`), then on open check `Today.use('styles').ready(name)`: open now if true, otherwise await `load(name)` and open then. Never open unstyled.
- **Lazy files keep a fixed order** (`ORDER` in the loader, util.js), whatever loads first. A file that restyles another screen's markup at equal specificity (Explore over the Connections panel it mounts, a lint `guests` entry) is listed after it.
- **Load order decides ties.** Feature files load after the inline styles, so an equal-specificity rule moved out wins where it used to lose. Move a screen's state rules (`.focusing …`, `body.ex-open …`, media queries) together with it, and prove the move with the comparison script.
- **Every CSS file is precached** (`CACHE_APP_SHELL` in `sw.js`) and is linted like inline styles.
- **PiP windows keep their own inline `<style>`**: a separate document cannot inherit page CSS (see Tokens.md, PiP Window Tokens).
- **No `@layer` yet**: unlayered styles beat layered ones and `!important` reverses inside layers; revisit once most CSS is in files.

Enforced by `scripts/design-lint.mjs` (ownership map in `scripts/css-owners.mjs`, which also tells CI which screen's tests a style change needs):
- **Ownership map** (`OWNERS`): an owned token used in any other file fails. A screen moving to its own file adds its entry in the same change; shell pieces that stay inline are listed as exceptions.
- **Copies:** two rules styling the same piece share one rule (a selector list). Rules that only happen to share declarations stay separate; merging them would tie unrelated pieces together.
- **Ceilings** (`CEILINGS`): `#id` rules, `!important`, repeated rule bodies (3+ identical declarations). Above the ceiling fails; below it fails until the ceiling is lowered to the new count, so the numbers only fall.

**Moving CSS:** run `node scripts/css-compare.mjs` (25 views: every screen on desktop and phone, capture, focus on a task and a habit, Explore beside the list, triage bar and sheet, reduced motion) and ship only on `✓ CSS COMPARE: IDENTICAL`. One screen per release.

### Motion rules
- **Looping animations → WAAPI only** (`_breathe` / `_pulseComplete`). CSS animations restart from keyframe 0 on `display` toggle — that is a guaranteed flash (BUG-028, four sub-fixes).
- **One-shots → CSS is correct** (slide-in, tag shimmer, completion pop).
- **Motion communicates state, not decoration.** Every animation must explain what changed.
- **Always gate on `prefers-reduced-motion`.** JS gates use `_motionDuration()` / `_motionEasing()` from `assets/util.js`; never hardcode ms or cubic-bezier values in WAAPI options.
- **Never animate per-letter transforms on text.** WebKit promotes each glyph to its own compositing layer and re-rasters mid-motion (BUG-032, seven passes). Text may fade or typewriter; per-glyph transforms are structurally unsafe.

→ Full timing table, animation catalog, splash sequence: `memory/design/Motion.md`

---

## AI surface rules

Proactive observations must pass three gates before prose generation:
1. **Evidence** — repeated behavior, a clear self-comparison, or a relationship with observations on both sides.
2. **Novelty** — something the visible list, grid, or counters do not already show.
3. **Usefulness** — it could change a choice. A true statement that leads nowhere fails this gate.

If any gate fails, there is no pool observation; an observation-only surface stays silent. Code selects the pool relationship; the model phrases it. The ordinary morning task-reading track remains separate: it uses current task facts and personal context, may offer a quiet orientation, and is not silenced by pool abstention or ordinary “not really” feedback. Its grounding, delivery and dismissal guards still apply. See `memory/architecture/AI.md` → Daily Nudge.

**Wallpaper Test:** every recurring surface must deliver value every appearance or be iterated/removed. Day 14 is the test, not day 1. → `memory/design/Philosophy.md`

**AI surface placement:** cluster at day boundaries (morning nudge, evening triage, Sunday reflection). The former Monday intention is paused until it has a distinct week-scale evidence contract; a new label on today's task list is not one. Mid-day surfaces require an equivalently bounded task or session moment. New surfaces must have an observable downstream outcome before shipping.

**Prompt rules:** state the principle, never worked examples · the person is the subject, never a container · an insight catches a blind corner; a count restates the visible.

### The AI mark

✦ means AI, and only AI. One drawn star (`.ai-star`, `_AI_STAR` in `util.js`) everywhere; never a text glyph, a dot or an arrow for something the AI made.

| Where | Colour | Meaning |
|---|---|---|
| Task, ready | `--color-ai-ready` (soft white) | Something is ready and not opened yet |
| Task, seen or written | `--muted` | Already opened, or the AI wrote the line itself |
| Morning line | `--accent`, breathing | Today's AI line; a default line carries no ✦ |
| Buttons, headings, habits, suggestions | the text's own colour | This part is AI |

- Green never rests in the task list. A new answer flashes green once, then settles.
- One star per row, joined to the last word. 9px on tasks, 12px in the morning line and headings.
- ↗ only means "opens outside TODAY". Dots stay for recording and habit history.
- Exception: the ✦ of "All done", which is the brand star.

→ Full personalization inventory, memory type taxonomy, evidence boundary: `memory/design/Personalization.md`

---

## Tone

TODAY speaks like a calm, present friend.
- Human, not technical: "rest" not "Close", "breathe" not "Pause", "Forget" not "Disconnect"
- Present tense, active voice. No exclamation marks. No gamification language.
- Labels: 1–3 words. Status messages: 1 short sentence.

Vocabulary and banned phrases are enforced by `scripts/design-lint.mjs`. → `memory/design/Philosophy.md`

---

## Design file index

| File | What's in it |
|---|---|
| `memory/design/Philosophy.md` | Core principles, Wallpaper Test with case law, vocabulary, tone |
| `memory/design/Tokens.md` | Full token table (colors, type, spacing, motion, opacity, z-index) |
| `memory/design/Components.md` | Task row, habit row, add bar, triage, focus timer, accessibility contract |
| `memory/design/Motion.md` | Animation catalog, timing tokens, WAAPI vs CSS rule, splash sequence |
| `memory/design/Personalization.md` | Intelligence contract, personalization data inventory, memory types |
| `memory/design/Positioning.md` | External language, pitch beats, copy rules |
| `memory/design/ProductThinking.md` | Product designer role, question sequence, the walls, constraint-first reasoning |
