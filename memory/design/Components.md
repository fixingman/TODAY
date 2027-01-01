# UI Components

> Specifications for key UI components.

## Shared accessibility contract (v2.68.0)

- Reachable icon-only controls are native buttons with explicit accessible names. Stateful controls expose `aria-pressed`, `aria-expanded`, `aria-busy`, or progress semantics as appropriate.
- Header panels are disclosures. Closed panels and parked/closed overlays are both untabbable and absent from the accessibility tree.
- Triage and meeting review are modal dialogs with initial focus, focus containment, temporary background `inert`, Escape handling, and focus restoration. The meeting-name prompt is nonmodal.
- Shared visually-hidden live regions report meaningful completion, focus, recording, reordering, sharing, and asynchronous results without narrating every drag movement.
- Interactive controls have a 24×24px minimum target and visible `:focus-visible` treatment. Hover-revealed PiP controls also reveal with `:focus-within`. Memory actions retain that minimum with the quiet bordered CTA styling; footer actions keep `--space-2` vertical padding.
- Full findings and the accepted completed-task contrast and pointer-drag exceptions are in `memory/Accessibility-audit.md`.

---

## Runtime ownership contract (v2.82.5)

- `assets/runtime.js` loads before every component and exposes one frozen `window.Today` namespace. Components publish frozen APIs with `Today.define(name, api)`; consumers resolve them with `Today.use(name)`.
- UI markup declares actions with `data-today-click`, `data-today-change`, `data-today-input`, `data-today-keydown`, `data-today-pointerdown`, or `data-today-focusout`. A single document listener per event type dispatches to the registered component owner. Static and generated markup must not use inline event attributes.
- `scripts/component-contract-test.mjs` checks script/precache order, action declaration/registration parity, zero inline handler attributes, unique global ownership, and the transitional compatibility-assignment ceiling defined by that test.
- Compatibility globals still connect the startup composition root and older cross-module paths. They are transitional: new component APIs belong on `Today`, and the compatibility count must not grow.
- Deterministic seams live outside their DOM/network controllers: `sync-merge.js`, `suggestion-policy.js`, `noticed-model.js`, and `focus-session.js`. Their owning controllers keep rendering, persistence, provider calls, and browser lifecycle work.
- About has two files: `about.js` loads at startup (poem of the day, wording feedback, opening the panel); `about-panel.js` loads right after the first screen. A tap before it arrives shows the sheet and title at once, then the rest. It uses a script tag because browsers can remember a failed `import()`.
- Calendar foundation (v2.94.0): `connections.js` owns the existing-style Connect/Reconnect/Retry/Forget row and imports `calendar.js` lazily. `Today.use('calendar')` owns separate consent/tokens, bounded reads and transient timing context; no new compatibility global, eager script, agenda or recording trigger. Live Google/PWA verification is owed before the meeting-start UI slice.
- Calendar daily support (v2.96.0 release): nudge owns the bounded optional-read/response lifecycle; lazy `calendar-nudge.js` owns reader/evidence orchestration and `calendar-nudge-policy.js` owns pure constraint/evidence/projection checks shared with offline tooling. `calendar.timingSnapshot()` exposes timing/provenance only on-device. No new UI/global/eager script; the existing writer, About and reaction controls own the accepted line. Pool/Sunday/focus are not Calendar consumers.

---

## Task Row

```
┌─────────────────────────────────────────┐
│ ○  Task text here                    ×  │
└─────────────────────────────────────────┘
```

- Checkbox: 16×16px circle, accent border on hover
- Text: `--text-task` (13.5px), `--font-mono`
- Delete button: `×`, appears on row hover (desktop), opacity 0→1
- Link arrow: ↗ (`.task-link`) — opens `task.url` in new tab. Trello tasks get URL from API; manual tasks extract URL from input at creation. Title: "Open in Trello" or "Open link"
- Done state: strikethrough and 25% row opacity to deliberately reduce completed-task noise; names/state remain available to assistive technology, but visible text/control contrast is an accepted exception
- Keyboard: Enter starts Focus from a task row. Space toggles completion outside Focus and starts or ends Breathe on the active Focus row. Space on the checkbox toggles completion. A keyboard exit from Focus returns to the list without a highlighted row. A keyboard check outside Focus moves to the next open task, the previous open task if needed, or the add field. Option+Up/Down reorders and persists.
- Completion particles receive checkbox client coordinates; the celebration canvas converts them to its backing-buffer coordinates so mobile viewport sizing cannot offset the visible burst
- Runtime ownership: `assets/task-actions.js` owns delegated copy/check/delete activation, copy feedback, mutations, aggregate task stats, and the progress favicon. Re-rendered manual/Trello rows require no per-row listener rebinding.
- Exploration keeps task connections inside its own views; it never appends an inline CTA to a daily task row.
- **Habit daily task reasons (v3.17):** deleting a habit's daily task, or letting it go in the evening review, offers **too hard / not useful / did it my way** in the existing reason row instead of the four task reasons (lowercase, 1–3 words). They stay with the habit: no task let-go outcome or reason count. *too hard* makes the next 2 days the smallest version; *not useful* keeps that angle from returning; *did it my way* checks the habit for the day (an explicit tap), and Undo removes only the check that tap made.
- **Step-up days:** a habit's daily task that is a step up looks like any other on the list. Focus says so in the timer row, under the task text: "one more than last time", or "a small step further" when no single amount can be compared. It gives way to "paused" and the finished bar. Focus is desktop-only, so a phone shows nothing. No level numbers. (The owner chose this over a tappable star, a line under the task and a line after checking.)
- Inline AI helper: rendered as a full-width sibling, owned by `data-taskid`; reorder and full-list render paths reattach the existing helper immediately after its task so DOM position never becomes ownership.

### Task Aging

| Age | CSS attribute | Opacity |
|-----|---------------|---------|
| Day 0–2 | none | 100% |
| Day 3–4 | `data-age-bucket="young"` | 75% |
| Day 5–6 | `data-age-bucket="mid"` | 55% |
| Day 7+ | `data-age-bucket="old"` | 35% |

Hover restores to 85%. Age resets to 0 on focus session complete.

---

## Habit Row

Same interaction family as task rows. At desktop widths (≥601px), the checkbox and full-width name sit above a history line aligned with the name, with a 10px row gap. Fading 5px dots fill the available line at a minimum 5px gap, followed by the existing 32px strength column with 8px separation. The panel stays its current width. The number of days fits the actual mounted sidebar and resizes without rebuilding names/inputs; history stops at the earliest valid stored creation/completion day. Short histories keep natural spacing and the percentage directly after the dots.

The newest 7 days stay at full opacity; older days fade using the existing opacity curve extended to the visible span. Phones retain their inline row and 21-day strip; at ≤480px only the last 7 dots are visible. Filled dots use accent; today's dot has an outline. Strength is the forgiving percentage indicator, not a `done/7` counter. Completion resets at the 3am habit-day boundary; history is preserved. Rows have transparent borders at rest and reveal the surface/border on hover-capable pointers, not permanent separators.

Completed-for-today names and checkboxes use `--opacity-dim` (25%), matching the completed-task fade while retaining the checked accent fill and checkmark. History dots and strength keep their normal opacity; the row stays in place without strikethrough. Edit fields keep their normal treatment.

Completion is a named `aria-pressed` button. The row uses the same Enter, Space, and Option+Arrow contract as task rows, and the history strip has a screen-reader summary.

---

## Add Task Bar

Fixed at bottom, outside `.app` container.

```
┌─────────────────────────────────────┐
│ What's on your mind?                │
└─────────────────────────────────────┘
```

- Input: full width minus button
- The bounce mirror preserves the native input for focus, accessibility, IME, and storage. Its visual spans are split by Unicode grapheme cluster—not UTF-16 index—so emoji, modifiers, flags, and joined sequences shape intact.
- Horizontal scrolling: the mirror follows native desktop `scrollLeft`, including zero; only iOS uses the canvas/caret fallback when its native offset is unavailable (BUG-132).
- Enter: always adds task
- Voice Note and Meeting buttons appear beside the input when those capabilities are available. Inline suggestions and the focus companion remain the task-level AI surfaces; the unreachable legacy AI sheet was fully removed in v2.83.1.

---

## Triage Callout Bar

Fixed, centered above the input bar. 8pm–midnight when undone tasks exist.

```
┌─────────────────────────────┐
│  3 didn't happen  [Review]  │
└─────────────────────────────┘
```

- Background: `--surface2`, border: `--accent-glow`
- Entire bar is tappable → opens triage overlay
- During focus, it keeps its receded visual treatment but is inert and hidden from assistive technology; Review returns to keyboard navigation when focus ends
- Controlled by `_triageActive`, `_triageBarSilent`, `_triageBarShown` flags
- Dismissed for the day on triage completion or `triageClose()`

---

## Triage Overlay

Slides up from bottom (same as AI panel). Full-screen backdrop.

```
┌──────────────────────────────────────────────────┐
│  3 didn't happen                  [Keep all]      │
│  ──────────────────────────────────────────────  │
│  Task one   [Keep] [↩ Soon] [Let go] [Done]      │
│  Task two   [Keep] [↩ Soon] [Let go] [Done]      │
└──────────────────────────────────────────────────┘
```

- **Done** (v2.18.0) = completed but never checked off → marks done (counts toward today's total via `_markDoneInTriage`), no celebration. Order: `Keep / ↩ Soon / Let go / Done` (Trello cards drop Soon → `Keep / Let go / Done`). **Done sits last and is neutral as of v2.18.19** — only Keep carries the accent treatment; Soon, Let go, and Done are neutral. (Previously Done led and shared Keep's accent green; moved + neutralised so the row's positive accent points only at "Keep".)
- **Keyboard entry (v2.90.49):** opening the modal focuses its static title, not the bulk Keep all action. Enter on entry is harmless; Tab reaches Keep all, Shift+Tab wraps to the last visible action, and Escape returns to Review. The title is not in the ordinary tab order and has no action-style focus ring.
- **Header alignment (v2.90.50):** `.triage-header` uses `--space-3` inline padding so its title and Keep all action align with the task cards' inner text and action edges on desktop and narrow screens. Keep the spacing token rather than a one-off offset.
- The leading `○` checkbox marker was removed (v2.18.1) so the four buttons get the full row width and stay one line on phones; rows are flush to the section edge.
- Backdrop tap → `triageMinimize()` → returns to callout bar.
- **Entrance:** the evening callout bar appears from 8pm–midnight; tapping Review opens the overlay. The former hidden AI `open_triage` action (v2.36.0) was removed in v2.64.28, so natural-language requests no longer open triage.

### Triage Summary (v2.14.4)

After all decisions, replaces task list for 3s before auto-close:

**Countdown pause (v2.95.3):** mouse hover over the completion content pauses; on touch, hold any non-button area of the completion panel and release to resume from the remaining time. The progress bar pauses too. Buttons remain native actions. Release outside and pointer cancellation resume; multiple holds and a reflection timer reset stay paused until the final hold ends. Closing/Undo/new triage clears pause state; no extra control, preference or saved value.

```
┌─────────────────────────────────────────┐
│                                         │
│           Solid day.                    │  ← DM Mono --text-lg (16px) weight 500
│         5 done · 1h focused             │  ← --text-sm2 muted
│                                         │
└─────────────────────────────────────────┘
```

### Post-Triage Reflection (v2.65.7)

Rendered inside `#triageReflection` (between summary and Undo button). Three states:

**State 1 — intro (no policy yet, cooldown permits):** auto-close 10s

```
┌─────────────────────────────────────────┐
│  Remember how days felt?                │
│  TODAY can remember these reflections   │
│  for a year, with a few yes/no facts    │
│  about each day, and notice patterns    │
│  over time. They stay on this device,   │
│  and                                    │
│  in your Dropbox if you connect it.     │
│  Your AI sees a short summary only      │
│  when you ask.                          │
│                                         │
│  [ Remember ]     [ Not for me ]        │
└─────────────────────────────────────────┘
```

**State 2 — question (policy = remember, no response today):** auto-close 6s; resets to 8s on "Remember"

```
┌─────────────────────────────────────────┐
│  Beyond what got done, how did          │
│  today feel?                            │
│                                         │
│  [  joyful  ]   [ scattered  ]          │
│  [  alive   ]   [   tense    ]          │
│  [ content  ]   [ frustrated ]          │
│  [   calm   ]   [  drained   ]          │
│  [ present  ]   [    sad     ]          │
└─────────────────────────────────────────┘
```

Two columns (v2.93.14): lighter feelings on the left, heavier on the right, each column
ordered lightest on top to heaviest at the bottom, so the grid runs from *joyful* to *sad*.
DOM order is row by row. *off* is no longer offered; evenings already marked *off* stay valid.

After selection: the chosen whole word acknowledges the tap, travels into its
confirmation, and the other choices recede. The state is already saved while this
plays; reduced motion swaps directly to the confirmation. Auto-close resets to 3s.

**Conditions where `#triageReflection` is empty:** policy = `not_for_me`, policy = `remember` and response already exists for today, or intro cooldown has not elapsed.

---

## Focus Mode Timer

Appears below focused task, replaces task row bottom area.

```
┌─────────────────────────────────────────┐
│              25:00                      │
│ ════════════════════════════            │
│         [breathe]  [rest]               │
└─────────────────────────────────────────┘
```

- Timer: `--font-display`, large accent text
- Progress bar: fills left to right
- Controls: slide up on task hover/tap
- Non-focused content recedes visually and becomes inert/hidden from assistive technology while focus mode is active
- The time is a named button; session progress is exposed as a progressbar
- Copy feedback is session-scoped: leaving focus immediately restores `copy` and clears the success treatment
- Focus shows the counter and what is already prepared for the task (email, web). Ask is retired (December 26); see [Focus](../architecture/Focus.md).

### Gmail and web enrichment

- Gmail classification distinguishes explicit correspondents from topic-based follow-ups. Person tasks use `from:`/`to:`; topic tasks may use quoted keywords, `subject:`, `in:sent`, and date operators. The classifier and fallback must never invent a person from topic prose.
- **Booking tasks (v2.93.19):** *book, reserve, appointment, schedule* pass the Gmail pre-filter alongside the contact verbs (the owner: same realm). The useful thread is the last booking or confirmation for that service — classifier prompt and fallback (`{subject:booking subject:confirmation …} <service words>`) search confirmations, never inventing a business. Looked up on device like any thread; no email content leaves it. The block shows the thread and its open link but **no Draft reply**.
- **Calendar notifications (v2.93.20, BUG-117):** across all Gmail task lookups, `calendar-notification@google.com` is excluded by grouped query, exact message sender, and cache read. If necessary, inspect up to five threads; skip automated messages within a mixed thread and open the selected non-calendar Message-ID. Do not blanket-exclude “reminder” subjects, calendar words or `.ics` attachments—genuine service correspondence can contain them. Calendar-as-input is unchanged. Other calendar sources need observed sender evidence; this is filtering, not proof that the remaining email is the right service/provider.
- **Search and judgement (judge-v1, replaces v2.93.21 local MiniSearch ranking):** any task is searched by its content words, not only communication/booking verbs. One AI judgement picks a conversation or none and names the single useful fact, shown as a `--text-sm` `--text` line (`.focus-gmail-detail`) above the preview. Booking tasks keep no Draft reply; Draft reply also disappears when every message in the conversation is the owner's own, and it always replies to the latest message not sent by the owner.
- The Gmail draft action reserves its initial label width and crossfades the inner text through Draft reply, drafting…, then **Show draft in Mail ↗** when the sender's address is known (opens a prefilled reply via `mailto:` in the same context, BUG-089), else Copy / Copied ✓ (v2.90.41). Since v2.101.0 there is no second appended "Open in Mail ↗" link — on a Mac the thread link already reads that, and two identical CTAs made no sense (the owner, Oct 27). Async feedback must not shift the neighboring controls.
- **Opening the thread (v2.93.18):** on a desktop Mac the link reads **Open in Mail ↗** and opens the selected message in Apple Mail via `message://%3C<Message-ID>%3E` — same-context navigation (delegated `gmail.open-mail`), no browser. In the installed app `platform.js` sends only http(s) links to the browser, so mail and phone links open their app directly. Everywhere else, and for lookups cached before the Message-ID was fetched, it reads **Open in Gmail ↗** and opens the matched conversation (`#all/<threadId>`), not a search. The draft button's **Show draft in Mail ↗** is a separate `mailto:` reply action (BUG-089).
- **Web/Trello context (v2.99.0 local):** success/no-result caches require the current manual task text, source board and query policy; 30-day expiry and bounded local retention. Transient/network/malformed failures stay retryable. Only HTTPS source actions render. The existing focus action row adds **not useful**; it hides this exact card and its ✦ and shows **undo**, with **show context** on later visits. Restoring clears that local hide without a call. Native buttons retain the CTA typography/tokens, a 24px minimum target and visible keyboard outline; the row wraps, long card text breaks at 320px, and focus moves to the replacement control. Background list/storage refresh retains the unchanged card/Undo node and restores native focus after timer reattachment. Accessible names contain visible labels; explicit hide/restore uses the existing live announcer, while later hidden visits stay quiet. Space on a native control activates it rather than toggling the timer. Hiding is neutral local control, not model feedback or learned taste. No new panel or feedback survey. Close/switch and task/source changes fence late UI delivery; source links/completions imply no satisfaction.
- **Web/Trello next-use controls (v2.103.0):** the existing action row keeps its source and not useful control and adds a quiet wording disclosure. Its optional row offers hard to follow / too formal, Undo and clear all using the existing native quiet-button/selection tokens. Selecting a concern changes no current answer/card and makes no request. Fixed concerns can guide future context on this device; the row explains that earlier card text stays private. A selected concern can be toggled off for its task; clear all removes every web/Trello wording record, with transient Undo limited to current eligible owners. A hidden card retains Undo/show context and offers try other context once per focus visit; empty/error keeps the original recoverable. All actions remain separate from the Gmail controls. Background updates preserve disclosure state and topic focus; controls have truthful labels, pressed/expanded states, true hiding, live feedback, 24px targets and 320px wrapping; an open card recalculates timer height on viewport resize so the concern choices remain visible. The lazy UI is SW-cached and adds no eager script. Wording guidance and all clear/late-response rules are in AI/Data/Sync; local implementation is not a real-use keep verdict.
- **Gmail ownership (v2.99.1 local):** existing card/actions/labels stay unchanged. Exact current task/text, mail grant, selected cache and focus visit govern context and draft delivery; exit cancels focus-origin work synchronously. Valid same-owner refresh preserves current native controls. Delayed replies/Copy cannot migrate across tasks or sign-ins. Booking context still has no Draft reply; Mail links retain their platform behavior.
- **Gmail feedback (v2.104.0 dev):** keep the existing thread, one draft Mail/Copy action and thread link. Add quiet not-this-thread / Undo/show-email and one explicit same-query alternative per visit while hidden. During the lookup, its disabled control reads looking…; after the attempt finishes, remove that spent action rather than leave a disabled try-other-email CTA. On failure, retain the explanation and recovery action; restoring and hiding the original does not revive the spent action during that visit. Once a draft is actually shown, wording opens an optional sibling row with hard-to-follow / too-formal, Undo and clear-all wording, plus one explicit replacement per visit. Current wording scope is future Gmail drafts on this device/up-to-one-day, explicitly approved by the owner and explained before a choice; thread rejection remains task-local. Native pressed/expanded/hidden semantics, muted feedback/primary selected text, 24px targets and wrapping preserve keyboard focus and timer behavior. Desktop/320px/axe controls were reviewed; real usefulness remains a separate release+14day verdict.
- **✦ on a task (one AI mark):** `.gmail-indicator`, `.agent-indicator` and `.ai-written` all draw the shared `.ai-star`, soft white until opened, then `--muted` (Design.md → The AI mark). Email wins when a row has both, so there is never more than one star. Opened state is a short hash per task and source in `today_ai_seen` (this device only, no ids or links; a different answer is new again). `.ai-written` marks a daily habit task the AI wrote, not the owner's own set line and not reworded text. **What is ready opens by tapping the task, never the star** (the owner, 2026-12-27: one way in, as before). Desktop: the star is a plain mark (`role="img"`, no pointer events) and Focus shows the answers under the timer. Phone, where Focus does not exist: tapping the task's words opens the ready card; the star stays a native `<button>` (`ready.open`, `aria-expanded`, at least 24px) so a screen reader has a control.
- **The ready card (phone only):** one sibling row under its task (`.ready-card`, module `ready-card` in `task-enrich.js`), with the email block, then the web block; each shows the answer first and its source after. It hands over something ready: it never asks a question, starts a lookup or sends anything, and a draft is written only on request. A second tap or Esc closes it, and Esc returns focus to the star. One card at a time; it closes when the task is done or deleted or an inline suggestion takes its place. Pressing the star never starts a drag, and the card follows its task when rows move. At most three tasks show an unopened star, newest answers first; the others wait. "not this thread" / "not useful" takes the star away with an undo. What became of each answer (seen, opened, used, rejected) is kept in `mailMatches`; opened means Focus or the card opened while the star was showing.
- **Session count (desktop):** 🍅 sits right of the text, left of × and copy, in room every task row always keeps. Titles break the same before, during and after a Pomodoro (BUG-205). In Focus, copy sits level with the title's first line, `--space-2` clear of the count. Phones and windows up to 480px: inline after the title, on done rows only.
- Both indicators are screen-reader named and stay attached before the task tail across renders. Dedicated coverage lives in `ready-card-test.mjs`, `gmail-test.mjs` and `task-enrich-test.mjs`.
- **Indicator arrival (v2.93.20, BUG-116):** fresh email/web context flashes once through the shared `_playEnrichmentArrival()` WAAPI utility; wake repaints do not restart it. Cached restoration stays quiet. The star then rests in its quiet colour; reduced motion skips the arrival cue.

---

## Sticky Header

```
┌─────────────────────────────────────────┐
│           TODAY                    ⏱ ✦ i│
│ THURSDAY, MARCH 19       ═══════ 20/39  │
└─────────────────────────────────────────┘
```

- Logo: `--font-display`, `--accent`
- Progress bar: accent fill (flow rate)
- Icons: habits, connections, About. Their button fill, border, size and focus treatment are app-owned; `appearance: none` and `box-shadow: none` suppress native control styling but did not by themselves resolve the iPhone halo report.
- At ≤600px the sticky header is solid `--bg` without backdrop blur; desktop retains the frosted layer. This avoids compositing the mobile logo and controls through the shared backdrop layer while preserving the same spacing, safe-area handling and bottom fade.

**Critical:** Must be BEFORE `.app` div in DOM.

---

## Error Log Dot + Panel (v2.14.3)

In the header's count line, just before "4 of 13 done" (owner, 2026-12-30), so it moves with the header, the sidebar and the safe area by itself. 8px dot in a 24px target (44px by touch). Pulses when errors exist. Until then the whole target was painted: `background` after `background-clip` resets the clip.

```
WEDNESDAY, DECEMBER 30          ● 4 of 13 done

┌──────────────────────────────┐  ← panel, below the header line
│ 00:21:16  [Dropbox]          │
│ Token refresh — 401          │
├──────────────────────────────┤
│ 00:22:01  [External]         │
│ Script error at chrome-ext   │
└──────────────────────────────┘
```

- Panel: 220px wide, anchored top-right below dot, flat top-right corner
- Fades in with `fadeIn --dur-base` (same as config panels)
- No backdrop — content stays interactive behind it
- Dot is the toggle: tap to open, tap again to close and clear log
- Source badges: Dropbox/Trello/Sync (blue), External (muted), App (red)

---

## Day Nudge (unified, v2.19.0)

**Contextual Explore:** appears beside landed/not really in the nudge’s revealed reaction tray and About’s Today reading actions. Use the same feedback tokens and a separate non-voting handler; keep the strip and daily/focused task rows free of standalone Explore CTAs. Opening offers the clicked AI wording for explicit inclusion without voting, generating or appending a journal entry.

Single `.morning-nudge` strip (`#dayNudge`) positioned **between the SOON and Trello sections**, visible before noon, or for two hours after a late start (see *When it shows*). Replaces the separate `#morningNudge` (under Your tasks) and `#trelloNudge` (under From Trello) that existed through v2.18.x — the owner: "two nudges were too much to concentrate and focus on."

```
• 2 tasks still here from yesterday · 1 overdue in Trello
```

- **Rule-based tier 1** — leads with what's pressing: carried-over tasks first, then overdue Trello cards (or plain card count if none overdue); max two clauses joined with ` · `. Yesterday's review only appears when nothing is pressing (no carried-over tasks, no Trello cards). Falls back to hidden if nothing to say.
- **AI tier 2** (`_fetchDayNudgeAI`) — sees both manual tasks (with ages) and Trello cards (with overdue/checklist markers) in one prompt; asked to name the single most important thing. Waits up to 5s (`_NUDGE_AI_WAIT_MS`) via `_raceAINudge`, showing nothing meanwhile; the strip opens once, with the AI line, and eases the list down (`nudgeOpen`, one-shot, off under reduced motion). The fallback shows only when AI fails or is unavailable (immediately) or is slower than the cap. Until v2.92.11 the window was 1s, which the round trip routinely lost — the plain count showed on every first open of the day and the AI line waited for the next open. A day rollover on a live page hides yesterday's line at once (`_nudgeOnNewDay`). Cached per day either way; no mid-race swap (BUG-034) — but see v2.42.3 below, a fallback specifically *can* still upgrade to the AI line later that day, once, via a genuinely separate later call site (never a same-instant swap).
- **Fallback→AI upgrade (v2.42.3)** — diagnosed from real usage: the AI line was generating and caching correctly every day (proven by About's Today block, which reads the identical cache with no race and showed it fine), but the task-list nudge was stuck on the fallback because `_nudgeRendered` blocked *any* further render once anything had shown, forever, for that page load — even after the real line arrived in the same cache moments later. New `_nudgeIsFallback` flag narrows that lock: once the real AI text has shown, nothing can ever replace it (BUG-034 stays fully intact); but if only the fallback has shown, a later, separate call site (wake, a later sync tick) may still pick up the AI line if it's arrived by then.
- **Delivery recovery (v2.93.22):** transient network/timeout/408/429/5xx failures release the request lock and can retry on a later natural wake/reconnect, after 30s then 2m, at most three attempts per device/day. Rejected prose is diagnosed, not automatically regenerated. Accepted recovery saves the existing cache for About; the completion cannot replace a visible fallback mid-read. Dismissal/noon and midnight isolation still apply. Diagnostics have no new UI or private wording: `Today.use('nudge').generationAudit()` is read-only and device-local.
- **It never moves a row under a tap:** the strip pushes the list down, so it opens only once finger, pointer and scrolling have rested for a second (`_openStrip`).
- **Dismiss** — tap sets `day_nudge_dismissed_<date>` (per-day, clears at midnight). Synced cross-device via `_DISMISS_SYNC` registry. Legacy `trello_nudge_dismissed` / `morning_nudge_dismissed` fields kept as transition rows in registry for mixed-version devices — remove once all devices ≥ v2.19.0.
- **Feedback dismissal:** *landed* dismisses the strip immediately. *not really* saves the vote and reveals the four optional reasons in the same tray; choosing one or tapping the reading again dismisses it. The latter leaves the saved vote without a reason; no additional button is added. Voting on the Today reading in About also dismisses the daily strip without closing About’s own optional reason row. The accepted reading remains in About; no replacement is requested.
- **Reaction strip motion (BUG-203):** the card and `#dayNudgeReact` read as one surface. On close, the card's bottom gap and rounded corners return only after the row has folded (`0s` transitions delayed by `--dur-fast`); while open, the card draws no hover outline, because it would leave the buttons outside it.
- **Reaction strip in focus:** `#dayNudgeReact` is a sibling of the nudge button so it can hold real buttons. If opened before focus, it recedes and becomes inert/hidden from assistive technology with the nudge, then returns on focus exit (v2.90.47).
- **Late answer (v2.97.5, the owner's option B, Oct 19):** the default appears after the 5s wait so the strip is never blank; if the AI answer lands within 20s of that and the strip is untouched (no press, not dismissed, before noon) it replaces the default **once** with a `--dur-slow` crossfade. Otherwise About shows it and closing About / returning to the app upgrades the strip. Phone-first mornings were the case: the phone's own request missed 5s, desktop then showed the synced line.
- **Delivery readout:** tap About's muted "Today" label → one content-free line from this device's generation audit (e.g. `07:12 asked · 07:12 default 5.0s · 07:12 answered 6.8s · 07:12 swapped 6.9s`); tap again to hide. A plain tap, not long-press (iOS PWAs turn long presses into text selection). Never synced; no prose.
- **Presence:** same `.morning-nudge` CSS as before — `--surface` panel, 2px `--accent-dim` left edge, `radius-md`, `padding: 7px var(--space-3)`. Breathing `--accent` dot via `_breathe(_KF_BREATHE_SMALL, 2400ms)` (opacity 1→0.5 + scale 1→0.85 — small-element treatment per Motion.md).
- **When it shows** (the owner, 2027-01-01; `_noteWindow()`): before 12:00. A day first opened between 12:00 and 17:00 gets its note for two hours from that opening; first opened later, none. An opening before 5:00 belongs to the evening before. Only a visible page or a hand counts as opening, not a hidden app that syncs. The line's `openedMin` carries the earliest opening to other devices. A late note is told it is the afternoon. Since v2.33.0 the cached AI line (`day_nudge_ai_<date>`) survives past noon — it lives on in About's Today block until the dated key expires at midnight. (The ✦ brief also used to read this cache — removed v2.41.0, see the Daily Brief section below.)

---

## Today Block (About panel, v2.33.0)

`#todayNudgeBlock` — the day's nudge line resurfaced above the stat tiles, the Roadmap #7 "first brick" (Dia's return-to-the-brief insight). The morning strip is dismiss-once-and-gone; this is the line's quiet second home until midnight.

- **Shell:** sibling of `#sundayBlock` — same padding/radius/margins, but plain `--border` (no accent tint) and a muted "Today" label (`.week-label` overridden to `--muted`). Reference, not announcement.
- **Rendered by:** `renderInfoStats()` through `Today.use('nudge').currentLine()` — the same staleness rule as the strip (v2.97.2), so the two homes never disagree; hidden when no current line exists (no AI key, generation failed, line retired by a named completion, or new day). Closing About hands its line to an undismissed fallback strip; tapping the muted "Today" label shows the temporary delivery readout (v2.97.5). Escaped via `esc()`.
- **Live sync:** `mergeRemoteData` re-renders About when the panel is open and a remote nudge line lands (same pattern as the focus-tile live update).
- **Wallpaper Test:** W1 via freshness (line is AI-generated from fresh context daily — W2 escape 2). Kept — the reflect-during-the-day pattern was confirmed (Roadmap #1 verdict).

---

## Noticed Block (About panel, v2.35.0)

`#noticedBlock` — what TODAY has learned, surfaced as **deltas, never facts** (Personalization.md G3, resolved). Line types from `_noticedLines()` in `insights.js`, max 2 shown: habit milestone crossings (7/14/30/50/100), best-streak proximity, peak hour established/moved, theme of the week, focus-hour milestones. The calendar is not one of them: solar terms have their own Season block (below) and never take Noticed's place.

- **Shell:** `#todayNudgeBlock`'s quiet shell — plain `--border`, muted "Noticed" label. Same register as Today block: reference, not announcement.
- **Delta-gating is the design:** each line fires once when something *changes* (show-once bookkeeping in `appMemory.noticed`, device-local), then never again. Empty → block hidden. Silence weeks are correct, not broken.
- **Day cache:** `noticed_lines_<date>` (`_pruneLS`-cleaned) keeps the day's lines visible on re-open so they don't vanish between morning and evening.
- **Wallpaper Test:** W1 by construction (a line exists only when something changed); W2 escapes 1+2+3. W3 due 2026-08-02: does a line land as "it knows me" or as noise?

## Read me card (About panel)

`#readCard`, between This week and the Changelog, holds the day's poem and the season every day: one of the 72 Japanese micro-seasons (七十二候), or one of the 24 Chinese solar terms on its own day. The nudge card's border, no dividers above or below. It replaced the separate Season block and the week line (owner's choice, 2026-12-29).

- **Files:** the card and poem are in `index.html` and `about-panel.js`; `seasons.js` (`about()`) adds the picture, name row and note, with `seasons.css`. Without the season files it is a plain card with the poem.
- **Picture (`.season-view`):** always the tall one, 300px high, placed 26% down, fading into the season's deep colour, which fills the card. The poem starts 140px down. The fade is strong enough for the brightest of the 135 pictures: check a contact sheet of all of them before weakening it. Missing picture: colour and words, no empty room.
- **Name row (`.season-toggle`):** the card's own size and weight in full text colour; the note under it is quieter (75%). 14px medium was tried and was too much (owner, 2026-12-30). Opens the note in place (`aria-expanded`, `#seasonMore`): the dates alone (owner, 2026-12-30: naming the calendar was redundant), two or three sentences, "Read more" (micro-seasons only; a link, not a source) and the picture credit where the licence asks for one. A term's note starts with its line. No background on hover. A same-day refresh keeps the note open and focus in place.
- **Poem and picture** are matched only on a season's own day; on other days the poem is the ordinary daily one.
- **Later days (owner, 2026-12-30):** 39 micro-seasons have a second picture with its own deep colour, `later` in `season-data.js`. It shows from the season's fourth day (a term day counts); name, note, poem and dates stay. Seasons without one keep their picture.
- **Dates:** `seasonOn()` in `season-data.js` decides what a day shows, hemisphere-shifted by half a year. A term has its day to itself; the micro-season starting with it follows the next morning. Names and lines are in `noticed-model.js`.
- **Sources:** names and meanings follow the 1874 almanac (略本暦; Japanese Wikipedia 七十二候). English labels are plain renderings of those meanings, with Nippon.com's "The 72 Seasons of Japan" (2015) as reference; credited in the `noticed-model.js` header. Start dates are typical and can drift a day between years.
- Day caches from before v3.24.0 may hold a season object; Noticed drops it.

## Shared poem page (`poem.html`)

The splash, kept still: picture, logo, date and poem on the season's deep colour, with "Open TODAY" and "save as image" (16px, no underline) on the poem's left edge. With a mouse on a wide screen, "Open TODAY" is a 16px TODAY logo at 60% that lights up on hover and focus (owner, 2026-12-29).

- **Phone:** the picture takes the room above the logo (at least 34% of the screen) and runs 52px down behind it. **Wide:** full screen, with each season's own fade, and no big logo (owner, 2026-12-29): the small one at the foot is enough. The chat preview and the saved image keep it.
- **Chat preview:** `assets/share/NN.jpg`, the same page without date, poem and links, because the date and poem are unreadable at that size. JPEG, since not every chat app shows WebP. The edge function `poem.js` picks it by date (northern hemisphere; the server has no viewer timezone). Redraw with `node scripts/share-cards.mjs` after changing a picture, a fade or the page's look.
- **Saved image:** the page in the screen's shape, 1080px wide on a phone and 1800px on a wide screen, with a dim web address and, where a credit is required (3 pictures), one short fainter line; the full credit is on the page and in About. Touch opens the share sheet; a computer downloads the file, because its share sheet pasted the picture twice.
- `embed=1` stays plain. Without the season files: plain background, and the generic preview.

---

## Memory Panel (redesigned 2026-12-29)

The owner found the old list hard to read and scan. Three sections, each a 16px DM Mono heading (`.memory-heading`, `--text-lg`, 500) with its content in a bordered box (`.memory-box`, as "Noticed" in About), so a heading never reads as another row. Title icon ◷; ✦ stays the mark for AI and Explore.

1. **Your patterns** — up to three `.info-stat` tiles that work as tabs (click, arrow keys); the chosen one opens a small bar chart and one to four sentences. A tile appears only with enough data; none at all shows one plain line.
   - **One period (owner, 2026-12-30):** everything here reads the last 30 days, said once under the heading. Two sentences under Let go look further and say so: "comes back within a month" (let go one to three months ago) and Soon to Today, then done (moved two weeks to three months ago; 8 tasks or more, silent between 40% and 60%).
   - **Best time:** the peak hour (the same one About uses) with its busier neighbour, so always two hours. Hidden until those 30 days hold 20 completions; About's line uses lifetime counts until then. Equal hours: the one with the busier neighbour. Under it, seven grey bars: tasks done on a typical (middle) day of each weekday, last 90 days, shown once there are four of each. No winner is named: a month's average let one busy day decide (owner, 2026-12-30).
   - **To finish:** the middle of the tasks typed here and finished, in calendar days, not the average, which a few old tasks distort; `<1d` for the same day.
   - **Let go:** the last 30 days (5 outcomes or more), then why, how many come back, and have-tos against the rest.
2. **What TODAY noticed** — open at first. At most three confirmed AI readings plus this week's, as sentences with a muted ✦ and "Seen in N weeks". **not me** appears on hover, tap or focus. The line under the heading counts the guesses and is the same open or closed (owner, 2026-12-29).
3. **Dreams and days** — folded at first; HOW DAYS FELT, then DREAMS, drawn by their own modules into `#memoryKept`. The line under the heading is read from what they drew.

At the bottom: "Learned from N active days since …" and **clear all memory**. Connections is the plug in the header, as in Explore. Sections keep their state within a visit and reset on the next.

**Off the screen, data kept:** returning tasks, open have-tos and Soon waits (`records()` still gives them to Explore), the question from Explore, coverage totals, the longest streak (About shows the current one only). Morning snapshots are switched in Connections.

## Memory records — how patterns are counted

Outcome contrasts compare like with like:
- **Let-go reason** — share among let-gos where a reason was picked (≥ 8, top ≥ 35%); ties name every top reason ("not relevant and no energy (40% each)").
- **Obligation vs other tasks** — `taskOutcomes` (90 days), each task once by its latest done/let-go, framing from that row; unknown framing (`obligation: null`, backfill) excluded. ≥ 8 resolved per side, shown when the gap is ≥ 15 points. (The old line divided resolved obligations by a daily-workload rate that re-counted carried tasks every day.)
- **Returns** — let-gos 30–90 days old, one per task `key`, linked to a later bring-back of the same key within 30 days; ≥ 10 in the cohort, rate ≥ 15% → "1 in N let-go tasks comes back within a month". (The old line divided returns by let-gos + returns, with no linkage.)

Removed: "often works on" (restates the list), "adds most tasks after the day has started / sets most tasks before the day begins" (always one of the two; 40% called "most"), "tends to defer" (word counts with no baseline or window). Their stores stay — focus and `_memoryForAI` still read them.

AI restatements: confirmed items that near-duplicate a computed line (or each other) are not rendered, and `_memoryAbstract` receives the computed lines as `computed_on_record` and drops new items that restate one. Lexical stem matching is the fallback, not a guarantee.

---

## Memory Panel — "HOW DAYS FELT" (revised v2.95.1)

**Feedback (v2.98.0):** the sentence becomes a native button with unchanged paragraph typography, disclosing the existing landed/not-really pattern. Its group label names the feeling insight. Before the first saved vote, inline copy explains up-to-30-day insight/feedback storage on-device and in connected Dropbox. Viewing does not enroll an existing user. A miss saves first and gives Undo with focus; next visit withholds the unchanged claim. A native `feeling feedback` disclosure sits with the visible insight, with a Memory-footer fallback that keeps revision/clear reachable when the insight is absent. It is collapsed by default; no count/subtitle or new panel. Rows wrap and hidden controls leave the accessibility tree. No recurring animation is added.

Appended after the main Memory blocks by `reflections._reflectionRenderMemory(el)`, in its separate `.reflection-memory-block`. No evening count or technical subtitle. The **RETIRED** block is removed; feedback records, ordinary-nudge misses and category retirement retain their existing behavior and distinct meanings.

| Condition | Content |
|-----------|---------|
| Policy absent or `not_for_me` | “TODAY doesn’t keep reflections.” + “Remember reflections” |
| Opted in, no qualified relationship, AI unavailable or reply rejected | Section hidden |
| Qualified relationship, request queued or pending | Brief “reflecting…” state |
| Current, grounded result | One complete sentence, at most 40 words |

Selection stays on-device: join reflected dates to task outcomes and compare obligation-framed/chosen completions, letting go/finishing without release, handling a task with recorded focus/handling tasks without recorded focus, or bringing a task back from Past/finishing without bringing one back. Each side needs four reflected evenings, three matching feelings on the stronger side and a ≥30 percentage-point difference. Mixed obligation/chosen evenings and unknown backfilled focus remain excluded from those comparisons.

The AI phrases only the winning aggregate. It receives no dates, task text, identifiers, full feeling distribution or alternate candidates. Local `reflected-days-v2` wording starts “In your evening reflections,” and names the feeling more often **on days** with one action than **on days** with the other. The focus context names a recorded focus session on the task, not a claim that it happened that day. Legacy “On evenings you reflected,” prose remains valid for unchanged supported readings. Stable claim identity keeps the original contexts, so copy changes do not evade withholding. Both formats preserve the comparison and avoid causes or advice. Overlong, incomplete, multi-feeling or swapped replies hide the section. The extra word allowance makes bringing a task back from Past recognizable; it adds no invented takeaway.

**Optional wording feedback (the owner approved October 27, local v2.100.0):** within the opened reaction, a collapsed native **wording** disclosure offers **hard to follow** and **too formal** with named pressed-state buttons, immediate Undo and clear. First-use copy explains the narrowly scoped next-writer guidance and existing retention/Dropbox boundary; once a wording event exists it does not repeat. Review includes wording-only records and remains reachable in the block or footer when withheld. Controls wrap at 320px; saved/revised actions restore focus and use the existing live announcer. No new panel, settings, mandatory rating or animation. `reflection-wording.js` is lazily imported after the pure feedback policy and SW-precached; no eager script or provider call is added. The reading remains stable when feedback changes.

Active requests are session-bound to the canonical evidence snapshot: local date/window, consent, deletion watermark, eligible reflections and relevant outcomes. Changes invalidate results; late responses cannot replace newer work. Open Memory reconciles local changes, sync, rollover and foreground return. After explained feedback consent, displayed readings can persist in their separate bounded sensitive store with private source digests, allowing valid wording reuse. Global clear removes both source and feedback and fences late replies. Raw source retention stays thirty days; additive backup fields follow v5.5 conventions.

---

## About contextual CTAs (v2.40.0–v2.64.10)

`Focus → copy`, About → `see more`, and About → poem `share` use the shared `.copy-cta` visual component. The component owns the one-pixel transparent border, `--radius-md`, mono type, letter spacing, compact padding, line height, and muted/bordered/accent states. Each surface owns only its positioning, reveal trigger, and pointer behavior. Memory opened from About's `see more` shows a back arrow that returns to About; opened any other way, the control hides the sidebar.

- Desktop: focusing a task or hovering the relevant About block reveals its CTA at `--opacity-copy`; hovering the CTA sharpens it and shows `--border`.
- Touch: the About block's existing reveal state shows the CTA at full opacity with `--border`, because there is no hover step.

### Poem Share

`#poemShareBtn` (`.copy-cta.read-share`) — a button in the top right corner of the Read me card, always visible with `--control-border` on a translucent surface, because it lies on a picture. One click or tap shares; the poem itself is plain text (owner approved the visible button 2026-12-29; it replaced the hover reveal and the two-tap touch share). Native share-sheet popover position is fully OS-controlled — do not attempt to influence it via DOM focus.

**Key lesson from eight rounds of iteration (v2.40.2–v2.64.10):** "do exactly this, refer to X but simplified in these specific ways" is a literal spec — implement precisely what's described, verify each stated requirement individually, and confirm with real testing. "Same component" means diffing every property and state against the reference. Porting a pattern safely means identifying which of its *mechanics* the new content can actually support. When verifying a multi-branch function, make sure test setup exercises *every* branch a real user hits — stubbing out an API to reach a testable fallback can silently hide a gap in the primary path. Full version history in `archive/Design.md` → Poem Share history.

---

## Connections Privacy Reassurance (v2.64.11)

`#connectionsPrivacyNote` is a one-time, local-first reassurance directly beneath the Connections title. It is plain muted text—no card, icon, CTA, dismiss button, or independent animation—so it reads as context for the connection choices rather than another setup step.

**Copy:** “Private by design: no account, no analytics. You own your data and choose every connection.”

**Gate:** first Connections-panel open on a device, only when Trello, Dropbox, Gemini, and Claude credentials are all absent. The seen flag is consumed even when credentials suppress the line. A qualifying line lasts for that panel visit only, hides on close or successful connection, and never returns on that device.

**Wallpaper Test:** W1 passes because the sentence answers the privacy question at the exact moment external services are offered. W2 uses rarity: one appearance per installation. W3 is due 2026-08-26—does it feel reassuring and organic, or like policy copy interrupting setup?

---

## Button Nudges (v2.20.0–2.21.0)

Header buttons breathe (`_syncAttentionPulse` in `util.js`, WAAPI: `color` muted→accent, 2.4s ease-in-out, colour-only — no scale, no badge) when something is waiting inside; reduced motion holds the accent. Clears on panel open via a per-day localStorage key; never re-fires the same day.

| Button | Class | When | Clear key |
|---|---|---|---|
| `#infoBtn` ℹ︎ | `.btn-icon-sunday` | Sundays, `today_daily_history` non-empty | `sunday_nudge_seen_<date>` |
| `#infoBtn` ℹ︎ | `.btn-icon-version` | New app version (stored `today_seen_version` ≠ `APP_VERSION`); first run: silently adopts, no pulse | `today_seen_version` (per-version, not per-day) — on clear, CURRENT badge in changelog breathes ~3× via IntersectionObserver then stops (WAAPI, finite) |
| `#habitsBtn` ◎ | `.btn-icon-habits` | 10pm–3am, ≥1 active habit incomplete | `habit_nudge_opened_<habitISO>` (also clears instantly when last habit checked) |
| `#trelloBtn` ✦ | `.btn-icon-attention` | A connection needs the user: `gmail_token_expired` or `dropbox_token_expired` (v2.93.18) | `connections_nudge_seen_<date>` — opening Connections stops it for the day; it returns the next day while the sign-in is still expired; Reconnect or Forget clears it |

Habits shows a muted countdown beside its heading (v3.8.10): `Xh Ym left` 10pm–midnight, then `before 3am` midnight–3am. At ≤360px show the duration or `by 3am`, retaining the full description for screen readers. Hidden when all done or outside the window; after midnight minutes do not tick.


---

## Meeting Mode (v2.22.0 desktop, v2.28.0 mobile)

Listens to a meeting through the mic; the only artifact is tasks. No transcript, no meeting history, no voice ID — fully ephemeral (state lives in module-level `_mtg`, nulled in `_meetingTeardown()`; zero meeting localStorage keys).

**Entry:** mic SVG button (`#meetingBtn`, `.add-mic-btn`) in the add bar between input and ✦. Revealed by `_meetingInit()` only when: `_meetingSupported()` passes (capability-only gate: `getUserMedia` present + `MediaRecorder` present + at least one supported MIME — `webm/opus` on desktop, `audio/mp4` on iOS) AND Gemini key set (`_aiGetKey() && _aiGetProvider()==='gemini'` — Anthropic has no audio input). Re-checked after AI connect/forget. Phone-call recording is impossible on iOS — the OS never exposes call audio to any app; meeting mode = in-room/speakerphone only.

**Listening (non-blocking):** `#meetingPill` fixed above the add bar — breathing **red** dot (`--danger`, `_KF_BREATHE_SMALL`, 2400ms; red = universal recording signal), elapsed `MM:SS`, `stop` button (labelled "stop" not "×" — × reads as delete in this app). The app stays fully usable; tasks can be added mid-meeting. The owner explicitly rejected the full-screen listening mockup. Mic button gets `.live` (accent) while recording; clicking it again also stops.

**Pipeline:** `getUserMedia` → `MediaRecorder` at **32 kbps** (`audioBitsPerSecond: 32000`) via recorder **stop/restart** (never `timeslice` — later chunks aren't independently decodable). MIME: `webm/opus` on desktop (6-min chunks ≈ 1.9MB base64, under Netlify's 6MB limit); `audio/mp4` on iOS (iOS ignores `audioBitsPerSecond`, AAC can hit ~192 kbps → **2-min chunks** (`_mtg.chunkMs = 120000`) ≈ 3.95MB worst case; pre-send `blob.size > 4300000` size guard drops oversized chunks). Each chunk → base64 → `netlify/functions/meeting-extract.js` → Gemini 3.5 Flash-Lite (audio inline, transcribe-internally prompt, transcript never in the response) → `{actionItems:[{text,owner,mine}], updatedContext}`. Items are phrased in the meeting's spoken language (auto-detect, prompt-enforced — v2.27.2); attribution works cross-language. Rolling context string (speaker hints, open threads, ≤150 words) carries attribution across chunks — in memory only. Chunk failure: retry once (retries reuse the originally captured `_mtg` so a discarded meeting's chunk can't write into a new one), then drop + `_logSyncError('Meeting', …)` — a lost chunk beats a dead meeting.

**Review panel (v2.23.7):** `#meetingOverlay` (fixed scrim, bottom sheet, slideUp). Three states rendered by `_meetingRenderReview()`:
- **State 1 — digesting, no prior items:** eyebrow **Voice**, title "Digesting…" (white 15px), sub hidden, Add disabled; centred focal loader (5px dots + "last X min" below).
- **State 2 — digesting + prior items showing:** title "From what you said", sub visible; inset strip `.meeting-processing-strip` ("Still digesting last X min") above items.
- **State 3 — review ready:** eyebrow **Tasks**, title "From what you said", sub visible; thin `--border` rule separates header from items.
- **Empty result:** eyebrow **Voice**, "Nothing came up" (no star prefix). Title: "From what you said".
- **Dream:** eyebrow **Dream** — see Dream sheet below.

**One mic, three kinds of capture (v2.93.7):** the same button hears an in-room meeting, a dream, or a note to self on the phone, so no visible or spoken label assumes a meeting. The eyebrow names what was found once it is known (**Voice** while digesting or empty → **Tasks** / **Dream**); the button, pill, and PiP say "Start recording" / "Stop recording" / "Recording" / "Elapsed time". Internal names (`meeting.js`, `#meetingBtn`, `_mtg`) are unchanged.
Header: `.meeting-eyebrow` (9px muted caps) + `.meeting-review-title` (15px white, state-driven) + `.meeting-review-sub` (muted xs, conditional). Items with `mine: true` start pre-selected (v2.32.0 — reliable once names captured at tap via v2.31.0; was unselected in v2.25.4 when name was often missing). Owner shown as muted hint label. Tap to toggle; Add-count updates live. Accept → `manualTasks.push` + `renderManual()` + `dropboxAutoSave()`.

**Attribution without voice ID:** `today_user_name` ("Your first name…" input in the AI config section; fill-if-empty on merge, in backup payload) tells the prompt whose commitments to flag. The review tap is the final identity filter — AI optimizes recall, the owner's tap is precision.

**Mobile (v2.28.0) — Screen Wake Lock + suspension handling:** `_meetingWakeLock()` acquires `navigator.wakeLock.request('screen')` on iOS 16.4+ (non-fatal on failure); acquired on meeting start and reacquired in `_meetingHealthCheck` (Wake Lock auto-releases on page hide — must reacquire each time). Released in `_meetingStop` and defensively in `_meetingTeardown`. Backgrounding or screen lock kills the iOS `getUserMedia` stream silently — audio tracks report `readyState === 'ended'` on resume. Detection: `visibilitychange` handler stamps `_mtg.hiddenAt` on hide; on visible calls `_meetingHealthCheck()`. Health check: dead tracks → `_meetingSuspendEnd()` (honest note, stops meeting); alive + `paused` → `rec.stop()` (onstop ships partial, restarts); alive + `inactive`/null → restart chunk. Honest-note UI: `.meeting-suspend-note` (muted xs text) prepended in all review states when `state.suspendNote` set. `finalChunkSecs` computed from `hiddenAt` when suspended so "Digesting last X min" counts pre-lock audio only. onstop identity guard (`_mtg.recorder === rec`) prevents double-restart from preempted recorder's late callback. Pending: real-device verify (iPhone PWA + Gemini key).

---

### Dream sheet (v2.92.0; kept since v2.93.0, components-only v2.93.4)

Recounting a dream into the mic produces a reading instead of tasks, and the dream is kept (`assets/dreambank.js`; Backlog § 13). Built **only from existing components**:

- **Header** — the meeting sheet's three slots, each saying something different: `.meeting-eyebrow` **Dream** · `.meeting-review-title` = the day it was told (*Sunday, Oct 4*) · `.meeting-review-sub` = where it is kept (*Kept in your Dropbox* · *Kept on this phone* · *Kept on this phone until you're online* · *Saving to your Dropbox*). The sub patches in place as the save state changes. Never a second "Your dream".
- **Body** — the reading leads (`.dream-reading`, `--text-task`), the retelling below in muted type with a left rule (`.dream-told`); `reading` dots while waiting; a failed call says *Can't read it right now. Your dream is kept.*
- **No date or thought controls** (v2.93.8) — a dream is dated by the day it was told; which night it happened is neither asked nor guessed, and there is no thought field.
- **Actions** — keeping is the default, so it carries the sheet's primary button: `.meeting-review-add` **Keep** beside the secondary `.meeting-review-drop` **Don't keep**. When a waking-life commitment was also stated, the primary reads **Add N tasks** (accepting keeps the dream too) and **Done** returns as a secondary. Every way out (Keep, Add tasks, Done, Discard while digesting) keeps the dream; only Don't keep removes it.
- Late replies patch their own nodes (reading slot, title, sub); the list is never rebuilt under the reader.
- **Touch scroll stays in the sheet** (BUG-111) — `#meetingOverlay` takes `touch-action: none`; only `#meetingItems` pans (`pan-y`, `overscroll-behavior: contain`). `inert` alone blocks focus, not touch scrolling.

### Memory → Dreams (v2.93.0, one line since v2.93.8, what comes back since v2.95.0)

A `.memory-type-block` (**DREAMS**) showing one `.memory-item`: *N dreams kept in your Dropbox* (no folder path since the Oct 2026 styling pass) with a `.memory-item-btn` **manage** / **less** (empty: *a dream you tell the mic lands here*). The list stays reachable because deleting a file in Dropbox does not remove its synced summary — per-dream delete is the in-app way out. Under **manage**, each dream is a `.memory-item`: *day — opening words…* with **read** / **less**. Opened: `.dream-reading`, `.dream-told`, then one `.memory-item` — *kept in your Dropbox* / *kept on this phone* with **delete**. Since v2.93.10, **read** fetches a pruned or second-device file from Dropbox on demand, displays any legacy note read-only, and keeps the raw body only while Memory is open. Missing/offline/invalid files show a short retryable status, not an empty reading. Delete confirms with the footer's pattern: `.memory-confirm-msg` + `.memory-clear-btn.memory-clear-confirm` **yes, delete** + `.btn-ghost.memory-conn-link` **cancel**; it removes the Dropbox file too.

**What comes back (M2, revised v2.95.1):** under the summary, one `.memory-item` — *comes back: company (2)*, up to five items, ordered by frequency then recency. Count distinct dream IDs, once per thing per dream. No duplicate recurrence rows and no per-item controls: **manage** lists the dreams (read/delete), it does not touch the recurrence line (hide and its explanation were removed in v2.95.5 — deleting a dream already removes what it contributed). The visible count has a spoken “in N dreams” equivalent, and re-rendering retains keyboard focus. Labels wrap at 320px. Recurrence is computed on-device from recorded images/people, with no AI call or new collection.

## Quick Voice Capture (v2.90.18)

**Entry:** hold Shift+Space outside text fields; release either key to finish. Window blur also finishes so a lost keyup cannot leave the microphone active. This is one spoken task, not a voice-memo library or meeting mode.

**Capture order:** the pill appears immediately as `Getting ready…`, becomes `Listening…` only after capture starts, then `Finding the words…` on release and finally `Added`. Empty audio, missing capability/connection, and transcription failure remain visible briefly instead of disappearing silently. The app behind the pill stays usable; no modal or review step is introduced for a single task.

**Privacy and fallback:** use Web Speech only when the browser confirms the active language is installed for `processLocally: true`; the recognition instance is also explicitly marked local and continuous. Otherwise, with a Gemini connection, capture one self-contained MediaRecorder blob (32 kbps, 45-second ceiling) and send it to the existing `/transcribe` function. Never use the legacy browser-cloud recognition default, never split a quick note into meeting chunks, and never persist its audio or transcript. The returned text enters through `Today.use('task-actions').addTaskFromText()` so it follows the same storage, sync, memory, motion, and enrichment path as typing.

**Silence guard (v2.90.19):** while the recorder fallback is active, an in-memory Web Audio analyser samples RMS every 40ms. At least 160ms of detected activity must clear the 0.012 speech floor before the blob can leave the device; otherwise the outcome is `Nothing heard`. A quick-capture-only request flag also instructs Gemini to return a no-speech marker for silence or unintelligible noise, and the endpoint converts that marker to empty text. The analyser is disconnected and its AudioContext closed on every finish path. Mobile Voice Note does not send this flag and is unchanged.

**Motion:** the 8px listening dot uses the established small-element breath, `_breathe(..., _KF_BREATHE_SMALL, 2400)`, through WAAPI; processing and outcome states cancel it. After a confirmed add, its red fill becomes a small accent check before the pill fades (v2.90.40). The check has a one-shot CSS transition; reduced motion shows it immediately.

---

## Week Summary (About panel)

Lives in `#infoPanel` under "This week". Rendered by `renderInfoStats()`. Hidden entirely
until `today_daily_history` has any data (`_hasData` guard).

```
 S   M   T   W   T   F   S      ← #weekGrid (.week-col × 7)
 ▁   ▃   █   ▅   ·   ▂   ▄      ← .week-col-bar / -fill (height ∝ tasks vs week max)
 1   3   6   4   ·   2   3      ← .week-col-tasks (today = accent)
             •                  ← .week-col-dot (standout day only)
30m  1h  2h  1h      45m 1h     ← .week-col-focus
```

- **Bars (①):** track 6×26px, fill `--accent-dim` (today `--accent`), nonzero floor 14%,
  height transitions `--dur-slow`/`--ease-out`.
- **Your-day dot (②):** quiet accent dot under the single strict-max day (week total ≥4, not
  today). No label — recognition, not a trophy.
- **No text lines below the grid (v2.17.66):** `#weekNarrative`, `#weekCompare`, `#weekRhythm`
  were removed. Rule-based phrases became wallpaper after first reading — the visual bars
  already show the week's shape.
- **Sunday earned insight (v2.71.12):** the optional sentence above the grid appears only when
  code finds a supported relationship or recurring pattern that adds information. The AI adds
  personality to that selected observation; it never receives lifetime biography or a loose list
  of task titles. No pattern means no sentence — there is no counter-summary fallback.

---

## Empty States

Since v2.26.0 the calm states echo the day's poem (same `_poemOfTheDay()` the splash coda
and About panel show — the echo re-surfaces the morning's poem, that's the point):

| State | Content |
|-------|---------|
| No tasks added | The day's poem + author (`.empty-poem` + `.poem-author`); fallback "Nothing added yet" if corpus missing |
| All done | Breathing ✦ (`.done-star.echo-star`, block-level above the poem) + the day's poem; fallback "✦ All done" |

Built by `_poemEchoHTML()` inside `updateManualEmptyState()`. Poem text is `esc()`-escaped,
`\n` → `<br>`. Type: `--text-base`, weight 300, line-height 1.8 (`--text-sm2`/1.7 ≤600px).

---

## Daily Brief (v2.31.x, removed v2.41.0)

Was triggered by tapping ✦ with an empty input — the same button rerouted to "here's what I'd tell you right now" (nudge line + today's poem) instead of "ask me something." `_showDailyBrief()` and its composed surface are gone. The remaining ✦ input trigger was removed in v2.49.0, leaving the legacy sheet unreachable; inline suggestions and focus questions are separate live paths.

**Why removed, ahead of its own 2026-07-30 W3 due date:** two separate problems, surfaced the same day (2026-07-28). First, a placement/discoverability one — `#addAiBtn`'s stated identity is "Ask anything" (task entry / AI assistant); revealing a completely different feature only on an *empty* tap of that same control had no discoverable connection to what the button says it does ("doesn't really belong under that CTA"). Second, a content one — About's Today block (nudge) and Read Me (poem) already surface the identical underlying data, all day, through an honest and predictable path. Given both, the choice was between two real fixes — give the brief its own honest entry point, or accept it's redundant and cut it — and the redundancy won: fixing discoverability would only have made a duplicate surface easier to find, not a valuable one worth keeping. Same reasoning pattern as `Philosophy.md`'s week-narrative-lines removal (v2.17.66) — removal is a valid, sometimes correct outcome of a Wallpaper Test question, not just something to reach for when a feature is broken.

---

## Idle Companion

Bottom-right corner, 60% opacity, `--font-mono`. Appears after 45s idle.

Creatures: Dino, Fish, Bird, Cat, Snail, Crab, Star

Fades in over 0.6s, fades out on activity.

---

## Splash Screen

Full-screen overlay (`z-index: 500`, `pointer-events: all`) shown on cold app open. Covers the task list while it loads — `pointer-events: all` prevents accidental taps reaching tasks below.

**Implementation (v2.64.25):** the complete controller lives in `assets/splash.js`, loaded as an inert classic script before the main inline script. `index.html` calls `window._startSplash()` immediately after `init()`, preserving the original startup order. The module owns the readiness flags and animation internals while retaining the existing `window._onAppLoadDone`, `window._onSplashAnimDone`, and `window._doSplashDismiss` hooks used by the load gate.

**Animation:** Typewriter date string at 38–60ms per character, then 500ms cursor hold, then dismiss.

**Poem coda (v2.26.0, Roadmap #2):** on the day's **first** splash (`poem_splash_date` in
localStorage vs `_localISO()`), after the cursor hold the day's poem (`_poemOfTheDay()`)
fades in under the date (`#splash-poem`, 900ms opacity) and holds for a read —
`min(max(5000, words×200), 8000)`ms, tap anywhere skips. Only then does `_onSplashAnimDone()`
fire. The key is written at fade-in, not at decision time, so an early bail doesn't burn
the day. `_splashPoemHold` tells the 6s anim-stall safety this is deliberate; a 17s
ceiling still backstops the whole coda. Splash content sits in `#splash-inner`
(`margin:auto 0` + `overflow-y:auto` on `#splash`) so a long poem scrolls on a phone
instead of clipping at the top — `justify-content:center` would clip invisibly.

**Season picture:** `splash.js` loads `season-data.js`, `seasons.js` and `seasons.css` after the main script (component `season-files`). The logo never waits for the picture: `seasons.paint()` sets the season's deep colour and, on tall screens, lowers the words to leave the picture its room; the picture fades in out of that colour when it arrives (up to 4s). Nothing moves once the logo shows. Wide screens show the picture across the whole splash with the deep colour coming in at an angle behind the words. Tall screens show it on top, with the logo at most two thirds of the way down and the picture running on 52px behind it. The logo waits for the season files only when the service worker has them stored (at most 2s, like the fonts; normally a few ms); on a first visit it does not wait, and the files still bring the colour and picture, sized to where the logo already is, with that day's daily poem. Without the files the splash is the plain one; without the picture it keeps the colour. The Southern Hemisphere is 36 seasons on. A solar term's day shows the term's picture and poem, and the season takes over the next morning; `_poemOfTheDay()` returns each poem on its one day.

**Dismissal (v2.65.3, BUG-076):** static `TO` and `DAY` wrappers fade as two word layers,
not five independently composited letters. TO runs for 250ms; DAY begins 150ms later; the
date begins at 200ms and the star bursts at 300ms. Explicit opacity endpoints plus a persisted
zero base style prevent Safari from exposing completed letters while the coda continues. Poem
lines retain their 700ms fade and 250ms stagger.

**Gate system:** Two parallel signals must both fire before dismiss:
- `_splashAnimDone` — set by the 500ms cursor timeout (or by the poem coda finishing)
- `_appLoadDone` — set after Dropbox pull + local render completes

**Skip logic (`splash_shown_at` in localStorage):**
- Splash was shown within the last **30 minutes on the same local date** → skip (covers iOS background kill + restore, which happens within seconds)
- The local date changed → show, even inside that cooldown, so the new day’s first poem is available (v2.97.6, BUG-121)
- Splash was shown more than 30 minutes ago → show (genuine desktop close + reopen)
- localStorage cleared → always show

This 30-minute window replaced an earlier date-key approach (`splash_shown_date`) which was once-per-day and blocked desktop PWA close + reopen from seeing the splash. (The poem coda's `poem_splash_date` is a separate, deliberately once-per-day key — the poem is a morning moment; the splash itself follows the 30-minute rule within each local day.)

---

## Browser Platform Behaviors (v2.64.26)

**Desktop window integration (v3.5.2):** the manifest opts into `window-controls-overlay`, retaining `standalone` as fallback. Only the native overlay display mode exposes an aria-hidden, non-focusable transparent drag region in the browser-reported free title-bar rectangle. Both native left/right controls remain browser-owned. Explore paints its soft `--surface` to the top edge; only header content clears the native control height. Do not reserve a dark strip above it. In overlay mode the native theme colour follows `--surface` while Explore is open/closing, restoring the original theme on close or when the Chromium overlay is toggled off. Browser-owned controls remain native; matching theme colour blends their background rather than making it transparent. Today header (including Focus lock), sticky section headings and diagnostics retain native control clearance. Ordinary tabs and phones reserve no strip. Toggling/resizing uses live CSS geometry without a second JS layout loop. Overlay mode counts as installed for install-promotion suppression. Ordinary tabs and unsupported PWAs retain their original shell. Installed window dragging/control paint needs a real-PWA acceptance pass.

`assets/platform.js` owns the browser-facing shell integrations behind one idempotent `window._startPlatform()` call at the end of the main script: service-worker registration/update activation, coarse-pointer `visualViewport` keyboard positioning, PWA install events and browser-specific promotion, and persisted `pageshow` wake recovery. `installPWA`, `_pwaShowSteps`, and `_pwaCopyLink` remain explicit `window` functions because static/generated buttons call them by name.

**New-version card (desktop):** `#updateNudge` in `platform.js`, on the morning-note surface. A 7px green dot (`.update-dot`) breathes before the sentence; clicking the card shows restart and later. No ✦: that star means AI. The dot replaced it after the star was removed in v3.31.0 and left the card looking empty (owner's choice, 2026-12-29).

**PWA updates (v3.7.5, BUG-156):** registration and background update checks never reload or force replacement of an open page. Complete workers wait until every controlled app window/tab closes, then activate and retire older caches through the normal lifecycle. Old clients’ `SKIP_WAITING` messages are ignored. First installation still claims the page without a reload; from local v3.8.11, fresh windows and manual refreshes use the complete active version from Cache Storage. Browser worker checks fetch new versions in the background; replacing that shell still requires closing every controlled app window. Known shell cache misses use the network without rewriting the installed version. API/private and unknown resource requests are never cached. There is no update modal, storage key or change to splash/sync readiness.

The module owns behavior only. PWA and keyboard HTML/CSS remain in `index.html`; installation instructions, row dimensions, service-worker policy, and `_onWake` behavior are unchanged by the extraction.

On coarse-pointer devices, the add bar follows `visualViewport` above the software keyboard while the document's task-list scroll position stays put. Do not call `scrollIntoView()` on the fixed input: it can move the list behind the bar and leave it there after blur. The platform test exercises focus, keyboard resize, and blur from a scrolled list; physical iPhone PWA behavior still needs device verification.

**Memory controls (v2.101.0):** expand/collapse actions sit in their section header. Dismiss/not-me are revealed by row hover, touch activation or keyboard focus; extra rows use reduced-motion-aware entrance animation. HOW DAYS FELT is hidden without a currently eligible insight; earlier feeling feedback then sits in the Memory footer. DREAMS Manage, PATTERNS Show all and feeling-feedback review use the same entrance for newly revealed rows (v2.101.5). The first six pattern rows stay static; reading a dream or refreshing an already open list/review does not replay the entrance.

**SOON/PAST list disclosure (v2.101.5):** opening either section uses the same reduced-motion-aware fade/slide as Memory. Animate the list container so task/status opacity stays unchanged; refreshing its children while open does not replay the entrance. Collapse remains immediate and retains the existing hidden/ARIA behavior.


**Sound delivery (15G v2.103.2):** audio output preparation must not block startup or first input. Keep gesture unlocking, the five existing sine cues, haptics and ready-state overlap. Default-output readiness may retain only the latest cue for at most one second; expired or replaced-context work stays silent. Legacy API/refusal paths remain usable. This changes no visual component or preference UI.

### Pool/Sunday wording reactions — v2.105.0

Keep the spoken sentence isolated. In the existing reactions on an actually displayed pool morning or Sunday line, a quiet native wording button opens a sibling explanation/choices row (hard to follow / too formal, optional Undo/clear all). No extra row or request is mandatory after landed; the whole vote is independent. Ordinary task nudges do not expose these pool controls. Scope and 30-day synced support appear before choosing; earlier sentences stay private. Revisions/toggle clear preserve the reading and whole vote. Native expanded/pressed/group/description semantics, Escape-to-toggle focus, 24px targets and wrapped320px choices use existing tokens. Unchanged About redraw retains focus/disclosure; source replacement invalidates stale controls. Wording feedback is independent of the whole-result vote; task-list votes dismiss the strip (v3.7.4). No new motion, panel, settings or typography token.

**October 29 implementation:** Focus wording v2.106.0: preserve the isolated 34 px answer row and end feedback action. An optional wording button inside the existing reaction row opens a sibling explanation/choice group only on demand. Landed adds no visible row. Native labels/group/expanded/pressed/Escape, 24 px targets and 320 px wrapping use existing tokens. Selected wording is white, others muted. **v2.106.8 (the owner's request):** the scope help text and clear-all control are removed; a choice closes the panel, re-tapping the active concern clears it, and the toggle shows `.on` while a concern is saved. No settings panel, extra motion or automatic request.

## Exploration session — local v3.1.0

The approved Memory sub-view leads with a question, short resumption and directly labelled composer; the current exchange leads after a reply. Notes replaces the conversation to inspect interpretations, sources, corrections, raw document/privacy and explicitly requested experiments. Back returns through Notes → conversation → invoking place. The daily task composer remains visible during this session, with its original task/Enter behavior independent of the reply field. Sources/reading/task completion never imply endorsement or benefit. Entry coordination, transport and UI load lazily. [Integrated behavior](../../docs/exploration-integration.md); [Memory landing study](../../output/memory-landing/README.md) records the approved design history.

**Explore surface colour (v3.5.2, approved soft option):** conversation, header, question and composer use `--surface` continuously, with no footer separator. The reply field uses `--bg`; elevated muted/control-border tokens apply throughout the pane. Navigation, active-pane dimming and draft ownership are unchanged. Chat and the explicitly opened saved conversation identify AI turns with a mini TODAY wordmark and observations with a readable You label. The question uses an inset accent rule and a token-spaced gap above the input; its collapse retains token motion and reduced-motion behavior. The approved comparison is retained in v3.5.2 Git history.

**Explore surface, v3.4.2:** Explore is its own surface, not a Memory sub-view (study: `output/life-exploration/sidebar/`).
- **Layout:** above600px, reserve a right pane up to420px (45vw at narrower widths). The Today logo, top navigation, task list and task composer re-centre in the remaining space. Local v3.5.1 also centres the body-level fixed Undo/reason toast and evening Review callout within that column, bounds their width and permits narrow Undo-row wrapping; closed-sidebar/phone placement stays unchanged. Neither desktop pane is modal or blocks clicks. At600px and below Explore is full screen and daily capture is hidden.
- **Way out:** the always-visible44px header close/hide control dismisses the sidebar. Clicking Today or pressing Escape does not dismiss it; Escape may return from a secondary page. Phone system Back retains the native full-screen return behavior. Closing restores the opener.
- **Pane attention and input:** desktop pointer location and keyboard focus select the active pane. The inactive pane dims with a non-intercepting token-based shade. Only the active pane's composer is visible/reachable; task and exploration drafts remain separate. Switching does not move keyboard focus to a different input or send anything. Task Enter still creates a task; chat Enter sends, Shift+Enter adds a line.
- **Navigation:** Chat, Living note, Earlier and Sources appear once in the sidebar header on desktop and phones. Chat has no duplicate source/correction toolbar; natural corrections can be sent in chat, and immutable wording edits remain in Living note.
- **Feedback:** a submitted observation appears immediately with inline thinking dots, before Dropbox acknowledges it. Only the confirmed observation goes to AI; a failed save restores the unsent text without claiming persistence. Dots use a token-timed WAAPI loop; reduced motion uses still dots.
- **Focus continuity (local v3.5.1):** Focus pins the header at its current viewport top and keeps the remaining Today-column width. A scrolled-out logo stays out of view; normal softening, task adjustment and restored scrolling remain.
- **Motion:** the reserved column and pane entrance use `--dur-slow` / `--ease-out`; attention/input fades use `--dur-base`. Sent turns use `--dur-fast`. On phones conversation rises behind the composer. Reduced motion disables these movements.
- **Dictation:** `voice-dictation` retains its privacy order and inserts words unsent. Memory remains a separate sheet. Storage/source/consent boundaries are unchanged.

## Native Memory landing — v3.2.0

**Explore continuity, local v3.5.0:** preserve the current docked/full-screen shell and top navigation. Living note uses one **So far** section from the same acknowledged response summary as the return view, labelled AI/unconfirmed; raw words remain in Earlier/Sources and supply the fallback after genuine withdrawal. **Still open** appears when there is an actual question. Correction addresses the note, not a replacement Chat reply. An eligible earlier step remains reachable after ordinary replies; its existing bounds view adds quiet keep/change/leave actions using `memory-item-btn`. Change prepares an unsent message. No reminder, automatic task or completion verdict. One request/result, no separate note writer or new typography/panel hierarchy. Current provenance/schema rules: [integration contract](../../docs/exploration-integration.md#continuity-in-one-result--v350).

STILL OPEN leads with the canonical question/Continue or a sparse starting action; WHAT HOLDS labels counted facts and unconfirmed readings; KEPT APART preserves reflection/dream controls. Coverage closes per visit. Presentation and CSS load lazily and styles settle before controls appear. Concurrent redraws share one canonical read per visit; changing preview text preserves focus and the focused control’s viewport position. Daily capture/triage remain visible while Memory is open, matching other sheets. Native source inclusion controls stay visible on touch. [Data/UX contract](../../docs/exploration-data-integration.md).

**Exploration layout restoration, v3.2.1:** the conversation retains one question, a real resumption/current exchange, and its directly labelled reply. Creation explains relevant TODAY context and explicit Start enables it for new documents; returning preserves saved permission. Sources belong in Notes & sources. Earlier-note import and task copies are collapsed secondary paths. Markdown export and document tools do not form a conversation footer; real errors retain recovery. No mandatory checkpoint workflow or implied import from a parallel chat.


**Exploration interaction repair, local v3.2.4:** synchronously show the existing panel shell with a cancellable remote-loading state; skip the unrelated Memory view/preview. Styles precede content, then opacity and height settle using shared base motion, skipped for reduced motion. The question uses `--text-md`; Start has token hover/focus. Enter starts/replies, Shift+Enter adds a line, composition/repeat is fenced; a small labelled send control remains for touch/pointer/assistive use, and readonly preserves focus while waiting. The long setup paragraph becomes a compact scope disclosure. Notes removes the duplicate task-copy picker and generic Document tools; contextual retry/export/clear remain. Suggestions show local pending/empty/error feedback and validated bounds; successful suggestions remain on resumption.


**Production clarity, local v3.3.0:** the approved [clarity study](../../output/life-exploration/clarity/index.html) is integrated in `assets/exploration.js`. Shared ✦︎ Explore title, experience-first explicit Send, a conversation and focused living-note/source/correction/history/step/document/Markdown/privacy/import pages. Each secondary view replaces its parent; Back restores the opening CTA and scroll. AI source fences, Dropbox codec and saved consent remain intact. The first line provides a descriptive title; the complete original observation is saved before requesting AI. No skill execution engine or implicit checkpoint access is introduced.

**Memory clarity, local v3.3.0:** idle after boot and pointer/focus/touch intent warm only the code/styles. No hidden render, model call or private document prefetch. Ordinary row labels and block subtitles are removed; stored record text/signatures stay unchanged and AI interpretations retain visible time/unconfirmed provenance. Scoped `#memoryContent` task-size prose at 1.7, space-2 row padding, sm2 actions/provenance/headings and existing dividers provide readable hierarchy. Existing reflection/dream consent, dismiss/not-me, edit, clear and coverage controls remain. Capture/triage stay visible in both surfaces.

**Explore reply focus (v3.5.8):** desktop mouse/keyboard sessions retain caret focus through a pending reply. Phone layouts and coarse-pointer devices never programmatically refocus the readonly sender while waiting, so response completion does not reopen a dismissed software keyboard. Writable fields retain normal explicit editing focus; pane/draft ownership is unchanged.


## Shared sidebar (v3.7.1)

`assets/sidebar.js` owns one `#sidebarRoot.ex-sheet` and `#sbContent` mount. Memory, Habits, About and Explore replace one another; inactive panel content is unmounted. Cold Explore retains a cancellable loading surface. Panel ownership drives header disclosure state and shell naming. Desktop tabs remain hidden; mobile navigation and all panel close buttons use native control sizes and existing tokens. The shell owns pointer/input state, mobile modality, keyboard containment and opener focus restoration. Generation fences prevent an old close from hiding a new panel.

**Mobile Habits opening position (November 17, corrected):** only the inline phone Habits sheet resets the page viewport, shell and content scroller after mounting and once after layout. The generation/mode/panel fence prevents a closed/replaced Habits opening or desktop resize from applying that later reset. Subsequent reading remains free, and closing preserves the current position. Explore, About and Memory keep their pre-existing full-screen modality and reading behavior; Explore retains its original initial conversation-follow behavior. This supersedes the broader v3.11.3 reset after the owner clarifies that only the top-opening Habits sheet needs it.

Panel deactivation ends private reads and pending generation immediately; closing motion may finish afterward. Explore retains its page-held draft for a later visit. Memory footer actions and feedback scroll with Memory; its short shell footer stays empty. Habit Focus fits expanded timer controls inside the sidebar scrollport. Daily capture remains available in the Today pane. About mounts its poem, readings, installation control, coffee link and build-hours display on a real visit. Source scope, consent, journal/backup schemas and retention remain unchanged.

**Habits layout (v3.8.10):** only Habits registers a `mobileHost` (`#habitsPanel`). At ≤600px the same shared root/content moves into this rounded normal-flow panel immediately below TODAY's header and above tasks. It is nonmodal: no page lock, background inertness, Tab trap, separate scrollport, full-screen backing or keyboard viewport sizing. Today/header/capture remain usable. Closing or switching panels empties and hides the host; other panels retain the full-screen phone shell. Desktop keeps the existing sidebar. Breakpoint changes move the existing nodes, retaining edit/add drafts and a single observer/list. Shared controller still owns one active panel, disclosure state, cancellation, close generation and focus restoration.

New (+), Edit (pencil, then checkmark) and Hide occupy the existing Habits header with 44px targets and accessible labels/state. **Edit rows (v3.10.5):** each row becomes a full-width 44px name field (the add-habit field's surface, control border and large radius; 16px text on phones per Rule 5c) above one row of quiet text actions, **daily task** at the start and **archive** at the end (danger colour on hover/focus, accessible name "Archive <habit>"). Check, history and strength are hidden while editing and return on Done. Desktop names and right-aligned strength share the upper row; history fills the lower row, ending below strength. Mobile restores the compact pre-v3.7.0 arrangement: checkbox, wrapping title, recent-day dots and trailing strength in one row (seven dots at≤480px, up to21 at481–600px, bounded by real stored days). Only real stored days appear; short histories end at the same right edge, without invented older days. Recent seven dots stay opaque and earlier dots fade. Desktop title/history gap6px and roughly56px single-line rows fit nine habits in a640px viewport. Phone single-line rows are about37px high with6px between habits; checkbox hit areas do not overlap. The mobile Habits chevron points up to collapse the inline panel; desktop right and other phone panels’ down chevrons are unchanged. Long names wrap and page scrolling remains available. Habit order, completion events,3am boundary, strength formula, Focus and persistence are unchanged.

**Desktop continuity (v3.7.3):** the installed desktop title area paints opaque `--bg` behind Today; the soft sidebar remains continuous to the window edge above that backdrop. WCO and desktop standalone let the document grow so the complete header stays sticky on long lists. Ordinary tabs/mobile standalone retain their previous scrolling behavior. Switching panels replaces content and uses the fast content transition without replaying the shell entrance. Repeating an Explore entrance toggles closed; a genuine nudge context remains an explicit new entry. Hover ownership changes only on pane crossing and cannot blur an active text input; pointer clicks or keyboard focus can choose the other pane. During desktop task Focus the sidebar remains dim even under the pointer. In task and habit Focus the task composer shows only while the pointer is over the Today column, and hovering never dims the task or habit in progress. Existing consent, drafts, read cancellation and reduced-motion contracts apply.

**Desktop header (November 17):** standalone desktop uses the existing translucent `--bg-glass` background and16px backdrop blur again; the standalone media rule retains document growth so the long-list header stays pinned. WCO also retains desktop glass, while its separate opaque native-title underlay protects against scrolling text. Ordinary browser and phone treatments are unchanged. `platform-test` checks computed desktop glass in browser and emulated installed modes; an additional isolated Chromium app-window fixture exercises real non-WCO standalone/desktop predicates and rendered glass after Focus, resizing and sidebar transitions, with opaque-rule/underlay negative controls. This covers renderer paint, while OS installation/native frame/Safari appearance remains a device acceptance check.

**Integrated WCO title area (November 17):** the sidebar reaches the window's top edge again, with native-control clearance inside its header. The transparent drag region's pointer-inert pseudo-element blends only the occupied control areas into the existing pane: an environment-geometry mask feathers sideways, and the base colour feathers downward below the native height. The freely drawable title area remains continuous with the soft sidebar instead of a full-width dark strip. Keep native theme metadata fixed; preserve Today’s opaque title underlay, pinned glass header, native dragging and controls, sidebar input and Focus geometry. Narrow layouts retain their existing solid content header. Regression pixels must reject the old sidebar gap and a missing local control blend; native browser/OS composition remains installed acceptance.

**Mobile paint (v3.7.3):** the sidebar’s opaque `--surface` backing fills the layout viewport, including the bottom safe area, while its content/composer continue to fit the visual viewport. An internal fixed decorative pseudo-element extends that same surface when keyboard geometry shortens or offsets the root. Closing the root removes its backing with it.

**Explore navigation (v3.7.4):** Chat icon, Earlier calendar icon, Living note, Sources. Both icon buttons retain explicit accessible names and native hover titles. Their decorative13px SVGs share a1.5 stroke; Chat uses the rounded bubble approved by the owner. No shared stroke-scale token is introduced.

**Task-list vote completion (v3.7.4):** either landed or not really saves the existing spoken-line verdict and dismisses the daily strip and its tray, without a required follow-up. Closing controls become inert immediately and keyboard focus returns to the task list. The accepted sentence remains in About; its optional reason and later revisions remain available there. The per-day dismissal and existing sync/retention contracts apply, with no replacement AI request. The obsolete unused miss-timer plumbing is removed.

**Native control color (v3.7.6):** the manifest/meta base Today theme remains fixed when any sidebar opens, changes or closes. Sidebar `--surface` remains confined to the app-owned pane; it must not recolor the native controls above the dark Today column. Retain opaque title paint, desktop-installed sticky behavior and existing native-control clearance. The integrated-title repair above restores glass on the desktop content header and blends the pane locally, without changing that native colour contract.

**Origin-label retrigger (v3.7.6):** Chromium may re-show its native origin label when the app changes theme-color. Cold/warm sidebar actions must cause zero metadata changes, including transient swaps back to the same final value, and must keep the same document. This fixes an app-triggered redisplay path; the browser’s initial launch indication remains separately controlled.

**Explore Earlier/navigation (v3.7.7):** Earlier leads with one saved-conversation action, without expanded exchange text. Explicit selection opens the existing historical transcript and context warning; pagination, raw records and withdrawal/current-reading gates stay intact. Chat/Earlier icons align left and Living note/Sources right within the existing tab bar, using its available space without changing keyboard order. Content pages omit conversation return CTAs; nested tools retain relevant parent returns.

**Peer-panel capture return (v3.7.7):** opening Habits, Memory or About selects the sidebar, then the first pointer movement over Today can restore its task input even when the header opener was already outside the new sidebar boundary. Explore retains its composer until a pane crossing or explicit task selection. Subsequent hover changes still follow pane crossings; active text input keeps focus/draft until explicit selection elsewhere. Phone panels remain modal with daily capture hidden, except the mobile Habits inline panel described above.

**Connections inside Explore (v3.8.1):** the link uses the native44px header-control footprint beside Hide; Hide stays at the shared right inset, and normal page navigation stays below. Connections has one visible title, standard content inset and an SVG/quiet-button return in the scroll area. Suppress only the embedded legacy title, restore the original node/visibility/accessibility on leave, and keep unsent settings inputs through background redraws. Service info/status/actions wrap based on available sidebar content width; use native prose/action tokens and interactive borders, retaining established phone control availability. Navigation restores draft and opener focus without generating AI.


**Phone shell header/backing (v3.8.2, BUG-154):** title and close controls lead in actual DOM order, protected by the existing top safe inset once; the mobile Sections navigation follows before scrollable content. Shared modality restores that position after content reconstruction, including Explore's Connections view. Hide navigation while a lazy mount has no header. Cold mobile selection of Explore must enter the loading surface rather than toggle closed. Narrow coarse-pointer html/body backing uses the sidebar surface while open and returns to the original inline startup colours on close; desktop theme metadata and native control paint are unchanged. The measured iPhone exposes812px on an874px screen with a62px safe inset: page backing is a paint treatment, not an extension of usable viewport. Capture phone return scroll before applying open-panel overflow clipping; unlock only after that class is removed. Preserve keyboard fitting and retained installed acceptance.

**Explore Sources (local v3.8.11):** Sources opens a three-row overview: Next reply, Your notes, Last reply. Each replaces the overview and has a focus/scroll-restoring parent return; the Sources header tab stays current in its child views. Notes show six newest-first previews at a time. Individual native disclosures reveal complete wording and include/leave-out controls. Next reply separates current selection, omitted records and the notes-only scope control; Other records is a separate searchable, twelve-at-a-time picker. Last reply inspects the supported reading’s exact referenced TODAY records, without conflating them with next-reply selection. Shared type, spacing, borders, hover/focus and chevron tokens apply. Navigation/search never writes or invokes AI; existing permission, source withdrawal, CAS and provenance rules remain unchanged.

**Sources hierarchy refinement (local v3.8.12):** preserve the three destinations, making Next reply the primary native-border/dark-field row and grouping Your notes/Last reply under Reference. Lead records with their wording, then quiet12px provenance/date; observations no longer repeat Your words on every row. Native20px/1.5-stroke chevrons replace plus/minus disclosure glyphs and the generic back character. Context scope is a named pressed-state Tasks & Memory control; selected/omitted group headers carry counts and the record-picker action. Included/left-out state sits beside a44px control before full text. Selection/withdrawal/privacy explanations use labelled native disclosures rather than long default paragraphs. Main type, hints, spacing, corners, borders, colours and reduced-motion timing use existing tokens. Full original wording, AI-unconfirmed provenance, eligibility, permissions, persistence, pagination and source withdrawal behavior stay intact.

Sources parent returns reveal any disclosure containing the opening control before restoring focus and scroll. This keeps About your sources → Privacy → Back usable without focusing a hidden button. Reduced-motion disclosures explicitly use transition:none for both summary and icon, avoiding a brief default outline from the global effectively-instant duration rule.

**Sources subpages (local v3.8.12):** apply the same source typography/disclosures to Next reply, Your notes and Last reply, including expanded records. Next reply says Selected records; Last reply says Used in this reply and is read-only. Saved reply references page twelve at a time; note/browse/record pagination shows the visible/total count with the same quiet44px action. Notes-only, no-current-reply, no-matching-context and empty search states use one neutral native-border treatment. Short saved sources are static read-only records when all wording is already visible; longer sources retain full-text disclosures. Short editable context expands its state/control/reason without duplicating the wording. These are display windows only: no source dependency is dropped, restored or added to the model by inspection/paging.


### Explore conversation reading (v3.8.13)

User message paragraphs use the approved tuned DM Mono treatment:13.5px, weight300,1.85 line-height and−0.02em tracking. TODAY reply paragraphs use Bricolage Grotesque at14px, weight300,1.75 line-height and natural tracking. Its self-hosted Latin file is pinned to optical size14; unsupported glyphs fall back to sans-serif. The same role distinction applies in Earlier/saved conversation turns. Speaker labels, wordmark, navigation, notices, source pages and composer retain their existing fonts. Turns use24px separation. The font is requested by lazy Explore CSS and precached for installed offline use. No AI, source or journal changes.
