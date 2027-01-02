# Data Model

> localStorage schema, ID conventions, and data structures.

---

## localStorage Keys

### Tasks & Habits

| Key | Type | Description |
|---|---|---|
| `today_manual` | JSON array | Manual tasks: `{id, text, url?, lastActive?, focusSessions?}`. Sessions are cumulative; sync MAX-merges them and newest activity across Today/Soon/Past copies (BUG-124). |
| `today_done` | JSON array | IDs of completed tasks |
| `today_deleted_ids` | JSON array | `{id, at}` — explicit deletes |
| `today_checked_ids` | JSON array | `{id, at}` — explicit checks |
| `today_unchecked_ids` | JSON array | `{id, at}` — explicit unchecks |
| `today_habits` | JSON array | `{id, name, created_at, focusSessions?, archived?}` |
| `today_habit_completions` | JSON object | `{habitId: ['YYYY-MM-DD', ...]}` |
| `today_habit_events` | JSON object | `{"habitId::YYYY-MM-DD": {type: 'check'|'uncheck', at: ISO}}` — LWW map preventing sync from re-checking unchecked habits (BUG-026) |
| `today_deleted_habit_ids` | JSON array | IDs of hard-deleted habits (no current UI path — archiving uses `archived:true` on the object instead) |
| `today_habit_tasks_v1` | JSON object | Opt-in daily task config and occurrence state (v3.9.0). Absent until at least one habit has the feature enabled. Schema: `{configs: {habitId: HabitTaskConfig}, occurrences: {"habitId::YYYY-MM-DD": HabitOccurrence}}`. **HabitTaskConfig**: `{enabled, mode: 'fresh'|'set', note, avoid[], refreshedAt, calendarTiming, calendarTitles, actions: [{id, text, days[], keywords, minutes}] (≤14), defaultId, updatedAt}` (v3.10.0: configs without `mode` read as `set`). In `fresh` mode a new online task appears after a valid AI reply or three failed attempts (12 seconds per attempt with 1- and 3-second pauses). Offline, `actions` supply the immediate fallback. Reconnecting checks Dropbox before retrying an untouched fallback. An AI choice (`actionId: 'ai'`) wins over automatic fallbacks in merge, and a checked fallback is recorded as an explicit choice. **HabitOccurrence**: `{habitId, day, actionId, text, createdAt, updatedAt, state: 'active'|'dismissed'|'detached'|'expired', edited, basis?, finalized?}`. A finalized automatic fallback carries the exhausted retry budget through backup and reload. Task IDs take the form `habit_task_<habitId>::<YYYY-MM-DD>`. Loaded lazily; presence of this key triggers lazy import of `habit-task-policy.js` and `habit-tasks.js`. Occurrences also carry (v3.17): `load` light/normal/heavy + `loadSource` full/partial (the habit day's load, aggregates only; a calendar-informed reading beats a partial one in merge, otherwise first write wins), `size` practice/minimal/deepen/return, `dismissReason` too_hard/not_useful/my_way and `reasonCheckAt` (the habit check a "did it my way" tap made, so Undo removes only its own). Automatic expiry never outranks an explicit change in merge. |

**Daily-suggestion progression (November 17):** optional occurrence `basis` is the JSON string of `[habit.name, config.updatedAt]`, capped at1200 characters. It binds practice to the exact saved setup/name; it is not a score, level, action-completion proof or new storage key. Older occurrences read with an empty basis and keep their existing behavior, but do not establish progression support. Resaving any config conservatively starts new support. Existing90-day occurrence pruning and ordinary backup apply. The writer receives only a direction, saved reference and at most three associated checked-practice texts; raw source binding, completion dates/counts and habit events stay on-device. [Policy and limits](../../docs/habit-suggestion-progression.md#local-implementation--november-17-2026).

### Zones (v5.0)

| Key | Type | Description |
|---|---|---|
| `today_soon` | JSON array | SOON tasks: `{id, text, zone: 'soon', zoneChangedAt, revived?}` |
| `today_past` | JSON array | PAST tasks: `{id, text, zone: 'past', status, zoneChangedAt}` |

**Zone status values:** `done`, `let_go`, `aged`
**`revived`** (v2.27.0): count of PAST→SOON revives on this task — set by `reviveFromPast()`, rides the task object through all zones/merges. Future nudge/insight signal.

### Meeting

| Key | Type | Description |
|---|---|---|
| `today_user_names` | JSON array | First names used for meeting attribution (multi-name, captured inline at first mic tap since v2.31.0). LWW-merged via `user_names_at`. (Key is `today_user_names` — the backup payload field is `user_names`; do not confuse them.) Set by `saveMeetingName()` / the inline first-tap prompt; removed when the name list is emptied. |
| `user_names_at` | string | ISO timestamp of the last `user_names` write — newer wins on merge. |

### Integrations

| Key | Type | Description |
|---|---|---|
| `today_trello_cache` | JSON | Cached Trello cards (local) — written by `loadTrello()`; cleared by `clearTrello()` and on a new day |
| `today_trello_order` | JSON array | Trello card order IDs (synced via Dropbox) |
| `today_trello_order_at` | string | ISO stamp of the last reorder — newer wins on merge so order doesn't get clobbered cross-device (BUG-042, v2.18.4) |
| `today_trello_lastactive` | JSON object | `{trello_<id>: ms}` — last focus activity per card. Trello's analogue of a manual task's `lastActive`; age basis is `lastactive \|\| firstseen \|\| now`. **MAX-merges** (newest activity wins), unlike `firstseen`'s MIN-merge — persists across days, pruned when a card leaves the list (BUG-064, v2.43.6) |
| `today_trello_firstseen` | JSON object | `{trello_<id>: ms}` — when the card first entered YOUR list; age basis fallback. **MIN-merges** (earliest sighting wins). Persists across days, never cleared at midnight (BUG-049) |
| `today_trello_focus` | JSON object | `{cardId: sessionCount}` — daily-reset; a card with >0 reads as active (no age dimming, BUG-043). Cleared by `clearTrello()` and on a new day |
| `trello_config` | JSON | API key, token, board ID, list ID — set by `saveAndLoad()`, cleared by `clearTrello()`; fill-if-empty on sync |
| `trello_token` | string | Trello OAuth token — set on OAuth return, cleared by `clearTrello()` |
| `dropbox_token` | string | Dropbox access token — set by the OAuth token exchange, cleared by `dropboxDisconnect()` |
| `dropbox_refresh_token` | string | Dropbox refresh token (PKCE) — same lifecycle as `dropbox_token` |
| `dropbox_token_expiry` | string | Epoch ms |
| `dropbox_token_expired` | string | `'1'` after a refresh or upload 401; Connections shows Reconnect and ✧ breathes. Cleared on a successful sign-in, refresh, or Forget |
| `last_successful_backup` | string | ISO — last successful backup write (`dropboxBackup()`); the Connections status shows the newer of this and `last_sync_read` |
| `last_sync_read` | string | ISO — last successful pull (`dropboxRestore()`) |
| `last_local_change` | string | ISO — every local mutation; lets a background pull reject an older remote and drives the offline push-back |
| `gmail_access_token` / `gmail_refresh_token` / `gmail_token_expiry` | string | Device-local Gmail OAuth tokens; never synced. Cleared by Forget |
| `gmail_token_expired` | string | `'1'` when Google refuses the refresh (`invalid_grant`); Gmail stops calling Google, Connections shows Reconnect, ✧ breathes (BUG-115). Cleared by reconnect or Forget |
| `today_connections_privacy_seen` | string | Local-only `'1'` after the first Connections-panel open; gates the one-time privacy reassurance and is deliberately excluded from Dropbox backup/sync |
| `agent_looks_v1` | JSON | `{day, n}`: a phone's quiet web looks today, at most 3. Device-only, no task text; not synced or backed up. |
| `agent_enrichment_<taskId>` | JSON | v2.99.0 local web/Trello cache (v4 since 2026-12-28, when lookups gained a country; v3 entries are dropped on read): `{v, state, taskText, boardId, card, fetchedAt}`. Exact current manual task text/query policy/source board required; normalized bounded card only. Success/no-result expire after 30 days, a shown card with a price after 3; prefix capped at 60 entries / 200,000 UTF-8 bytes. State hidden alone withholds this exact valid card on this device (the previous client also renders success only); Undo/show context removes it without a fetch. True owner deletion/text/source/policy change or expiry deletes the entry and influence; unchanged owners retain it through Today/Soon/Past moves and return. Legacy caches invalidate once. Credentials are only transient request guards, never duplicated here. No general feedback store, inferred preference or sync/backup field. |
| `gmail_classify_<taskId>` | — | **Retired (judge-v1).** The old AI query-writer cache; deleted by `_cleanup()` on first run. |
| `gmail_check_<taskId>` | JSON | Device-local per-task check record (judge-v1): `{policy, ownerPolicy, connectionKey, taskText, day, rejected, fp, outcome, threadId?, messageGid?, evidence?, detail?}`. `fp` is a SHA-256 of policy + task text + rejected thread IDs + candidate thread/message IDs (no content). Only completed checks are written (search with no candidates, or a finished judgement); transport/sign-in/timeouts leave none. `rejected` (≤5 thread IDs) keeps "not this thread" for the task's life. Removed when the task is done, deleted or reworded, on Memory clear and on Gmail Forget. |
| `gmail_daily_v1` | JSON | Device-wide lookup counter `{day, total, recheck}`: 30 lookups a day, at most 20 of them background re-checks. Cleared by Gmail Forget. |
| `today_ai_seen` | JSON | Which ready answers were opened here: `{"m:<taskId>"|"w:<taskId>": short hash}` for email and web. Newest 200, device-local, never synced; no message id, link or text |
| `gmail_enrichment_<taskId>` | JSON | Device-local selected email metadata: `{threadId, subject, from, date, messageId, snippet, detail, replyFrom, replySnippet, taskText, searchQuery, fetchedAt, matchPolicy, ownerPolicy, connectionKey}` (judge-v1: `from`/`snippet` are the evidence message; `replyFrom`/`replySnippet` the latest message not sent by the owner). Local v2.99.1 requires exact retained owner/text, `owner-v2`, current grant marker and `minisearch-v1`; legacy/calendar/unvalidated/older-than-24h entries invalidate on read. Current Today/undone owner governs delivery/indicators. Unchanged zone moves retain cache; old query/draft responses cannot overwrite adopted context. Transient candidate indexes/drafts are not stored; no mailbox import or synced email corpus. |
| `gmail_diagnostics_v1` | JSON array | Device-local `{taskId, status, source, reason, attempts, at}` records kept **14 days by time** (cap 600). `source` is the lookup kind (`add`, `focus`, `recheck`, `feedback`). Statuses include `found`, `unchanged-match`, `none`, `ungrounded`, `no-thread`, `no-words`, `unchanged-none`, `excluded-calendar`, `daily-cap`, `no-ai-key`, `gmail-disconnected`, `rejected`, and transport/AI errors; never queries, task wording, email content or credentials. `observationAudit()` returns the last 20 plus per-day counts. Cleared with Gmail Forget. |
| `calendar_access_token` | string | Device-local Calendar token; separate consent from Gmail, never synced |
| `calendar_refresh_token` | string | Device-local Calendar refresh token; never synced |
| `calendar_token_expiry` | string | Access-token expiry in epoch ms; device-local |
| `calendar_token_expired` | string | `'1'` when Google refuses sign-in; visible Reconnect, no refresh loop. Cleared by successful consent or Calendar Forget |

**15E wording extension (v2.103.0; the owner authorized October 27):** existing cache may add one optional `wording: {policy:1, concern, at, expiresAt, cardId}` record per retained task. `concern` is `hard_to_follow` or `too_formal`; finite millisecond timestamps cannot exceed the supporting card’s original 30-day expiry; `cardId` is a 64-character SHA-256 exact-card identity digest, not anonymization. The cache version identifies the base writing/query contract; wording policy 1 identifies this bounded concern projection. No prior card prose/history or credentials are duplicated. The existing 60-record / 200,000 UTF-8-byte prefix budget includes these fields and does not increase. A replacement may retain this guide only until its original expiry. Revision replaces it; clicking the selected concern removes that task’s record. Clear all removes every web/Trello wording record on this device; Undo is transient and restores only still-eligible source owners. Future eligible same-board web/Trello requests receive at most the whitelisted current concerns from valid supporting owners, never those owners’ text, ids, card prose, digests or timestamps. Task edits/deletion, board changes, expiry, Claude Forget and clear-all-memory withdraw influence and fence pending guided results. Legacy cards/hides remain valid without becoming votes. See [the bounded implementation contract](../../docs/enrichment-feedback-plan.md).

Calendar event timing/join context is closure-only in `calendar.js`; never a storage key, appMemory record or backup field. Hide/offline/Forget clears it; day/staleness guards withhold it. No event titles/descriptions/participant names are requested in the 10b foundation.

v2.96.0 may add a minimal derived same-task Calendar relationship to the ordinary daily writer; raw events/timings, snapshot/account provenance and join links remain transient/on-device. No storage key, backup/schema field or consent change. Only the accepted final nudge uses the existing private daily cache/spoken-line/vote sync flow, as before; Forget does not delete an already-spoken line. See `AI.md` for eligibility and delivery fencing.

### AI

| Key | Type | Description |
|---|---|---|
| `today_ai_key_gemini` | string | Gemini API key, stored locally and excluded from Dropbox backup — set by `saveAIKey('gemini')`, cleared by the Gemini Forget button |
| `today_ai_key_claude` | string | Claude API key, stored locally and excluded from Dropbox backup — set by `saveAIKey('claude')`, cleared by the Claude Forget button |
| `today_ai_provider` | string | `'gemini'` or `'claude'` — set by `saveAIKey()` / `setDefaultProvider()`; cleared when no provider remains. Each key is cleared by its own Forget |
| `ai_last_open_date` | string | YYYY-MM-DD — for morning briefing |
| `ai_last_observation` | string | Last proactive observation type |
| `ai_last_observation_time` | string | Timestamp of last observation |
| `today_triage_history` | JSON array | Past triage decisions for AI learning |

**Triage history entry:**
```javascript
{
  text: "task text",
  decision: "done" | "kept" | "soon" | "letgo",  // "done" added v2.18.0
  sessions: 2,           // focus sessions on task
  ageDays: 5,            // how old when triaged
  dayOfWeek: 0,          // 0=Sunday, 6=Saturday
  hour: 22,              // hour of decision
  ts: "ISO timestamp"    // for deduplication
}
```

### Stats

| Key | Type | Description |
|---|---|---|
| `stat_alltime_done` | string | Lifetime completed count |
| `stat_streak` | string | Current daily streak |
| `stat_streak_date` | string | YYYY-MM-DD local — date streak was last incremented; guards against double-count on multi-device sync (BUG-020) |
| `stat_last_visit` | string | Last date app opened |
| `stat_focus_mins_today` | string | Focus minutes today |
| `today_focus_session` | JSON object | `{taskId, rem, savedAt, paused}` — in-flight focus session; written every tick; cleared on complete/close; read by `_tryRestoreFocusSession()` on reload (v2.43.0) |
| `stat_focus_mins_yesterday_snapshot` | string | Transient: pre-midnight focus minutes saved by `completeFor()` when it detects a day boundary; consumed and removed by `applyNewDayCleanup()` (BUG-063) |
| `stat_focus_mins_date` | string | `_getAppDay()` string — date those minutes were earned; used as a guard on sync merge so yesterday's minutes are never restored as today's (BUG-024) |
| `stat_focus_mins_alltime` | string | Lifetime focus minutes |
| `morning_nudge_count` | string | Carried-over tasks from yesterday (set by `applyNewDayCleanup`) |
| `today_nudge_generation_v1` | JSON | Device-local current-day generation snapshot `{schema, date, attempts, status, retryAt, terminal?, lengthRepair?, updatedAt?, events}`. At most 20 `{at, path, status, httpStatus?, ms?}` events — since v2.97.5 also `path:'display'` events (`default`, `line`, `line-synced`, `upgraded(-synced)`, `swapped`, `late-kept(-touched)`) with `ms` since page start, read on the device by tapping About's "Today" label; no task/nudge/error wording, credentials or reactions. The optional `lengthRepair:true` marker records use of the bounded format-recovery policy and prevents reopening new-policy terminal length failures. Persists the three-attempt/day cap and backoff across reloads, resets on the next day's access. Since v2.97.7 an old `rejected-recap` may resume under its remaining budget (`policy:recap-filter-removed`); other terminal outcomes and the quota remain intact. Read via `Today.use('nudge').generationAudit()`; excluded from Dropbox/AI inputs. |
| `today_day_opened` | JSON | `{date, min}`: when this device was first opened today (minutes since midnight, from 5:00). Decides whether the morning note still shows after noon. Device-local; the note's `spokenLines` row carries the earliest opening as `openedMin` |
| `today_day_review` | JSON | Yesterday's day-end stats `{done, focusMins, habits, habitsTotal, streak, kept, soon, letgo, date}` — saved at triage, consumed by morning nudge, auto-cleared after noon |
| `day_nudge_ai_<date>` | string | Cached AI day nudge line (`_fetchDayNudgeAI`); one per day; read by the nudge strip and About's Today block. Stale keys are pruned on write; the current dated value lives until midnight. (v2.19.0 — unified from the separate `morning_nudge_ai_*` and `trello_nudge_ai_*` keys). Strip and About read it through one staleness rule (`Today.use('nudge').currentLine()`, v2.97.2); `day_nudge_done_count_<date>` is retired |
| `day_nudge_dismissed_<date>` | string | Per-day strip dismissal, synced via `_DISMISS_SYNC` registry (v2.19.0); source-local `per_day_dismiss_date` guards same-day merge (v2.90.54). Since v2.93.23, a fallback dismissal allows bounded missing-text recovery into About; an accepted cache or today's spoken record prevents regenerating a real dismissed AI line. No new key/schema. Legacy `morning_nudge_dismissed_*` and `trello_nudge_dismissed_*` remain alias rows for pre-2.19.0 devices |

### History & Reports

| Key | Type | Description |
|---|---|---|
| `today_daily_history` | JSON array | Rolling 30-day snapshot `{date, tasksDone, tasksAdded, focusMins, habitsKept, habitsTotal, tasksAddedFixed?}` — one entry per day, merged at midnight in `applyNewDayCleanup` using the same per-field max and fixed-count rules as sync. An existing partial row must not discard unbanked local focus before the live counter resets. `tasksAddedFixed: true` is a one-time migration marker (v2.71.9) that marks an entry's `tasksAdded` as a per-day delta (not a cumulative total); migration runs in `renderMemoryPanel`, `_memoryAbstract`, and `_fetchWeekThemeAI`. `_sanitizeDailyTasksAdded()` treats values outside 0–30 as missing (`0`) before sync storage or completion-rate use, preventing cumulative migration artifacts from dominating Memory. Used by the About weekly grid; Sunday observations use `taskOutcomes`, not grid counts |
| `week_reflection_YYYY-MM-DD` | string | Cached AI-written Sunday line for one code-verified observation; absent when the evidence gate abstains |
| `week_policy_YYYY-MM-DD` | string | Sunday reflection policy/negative-cache marker (`earned-v4`). Current marker + no reflection text means “no qualifying insight”; Dropbox field `week_reflection_policy` prevents old-policy prose from being restored |
| `sunday_observation_audit_YYYY-MM-DD` | JSON object | Local-only developer diagnostic for the Sunday observation pool: aggregate evidence counts, each threshold result, candidate kinds and gate reasons, plus cache/AI-generation state. Contains no task ids, task text, candidate prose, or spoken-line text; never synced. Captured on Sunday startup, again after sync, and when About renders; `_debugSundayAudit(date)` also permits a historical date while the 30/45-day evidence remains available (v2.90.34). v2.90.35 labels candidates reopened by material cross-surface change and adds aggregate observed/backfilled revive linkage so an unlinked historical seed can be distinguished from a live extraction failure |
| `monday_intention_<date>` | string | Legacy Monday intention cache (v2.30.0–v2.92.12); no longer rendered or generated from v2.92.13. Retained temporarily for mixed-version sync compatibility. |
| `today-seasons` | Cache Storage | Not localStorage. Holds only the picture in view (season or solar term) and the next one, in the screen's shape and tall (About's card), stored by `seasons.js` 5s after load. `sw.js` serves `/assets/seasons/` from it and keeps it across app versions. Local only |
| `poem_splash_date` | string | YYYY-MM-DD — date the splash poem coda was last shown. Written at fade-in. Once-per-day gate — a second splash the same day skips the poem. Local only, not synced (v2.26.0) |
| `sunday_nudge_seen_<date>` | string | Per-date flag set when About is opened from Sunday's badge; clears the pulse on `#infoBtn`. Historical Monday values are harmless. Synced as a per-day dismissal flag (date-guarded by `per_day_dismiss_date`). |

**Note:** Flow rate is calculated live using research-based diminishing returns formula: `100 × (1 - 0.8^done)`. First task = 20% (quick win), 5 tasks ≈ 67% (good day). Based on Endowed Progress Effect (Nunes & Dreze 2006) and Goal Gradient Hypothesis (Kivetz et al. 2006). Not stored.

**Note:** Habit strength uses asymmetric exponential smoothing over 90 days:
- `alpha_up = 0.90` — building is unchanged (7 days → ~52%, 14 days → ~77%)
- `alpha_down = 0.97` — misses are gentle (30-day streak miss: 3% drop, not 10%)
- Perfect streaks reach identical peaks. One bad day doesn't feel catastrophic.

### Memory (AI Companion)

| Key | Type | Description |
|---|---|---|
| `today_memory` | JSON | `appMemory` object — see schema below |

**`appMemory` schema:**
```javascript
{
  aiName: string,                    // AI companion name, picked once
  totalTasksCompleted: number,
  totalDaysActive: number,
  firstSeen: 'YYYY-MM-DD',
  patterns: {
    completionsByHour: {},           // { "9": 12, ... } — tasks completed per hour, lifetime (fallback for the peak hour)
    completionHourDays: {},          // v2.95.7 — { "YYYY-MM-DD": { "9": 2 } }, kept 90 days (pruned on derive). peakHour reads the last 30 once they hold ≥ 20 completions
    taskKeywords: {},                // retired 2026-12-30: always empty; older versions expect the key
    focusMinutesTotal: number,       // lifetime focus minutes
    bestStreak: number,
    lateAdditions: number[],         // hours tasks were added reactively (rolling 50)
    taskLifespanSamples: number[],   // days from creation to done, rolling 20 (v2.43.4)
    dayStartCount: number|null,      // undone tasks at day start
    dayStartDate: 'YYYY-MM-DD'|null,
    dayShapeState: any,
    tasksAddedToday: number,         // tasks added today; resets to 0 at midnight (v2.71.9 — was a lifetime running total)
    inlineSuggestions: {             // AI task suggestion learning (v2.66.3, autoDismissed added v2.71.11)
      offered: number, applied: number, dismissed: number, autoDismissed: number
    },
  },
  preferences: {
    peakHour: number|null,           // hour with most completions
    dragKeywords: string[],
  },
  moments: [],                       // [{ type, value, date }] — milestones, big clears (last 20)
  suggestionCooldowns: {},           // { taskId: 'YYYY-MM-DD' } — 7-day cooldown
  suggestionHistory: [],             // [{ taskId, taskText, suggested, action }] (last 50)
  suggestionOutcomes: [{             // post-add inline outcome loop (one year, cap 500; `shouldOffer` judges the newest 100)
    id, taskId, taskText, pattern,
    reason, reasonText, offeredAt, updatedAt,
    appliedAt?, dismissedAt?, ignoredAt?, helpedAt?, reversedAt?,
    resultTaskIds?, matchingTaskIdsAtApply?, reversalReason?
  }],
  recentConversations: [],           // [{ date, message }] (last 5)
  recentCompletedTasks: [],          // [{ text, date }] — rolling 30-day (last 50)
  meetingAttribution: { mineShown, mineKept, othersShown, othersSelected },
  // 12a — relational memory (v2.77.26 → v2.79.0)
  returningTasks: {},                // { taskId: { taskId, text, firstSeen, dayCount, focusSessions } } — on the list 5+ days; rebuilt on each _memoryForAI() call, trimmed on complete/delete/let-go
  obligationLanguageTally: { week, count, completed, tasks: [] },  // this week's obligation-framed tasks; resets Monday
  obligationHistory: [],             // [{ text, date, done }] — 90-day log of obligation-framed tasks; re-validated against the current detector on load. `date` is the ADD date, not an outcome date
  taskAgeBuckets: { d1to3, d4to6, d7to13, d14plus },
  mailMatches: [],                   // [{ taskId, task, date, source?, seen, opened, used, rejected, at }] — what became of each email match and web answer (`web:<taskId>`, source 'web'); opened = its ✦ was tapped; one per task, one year, cap 400, latest `at` wins; no email content, never sent to a model
  nudgeCompare: [],                  // [{ date, voice, text, reaction, reason?, at }] — Compare voices votes; one per day, voice and sentence, latest `at` wins, one year, cap 400. Starts 2026-12-26: earlier votes judged the old voices and are dropped on load and merge. The last four weeks teach each voice how to sound (AI.md, Compare voices)
  spokenLines: [],                   // [{ surface, date, text, kind?, policy?, reaction?, reactedAt? }] — what TODAY said on its own initiative, with the votes; one year, one per surface per day, cap 2000; `wording` and `observationChoice` stay on the newest 120; every reader takes its own recent window (at most 45 days) (`kind` v2.80.0; `reaction` v2.86.0; Sunday `policy` v2.90.36 permits a same-day stale wording contract to be replaced exactly once)
  kindVerdicts: {},                  // 12e (v2.87.0) — { [kind]: { landed, missed, retired: ISO|null, updated: ISO } } — the permanent tally behind the reactions; never ages out. Two misses set `retired`; only `_memoryRestoreKind` (Memory panel "bring back") clears it. Read by `_observationGateExplain`, never sent to the model
  revokedKnownItems: {},             // 12d Phase B (v2.89.0) — { [key]: ISO } per-item dismissals from the KNOWN panel. Keys: 'rt:<taskId>' for returningTasks, 'oh:<date>|<text40>' for obligationHistory. Union-merged across devices; wiped on clear watermark adoption.
  // 12c — dated outcome log (v2.80.0), the observation pool's only input
  taskOutcomes: [],                  // [{ id, date, outcome: 'done'|'letgo'|'soon_pull'|'revive', obligation: true|false|null, focusSessions, reason?, backfilled?, key? }] — one year, cap 4000; the pool reads 30–45 days, Memory the newest 300. No task text: id falls back to a djb2 hash of the text; `key` (v2.84.0) is that hash on every row, so done rows (keyed by live id) link to let-go/revive rows (keyed by hash); `_memoryStampOutcomeKeys()` (v2.84.1) back-fills it on older rows wherever the text is still resolvable, at the pool call sites rather than page load
  taskOutcomesBackfilled: boolean,   // one-time seed from recentCompletedTasks + dated letgo/revive day maps has run (v2.80.1)
  // clear watermark (BUG-096, v2.82.1) — makes "clear all memory" survive sync
  clearedAt: '',                     // ISO timestamp of the last full clear; max-wins across devices
  clearedHypothesisIds: [],          // ids of AI hypotheses cleared locally — they carry no date, so the merge tombstones them by id (cap 300)
  // DreamBank (v2.93.0) — a summary per kept dream; the dream itself is a file in the user's Dropbox
  dreams: { index: [], dismissed: {} }, // dismissed (M2, v2.95.0–v2.95.4): { [image stem key]: ISO } — written by the retired hide control; since v2.95.5 nothing writes or reads it, but it stays in the schema and merge so older devices sync cleanly. index: [{ id, night: 'YYYY-MM-DD'|null, recordedAt, updatedAt, lang, images: [], people: [], role }] or a tombstone { id, deleted: true, recordedAt, updatedAt }. `night` is the day told since v2.93.8; older rows may carry inferred-night metadata. Never the retelling/reading. Images pass grounding (every substantive word stem-matches the retelling). Cap 500. Wiped by "clear all memory" (the files stay)
}
```

**12a/12c slots are additive; backup schema unchanged.** `taskOutcomes` is written by `_memoryRecordOutcome()` from `_memoryOnTaskComplete`, `_memoryOnTaskLetgo`, `_memoryOnSoonPull` and `_memoryOnRevive`, one record per task per outcome per day. Unknowns stay unknown: backfilled rows carry `backfilled: true` (focus sessions unknown) and let-go/revive rows from the backfill carry `obligation: null` (framing unknown); consumers partition on `=== true` / `=== false`, never truthiness. `spokenLines` is written by `_memoryRecordSpokenLine(surface, text, kind?)` from the morning nudge, focus question, Sunday reflection and week theme; historical Monday intention lines remain in the merged record. Assistant chat is excluded because it is user-initiated dialogue rather than the app's unprompted voice.

**Clear watermark (BUG-096, v2.82.1).** `_memoryClearConfirm` wipes the 12a/12c slots and `recentConversations`, sets `clearedAt`, tombstones the cleared hypothesis ids, and pushes a backup. `_mergeAppMemory` adopts the max `clearedAt` across devices and drops rows dated before it in every dated-row union (`taskOutcomes`, `spokenLines`, `obligationHistory`, `moments`, `recentCompletedTasks`, `recentConversations`) on **both** sides, so a clear made on one device propagates rather than being undone. Rows carry a date-only field, so the compare is by day: a row from the clear's own day is accepted (documented edge, preferred over dropping fresh post-clear rows). `taskOutcomesBackfilled` stays true after a clear so the seed cannot resurrect what was just erased.

`suggestionOutcomes` was additive inside the existing `appMemory` payload, so its introduction did not bump the then-current backup schema 5.4. Task text and the model's visible reason line are stored because they are needed to explain the offer and detect an explicit recreation of the original; both were already inside TODAY's local/synced task-memory boundary. “Clear all memory” removes outcomes, legacy suggestion history, and suggestion cooldowns. Outcome records are capped at 100 newest offers.

---

### Post-Triage Reflection keys (v2.65.7)

| Key | Type | Notes |
|-----|------|-------|
| `today_reflection_policy` | JSON `{choice, updatedAt}` | `choice` is `"remember"` (evenings kept 365 days) or `"not_for_me"`; LWW on sync. A leftover `keepDays` from a v3.27.0 dev build is ignored |
| `today_reflections` | JSON array `[{date, feeling, updatedAt, day?, usual?}]` | per-date LWW union on sync; pruned to 365 calendar days when the policy is `remember`, otherwise 30; `day` holds yes/no facts (`done, haveTo, chosen, letgo, revive, focus`), never task text or ids, and outlives the 300-row task log; `usual` holds `done` / `focus`: more (true) or less (false) than the median of the surrounding daily history, set once two days later; `feeling` ∈ `{joyful, alive, content, calm, present, scattered, tense, frustrated, drained, sad}` plus legacy `off` (no longer offered) |
| `today_reflections_cleared_at` | ISO string | deletion watermark; max-wins on sync; entries ≤ watermark are discarded |
| `today_reflection_seen` | JSON `{scope, rows:[{claim, date, through}]}` | **local-only**, at most 60: which findings HOW DAYS FELT already showed, so each makes room after its first day. `scope` ties it to the consent and the last clear; deleted with the evenings |
| `today_reflection_intro_seen_at` | ISO string | **local-only** — 7-day cooldown before re-offering the intro; intentionally never backed up to Dropbox |
| `today_reflection_feedback` | JSON `{version:1, consentAt, records}` | Separate sensitive derived readings/reactions, enabled by an explained first vote; never `appMemory`. At most 60 records / 250,000 serialized characters, 30 days from first display. SHA-256 ids bind claim, support, wording and consent/deletion generation. Revision includes explicit null and `reactedAt`; `votedThrough` bounds genuinely new evenings. Natural source expiry strips wording/source values, retaining only bounded user withholding. Outcome-only edits may retain that withholding only when stored/current feeling-only fingerprints match; feeling edits, withdrawal, or missing legacy fingerprints drop affected readings. |
| `today_reflection_feedback_cleared_at` | ISO string | Feedback-only clear watermark, max-wins. Full reflection/Memory clear or withdrawal also removes feedback consent/readings; stale backup rows cannot restore cleared feedback. |

Local v2.100.0 defers recent-source invalidation during incomplete observation-memory loading, including incoming feedback merges. Records keep the same schema and caps; consent/deletion, reaction revision/clear and natural expiry remain live. Ready reconciliation removes truly changed/withdrawn sources. No style signal or profile is collected by this slice.

**Approved wording feedback (the owner, October 27; local v2.100.0):** each existing full reading may additionally hold `wordingReaction: 'unclear'|'formal'|null` and ISO `wordingAt`. Saving the optional named wording choice is explicit first-use consent for this narrowly scoped guidance and, if needed, the existing reading store; the inline copy explains 30-day storage/Dropbox and that earlier sentences stay private. It does not reinterpret whole-insight votes. No new key, record kind, root profile, source history or expanded cap: 60 records / 250,000 serialized characters / 30 days remain the total domain ceiling, including these fields. Natural support expiry strips these fields; source edit/withdrawal, policy/history/Memory clear remove their influence. A null wording event removes its guidance; no raw historical sentence or source metadata is sent to AI.

### DreamBank keys (v2.93.0)

| Key | Type | Notes |
|-----|------|-------|
| `today-dream-queue` | JSON array | **local-only, never in the backup.** One entry per dream from the first chunk that carries it: retelling, reading, day-told date in the legacy-named `night` field, lang, images/people/role, job states (`readingState`, `extraction`, tries, next-attempt times), upload state (`rev`, `uploadedRev`, `remotePath`, Dropbox revision, backoff and optional conflict), `ready`, `deleted` (tombstone). An uncertain write adds device-local pending metadata: its path, revision and content digest; the digest is identifying, not anonymized, and does not duplicate the dream text. It is removed on acknowledgement, pruning or discard. Older queued entries may also carry `thought` and inferred-night fields. Once Dropbox acknowledges the final revision and both AI jobs have settled, the body is pruned and the entry removed after 7 days. Design: `assets/dreambank.js` header |

The dream file itself is `/Dreams{env}/{night|undated}_{id}.md` in the user's Dropbox (format: README § DreamBank files); the synced summary is `appMemory.dreams.index` above. Since v2.93.10, Memory can download one file on demand to read it: the response is held only in transient module/DOM state, never written into this local queue, `appMemory`, or the backup. A correction draft is also transient and remains while the page is open if the panel is closed. Saving a correction replaces the retelling and removes the old reading and derived symbols; legacy notes remain. A saved-file correction makes no model call. A correction to an in-progress local capture restarts its existing reading and extraction jobs. Conflicting versions are displayed for an explicit choice; updated-client writes use Dropbox revisions. Older clients can still overwrite later changes, so the editor warns that every device must be updated. An explicit “earlier versions” action may list up to ten Dropbox-retained revisions and display or copy a selected version; it makes no AI calls, creates no extra Dropbox file and keeps the selected body only transiently. It refuses to open history for a deleted/unavailable current dream or after a Dropbox connection change. Recovery depends on Dropbox's retained history and is not guaranteed.

### Morning snapshot keys (morning line rebuild, Phase 0a)

| Key | Type | Notes |
|-----|------|-------|
| `today_morning_snapshots_v1` | JSON `{schema:1, clearedAt, entries[]}` | **Off by default, per device.** Up to 30 mornings, 400 KiB total and 24 KiB per morning. Captures task rows (30 Today, 8 Trello, 10 Soon, with omitted counts), the plain and AI lines shown, voice and app version, bounded morning model requests and replies, the chosen observation, `readLoad` inputs and result, and the later vote. Model inputs are capped at 4,096 characters for the system prompt and 8,192 for messages. Entry caps drop the oldest recorded calls first. |
| `today_morning_snapshots_on` | `'1'` / `'0'` | **Device only.** The Connections switch. Absent means off; nothing is captured or uploaded. |
| `today_morning_snapshots_pending` | string mark | **Device only.** Set by every change, removed once that change is uploaded. |
| `today_morning_snapshots_device` | 8 characters | **Device only.** Random name of this device's Dropbox file. |

`assets/morning-snapshot.js` captures on any host once the person switches it on in Connections → Morning snapshots. The two lazy hooks in `nudge.js` record morning requests and strip displays; Compare voices is excluded. Later votes are read from `appMemory.spokenLines`. Four seconds after a change, the whole store is copied to `/Morning Snapshots{env}/{device}.json` in the person's own Dropbox, outside the backup and never read back by the app. A failed or offline upload retries when the connection returns or the module next loads. Clearing the snapshots, or clearing all memory, empties this device's file as well; other devices keep theirs until they are cleared or, for clear-all, next load. Switching off stops capture and keeps what is there. `scripts/morning-bench-extract.mjs` reads the folder next to the backup and merges devices.

---

## ID Conventions

| Type | Format | Example |
|---|---|---|
| Manual task | `manual_` + timestamp | `manual_1741234567890` |
| Habit | `habit_` + timestamp | `habit_1741234567890` |
| Trello task | Trello card ID | `5f3d...` |

---

## Backup Schema

The backup payload and every merge rule live in **`architecture/Sync.md`** (authoritative, schema 5.5). This file lists localStorage keys; a key reaches other devices only if `Sync.md` lists it in the payload.

---

## Order Preservation

**Critical:** `manualTasks`, `habitsList`, and `trelloTasks` arrays preserve drag order. Never re-sort them programmatically.

Desktop and touch reorder are owned by `assets/drag.js`; both paths persist the same list-specific order contract before sync is allowed to run.

- Manual tasks: order stored in `today_manual` array
- Habits: order stored in `today_habits` array  
- Trello: order stored separately in `today_trello_order` (applied after each Trello fetch)

## Trello Card Visibility

Cards appear if: **in today list** OR **due today/overdue**.

Cleanup rules:
- Due today + done → stays visible until day ends
- Overdue + NOT done → stays visible (still needs action)
- Overdue + done → **hidden** (completed, move on)

## Day Boundaries

Tasks, zones, streak, and focus roll at midnight. **Habits roll at 3am** (v2.17.61) — a late-night check (e.g. 12:30am) still counts toward the day that's ending.

| Purpose | Function | Format | Timezone |
|---------|----------|--------|----------|
| Task/streak/focus day boundary | `_getAppDay()` | `"Fri Apr 18 2026"` | Local midnight |
| Date-only strings (YYYY-MM-DD) | `_localISO(d)` | `"2026-04-18"` | Local |
| Habit today (3am roll) | `_habitTodayISO()` | `_localISO(_habitNow())` | Local — `_habitNow()` subtracts 3 local wall-clock hours with `setHours` so DST does not move the boundary |
| Habit history strip | `_getHabitDates()` / `_historyDays(count)` | uses `_habitNow()`; desktop visible count fits its row, phone strip stays 21 days | Same shift — **must stay in lockstep with `_habitTodayISO()`** |
| Full timestamps (sync ordering) | `new Date().toISOString()` | `"2026-04-18T01:23:45Z"` | UTC |

**Never use `toISOString().slice(0,10)` for date logic** — returns UTC, diverges from local near midnight (BUG-010).

**Never split `_habitTodayISO()` and `_getHabitDates()`** — both must use `_habitNow()` or the 21-day strip refreshes on a different boundary than checking (this exact mismatch caused BUG-010's original regression in v2.12.74).

## Deletion Persistence

`deleted_ids` is never cleared in new-day cleanup; entries expire after **180 days** (BUG-054). Full rule: `architecture/Sync.md` → Deletion Persistence.

## Gmail next-result feedback (15E, v2.104.0 dev)

Optional `feedback` inside existing `gmail_enrichment_<taskId>` entries: `{policy:1, expiresAt, context?:{at,hidden,rejectedThreads}, wording?:{at,concern,draftId,sourceId,writer,scope}}`. Reject at most five existing thread IDs (128 chars each) for this task; one current hard_to_follow/too_formal concern targets the actual shown draft SHA-256, without persisted draft prose. At most 20 feedback-bearing owners / 16,384 aggregate UTF-8 bytes of feedback; evict oldest optional feedback only. Each sub-event has its own timestamp and must postdate memory clear. Finite timestamps, current owner/text/policy/mail grant and original 24h support expiry govern validity; replacements cannot renew support. Reconcile invalid/expired records on read/use/cleanup. The owner approved device-local cross-task Gmail wording on October 28; only fixed concerns may reach a draft writer, and old task-only votes retain their scope. No new localStorage prefix, mailbox ingestion, provider/routing change or backup payload. Undo is visit-local and must revalidate owner/source/clear/expiry. Clear-all-wording removes all Gmail wording only; context has its own restore control. Full Memory clear, reconnect or Gmail Forget removes both. AI Forget removes wording. Old clients ignore optional metadata and may discard it on replacement; rollback must discard Gmail cache prefixes to avoid revealing a previously hidden thread.

`sourceId` is a SHA-256 of the current selected cache facts/version, verified before projecting a concern; the digest and original draft wording never enter writer context. Metadata changes withdraw its support even if a thread ID is reused.

Wording records bind `writer: gmail-draft-v1` and their disclosed `scope: task|device`. Enabling device-local guidance cannot repurpose a task-only vote for other owners. Draft identity also includes the writer version; changing wording policy never clears a context rejection. Source identity includes the owning task ID as well as the selected cache facts/version.

## 15C pool wording — approved October 28

See docs/pool-wording-plan.md for the approved runtime contract. Optional spoken-line `wording:{policy:1,sourceId,sourceTag,writer,concern,at}` binds the exact retained surface/date/kind/policy/text with a SHA-256 digest; only explicit unclear/formal/null choices and two code-owned writer ids are valid. No prior prose/reason enters wording guidance. Independent monotonic timestamp, null-clear tie precedence, original 30-day/120-row source bounds and strict full-clear/wording-clear watermarks apply. Each optional field including overhead is capped at 256 UTF-8 bytes; all 120 existing rows plus one 64-byte watermark add at most 32,768 backup bytes, no new list/store/retention. `appMemory.poolWordingClearedAt` is max-wins; no old whole vote is migrated. The short sourceTag permits eager source-withdrawal checks; SHA-256 still validates identity before writer use. Replacement/changed source converts the last event to a null withdrawal marker at the same clock, retaining only a bounded anti-replay marker, never a new negative vote. Source mismatch/expiry removes influence; schema 5.5 remains. AI Forget and explicit clear remove wording, without changing whole votes or retirement. The owner approved this optional signal and fixed-concern use on October 28.

## 15D Focus wording — retired December 26

Focus deletes the local key `today_focus_wording_v1` when it loads. It was never in the backup.

## Exploration — local v3.1.0

A separate canonical Markdown document in the user's Dropbox holds the exploration, imported starting material and append-only observations/readings/amendments/source choices/task links. No new personal localStorage/appMemory/general-backup field is added. Page-held drafts and working copies are transient; online acknowledgement, explicit creation/import, export, retention and clear semantics are in [the integration contract](../../docs/exploration-integration.md). Clearing Memory leaves the document intact and says Dropbox files stay; explicit Forget conditionally deletes it. Existing task/reflection/dream boundaries remain.

## Native Memory data extension — v3.2.0

Native document schema 2 adds shared context permission/exclusions and live-source reference fingerprints. It does not create another appMemory/localStorage or backup field. Original source records retain their existing lifetime. AI reply history can quote them and remains in Markdown/export until explicit Forget; withholding is not deletion. Reader supports 1/2 and older writers refuse 2. New checkpoints append with an opening-material revision. See [the integration contract](../../docs/exploration-data-integration.md).

## Separate Explore journal — local v3.5.0

The canonical Dropbox Markdown journal is outside task backup/localStorage/appMemory. Its native schema3 reads schemas1/2 and adds semantic live-reference version2, single-result synthesis version1, consumed amendment IDs and explicit kept/declined step records. Deliberate writes upgrade, opening does not. General backup schema stays5.5 and task-sync merge rules are unchanged. A future unsupported native schema cannot be imported/replaced through the setup fallback. Keep a compatible reader for rollback; never downgrade the journal. Concrete format, bounds, provenance and withdrawal rules: [Explore contract](../../docs/exploration-integration.md).
