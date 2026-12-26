# Design Tokens

> `index.html` → `:root` is authoritative. This reference documents the canonical values and aliases; it does not define a second palette.

> Tokens stay inline in `index.html` so the first frame is styled; feature stylesheets in `assets/*.css` use them and never define their own (design lint checks those files too). The one exception is PiP, below. Where each style goes: Design.md → CSS structure.

---

## Colors

### Core Palette

| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#0e0e10` | Page background |
| `--color-surface` | `#17171a` | Card / hover surface |
| `--color-surface2` | `#1f1f24` | Elevated surface (panels) |
| `--color-border` | `#2a2a30` | Decorative separators only |
| `--color-control-border` | `#636370` | Interactive boundaries on the main surface |
| `--color-control-border-elevated` | `#6b6b78` | Interactive boundaries on elevated panels |
| `--color-text` | `#e8e8ec` | Primary text |
| `--color-muted` | `#80808d` | Secondary / placeholder text on the main surface |
| `--color-ai-ready` | `#c4c4cc` | ✦ on a task: ready, not opened yet (Design.md → The AI mark) |
| `--color-muted-elevated` | `#858594` | Secondary / placeholder text on elevated panels |
| `--color-art-muted` | `#6b6b78` | Muted stroke/text for canvas-rendered statistics |

**Aliases:** `--bg`, `--surface`, `--surface2`, `--border`, `--control-border`, `--text`, `--muted`

### Accent (Lime Green)

| Token | Value | Usage |
|---|---|---|
| `--color-accent` | `#c8f060` | Primary accent |
| `--color-accent-dim` | `rgba(200,240,96,0.12)` | Ghost accent bg |
| `--color-accent-hover` | `rgba(200,240,96,0.18)` | Accent bg on hover |
| `--color-accent-glow` | `rgba(200,240,96,0.28)` | Accent glow border |
| `--color-accent-stat` | `rgba(200,240,96,0.60)` | Accomplishment statistics readout |

**Aliases:** `--accent`, `--accent-dim`, `--accent-hover`, `--accent-glow`, `--accent-stat`

**Special aliases:** `--highlight-ui` → `--color-accent` (used for UI highlight elements distinct from Trello `--highlight`)

**Focus mode variants:**

| Token | Value | Usage |
|---|---|---|
| `--color-accent-focus-bg` | `rgba(200,240,96,0.04)` | Focused row background |
| `--color-accent-focus-border` | `rgba(200,240,96,0.12)` | Focused row border |
| `--color-accent-focus-divider` | `rgba(200,240,96,0.08)` | Focus enrichment divider |
| `--color-accent-check` | `rgba(200,240,96,0.55)` | Focused checkbox border |
| `--color-accent-check-hover` | `rgba(200,240,96,0.90)` | Focused checkbox hover |
| `--color-accent-check-glow` | `rgba(200,240,96,0.10)` | Focused checkbox glow |
| `--color-accent-timer-bg` | `rgba(200,240,96,0.022)` | Timer bar background |
| `--color-accent-timer-fill` | `rgba(200,240,96,0.08)` | Timer progress fill |
| `--color-accent-timer-paused` | `rgba(200,240,96,0.03)` | Timer fill when paused |

**Aliases (used in components):** `--accent-focus-bg`, `--accent-focus-border`, `--accent-focus-divider`, `--accent-check`, `--accent-check-hover`, `--accent-check-glow`, `--accent-timer-bg`, `--accent-timer-fill`, `--accent-timer-paused` — each maps to its `--color-accent-*` form above.

### Semantic Colors

| Token | Value | Usage |
|---|---|---|
| `--color-danger` | `#ff5f5f` | Error / delete |
| `--color-danger-dim` | `rgba(255,95,95,0.10)` | Danger bg tint |
| `--color-danger-border` | `rgba(255,95,95,0.20)` | Danger border |
| `--color-danger-pulse` | `rgba(255,95,95,0.40)` | Error-dot ring pulse start (`_errorDotPulse`, WAAPI) |
| `--color-highlight` | `#579dff` | Info / Trello link |
| `--color-highlight-dim` | `rgba(87,157,255,0.10)` | Highlight bg tint (error badges) |
| `--color-highlight-border` | `rgba(87,157,255,0.20)` | Highlight border (error badges) |

**Aliases:** `--danger`, `--highlight`

### Utility Colors

| Token | Value | Usage |
|---|---|---|
| `--color-text-dim` | `rgba(232,232,236,0.50)` | Dimmed secondary interactive text |
| `--color-done-line` | `rgba(107,107,120,0.55)` | Strikethrough on done tasks |
| `--color-muted-dim` | `rgba(107,107,120,0.12)` | Muted bg tint (external error badge) |
| `--color-bg-glass` | `rgba(14,14,16,0.92)` | Desktop sticky header and desktop add-bar frosted bg; mobile header uses solid `--bg` |
| `--color-overlay` | `rgba(0,0,0,0.6)` | Modal backdrop |
| `--color-breathe` | `rgba(22,26,20,0.88)` | Focus breathe overlay (rest) |
| `--color-breathe-active` | `rgba(28,34,24,0.92)` | Focus breathe overlay (active) |

**Aliases:** `--text-dim`, `--done-line`, `--bg-glass`

### PiP Window Tokens

PiP runs in a separate `document` and cannot inherit the main page's CSS custom properties.
`_pipTokens()` reads the canonical computed values from the opener, then each focus/meeting PiP
document injects local aliases from that object. There is no second literal palette to update. The canonical isolated-document values remain in the main `:root`:

| Token | Value | Usage |
|---|---|---|
| `--color-pip-muted` | `rgba(255,255,255,0.50)` | PiP secondary text |
| `--color-pip-fill-bar` | `rgba(200,240,96,0.20)` | PiP progress fill |
| `--color-pip-overlay` | `rgba(14,14,16,0.85)` | PiP rest overlay |
| `--color-pip-btn-bg` | `rgba(200,240,96,0.15)` | PiP button background |
| `--color-pip-btn-border` | `rgba(200,240,96,0.30)` | PiP button boundary |
| `--color-pip-btn-hover-bg` | `rgba(200,240,96,0.25)` | PiP button hover background |
| `--color-pip-btn-hover-border` | `rgba(200,240,96,0.50)` | PiP button hover boundary |

| Local PiP alias | Canonical opener token |
|---|---|
| `--pip-bg` | `--color-bg` |
| `--pip-accent` | `--color-accent` |
| `--pip-text` | `--color-text` |
| `--pip-text-muted` | `--color-pip-muted` |
| `--pip-fill-track` | `--color-accent-timer-fill` |
| `--pip-fill-bar` | `--color-pip-fill-bar` |
| `--pip-overlay` | `--color-pip-overlay` |
| `--pip-btn-bg` | `--color-pip-btn-bg` |
| `--pip-btn-border` | `--color-pip-btn-border` |
| `--pip-btn-hover-bg` | `--color-pip-btn-hover-bg` |
| `--pip-btn-hover-border` | `--color-pip-btn-hover-border` |

Canvas constants likewise resolve through `_cssToken()` instead of duplicating color literals.
`scripts/token-parity-test.mjs` locks those mappings and verifies that the standalone poem and
service-worker offline shell retain the main background/accent values where CSS inheritance is
impossible.

---

## Typography

### Fonts

| Token | Value | Usage |
|---|---|---|
| `--font-mono` | `'DM Mono', monospace` | Body text, task rows, timer |
| `--font-display` | `'Syne', sans-serif` | Logo, uppercase headings and numbers, triage summary |
| `--font-explore-reply` (Explore-scoped) | `'Bricolage Grotesque', sans-serif` | TODAY conversation replies only:14px/300,1.75 leading; self-hosted static optical size14 |

Self-hosted under `/fonts/`, pre-cached by service worker. Natural-language UI uses DM Mono; Explore replies use the scoped Bricolage face. Syne is for uppercase text and numbers (Rule 23). Only upright faces ship, so avoid synthetic italic.

### Sizes

| Token | Value | Usage |
|---|---|---|
| `--text-micro` | `9px` | Micro labels — week grid letters/focus, Sunday label, AI provider badge, error panel badge |
| `--text-xs` | `10px` | Tiny labels, kbd hints |
| `--text-sm` | `11px` | Small labels, week-summary lines |
| `--text-sm2` | `12px` | Small labels, config hints |
| `--text-base` | `13px` | Base body size, timer |
| `--text-task` | `13.5px` | Task row text (between base and md) |
| `--text-md` | `14px` | Body default |
| `--text-lg` | `16px` | Buttons, controls |

**Note:** Triage summary headline uses Syne at 28px (hardcoded — no token at that scale).

**Wordmark:** Syne 800, letter-spacing ≈ −0.04em, `TO` in `--color-text`, `DAY` in `--color-accent` — app header, splash, and the saved poem image (`poem.html` canvas loads Syne 800 explicitly before drawing). **Upright only:** DM Mono ships 300/400 and Syne 400/700/800, no italic files — never italicise (`<cite>`/`<em>` need `font-style: normal`), or the browser fakes a slant (Memory pending text and the poem page author line both did, fixed Oct 2026).

**Poem typography (v2.35.5):** all four poem surfaces (`.splash-poem-text`, `.panel-haiku`, `.brief-poem`, `.empty-poem`) get `text-wrap: pretty` (progressive enhancement) plus the `_poemHTML()` nbsp widow guard — an authored line that wraps never strands a single word. New poem surfaces must use `_poemHTML()`, not raw `split('\n')`.

---

## Spacing

Scale is numeric, 4px base:

| Token | Value |
|---|---|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-20` | `80px` |

### Layout Constants

| Token | Value | Usage |
|---|---|---|
| `--add-task-bar-height` | `72px` | Clearance for the fixed bottom add-task bar (scroll padding, triage bar bottom, undo toast bottom) |
| `--panel-max-width` | `420px` | Max width for bottom-sheet panels and overlay panels (triage, meeting, undo toast) |
| `--sec-sticky-top` | `0px` | Initial sticky offset; startup’s ResizeObserver updates it from the header height |

`--sec-sticky-top` is runtime layout state, not a user preference or a fixed spacing choice.

---

## Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `4px` | Badge, tag |
| `--radius-md` | `6px` | Input, small card |
| `--radius-lg` | `8px` | Task row, button |
| `--radius-xl` | `12px` | Panel, config section |
| `--radius-full` | `99px` | Pill |

---

## Shadows

| Token | Value | Usage |
|---|---|---|
| `--shadow-float` | `0 8px 24px rgba(0,0,0,0.4)` | Floating elements |
| `--shadow-panel-sm` | `0 4px 16px rgba(0,0,0,0.12)` | Small panels |
| `--shadow-triage` | `0 -8px 32px rgba(0,0,0,0.12), 0 -2px 8px rgba(0,0,0,0.08)` | Triage + bottom panels |

---

## Motion

| Token | Value | Usage |
|---|---|---|
| `--dur-exit` | `0.12s` | Quick exits |
| `--dur-fast` | `0.15s` | Hover, snaps |
| `--dur-base` | `0.20s` | General transitions, fades (former `--dur-mid` merged in) |
| `--dur-slow` | `0.30s` | Slide-up panels, recede/reveal, row entry/exit |
| `--dur-emphasis` | `0.60s` | Emphasis beats |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Deceleration, no overshoot |
| `--ease-std` | `ease` | Generic |
| `--ease-in` | `ease-in` | Accelerating exits |
| `--ease-in-out` | `ease-in-out` | Symmetric loops and sweeps |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Subtle overshoot for panels |
| `--motion-rise` | `6px` | Entry distance: new content rises into place (`fadeIn`, `_rowEnter`) |
| `--motion-drop` | `-4px` | Reveal distance: opened lists and chips move down into place (`revealDown`) |
| `--focus-wave-delay` | `0ms` | Per-row focus-entry state, derived from visual distance; not a general duration preset |

---

## Opacity

| Token | Value | Usage |
|---|---|---|
| `--opacity-dim` | `0.25` | Completed-task rows, completed-habit names/checks and secondary badges; completed-state contrast is an accepted exception |
| `--opacity-label` | `0.40` | Subtle hints, kbd hint |
| `--opacity-copy` | `0.45` | Copy button at rest in focus |
| `--opacity-mid` | `0.50` | Focused session count |
| `--opacity-soft` | `0.60` | Session count on hover |
| `--opacity-muted` | `0.65` | Paused label, kbd hint base |
| `--opacity-strong` | `0.80` | Timer time, triage sub-line |
| `--opacity-hover` | `0.85` | Button hover states |
| `--opacity-subtle` | `0.28` | Checkbox fill, timer paused |
| `--opacity-recede` | `0.07` | Non-focused tasks during focus |
| `--opacity-recede-done` | `0.035` | Done tasks receded in focus |
| `--opacity-recede-chrome` | `0.08` | Headers/date receded in focus |

---

## Z-Index Stack

| Token | Value | Element |
|---|---|---|
| `--z-base` | `1` | Normal content (`.app`) |
| `--z-header` | `11` | Sticky header |
| `--z-modal` | `100` | Panels, overlays, triage bar |
| `--z-splash` | `500` | Loading splash overlay |
| `--z-overlay` | `999` | Top-level overlays; native-overlay title-bar drag region (only the free system-control rectangle) |

**Hardcoded (not tokenised):**
| Value | Element | Reason |
|---|---|---|
| `-1` | Mobile `.ex-sheet::before` | Decorative surface inside the sidebar’s modal stacking context; fills the layout viewport while its composer follows the visual viewport |
| `5` | `#statusBarScrim` (v2.33.1) | Above content (1), below section headers (9) and glass header (11) — covers the iOS safe-area strip |
| `9` | `.section-header` sticky | Below the glass header (11) it slides under |
| `50` | Idle companion | Between header and modal |
| `600` | Splash canvas (star burst) | Above splash overlay (500); burst fires on top of the splash |
| `9998` | Error panel | Above all app content |
| `9999` | Error dot | Always on top |

### Desktop PWA window geometry (v3.5.2)

In native `window-controls-overlay` mode, `--window-titlebar-height` derives from `env(titlebar-area-height, 0px)`. Drag placement uses the matching x/y/width environment values; it does not create another colour or spacing scale. Explore remains `--surface` to the top edge; apply title-bar clearance to its header content, never an outer strip. Native overlay controls use that same resolved surface token through meta theme-colour while Explore is open/closing; restore the original theme on close or overlay exit. The `--bg` input and elevated text/control tokens remain unchanged. Unsupported/ordinary-tab layouts expose no drag region or added title-bar spacing.
