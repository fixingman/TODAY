# TODAY — Critical Rules
> **Read this first.** These rules must never break.

Release verification is owned by [the CI contract](../docs/ci-release-evidence.md). Procedures live in [Housekeeping](Housekeeping.md); current priorities and follow-ups live in [Backlog](Backlog.md).

---

## Safety and ownership

- **Machine routing guard:** before any agent changes Headroom, a model provider/base URL, proxy/wrapper, port/mode, runtime override, or Headroom version, read `/Users/can/.headroom/ROUTING-GUARD.md` and obtain the owner's explicit approval for that exact change. Keep Codex on explicit `127.0.0.1`, not `localhost`. Do not run `headroom learn --verbosity --apply`: v0.35.0 learns from Claude history only but hot-enables a proxy-global output shaper that can also affect Codex.
- Personal Life Exploration state and journals belong in the approved Dropbox space, outside source control. Reusable instructions and fictional fixtures may live here.
- AI data scope, retention, withdrawal and consent follow the approved architecture contracts. Do not broaden sources or enable automatic critic/instruction self-editing through routine maintenance.
- Keep historical failures and separate technical CI proof from installed/account/writing acceptance. Current defect status belongs in Bugs; other open follow-ups belong in Backlog.
- The previous versioned operating context is preserved in [the November 5 snapshot](archive/Structure.md#operating-context-snapshot-2026-11-05).

---

## File Guide (what to read for each task)

### Session entry points

Read Rules first and the current Backlog priority. Read relevant Bugs/Changelog entries and the task-specific detail files; do not reread the complete release history for every small edit.

| File | Purpose |
|------|---------|
| `Rules.md` | Critical constraints |
| `Housekeeping.md` | Session routines |
| `Backlog.md` | Current priorities and open follow-ups |
| `Bugs.md` | Known bugs & verification status |
| `Changelog.md` | Recent changes (last ~20 versions) |
| `changes/README.md` | How a session writes its release note and new bugs (consumed by `release:cut`) |

### Design entry point
| Task | Read first |
|------|------------|
| Any design, UI, AI surface, or copy decision | `Design.md` (repo root) — north star, token index, component rules, motion rules, AI surface rules, links to all detail files |

### Tier 2 — Read when task requires
| Task | Read |
|------|------|
| Bug fixes | `Bugs.md` |
| CSS/colors/fonts | `design/Tokens.md` |
| Animation/motion | `design/Motion.md` |
| UI components | `design/Components.md` |
| Design philosophy/voice | `design/Philosophy.md` |
| Product thinking / feature evaluation | `design/ProductThinking.md` |
| Personalization / intelligence strategy | `design/Personalization.md` |
| Outward-facing copy / pitch / README voice | `design/Positioning.md` |
| Data/localStorage | `architecture/Data.md` |
| Sync/backup | `architecture/Sync.md` |
| Connections panel / auth flows | `architecture/Connections.md` |
| AI companion | `architecture/AI.md` |
| Focus/timer | `architecture/Focus.md` |
| User psychology | `research/Psychology.md` |
| Observation selection / 12c candidate ranking | `research/ObservationSelection.md` |
| Time/day logic | `research/Temporal.md` |
| Integrations | `research/Integrations.md` |
| Quick capture | `research/Quick-capture.md` |
| Competitor analysis | `research/Landscape.md` |
| Testing | `Test-matrix.md` |
| Performance | `Performance-audit.md` (generated summary) + `performance-baseline.json` (raw five-run evidence) |
| Historical bugs (verified, closed) | `archive/Bugs-archive.md` |
| Poem curation ledger / resolved Wallpaper verdicts / historical Drive draft | `archive/Backlog-archive.md` |
| Full changelog history | `archive/Changelog-archive.md` |
| Legacy architecture doc (pre-split) | `archive/Architecture.md` |
| Legacy design doc (pre-split) | `archive/Design.md` |
| Legacy research doc (pre-split) | `archive/Research.md` |
| Legacy README (pre-archive) | `archive/README-archive.md` |
| Legacy memory-structure doc | `archive/Structure.md` |

---

## Bug Lifecycle

When the owner says a bug is verified, including acceptance of a reproduction-equivalent simulator run:
1. **`Bugs.md` status table** — change ⏳ to ✅, keep the version number, no date (e.g. `✅ v2.18.27`)
2. **`Bugs.md` detail block** — move the full `## BUG-XXX` section to `archive/Bugs-archive.md` (newest first / descending numeric order; keep the `---` separator). Remove it from `Bugs.md`.
3. **`Backlog.md` verification reminders** — remove a matching reminder only when its acceptance condition is met. Keep installed/account checks separate from CI.

Status symbols used throughout:
- 🔧 = fix implemented locally, not pushed
- ⏳ = fix shipped, awaiting an accepted verification pass
- ✅ = verified fixed (date noted)

---

## Layout Rules (will break UI if violated)

1. **`.app` has NO overflow clipping** (v2.33.3) — even `overflow-x: clip` (which doesn't create a scroll container) demotes `position: sticky` descendants to main-thread positioning on iOS WebKit, making section headers lag the compositor scroll by a frame (BUG-050 sixth pass; the never-jittering logo header — a direct body child with no clipping ancestor — was the tell). Horizontal protection lives on the root: `html { overflow-x: hidden }`. Never put `overflow`/`overflow-x` of any value on `.app` or any ancestor of a sticky element. `position: fixed` children still must be outside `.app` (Rule 5).
2. Sticky header: `<div class="sticky-header">` goes **before** `<div class="app">`
3. Add-task bar: `<div id="addTaskBar">` goes **after** `</div><!-- end .app -->`
4. `scrollRestoration = 'manual'` must be the **very first line** of `<script>`
5. Fixed elements outside `.app` need `style="opacity:0"` — revealed after splash dismissal
5b. **Every `position: fixed` element anchored to a screen edge must offset by `env(safe-area-inset-*)`** — `viewport-fit=cover` draws the iOS PWA under the status bar (~47–59px) and home indicator (~34px). An element at `top: 8px` is invisible on mobile (BUG-031: error dot fired behind the status bar). Pattern: `top: calc(env(safe-area-inset-top, 0px) + 8px)`. Desktop unaffected (inset = 0). **Bottom-edge gotcha (v2.32.2):** for a bar fixed at `bottom: 0` with `align-items: center`, adding safe-area via `padding-bottom` alone is wrong — centering happens over the full height including the extra padding, pushing content into the home indicator zone. Correct: `bottom: env(safe-area-inset-bottom, 0px)` (bar floats above the indicator) + symmetric padding + `::after` fill for the gap. For overlays with `align-items: flex-end`: use `padding-bottom: calc(base + env(safe-area-inset-bottom, 0px))` (shorthand override).
5c. **Every focusable text input must be ≥16px font-size on mobile** — iOS auto-zooms the page when a focused input is smaller, breaking the layout until the user pinches out. The viewport meta cannot prevent this without `maximum-scale=1` (accessibility cost — never add it). The ≤600px media block forces `--text-lg` (16px) on all text inputs; when adding a new input, add it to that list (v2.33.2).

## Interaction Rules

6. **Enter key = always add task** (no mode switching, no routing)
7. **AI configuration does not create a general chat surface.** Reachable AI behavior stays contextual: post-add task suggestions, focus questions, nudges, reflections/Noticed, enrichment, meeting extraction, and dream readings. Surface inventory: `architecture/AI.md` → Overview.
8. **Post-add suggestions belong to their task ID, not their DOM position.** Pending delivery waits for viewport entry; list renders and reorders must re-anchor a visible helper without creating a second offer or exposure lifecycle.
9. Uncheck = neutral (no celebration, no sound)
10. Check = celebration (sound, particles, haptic)
10a. **Keyboard row contract:** Enter starts focus, Space toggles completion, and Option+Up/Down reorders manual tasks, Trello tasks, and habits through their existing persistence paths.
10b. **Hidden UI must be truly hidden:** closed panels, overlays, backdrops, toasts, parked controls, and unreachable sheets must be absent from both tab order and accessibility tree. Modal dialogs must contain focus, isolate the background, and restore focus.
10c. **Do not claim full WCAG conformance:** completed tasks deliberately fade to 25% (accepted WCAG 1.4.3/1.4.11 exception), and pointer reorder remains drag-only (accepted 2.5.7 exception). See `Accessibility-audit.md`.

## Data Rules

11. `manualTasks` and `habitsList` preserve drag order — **never re-sort**
12. Backup schema version: **5.5** (5.4 + opt-in post-triage reflection policy, records, and deletion watermark). `manual_order_at` arrived in 5.4; additive keys that needed no bump include `trello_order_at` (BUG-042) and `today_trello_lastactive` (BUG-064). The authoritative payload is in `architecture/Sync.md`.
13. Task IDs: `manual_` + timestamp, habit IDs: `habit_` + timestamp
14. All timestamps: ISO strings (UTC for sync ordering). **Date-only strings: use `_localISO()`** (local YYYY-MM-DD) — never `toISOString().slice(0,10)` which returns UTC and diverges near midnight (BUG-010).
15. **State variables must be declared before functions that use them** — `let` has temporal dead zone
16. **Day boundaries — tasks/triage/streak/focus at midnight, habits at 3am.** Tasks use `_getAppDay()` / `_localISO()`; habits use `_habitTodayISO()` → `_localISO(_habitNow())`, and `_getHabitDates()` must use the same `_habitNow()` (splitting them was the v2.12.74 lag bug). All local time, never UTC (BUG-010); full ISO timestamps stay UTC for sync. Function table and DST detail: `architecture/Data.md` → Day Boundaries.
17. **Triage window: 8pm–midnight** — triage bar only shows in this window (aligned with day boundary)
18. **Flow rate = `100 × (1 - 0.8^done)`** — diminishing returns formula. First task = 20%, 5 tasks ≈ 67%. Live calc, not stored. (Based on Endowed Progress Effect + Goal Gradient Hypothesis)

## Style Rules

19. No hardcoded hex/rgba outside `:root` — all tokenized *(checked by `scripts/design-lint.mjs`)*
20. No emojis in system UI text. **Emoji-capable Unicode glyphs (ℹ ⚡ ⏱ etc.) must carry the `U+FE0E` text-presentation selector** (`&#xFE0E;` in HTML, `︎` appended in JS strings) or iOS renders them as full-colour emoji. Exception: 🍅 session badges are intentional emoji. (v2.17.78) *(checked by `scripts/design-lint.mjs` — self-calibrated to whichever glyphs the codebase has already paired with the selector)*
21. Fonts: `--font-mono: 'DM Mono'`, `--font-display: 'Syne'`
22. Accent: `#c8f060` — all variants derived from this
23. **`--font-display` (Syne) = all-caps or numbers only** — Syne's geometric letterforms work for "TODAY", version numbers, and stat values. Never use Syne for mixed-case English sentences — DM Mono handles all natural language text.

## Build Rules

24. No build step: `index.html` owns the HTML/CSS shell and startup composition; ordered classic scripts in `assets/` own component behavior. New runtime modules must be loaded in `index.html` and precached in `sw.js`. Component APIs publish through `Today.define()` and are consumed through `Today.use()`; UI actions use registered `data-today-*` delegation, never inline event attributes. Compatibility globals are transitional and must not grow beyond the contract-test ceiling.
25. SW cache version must match app version: `today-v{VERSION}`
26. **`_cacheElements()` must run at START of `init()`** — before any rendering
27. **All render paths must retain their applicable task features.** `taskHTML()` and the `renderTrello()` patch path must match tags, links, badges, session counts, age state, and tail structure. SOON/PAST rows have different actions and intentionally omit current-list-only metadata, but must retain shared task text, tag, list semantics, and named zone actions. `scripts/design-lint.mjs` checks both contracts heuristically; behavioral suites remain authoritative.
28. **Every code change requires memory review** — ask: "Does this affect documented behavior?" Update relevant memory files.
29. **Looping animations → WAAPI (`_breathe`/`_pulseComplete`), never CSS** — `_forceRepaint` display toggles restart CSS animations from keyframe 0 (visible flash, unfixable by suppression — BUG-028 ×4). CSS is fine for one-shots. See `design/Motion.md`.

## Operating Mode (how routines run)

**Discipline is automatic; publication is human-gated.** Review the relevant contracts and run appropriate checks without waiting for a reminder. Commit only when the owner asks; an authorized commit includes the dev push. Master requires explicit authorization and the exact-commit proof/preflight in the CI contract. Never force a promotion or use an older commit's proof.

**The publishing command does not grant approval.** Invoke `release:publish --master` only when the owner has authorised master publication for that work; the default remains dev-only.

**Match the publishing request.** A dev-only push ends with its commit, CI link and current status. A request for dev and master includes the required verification and identical-commit promotion. A status question authorizes one check. Keep a single release status/receipt and report milestones; avoid repetitive waiting messages or unnecessary full reruns. Necessary communication still follows the active session instructions.

**Version the application when the application changes.** Runtime/UI/copy/prompts, shipped assets, persistence or sync changes require the app/SW version and user-facing changelog update — through a `memory/changes/` note with the right `bump`; `release:cut` writes the version. Documentation, tests, CI and developer-hook-only commits keep the current app/SW version and record engineering changes in the technical changelog. Every commit still needs its own required checks; an unchanged version never makes an older SHA's proof reusable. Before master promotion, ensure any application changes since master have an appropriate version bump.

**Derive, don't duplicate.** `APP_VERSION` is derived from the newest `CHANGELOG` key
(`Object.keys(CHANGELOG)[0]`) — only edit the changelog. `sw.js` `CACHE_VERSION` is the one
value that genuinely can't derive (separate SW context, no build) — the smoke test asserts it
matches, so drift fails the pre-commit gate instead of shipping a stale cache.

## When Adding a New AI Surface

Before wiring any new memory signal into `_memoryForAI`, run the memory-signal pickup probe to confirm the AI actually uses it as useful context:

1. Call the handler directly via `createRequire` (same approach as `scripts/ai-test.mjs`)
2. Build two payloads: **baseline** (no new signal) and **enriched** (signal in plain English, e.g. `"You often pull tasks back from Soon — tends to overestimate future availability."`)
3. Run both through the target surface prompt (nudge, focus companion, etc.)
4. Read the two responses side by side — the enriched response should be *observably more specific* about the behavior
5. Only wire in signals that pass this check; hold the others until a better surface exists

**Key lesson (2026-08-09 probe):** `soonPulls` passed immediately; `triageUndos` and `reviveReasons` didn't land in nudge context — they need surfaces closer to the behavior (triage screen, week reflection). Signals that dilute when combined should be surfaced selectively. Prompts state principles, never worked examples (`architecture/AI.md`).

## Git Rules

30. **Ship to `dev`, from your own worktree.** Each session works in its own Conductor workspace or `git worktree` (detached at `origin/dev`), never in a checkout another session is using. Publish with `release:cut` + `release:publish`, which push your commit to `dev`; do not create remote feature branches unless explicitly asked.

## Changelog Rules

31. **`index.html` CHANGELOG — written by `release:cut`, never by hand.** Sessions put their user-facing line in a `memory/changes/` note; the cut writes it with double quotes (an editor or autocorrect can curl `'`, which made the whole app fail to start on 2026-11-14). It keeps exactly 3 entries (1 current + 2 history). The About panel renders `slice(0, 1 + HISTORY_SHOWN)` where `HISTORY_SHOWN = 2` — anything beyond 3 is never shown. Plain language only: no function names, CSS properties, BUG-XXX codes, or root-cause archaeology. Say what changed for the user, not how. When adding a new entry, drop the oldest one (full history is in `memory/Changelog.md` / `memory/archive/Changelog-archive.md`). Dev detail belongs in `memory/Changelog.md`, not here.

## Privacy Rules

32. **No analytics, session replay, or heatmap SDK in the task app.** TODAY's promise is absence of observation, not merely anonymous or cookie-free tracking. Acquisition analytics may live on a separate public landing surface, never in `index.html` or its runtime scripts. Any future in-app diagnostics require explicit opt-in and must not send task content, URLs, identifiers, OAuth query/hash values, or session profiles. `scripts/design-lint.mjs` enforces the runtime boundary.

## Non-Delegation Zones (require extra scrutiny)

These areas are error-prone — always read the relevant file and double-check logic:

| Zone | Why | Reference |
|------|-----|-----------|
| Sync merge logic | Union merge + deleted_ids is subtle | `architecture/Sync.md` |
| Writing a new kind of value into an existing synced map | Its merge rule encodes its meaning (MIN/MAX/union/LWW). A mismatched write works locally then silently reverts on sync — needs its own key instead (BUG-064; also `habit_events`, `noticedDates`) | Sync.md |
| Data schema changes | Breaking changes affect backups | `architecture/Data.md` |
| Delete operations | `deleted_ids` must persist across days (180-day expiry, BUG-054) | Sync.md → Deletion Persistence |
| Any `init()`-time check reading synced state | Runs before `mergeRemoteData()` lands — stale/empty on a fresh device, four confirmed instances (triage, nudge, Trello BUG-060, Sunday/habit BUG-061) | Sync.md Design Principle 6 |
| Day boundary logic | Tasks vs habits use different cutoffs | Rule 16 |
| Zone operations | Must trigger a backup — zone moves `dropboxBackup(true)`, triage `dropboxAutoSave(0)` | Sync.md |
| Trello patch path | Must mirror `taskHTML()` features (tags, badges, sessions) | Rule 27 |

## Z-Index Stack

Tokens `--z-base` 1 · `--z-header` 11 · `--z-modal` 100 · `--z-splash` 500 · `--z-overlay` 999; hardcoded exceptions (status-bar scrim 5, section headers 9, idle companion 50, splash canvas 600, error panel/dot 9998/9999) — full table with reasons: `design/Tokens.md` → Z-Index Stack. Never invent a new layer without adding it there.

## Version Bumping (vA.BB.CC)

| Segment | Bump when... | Example |
|---------|--------------|---------|
| **CC** (Patch) | Bug fix, polish, small tweak | 2.12.51 → 2.12.52 |
| **BB** (Minor) | New feature, new UI section, new integration | 2.12.x → 2.13.0 |
| **A** (Major) | Breaking change, full redesign, data migration | 2.x.x → 3.0.0 |

**Reset rule:** When BB bumps, reset CC to 0. When A bumps, reset both BB and CC to 0.

## Parallel Sessions

33. **One worktree per session (2026-11-15, the owner).** Never edit, stage, reset or rebase in a checkout another session is using; start your own (Housekeeping → Start a task). The version, About CHANGELOG, `sw.js`, the top of `memory/Changelog.md`, new `Bugs.md` rows and bug numbers are written only by `release:cut` from your `memory/changes/` note, so parallel sessions no longer collide on them. If you ever do find yourself in a shared checkout, the old discipline applies: Stage by explicit path, never `-A`. Before every commit, read `git diff --cached` for each shared file (`index.html`, `sw.js`, anything under `memory/`) and confirm every added line is yours — a foreign BUG number, a version you did not cut, a section you did not write means the other session edited the file between your check and your `git add`. If so, unstage and re-apply only your hunk. **An abort may only unstage.** Never `git checkout --` or `git restore` a working-tree file the other session may hold: that discards their uncommitted work, and the whole point of aborting was to leave it alone. If every version-carrying file is under the other session's active edit, do not bump — hand the changelog line to that session. *(Both failure modes happened on 2026-09-03; the second was recovered only because `git add` had already written the blob.)*

## Live Console Diagnostics

34. **Prepare every agent-run live console probe with `scripts/prepare-console-probe.mjs` before pasting it.** The wrapper awaits the whole operation and catches its failures locally; expected version/source mismatches stop the probe with a labelled console status. Await all nested async work too — detached promises are outside the wrapper. Never silence TODAY's global error handlers or filter diagnostic wording in app code. Pass live functions explicitly into copied-function comparisons so declarations cannot shadow them. Keep prepared version/source guards: a deployment change requires rebuilding/reviewing the probe, not removing the guard. Prefer isolated fictional fixtures; a wrapper grants no permission to read/write live data or call AI. Usage and regression coverage: `Test-matrix.md` → Live console diagnostics.

**October 29 implementation, published in v2.106.0 dev:** The owner approved same-owner/device Focus wording for 7 days / 20 owners / 16 KiB on October 29. Only explicit fixed concerns cross sessions; old answers and whole votes do not become a persistent style profile. No backup/sync, automatic request or critic. Preserve expiry/source/clear and late-response fences. Phase3 master release-proof reuse retains the separately published activation and requires this exact candidate’s successful hosted proof; missing/untrusted/partial proof runs full validation. Follow the publishing handoff in Operating Mode.

## AI Wording About the Person

35. **Describe rhythms, never judge the person (2026-11-26, the owner; refined the same day).** AI text and the context sent to a model may describe the owner's observed rhythms personally ("you tend to get most done in the afternoon", "you usually add tasks in the evening") — that is useful to hear. They never judge character ("overestimates future availability", "procrastinates"), never give a fixed identity label ("you're a night owl", "you're someone who…"), never say always or never about him, and never praise character ("good instinct"). Habits get the same rule, plus no label that excuses the habit. A warm note about an event ("Stretch is back after 4 days off — good to see") is fine; grading the person is not. **Enforced in code, not by re-editing tuned prompts:** the context lines TODAY sends (`_memoryForAI`), candidate evidence/insight, and the shared output guard `_observationTextIsGrounded` (rejects always/never about the person, judgements, labels and "good instinct"). Change a tuned prompt only when it itself asks for what this rule forbids (Memory patterns once asked for "stable traits"). Tests: `insights-test.mjs`, `observation-pool-test.mjs`.