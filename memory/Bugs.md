# Bugs

> Full history for verified bugs → [Bugs archive](archive/Bugs-archive.md)

## Status key

| Status | Meaning |
|---|---|
| ✅ Verified | Fixed and checked |
| ⏳ Verify | Fix shipped, not checked yet |
| 🔧 Local | Fix implemented locally; not pushed |
| 🔍 Open | Still being investigated |
| ↪ Merged | Tracked under the bug shown in the Reference column |
| ⚠️ Stale | Old, unverified report that needs a fresh reproduction |
| 🚫 Rejected | Platform limitation or deliberately not being fixed |

## Status Summary

Current publication/CI evidence is maintained once in the [release contract](../docs/ci-release-evidence.md#recorded-full-release-proof). Historical local and failed-run receipts below remain history; they do not supersede that result. Installed/account/usefulness verdicts remain separate. BUG-174–179 received accepted automated verification on November 26, 2026; BUG-176 reopened on November 28 after the focus-history symptom recurred, then re-verified and archived on December 12. BUG-181/183/184/186 archived December 11. BUG-091/105/117/145 remain open; BUG-158/176/185 were verified by the owner and archived on December 12.

> Descriptions state the symptom; status and release/reference have separate columns. Local versions are unreleased candidates.

| # | Status | Description | Reference |
|---|---|---|---|
| 195 | ⏳ Verify | After a re-render or a second finger during a long-press, the drag copy stayed pinned on screen. | v3.24.0 |
| 194 | ⏳ Verify | BUG-193 covered only a retry answering inside the wait; real retries answer late and were kept as the default. | v3.23.2 |
| 193 | ⏳ Verify | Background retries could not draw, so the default line stayed on screen while the real note sat in storage. | v3.23.1 |
| 192 | ⏳ Verify | A sync or edit landing mid-request made the answer stale; the stale result was terminal, so the default line stayed all day. | v3.22.3 |
| 191 | ⏳ Verify | Typed-observation and pool mornings wrote all three comparison cards in the saved voice; the panel also kept the previous build's results. | v3.22.1 |
| 190 | ⏳ Verify | Butler/wizard voice shows voiceless "You have already given X some recorded focus." when AI output fails grounding. | v3.21.0 |
| 189 | ⏳ Verify | The vote helper had 300ms to load; on a slow start the morning was written without past votes. | v3.20.3 |
| 188 | ⏳ Verify | Voice direction injected into the chooser request caused non-JSON output, surfacing the stats fallback instead of AI text on voice mornings. | v3.20.2 |
| 187 | ⏳ Verify | Hidden task details and the email arrow no longer add extra height on mobile. | v3.18.5 |
| 182 | ⏳ Verify | A second tap on the already-chosen landed / not really answer removed the vote, so repeated votes looked like nothing happened. | v3.17.4 |
| 180 | ⏳ Verify | A "not really" hid a feeling comparison only until one new evening on each side, so the same insight returned within days; no number of votes retired it. | v3.17.2 |
| 166 | 🚫 Rejected | After an overnight resume from the background, the morning shows no splash poem until the app fully restarts. | — |
| 145 | ⏳ Verify | Living note hides unchanged interpretations when source records leave display windows, and puts a generic status under “A possibility”. | v3.5.0 |
| 117 | ⏳ Verify | Gmail context includes automated booking and calendar notifications. | v2.93.20 |
| 107 | 🚫 Rejected | iPhone header buttons have a raised halo. | — |
| 105 | ⏳ Verify | Gmail context misses explicit email tasks. | v2.92.5 |
| 091 | ⏳ Verify | Gmail searches for a person when the task names a topic. | v2.82.3 |

---

*BUG-001–087 (all), verified BUG-088–119, 120, 121–144, 146–154, 155–165, 167–179, 181, 183–186 → `archive/Bugs-archive.md` (summary rows + detail). Below: open, awaiting-verification, rejected, and merge pointers only.*

---

## BUG-195 — A long-pressed task stays stuck as a narrow vertical copy at the top-left

Reported from an iPhone screenshot on 2026-12-20 ("Buy orchid fertiliser" stuck as a one-letter-wide column over the header). It couldn't be reproduced on demand.

**Cause.** Touch drag listened for `touchmove`/`touchend`/`touchcancel` on `document` only. When a re-render (sync arrival, rollover, a Soon pull) replaces the pressed row, iOS keeps firing the touch's events on the detached node, and those never bubble to `document`. So the drag never ended, and its ghost (a `position: fixed` clone) stayed. The long-press timer could also fire on a row already detached, cloning it at zero width, which gives the one-letter column. A second `touchstart` while a ghost was live started another ghost and orphaned the first.

**Fix** (`assets/drag.js`). Touch events are relayed from the pressed element while it is detached. A press whose row is gone by the time the timer fires is abandoned. A move or end on a detached source cleans up instead of reinserting the stale node. A multi-finger start, or a start while a ghost exists, clears state and never drags. Cleanup also clears any stale `.dragging` in the list.

**Test.** `drag-test` "a re-rendered row or a second finger never leaves a stuck ghost" fails before the fix (stuck ghosts, `.dragging` left behind) and passes after it. Installed check: long-press reordering still works on the iPhone, and no stuck copy appears over normal use.

---

## BUG-194 — A retried morning note that answered after the 5 s wait still left the default on screen

Found by replaying the morning with the owner's real list (backup loaded into a local
browser, every outside request blocked, real Claude answers through the CLI login).
Master and dev both ended `attempt:accepted` → `display:late-kept`: the line was saved,
the plain sentence stayed. A retry runs as a background check and makes two model calls
(about 18 s), so it always settles after the 5 s wait and goes through `onLate`, which
required `canShow` (false for background checks) and the 20 s swap window. BUG-193 fixed
only `onShow`, the path a retry takes when it beats the wait; its test answered instantly.

Fix: in `onLate`, a background retry replaces an untouched, undismissed default before
noon whenever it arrives (`retry-swapped`); the 20 s window still guards a first answer.
Test: `nudge-test` 3d.5 (503, then a retry answering after the wait) failed with
`late-kept` before the fix and passes after. Real-list replay: see the change note.

---

## BUG-193 — A morning note written on a retry was saved but never shown

Found while checking the BUG-192 test against a voiced line. A retry runs as a
background check (`checkDayNudge(true, true)`, `canShow=false`). When it accepted a line,
the race had not yet settled for that attempt, so it called `onShow`, which returned on
`!canShow`; `_showNudge` also refused. The line was cached and recorded, but the default
line stayed until the next foreground check. The BUG-192 test had passed only because the
accepted text and the deadline fallback happened to be the same sentence.

Fix: a retry's accepted line replaces an untouched default with the existing fade
(`retry-swapped`); a touched or dismissed note is left alone. Test: `nudge-test` 3d.3
fails without the swap.

---

## BUG-192 — Morning note gave up for the day when the list changed during the AI request

Reported 2026-12-13 01:43 with the device audit `attempt started, attempt started,
task stale-request, attempt stale-request, display default`; the console showed a
Dropbox restore and a network change at the same time. The chooser checks that the
list it chose from still matches; a sync landing during the request changes it, the
answer is correctly discarded as `stale-request`, but that status was
`retryable:false` and the state terminal, so no further attempt ran.

Fix: a stale answer schedules a retry 3 s later from the current list, within the
existing 3-attempt budget (both the result path and the pool-currency path).
Test: `nudge-test` 3d.3 adds a task during the first request; it requires a second
attempt that is accepted. On the previous code it stops at one attempt, `stale-request`.

---

## BUG-191 — Voice comparison showed the saved voice on every card

Reported with a screenshot: on a checklist morning the Buddie and Wizard cards both said
"sir" (Butler is the saved voice). `compareVoices` passes a voice override, but
`_fetchTypedNudge` and `_fetchPoolNudge` read `_getNudgeVoice()` directly, so only
the chooser fallback paths honoured it. Separately, the panel cached results in
sessionStorage per day only; updating by reload keeps sessionStorage, so a new build
showed the morning's old cards.

Fix: the override is threaded through both writers (and their currency check stops
comparing against the saved voice while comparing); the cache key adds `APP_VERSION`.
Test: `nudge-test` 3d.2 runs the comparison with Butler saved and requires each card's
request to carry its own voice. It fails on the previous code (`eachVoiceWritten:false`).

---

## BUG-190 — Morning nudge shows raw observation template when voice is active and AI is rejected

When butler or wizard voice is selected and the AI produces a reading that fails `broadAllows`/`alternateAllows` grounding checks (`rejected-inferred-evidence`), the `chooseObservation` fallback fires and returns the raw `qualifiedLine` template text (e.g. "You have already given 'Optimise accounting' some recorded focus.") with status `accepted`. This text has no voice styling and reads like a system observation, not a butler or wizard line.

Root cause: `chooseObservation(null, false)` was called unconditionally on `rejectedDraft`, returning any available raw observation line as `{status:'accepted'}`. Voice selection was not considered.

Secondary cause: the butler voice direction said "anticipate what they will need" — this pushed the AI toward forward-projecting language (`before the day catches you`, `worth picking up early`, `should`, `before`) which are exactly the phrases blocked by `broadAllows` and `alternateAllows`, increasing rejection frequency.

Fix:
1. `nudge.js` — before calling `chooseObservation` on `rejectedDraft`, check if voice is active. If so, return the rejected `result` instead; `_raceAINudge` then shows the stats fallback line (neutral and correct) rather than a voiceless template.
2. `nudge.js` — updated both voice direction strings to remove projection-encouraging language. Butler changed "anticipate what they will need" to "let what is here speak; your voice warms the manner, not the matter." Wizard changed "what has been waiting, what the day quietly holds" to "the small weight things carry on their own" (removes "waiting" which is blocked by `alternateAllows`, removes "the day" framing that encourages projective statements).

Verify: morning nudge with butler/wizard voice active shows either a voice-styled AI line or the stats line — never a raw `qualifiedLine` template.

---

## BUG-189 — Morning note could ignore your landed / not really votes on a slow start

Found from a CI flake (`nudge-feedback-test`, "next morning automatically labels the
saved positive", passed on retry). `_morningFeedbackPolicy` raced the
`feedback-policy.js` import against a 300ms timer. Normally the file comes from the
service-worker cache in a few ms, but on a busy machine or a cold phone it can take
longer; the morning request then went out with only the legacy "not really" list and
none of the landed votes or the newer feedback rules.

Fix: the cap is 2.5s. It runs alongside `nudge-evidence.js`, which the request
already waits for, and a stuck load still gives up (the hanging-helper case passes).
Test: the next-morning scenario on desktop now loads the helper over the network
(service worker bypassed) with a 1.5s delay. With the old 300ms cap it fails with the
same assertion CI hit; with 2.5s it passes.

---

## BUG-188 — Morning nudge falls back to stats when butler or wizard voice is selected

Voice direction (`NUDGE_VOICE_DIRECTION`) was injected via `canShorten=true` into the chooser request (`_requestNudgeAI` with `choose=chooseObservation`). The chooser must return `{"observation":"id"}`; prose instructions in the system prompt caused the model to output prose instead, breaking the selection. When no specific observation could be recovered (plain-list mornings), `text: null` was returned and `_raceAINudge` showed the stats line.

Fix: `_fetchDayNudgeAI` now passes `!canSelect` as `canShorten`, so the chooser (canSelect=true) always gets `canShorten=false` and no voice direction; the typed writer (canSelect=false) keeps `canShorten=true`. A new test verifies that `calls[0].body.systemPrompt` does not carry the butler phrase while a later call does.

**Live trial — December 11, 2026 (inconclusive):** 6 mornings (plain list and a resurfaced task, three voices) through the Claude login, build before the fix vs v3.20.2. Every morning in both builds ended on AI text; the old build showed the stats line first once (plain list, butler) before its AI line arrived, the fixed build never did on plain-list mornings. One sample per cell does not reproduce the reported stats-only ending, so this stays ⏳ until a real voice morning on v3.20.2 is seen.

---

## BUG-187 — Extra gap around task details on mobile

An invisible Pomodoro count could wrap onto an extra line; the email button could also increase line height on its own. Browser regression tests cover both. Verify on installed iOS in regular use.

---

## BUG-182 — Tapping a HOW DAYS FELT vote again silently cleared it

**Report (the owner, 2026-11-29):** after BUG-180, the device probe showed no feeling votes saved between Nov 10 and Nov 29 although the owner voted several times; a vote made while probing saved normally.

**Cause:** `reflections.js` `feedbackVote()` toggled: `next = choice === row.reaction ? null : choice`. Tapping "not really" (or "landed") on a reading already carrying that answer cleared it, with no visible signal beyond the button losing its pressed state. Repeating a vote, the natural reaction when an insight keeps returning, erased it.

**Fix:** a repeated tap keeps the vote; clearing stays explicit through undo (after "not really") and "clear vote" in feeling feedback. Test in `reflection-feedback-test.mjs`.

---

## BUG-180 — HOW DAYS FELT shows the same insight for weeks despite "not really" votes

**Report (the owner, 2026-11-28):** HOW DAYS FELT has shown the same item for weeks although he voted on it several times.

**Evidence (backup, counts only):** 26 reflections Oct 28–Nov 26; 3 feedback records (landed Nov 4 on feeling-vs-focus; not really Nov 10 and one cleared vote on feeling-vs-revive); nothing saved after Nov 10. A local simulation on the backup shows feeling-vs-revive is again the only qualifying comparison and is shown; a "not really" tap saves locally. Why later votes are missing from the backup is not yet known (device/sync); a read-only console probe (counts only) was prepared.

**Cause:** `feedback-policy.js` `suppressed()` lifted a "not really" hold as soon as one new evening fell on each side of the comparison; with near-daily reflections the same claim returned in a day or two with fresh wording, and repeated votes never retired it.

**Fix:** a "not really" now holds the comparison until 4 new evenings on each side, or 14 days with at least one new evening each side; two "not really" votes on the same comparison retire it while the votes are kept (30 days); a later "landed" or a cleared vote lifts the hold. When nothing else qualifies, HOW DAYS FELT stays quiet. Tests in `feedback-policy-unit-test.mjs`.

---

## BUG-166 — No splash poem after an overnight resume

**Status:** 🚫 Rejected by the owner, 2026-11-14. The day's poem is in About and the empty-list echo, and the splash shows it on the day's first full restart; that is enough.

**Report (November 14):** Found while investigating BUG-164. If the phone keeps TODAY in memory overnight, coming back after midnight runs the new-day rollover but not the splash, so the poem coda waits until the app is next started from scratch.

---

## BUG-145 — Living-note interpretation disappears behind a generic warning

**November 7 conversation-return follow-up (v3.5.4; regression added):** The owner reports a task-source warning while returning to a conversation and does not report changing a task. The warning proves a parsed document has a source-dependent reading, not a failed document download. The exact cause of the missing live dependency remains unverified. A fictional missing-source control shows ordinary saved replies withheld with no readable conversation recovery. Add deliberate **read saved conversation** inspection with historical labelling and no current-reading marker/composer. Preserve normal-view/source/clear/permission fences and future-context filtering; the owner can inspect the same retained record already exposed as Markdown/export. No live journal was copied or changed and no live AI was called. Do not describe this as proving a task was completed/deleted or repairing every missing-source cause.

**Report (the owner, November 6):** the living note repeatedly shows “The earlier reading is withheld because its sources changed. Your words remain.” under “A possibility”; no useful interpretation has been seen there.

**Reproduction:** fictional controls reproduce two false-unavailability paths: an unchanged returning record falls below Memory's five visible returns, or an unchanged manual task moves beyond the first100 selection candidates. Both still exist, but the source projection omits them and the reading fails its support check. This establishes a defect, not the exact cause in the owner's document: native app observation was available, but navigation/console controls did not respond, and no personal journal or credential was read.

**Local v3.4.1:** check up to96 already-declared dependencies against the same permitted stores beyond presentation/candidate windows; retained rows are support-only and cannot enter a new selection, even via a prior pin. Keep the existing100-task/50-Memory candidate windows, eight-record/two-interpretation writer caps, no raw source copies and all source edit/deletion/revocation/expiry/clear/readiness/permission fences. Memory's visible windows stay unchanged. The living note shows “A possibility” only with an actual current interpretation; a separate quiet notice explains changed/unavailable records, imported notes or scope changes. Own notes and the actual open question stay visible. No automatic AI call, journal rewrite or privacy/schema expansion.

**Verification:** original failing controls and passing repairs are retained in `.context/living-note-investigation/`. Fresh-check receipt `.context/fresh-orivqh/receipt.json`: seven first-attempt passes, zero flakes/failures in20.2s (invariants, Exploration, Memory, design, component, smoke and service worker); inputs remain unchanged. Actual-component checks cover no extra AI call, source-window retention, true edit/deletion/revocation/clear/readiness/permission fences, a separate specific notice, no empty interpretation heading, the original open question and320/390/736/1024px containment/axe. A separate same-input component run passes and supplies inspected fictional phone/desktop captures. No full release/performance gate or account cause is claimed. Local v3.4.1, not published; the owner's actual document remains unverified.

**November 6 journey review:** The owner reports no active source change and has not experienced accumulated understanding or optional action. Separate fictional controls execute automatic Memory freshness updates and new-day task graduation: both still withhold a reading under the existing contract even after this narrow repair. The broader [journey review](../docs/exploration-journey-review.md) owns that product/source-policy gap; BUG-145's window repair must not be described as resolving every automatic invalidation or the feature's usefulness. No broader runtime policy changed during the review.

---

## BUG-117 — Calendar reminder surfaced as focus email context

**Symptom:** The owner, 2026-10-06: “Book haircut” surfaced a calendar reminder rather than useful correspondence. The owner requested that calendar-generated reminders be ignored generally, not just for bookings.

**Cause:** `_gmailSearch` accepted the first thread and displayed its last message, without excluding calendar senders. Cached results were also accepted without this check. The reported sender has not been inspected directly; the bounded fix covers Google Calendar's known `calendar-notification@google.com` source, not every calendar provider.

**Fix (v2.93.20, shipped):** all Gmail enrichment queries, including AI queries, cached classifications and fallbacks, group the original query and exclude that sender. Message selection and cache reads enforce the same exact-address rule. Up to five threads are inspected if needed; mixed conversations skip the automated messages, and Apple Mail opens the selected message. Cached notifications are removed when read, hiding their arrows and preventing them from bypassing a new search. No subject-word or attachment blacklist, mailbox writes, extra AI call or change to calendar-as-input. Broader booking relevance is not claimed solved.

**Tests:** `gmail-test` covers calendar first / salon next, a mixed thread ending with a notification, calendar-only silence, a five-thread bound, exact/case-insensitive sender matching, harmless display names/lookalikes, old cached reminders, ordinary salon reminders, grouped OR queries, and content-free diagnostics.

**Verify:** after deployment, retry the haircut task in the desktop PWA; calendar notifications should not appear. A genuine confirmation may appear, or the block should stay quiet. If the reminder returns, inspect only its sender first: a different calendar source needs grounded coverage, not a broad “reminder” keyword ban.

---

## BUG-107 — Raised halo on mobile PWA header buttons

**Status:** 🚫 Rejected by the owner, 2026-09-27. The observed top-edge blur is not being pursued as an app bug.

**Symptom:** On the owner's iPhone screenshot, the three controls beside the TODAY logo show a soft raised edge/shadow absent from the intended flat design.

**First hypothesis failed (v2.92.2):** The custom `.btn-icon` background and border had no authored shadow, but the controls retained native `appearance: auto`. Explicitly disabling native appearance and box shadow passed the CSS contract test, yet the owner still saw the halo on the physical iPhone PWA at v2.92.2. Native button chrome was not the whole cause.

**Second hypothesis failed (v2.92.3):** Mobile width uses a solid `--bg` header with no backdrop filter, leaving desktop glass and header geometry unchanged. The owner's direct iPhone PWA screenshot at v2.92.3 still shows essentially the same halo. The backdrop-filter layer was not the whole cause.

**Current evidence (2026-09-27):** The iPhone screenshot softens the logo and three button borders over several physical pixels, while the bottom input border remains sharp. A local Chromium standalone app at a 393px mobile viewport and 3× device scale renders the same header sharply. After a USB connection, Safari exposed `dev--today-here.netlify.app` under the iPhone's Home Screen Web Apps. The owner confirmed TODAY opens from its own Home Screen icon (added via Arc Search); [WebKit documents](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) that Home Screen web apps run separately from the browser that added them. The live page reported standalone mode, DPR 3, 393px viewport, scale 1, and no active filter, transform, backdrop filter, shadow, or reduced opacity on the header, buttons, logo, or ancestors. The header had an inline `opacity 300ms` transition, no running animation, and its own 393×180px WebKit layer. Disabling that transition, changing the header from sticky to static, and rounding its fractional 169.09375px height to 170px each left the halo unchanged. A source audit found no authored normal-state overlay above the header.

**Controlled physical-device probe:** Clones of the exact logo and icon-button markup rendered sharply at ~177px and ~350px below the viewport top, while the original at ~75px stayed blurred. A clone in a separate fixed overlay placed at the *original's exact screen coordinates* also blurred. This reverses the initial header-layer inference: the effect follows the top-screen location, not this header's CSS or artwork. A temporary opaque 11px fixed top strip did not remove it. All probes were removed (or cleared by page reload), and the normal page was verified restored. Apple [documents automatic scroll-edge blur](https://developer.apple.com/documentation/SwiftUI/ScrollEdgeEffectStyle) and [status-bar edge treatments](https://developer.apple.com/design/human-interface-guidelines/status-bars); an iOS 27 Home Screen PWA top-edge effect is the leading explanation, but WebKit's exact mechanism is unconfirmed. Do not ship another speculative header CSS change. Any workaround must first be demonstrated on the physical device without disrupting safe-area layout or focus/modals, then tested after a fresh launch and scrolling.

---

## BUG-105 — Gmail enrichment misses explicit email tasks

**Follow-up report (2026-09-27):** The owner added “email to gaia for reservation” on desktop with Gmail connected and saw no email enrichment; an existing Gaia reservation thread was in that account. The task has since been deleted. BUG-105 remains unverified. The desktop TODAY app pointed to production v2.91.1, whose `gmail.js` included the original BUG-105 provider/key fix, so this was not explained by that fix being absent from deployment. The local insertion path calls `_gmailEnrichTask`, so neither a disconnected task-entry device nor the absence of a thread explains the report. At diagnosis, the fallback parser treated `gaia for reservation` as the entire addressee, producing `from:"gaia for reservation" OR to:"gaia for reservation"` if AI classification failed. This was a definite query defect, but there is no evidence that the failed attempt actually took the fallback path; AI classification, its cached query, Gmail search/auth failure, and silent no-result handling remain possible. The nine tests then in place passed but covered neither this `for …` phrasing nor a real Gmail search. Enrichment runs on local manual-task insertion and on focus demand; sync/render only restores already-cached indicators.

**Symptom:** Communication tasks rarely showed ↩ or matched the wrong thread, with no error.

**Root cause:** the 2026-09-05 boundary refactor (`906e71b6`) removed the `_aiGetProvider`/`_aiGetKey` globals. `_classifyTask()` still guarded on `typeof _aiGetProvider === 'function'`, so it sent provider `gemini` with an empty key; `ai-assist` returned 400 and the regex fallback query was cached as the task's classification. `gmail-test` mocked `ai-assist` as succeeding whatever it was sent.

**Fix (v2.90.53):** read provider and key from `Today.use('connections')`; cache only AI results (`source: 'ai'`), reclassify unmarked entries once, never cache the fallback. The test mock now rejects calls without the configured provider and key. Four more suspect guards were found at the same time; three were real and are fixed as BUG-106, `meeting.js:169` was a false positive.

**Follow-up fix (v2.92.5, awaiting live Gmail verification):** an explicit email task is still searched when AI returns `isComm:false` or an empty query, including when an older false negative was cached. The fallback parses “email to Gaia for reservation” as contact Gaia plus topic reservation, not a four-word contact, while preserving “Center for Reproductive Rights” as a name without an explicit `to`. If a valid AI query finds no thread, one person-plus-topic fallback runs; auth/network/API failures never trigger that retry. Task-add and focus-on-demand share this path. `Today.use('gmail').observationAudit()` keeps the last 20 local outcomes and stage/status codes with no task text, query, message or credentials. Mocked-browser regressions cover the exact wording and thread, AI decline, cached decline, no-match retry, focus, API errors and redaction. The original report's exact AI/Gmail response was not retained, so this fixes proven gaps without claiming which one caused that deleted task's miss.

**Live verification:** On an updated desktop with Gmail connected and an existing thread, add an explicit email task naming the correspondent and topic; ↩ should appear after the lookup. If not, `Today.use('gmail').observationAudit()` in that device's console shows the recent redacted attempt status. Do not include the task text, email query or message in a shared report.

---

## BUG-091 — Gmail enrichment picks wrong email for topic-based tasks

**Status:** ⏳ v2.82.3 — fix covered automatically; awaiting real Gmail verification
**Files:** `assets/gmail.js` (`_classifyTask`, `_buildQueryFallback`, system prompt at line ~222)

**Symptom:** For tasks like "Follow up on the three proposals we sent last week", the Gmail focus block surfaces a random unrelated email instead of the actual proposal thread.

**Root cause:** The classification pipeline has two compounding flaws:

1. **The AI system prompt restricts queries to `from:`/`to:` operators only.** The prompt says: *"searchQuery must be a Gmail search string using from:/to: operators"*. For a task with no named person this forces the AI to invent a person-match query (e.g. `from:proposals`) that can never find the right thread.

2. **The fallback `_buildQueryFallback` produces garbage for non-person tasks.** It strips communication verbs then wraps everything that remains in `from:"..." OR to:"..."`. "Follow up on the three proposals we sent last week" becomes `from:"on the three proposals we sent last week" OR to:"on the three proposals we sent last week"` — which matches the most recent email with any of those words, not the actual proposal thread.

**What the AI should be doing instead:**
- For *person-targeted* tasks ("Reply to Maria about the contract") → `from:Maria subject:contract`
- For *topic-targeted* tasks ("Follow up on the three proposals we sent last week") → `subject:proposal after:2026/08/23` or `"proposal" in:sent after:2026/08/23`
- For tasks where no useful email search is possible → `isComm: false`

**Fix (v2.82.3):** The classifier now distinguishes person-targeted and topic-targeted work. Its prompt allows `subject:`, quoted keywords, `in:sent`, and date operators and explicitly forbids inventing a person. The local fallback recognizes “follow up on/about” as a topic, trims phrases such as “we sent last week”, and uses `in:sent` when the wording points to outgoing mail; explicit addressee forms still use `from:`/`to:`. Cache validation accepts the wider Gmail operator set. `scripts/gmail-test.mjs` pins the production report, person queries, degraded fallback, cache reuse, non-communication abstention, and indicator semantics.

**Verification:** With Gmail connected, focus “Follow up on the three proposals we sent last week”. The surfaced thread should come from the proposals/topic search, not an unrelated sender. Also verify “Reply to Maria about the contract” still searches Maria.

---
