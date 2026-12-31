# Backlog

> **Forward-looking only: what to build next, what is parked, and which decisions remain.**
> Current release evidence: [CI contract](../docs/ci-release-evidence.md). Branch publication, hosted verification and installed/usefulness verdicts are separate. Defects belong to [Bugs](Bugs.md); release history belongs to Changelog and its archive.

---

## ◎ North star (updated Aug 2026)

**TODAY is a longitudinal companion.** It accumulates real understanding of you — not your productivity stats, but your relationship with your own commitments. Over time it helps you see yourself more clearly, so you can make different choices.

The experience is calm. Opening TODAY in the morning shows an imprint of your life — choices you've made, not obligations staring back. No pressure, no shame, no guilt. A companion that speaks when it matters, holds space when it doesn't, and catches the blind corners you can't see yourself.

**The morning is TODAY's signature beat** — nudge (verdict 2026-07-18: kept, read every time), poem (#2), briefing (#7); everything else supports or follows. How intelligence and personalization serve this → `design/Personalization.md`.

---

## ▸ Roadmap

**The owner’s top product priority remains AI continuous improvement, #15.** v3.0.0 is published on master; remaining real-use acceptance and the explicitly deferred style work stay open. Original IDs are preserved; priority below is work rank, not release numbering. A waiting gate does not prevent useful work on a lower row.

**Release verification:** use the [recorded proof and exact-candidate contract](../docs/ci-release-evidence.md#recorded-full-release-proof). Product/account follow-ups and existing roadmap gates remain open until their own acceptance conditions are met.

### Priority table

Rows 1–3 cover current acceptance and verification. Rows 4–5 preserve the agreed order of post-v3 design work; later rows retain existing queued ideas, followed by gated expansions and parked work. Observe through normal use; a date or test pass does not manufacture exposure.

| Priority | ID | Item | State | Next action / gate |
|---|---|---|---|---|
| 1a | 15A | [Morning line rebuild](#15a-morning-line-rebuild) | Voices and off-screen facts are on master; since v3.38.1 (2026-12-28) also the rule that a joke makes sense on the first read | **Votes read 2026-12-30:** since v3.38.1 one landed, one missed ("wrong moment", a line about work finished the day before). Too few to judge; read again around 2027-01-06, counts only. Leave wording and choice alone during the test unless a named defect appears. Then: Calendar event names, fact check, old against new. |
| 1b | 15C / 15D / 15E / 15F | [AI quality and feedback acceptance](#15-sub-items) | Observe / iterate | Pool/Sunday readings feel good; Focus Ask is retired. Enrichment and post-add verdicts wait for natural exposure. |
| 2 | 15G | [Release and installed verification](#release-verification) | Verify | [Current hosted proof](../docs/ci-release-evidence.md#recorded-full-release-proof) is recorded separately from installed acceptance. Future master promotion needs its own exact-SHA proof and explicit approval. Preserve BUG-118/139 installed checks and BUG-135 deployed-performance follow-up. |
| 3 | — | [Memory cleanup and rethink](#memory-record-and-patterns) | **Redesign on master 2026-12-29** | Three sections instead of a long list. Around January 26: does the owner open it now, and is anything missed? |
| 4 | 15B | [HOW DAYS FELT personal style](#15-sub-items) | First post-v3 design; waiting on exposure | Explicitly deferred November 1. Resume design after a second qualifying insight and sufficient reaction signal; bring clarity, data density, style dimensions. No additional collection is approved. |
| 5 | — | [Noticed nudge → memory trail](#memory-record-and-patterns) | On hold behind row 3 | The redesign is out; no new Memory surface before its January 26 check. |
| 6 | 14 | [Habit contextual companionship](#14-habit-contextual-companionship) | Design decision | Desktop Ask is retired (2026-12-26). A new morning habit contribution needs a distinct supported relationship and design decision. |
| 7 | 10b | [Calendar context](#10b-google-calendar-context) | Account / eligible-use checks | Verify the shipped read-only timing support in normal use. Join / Record remains unbuilt and separate from the foundation. |
| 8 | 16 | [Assistants read and change tasks](#16-assistants-read-and-change-tasks-mcp) | **Built and in real use (2026-12-29), on master.** Codes, results and a note per task added 2026-12-31 | Use it for some weeks, then decide on the two later ideas below. |
| 9 | 2 | [Poem corpus](#2-poem-corpus) | Ongoing curation | Recorded count: 160; every season meets its target. Broaden voices/geography using the existing approval and rights rules. |
| 9a | 2a | [Season poems](#2a-season-poems) | Done | All 72 micro-seasons and 24 solar terms have a poem. |
| 9b | 2b | [Season pictures and notes](#2b-season-pictures-and-notes) | Built | Later: a version of each note per morning voice, once the voices are settled. |
| 10 | — | [First-run orientation](#open-decisions) | Product decision | Decide deliberate minimalism versus minimum orientation before designing or building an introduction. |
| 11 | 13 | [DreamBank](#13-dreambank) | Waiting on natural recurrence | M1 and the sheet are kept; M2 needs more exposure. M3 and new dream-history input stay gated. |
| 12 | — | [WEEK companion](#week-companion) | Gated | Await the #15C / 12c companion-usefulness verdict; history volume and positive implementation checks do not unlock it. |
| 13 | — | [New week recognition](#new-week-recognition) | Gated | After 12c acceptance, establish a distinct week-scale relationship, useful choice and novelty against Today/Sunday. |
| 14 | 9 | [Google Drive sync](#9-google-drive-sync) | Parked | Revalidate auth/shared merge/current Connections if reopened. Keep one active sync provider and the recorded migration boundaries. |
| 15 | 10a | [Granola meeting import](#10a-granola-meeting-import) | Parked 2026-12-28 | The owner no longer uses Granola personally. Reopen if that changes. |

---

## ▸ Post-v3 follow-ups

v3.0.0 is published on master. The following design follow-ups retain the agreed order; their exposure/acceptance gates still apply. Each starts with a verdict or design session.

### Design work (explicit deferrals)

| Item | What to bring | Gate |
|---|---|---|
| **15B personal style** — HOW DAYS FELT writing | (1) Accumulated reaction votes in Dropbox (landed/hard to follow/wording concerns); (2) data density problem — eligibility needs sufficient reflection data in both comparison groups; (3) which dimensions of style matter — length, concreteness, warmth, structure; (4) whether 15B and 15D can share one style-learning mechanism; (5) existing `assets/feedback-policy.js` signal as starting point. | Sufficient reactions accumulated; at least a second qualifying insight seen |
| **Noticed nudge → memory trail** | `assets/noticed-model.js` deterministic deltas; question: can accumulated noticed observations graduate into interpretation nudges, and should the memory panel show which observations stacked into which insights? | Post-v3 acceptance; v3 deliberately keeps noticed nudges separate |

### Open verdict loops (ongoing — close when they close)

| Slice | Status | Next checkpoint |
|---|---|---|
| 15A — daily nudge quality | Rebuilt voices and facts on master; clearer jokes since 2026-12-28 | December 27–30: 2 landed, 2 missed. Votes again around 2027-01-06, then the next [rebuild](#15a-morning-line-rebuild) step |
| 15C / 12c — pool morning / Sunday | Sunday now leads with what the week held (habit up, big week, main task, long wait; the owner's order, 2026-12-27) | Read the votes on the next two Sundays it reaches on master |
| 15D — Focus Ask | **Retired 2026-12-26** | Replaced by the [ready card](#-v4--a-morning-note-you-can-rely-on) |
| 15E — Trello / Gmail / web finds | Ready card on master since 2026-12-28. Three email finds before it: one rejected, none used. Finds by country from v3.39.0 | `mailMatches` around 2027-01-01 and at the end of the two weeks (2027-01-11); read the days before and after v3.39.0 separately |
| 15F — post-add suggestions | **Verdict 2026-12-28: iterate.** The owner has hardly seen them. Eight offers since November 22: 7 ignored, 1 dismissed, 0 used | Rethink the purpose with [16](#16-assistants-read-and-change-tasks-mcp): help make a task clear enough for someone else to act on. The assistant tries this in its chat first; decide after January 26. **Parked 2026-12-30, two ideas drawn, not built:** (a) in Soon, the oldest task says how long it has waited, and a tap offers do it today / show me a first step / let go, with the AI asked only on that tap (of 58 offers after adding, one was used and undone; the waiting is in Soon, 20 tasks, 14 over a month); (b) "tidy" for long tasks: the owner would not tap a word without knowing what it does |

### Gated roadmap items that may now unlock

- **WEEK companion** — gated on 15C genuinely feeling like a companion (not just technically working)
- **New week recognition** — gated on distinct week-scale relationship and novelty vs Today/Sunday
- **DreamBank M3** — gated on M2 natural recurrence verdict; needs more dream accumulation first

---

## ▸ v4 — a morning note you can rely on

**Decided 2026-12-28 (the owner): no full dot.** TODAY notices; the person, or an assistant they
already use, does the errand. Running errands needs a server holding the person's data, a Gmail
send permission and a lot of trust, and general assistants already cover it. Dropped: sending
email, errands on autopilot, any server-side runner. Data stays on the device and in Dropbox.

**v4 is, in order:**
1. **The morning note lands** ([15A](#15a-morning-line-rebuild)): most of the effort.
2. **Calendar event names in the note**, once the current note test ends (decided 2026-12-25).
3. **The ready card keeps its two-week test on master**, and goes if it isn't used.

**How an assistant reaches the lists** ([16](#16-assistants-read-and-change-tasks-mcp)): a small list file and
inbox in Dropbox, live since 2026-12-29. Never through the full backup, which also holds memory, reflections and votes.

### Ready card (the part of the dot that was built)

**Status: first version on dev 2026-12-26 (the ready card).** One ✦ on a task hands over
something ready (an answer from email or the web), opened by tapping the task: in Focus on desktop, in one card on a phone (since 2026-12-27; the star itself is not a button). It never
asks a question, never sends anything, shows the answer before its source, stays on at most three
tasks at once and remembers "not this". The AI that reads email has no tools. Ask in Focus is
replaced by it. **Next: two weeks after the card reaches master** (dev has no real tasks), read `mailMatches`, counts only: opened, used and rejected (on desktop "opened" also counts Focus started for its own sake, so weigh used). Under about a third
opened means stop or rethink. Comparing options to buy waits for a good test.

**Why this shape (counts only).** Of 81 recent tasks sorted locally, 33 needed nothing, 15 were the
owner's own work, 9 were too vague, 7 wanted a link or opening hours, 7 compared options, 6 had an
email behind them and 4 meant writing to someone. Ask was opened on 18 days between 27 September
and 15 November and on none since; it only existed on desktop, inside Focus, and offered a question
rather than an answer.

### Earlier dot idea (decided against 2026-12-28, kept for the reasoning)

**The original idea, captured 2026-12-18.** The owner's
framing: like the "dot" products other assistants ship, TODAY could work on tasks in the
background and bring back finished work, eventually running some errands on its own
(emailing around, other automatable tasks).

**Shape so far (a proposal, not a decision).** The morning note is already a small dot:
proactive, once a day, built from context. A dot grows it in steps, each only after the
previous one is trusted: (1) notice, (2) prepare without sending (find the thread, draft
the reply, gather slots or links, break a vague task into a first step), (3) act after one
approval, showing exactly what goes out, (4) act alone only for errands put on autopilot.

**Before refining (owner, 2026-12-18):**
- **v3 hygiene first.** The morning note must land, and Gmail and Calendar must reliably
  find the right context for a task. A dot that acts on weak context acts wrongly with
  confidence. See the morning-note checkpoint under Wallpaper Test and 15E.
- **Step 2 is not proven.** Focus already prepares help for a task (Ask is now surfaced
  directly in Focus mode, and enrichment adds context), yet the owner has used the
  enriched Focus information almost not at all. Find out why before building more
  preparation on the same idea.
- **Fixing and deep research come first.** Survey how current proactive agents work and
  where they fail; decide the trust model (activity log, undo, approval rules) and what
  TODAY's privacy stance (device + Dropbox, no server copy) allows.

**Known constraints for any version:** errands while TODAY is closed need a server-side
runner with the person's data, a change for a device-and-Dropbox app; sending email needs a
Gmail send or compose permission, which Google restricts more than read access, and would
require app verification; nothing goes to another person without the owner's tap until they
choose otherwise.

---

## Item details

### 15A: Morning line rebuild

**Recovery in progress:** Daily returns to direct writing from the morning context. Sunday keeps a recorded recap visible when feedback or a failed request leaves no AI line, and old Sunday topic suppression expires after four weeks. Real-use acceptance remains open.

**Approved 2026-12-18.** Full plan, code findings and decisions: [docs/morning-line-rebuild.md](../docs/morning-line-rebuild.md). This replaces round-after-round prompt patching. The 5 December nudge graph had the same skeleton but was never finished, because the line never worked well enough to finish it.

**Why it misses.** "Already knew": every fact the line can use is already on screen. Dry voices: one rule-heavy writer prompt with the voice appended last, plus fixed template sentences shared by all voices.

| Phase | Work | Gate before the next phase |
|---|---|---|
| 0 | Test bench: on-device morning snapshots from now on; 30–40 test mornings built locally from the owner's real task lists (never committed); extend `scripts/nudge-chooser-trial.mjs` into an old-vs-new eval runner | The current pipeline scores badly on "restates the screen" for mornings voted "already knew" |
| 1 ✅ on dev 2026-12-24 | Voice step (as built: [plan → Phase 1](../docs/morning-line-rebuild.md); next check is the owner's votes on real mornings). Planned as: one short prompt per voice, character sheet plus 3–4 rotating fact→line example pairs; one call writes 3–4 drafts, thinking off; delete the voice suffix and shared template sentences | Blind voice-ID test well above 1 in 3; "not true" no worse |
| 2 | Off-screen facts from stored data only: load vs usual (`readLoad`, `dayStartCount`), done pattern, open focus loops, quiet Trello cards (first seen), Soon/Past bounces; each marked `onScreen`/`saidRecently` | Most test mornings have at least one fact not on screen |
| 3 | Chooser returns fact IDs plus why it matters today, or `nothing`; sees an inspectable, clearable list of fact types voted "already knew" | Chosen facts mostly off screen; "not true" no worse |
| 4 | Code check (names, dates, numbers must match the chosen fact) replaces `wordingAllows`, `listedAllows`, `broadAllows`, `alternateAllows`, `_observationTextIsGrounded` | Zero "not true"; no previously passing morning fails |
| 5 | Honest fallback to the plain line when nothing passes; log the fallback rate | — |
| 6 | Old vs new with full inputs in Compare voices; one 30–60 min rating session on real mornings; switch default; missed votes become test mornings | New version wins; master on the owner's word |

**Decisions (2026-12-18):** example pairs allowed in the voice step only, and the no-examples rule stays for choosing prompts; test mornings come from the owner's own task lists, read locally, with no hand-tagging; at most two model calls in a row, with no shorten retry and the restating judge in the eval runner only. **Decided 2026-12-25:** today's Calendar event names may reach the model, on once Calendar is connected, with a switch to turn it off (plan → Decisions 4; not built yet). All data stays on the device and in the owner's Dropbox either way.

**Everything lands on dev behind `nudge_pipeline_v2`** until Phase 6. Unchanged: the 5 s plain line, the 20 s swap window, cache, votes, About, Sunday and habit cues.

### 12c: Observation pool

**Owner: [#15C](#15-sub-items), retaining ID 12c.** Phases 0–3 and later correctness/wording increments are implemented. Phase 4 remains **iterate** (the owner, September 30); the October 15 usefulness checkpoint is overdue. Useful ordinary task-reading lines are not a pool keep verdict. WEEK/New week remain gated.

**Next:** review naturally encountered mornings/Sundays for truth, novelty, a choice the reading could help, and timing. For quiet Sundays, distinguish earned silence from readiness/delivery failure before changing prompts. The aggregate audit can help; no recurring console packet or forced generation is required.

**Preserve:** code selects evidence/relationship/eligibility and the model phrases one reading. Keep same-surface fixed concerns, unknowns, source/clear/sync fences, kind retirement/cooldowns and seven-date truth. Exact lines/votes/private reasons stay in private synced spokenLines/Dropbox, not repo fixtures. Contracts: `architecture/AI.md`, `design/Personalization.md`; build/test history is archived.

Ordinary morning quality/delivery remains separate under #15A and release verification. No private reasons or whole vote ledger to AI, keyword veto, inferred zeroes or automatic policy change.


### 15: AI continuous improvement

**Priority 1; v3.0.0 published, acceptance continues.** The owner set the release target on October 25 and explicitly deferred HOW DAYS FELT personal-style design on November 1. Improve when AI helps, which supported content it chooses and how it writes through normal use. [The reviewed plan](../docs/ai-improvement-cycle.md) owns architecture/privacy/acceptance; this table owns the work queue. [Detailed nudge/feeling contracts](../docs/feedback-learning-plan.md) and [completed studies](archive/Backlog-archive.md#ai-feedback-and-evaluator-studies--october-25-2026) are references, not new recurring tasks.

**Post-v3 acceptance:** keep the November 1 real-use checkpoints and explicit 15B style deferral below. Fixed concerns, safety fixes, repetition control and changed sentences do not by themselves finish the broader style goal. Release publication does not close those verdicts. Preserve actual prerequisite version history; no artificial schema migration or automatic critic is implied.

#### #15 sub-items

**November 15 direction (the owner):** a list of recorded feelings in Memory is explicitly rejected as a solution to reflection payoff. The goal is useful understanding from ordinary evening capture, not resurfacing raw data. **Local experiment implemented:** [offline episode analysis](../docs/reflection-episode-experiment.md), with fictional regression coverage and no runtime integration. Assess commitment episodes using existing bounded records (for example Soon pull → later completion or release), then test whether an episode-based reading provides supported meaning beyond current day-level comparisons. Verify identity/linkage and source coverage first; same-day event order is unknown, missing outcomes are not failure, multiple tasks sharing reflected dates are not independent observations, and different feeling words are not an ordered wellbeing score. Compare proposed claims with ordinary-day frequency and sensitivity to removing shared dates before showing a reading. No runtime/UI, retention, collection or writer-data expansion is approved by this experiment. Keep private records/results outside the repository. Regular capture can coexist with insufficient comparison contrast; do not make further user effort the default remedy. Same-comparison feeling alternatives are not an established fix: they can repeat a rejected topic. Existing withholding and sensitive-data boundaries remain.

Execution order is independent of the letters. Implemented mechanisms are not a new build queue; product/installed acceptance stays open until supported by actual use.

| Execution order | ID | Work / consolidated source | Current status | Remaining action / acceptance |
|---|---|---|---|---|
| 1 — rebuild | 15A | Morning loop and delivery | Delivery solid (BUG-118/139 closed). Writing quality regressed after the Dec 10 chosen-fact pipeline; v3.23.5–6 restored Buddie's persona and the 30-word limit | **Superseded 2026-12-18 by the [morning line rebuild](#15a-morning-line-rebuild).** The earlier rules "no extra AI call" and "do not rebuild the activated adapter" are replaced by the rebuild's speed rule: two model calls in a row at most, no slower than today. Delivery, votes, cache and About boundaries stay. |
| 1 — style design alongside | 15B | HOW DAYS FELT safety and writing style | Retention/export/incoming-merge safety, clearer day/evening framing and optional wording feedback shipped | **Deferred to post-v3 (November 1, the owner).** Personal style mechanism undesigned; data too sparse to design from. **Real-use checkpoint:** one insight seen total since AI work shipped, same wording as before, voted "hard to follow." Feedback loop unverified; low reflection-data density limits eligibility. Writing quality and wording-concern effect both unverified. Accumulate signal and carry design context forward to post-v3. |
| 3 — usefulness | 15C / 12c | Pool morning and Sunday | Selection/correctness and same-surface fixed-concern wording shipped | **Real-use checkpoint (November 1):** pool morning and Sunday readings feel really good in real use. Judge natural-use clarity, novelty, timing and earned silence. Keep revision/clear/sync and selection meanings; iterate is not closed by tests or an ordinary-nudge success. |
| 4 — relevance and writing | 15E / 11 | Web/Trello cards and Gmail context/drafts | Ownership, exact-card controls, requested alternatives and bounded next-use wording/selection shipped | **Real-use checkpoint (November 1):** Trello enrichment and Gmail context not yet encountered in normal use. No verdict possible; continue observing. Judge installed relevance/clarity and actual writing. Gmail thread rejection stays task-local; device-local cross-task wording is explicitly approved. Preserve retention/clear and no draft-prose reuse; BUG-117/account checks stay separate. |
| Existing machinery — acceptance | 15F | Post-add suggestions/outcomes | Recovery, source-index application, stale-Apply guards and confirmed eligibility shipped through v2.106.0; v3.11.6 (BUG-173) makes offers visible above the add bar and stops hidden timeouts counting as ignored | **November 18, from the owner's backup (counts only):** 50 offers Aug 28–Nov 16: 29 "ignored" (most hidden under the add bar, no longer counted), 12 dismissed (10 of them splits, September), 1 split applied then reversed. The owner saw none recently. Judge again with visible offers on 2026-12-02: applied / dismissed / ignored per reason, then keep, narrow to splits, or turn off. Keep newest-capture cancellation, original wording, outcome/frequency meanings and conservative unsupported syntax. No automatic analysis of old tasks is approved. |
| Throughout — maintenance | 15G | Shared contracts, evaluation and release assurance | CI efficiency phases 1–3 complete; scoped regression/release checks remain | Apply existing per-slice safety/evaluation checks. Track deployed startup BUG-135 separately; hosting RUM BUG-138 is verified closed; automatic critic and D5 extraction stay parked. |

**Completion rule:** each slice must show its normal trigger → actual result → feedback/current-source effect → next eligible use, with privacy/clear/sync and fallback preserved. Correctness, repetition/card control and personalized style are distinct. Sparse/unavailable signals stay an open goal, not an infinite dependency or permission for more collection. No manual console operating cycle, automatic prompt edits or default extra judge calls.


### Task enrichment — 15E current iteration

**November 19 real-use report (the owner):** neither Gmail nor web/Trello context has appeared lately despite all connections showing connected. One bounded read-only snapshot from production v3.11.3 showed five undone manual tasks, none eligible for either filter; one raw web success cache without an indicator; no Gmail context cache; eighteen not-communication outcomes and two historical auth failures. Counts may include repeated decisions. The raw web cache is not proof of a display defect; an expired access-token timestamp alone is not proof reconnecting is currently required.

**Approved improvement:** bounded natural lookup/shopping eligibility; Gmail artifact checks use the existing classifier and still may abstain. Strip lookup scaffolding before fallback/relevance matching while preserving named evidence, reconsider one old artifact rejection, and keep new declines cached. Web failure diagnostics contain stage/status only in the console. Existing task-text scope, provider/keys, successful/hidden results, source fences, relevance/ambiguity and no automatic old-task scan remain. Real-use usefulness and current account health still need their own verdict. No further recurring console exercise is requested.

### Task Focus Ask

**Retired 2026-12-26 (the owner).** Rarely opened, desktop only, and it answered with a question. The found answer, in Focus or the phone's ready card, replaces it.

### Memory record and patterns

**Redesigned (owner, 2026-12-29):** patterns as three tiles, what TODAY noticed, dreams and days; the rest left the screen with its data kept. See [Components](design/Components.md#memory-panel-redesigned-2026-12-29). The notes below are the background.

**Verdict (owner, 2026-12-28): clean up and rethink.** The owner rarely looks at Memory and doubts it is
still useful. This closes the overdue KNOWN and PATTERNS checks as **iterate**. The session starts from
what the owner would open it for, then decides per block: keep, fold away or remove. Separate two things:
the screen, and the data behind it. The morning note, Sunday and habit suggestions read that data, and
the clear and forget controls are a privacy promise, so both survive a smaller screen. No new block,
source or generation before then. Background for the session:

**KNOWN:** v2.97.4 implements the October 18 iterate verdict: focus-backed returning tasks lead, intentional Soon waits stay inspectable under show waiting, zero recorded focus does not mean unstarted, outcome counts sit in coverage and Dreams is last. **Next:** November 1 check on whether the record helps choose what to revisit; implementation is not a keep verdict.

**PATTERNS:** merged list and corrected obligation/return calculations are implemented; October 27 checks whether valued lines still help and AI restatements stay gone. Inspect existing semantic/procedural/episodic confirmation statuses before adding generation or sources; the owner's limited interest is not permission to expand collection.

**HOW DAYS FELT:** now owned by [#15B](#15-sub-items), including the October 25 clarity/usefulness verdict. The reaction/retention/sync foundation is shipped; v3.0.8 on dev repairs legacy source-edit/withdrawal handling. Broader personal style and an accepted real-use verdict remain open. A source feeling is not a reaction to its reading. Memory hierarchy/KNOWN/PATTERNS remain separate; do not collect more to fill the panel.

**Post-v3.0.0 — noticed nudges and memory:** as the second deferred design follow-up, revisit whether the Memory section should surface the trail behind "noticed" observations. Noticed nudges (`assets/noticed-model.js`) are deterministic and outside the v3 AI loop by design, but they produce valuable behavioral signal. The open question: can accumulated "noticed" deltas graduate into interpretation nudges, and should the memory panel show which observations stacked into which insights? Keep the post-v3 acceptance gate; v3 deliberately keeps noticed nudges separate.

**Post-v3.0.0 — personal style (deferred November 1, the owner):** the HOW DAYS FELT personal style mechanism was explicitly deferred because data is too sparse to design from. What to bring into the post-v3 design session: (1) accumulated reaction votes on insights — landed/hard to follow/wording concerns stored in Dropbox; (2) the data density problem — eligibility requires sufficient reflection data in both comparison groups, so the mechanism needs a minimum-exposure threshold before it can act; (3) what dimensions of style actually matter — length, concreteness, warmth, structure; (4) whether 15D (Focus Ask) and 15B can share a single style-learning mechanism or need separate models; (5) the wording-concern signal already flowing through `assets/feedback-policy.js` as a starting point. v3 is published; resume this first deferred design follow-up when sufficient reactions have accumulated.

### 13: DreamBank

**Remaining:** M2 “comes back” recognition has too little natural exposure for a verdict. Re-observe as dreams accumulate; do not call it kept because M1's analysis/closing question or the dream sheet was kept. [M1 and sheet verdicts](archive/Backlog-archive.md#dreambank-m1-and-dream-sheet) are complete.

M2 recurrence is on-device over existing images/people, not new AI matching or a stored lexicon. Add semantic matching only if real use shows missed recurrences. **M3 callbacks/Sunday/task links remain gated on M2.** Multi-dream capture is deferred until the owner actually wants separately told dreams split; one capture remains one dream. Contracts and locked design decisions remain in `architecture/AI.md` and the completed record; no private dream body becomes a repo fixture.

### 2: Poem corpus

**Current verified count:** 160 — winter 18, spring 17, summer 18, autumn 17, year-round 90 (plus the season poems in 2a). Every season meets the target of 16. Expansion is ongoing, not an unresolved shuffle fix.

**Season poems in the daily rotation (owner, 2026-12-28):** Kālidāsa's midday plunge, Li Po's flute and Suiriū's
firefly joined summer; they keep their own season day too. Until 2036 the two showings are never closer than
four days. Offered and not picked for the daily rotation: Rossetti's reapers, Carman's August, Dickinson's
bumblebees. Sources of all daily poems: [poem-sources.json](../docs/poem-sources.json).

**Next search:** broaden geography/voice, especially Africa, Latin America, Middle East and Southeast Asia, and ordinary lived detail around choosing/keeping/loosening/returning. Diversity is a tie-breaker, not a quota. New candidates are human-written, spare, concrete, held/affirming and 2–6 displayed lines; grandfathered longer approvals are not a new precedent.

Follow the recorded author/translator worldwide-PD or verified CC0/dedication rule; preserve the five approved US-only exceptions without extending that route. No AI rewrites or silent translation modernization. Read the [curation ledger](archive/Backlog-archive.md#poem-curation-ledger) before proposing anything: permanent cuts, exceptions and pending leads remain authoritative. [Source-discovery conventions](Housekeeping.md#research-and-session-conventions) still apply.

### 2a: Season poems

**All 72 micro-seasons and 24 solar terms found and approved (2026-12-28).** On a solar term's day its poem, and on a micro-season's first day its own poem (the day after, when a term starts it), is the daily poem on the splash, in About, in the empty states and on the shared page. It never appears in the normal rotation, and each poem is stored once.

To replace one, search from that season's own image. The [#2](#2-poem-corpus) rights, verbatim-check, taste and cut rules apply, and nothing is added without the owner's pick. Read the season cuts in the [curation ledger](archive/Backlog-archive.md#poem-curation-ledger) first.

### 2b: Season pictures and notes

**Built (2026-12-28).** Splash, About's Read me card and the shared poem page: [Components → Read me card and Splash Screen](design/Components.md). All 96 pictures were chosen by the owner; sources and licences are in [season-pictures.md](../docs/season-pictures.md). The 96 notes are written ahead, never generated on the day. Five were corrected in a fact-check; a few details (rainy-season wind names, vernalization, cotton) rest on general knowledge because their source pages could not be fetched.

**Chinese paintings (2026-12-28):** the owner compared 20 with the current term pictures and swapped in one, Chen Mei's blossom courtyard for Clear and Bright. Scholars' ink landscapes were rejected as sepia and sketchy; do not offer them again.

**Second pictures (2026-12-30):** 39 seasons change picture on their fourth day; the owner picked them. Seasons still without one: 4, 9, 10, 12, 26, 27, 29, 32, 36, 39, 40, 42, 46, 48 to 57, 59, 63, 64, 65, 67 to 72. When searching, start from the subject in the season's name and note, never from a country or an artist: landscapes matched afterwards and plain natural-history plates were rejected.

**Later (owner, 2026-12-28):** a version of each note per morning voice (Butler, Wizard and the others). Wait until the voices themselves are settled, then try one season in every voice before writing the rest: 96 notes per voice, each fact-checked like the neutral one. **Set aside:** local nature facts, a year view, a picture directly behind the splash poem.

### 10a: Granola meeting import

**Parked 2026-12-28 (owner no longer uses Granola personally; maybe later).** The earlier plan: manual structured meeting notes/action import through a revalidated Granola API/auth contract, then extraction and reviewed task chips. Build before native calendar-led capture; the integration is independent of TODAY's Calendar connection. Gate: are the proposed chips what the person would have written themselves? Existing endpoint/MCP sketches need fresh validation before implementation.

### 10b: Google Calendar context

**Implemented:** separate read-only primary-Calendar foundation and v2.96.0 timing-only support for the ordinary daily writer. [Build/release/test history](archive/Backlog-archive.md#calendar-foundation-and-first-daily-increment) is complete; runtime boundaries live in `architecture/Connections.md` and `architecture/AI.md`.

**Open account checks:** verify the current installed build, read-only consent/scope, refresh, Retry and Forget on desktop; repeat Connect and those checks on phone. Existing Gmail permissions must remain unchanged. The October 28 daily-writer checkpoint needs actual eligible use; no exposure is not a usefulness verdict and must not be manufactured by rewriting tasks or clearing the day's line.

**Keep the increment narrow:** one supported same-task continuity/deadline relationship, fresh complete intervals and a bounded lazy read; omit context for unknown/open/stale/slow input. No task-duration guess, event-title matching, raw events/titles/participants/intervals to AI/storage, agenda, new scopes or routing changes. Pool/Sunday/focus remain outside this integration. Delivery fences and ordinary recovery stay with the owning writer.

**Still unbuilt:** Join / Record offer after real-account checks and a separate design/W1–W2 pass; resolve no-link, overlapping-event and PiP behavior. Calendar is input, never output; a timed event is not proof of attendance and never authorizes auto-recording. Preserve in-room/speakerphone limits on mobile. Capture/transcription comparisons wait for real recordings; no new bake-off is owed now.

### 16: Assistants read and change tasks (MCP)

**Exploring (2026-12-28).** The owner wants assistants they already use to see their tasks and perhaps
change some. Two routes:

| | List file in Dropbox | TODAY MCP connection |
|---|---|---|
| Can do | Read; changes through small notes left in an inbox folder (below) | Read, add, rename, move, check off |
| Needs | An opt-in file with open tasks and habits | A reachable service holding a copy of the shared tasks and a queue of changes |
| Fits "no server, data on device and in Dropbox" (v4) | Yes | **No.** Needs the owner's explicit decision |
| Tried | Made-up list with the owner's assistant: read correctly, noticed changes, prepared useful work, sent nothing, asked about vague tasks. It also created a correct inbox note (`add: …`) and changed nothing else in the test folder. **Passed 2026-12-29:** at a set time it sent one sensible pick from the list, and with its app closed it left an exact note (`done: …`) | Local pilot with fictional tasks passed: changes queued while closed, retries safe, stale edits refused. Not tried with a live assistant or Dropbox sync |

**Preferred direction (2026-12-28): Dropbox both ways, no TODAY server.** TODAY keeps a small list file; the
assistant leaves one small note per change in an inbox folder (add, rename, move, check off; never delete);
TODAY applies them the next time it is open. Off by default. Limits seen:
its pick was work it had already done, so ask for something new or one line saying there is nothing new; its
access could not be limited to one folder, so it may reach the TODAY backup; and a sensitive action may be
refused without asking, so TODAY must not count on a note arriving.

**Decided 2026-12-29: Dropbox.** The MCP connector is stopped, unpushed; it needed the owner's Mac running.
Rules: the assistant creates one new file per change and never edits a shared one; TODAY applies each once,
skips what it does not understand or cannot match, shows what changed with undo, and never deletes from a note.
TODAY can only use its own Dropbox folder, so the list and inbox sit there, beside the backup.

**Step 1 built (2026-12-29), off by default:** the switch in Connections, the list file and "add" notes. Contract:
`architecture/Sync.md` § Assistant folder. Tried with the real list the same day: two tasks added, once each, the second
from a request in the owner's own words, about a minute later. **Step 2 built:** done, rename, and moves between Today and
Soon; deleting stays with the owner. Four real notes so far, all understood: three adds and one
move to Soon; the assistant also noticed by itself that a task it was asked to finish was already gone. Not yet tried
for real: done, rename, and moving back to Today.

**Next:** use it for some weeks, look again around January 26. **Vague tasks are tried in the chat first (2026-12-30),
nothing built:** the assistant asks one short question, then renames the task from the answer. It was also told to open only
the Assistant folder, which is a request, not a lock. Then, only if missed: (1) the same help inside TODAY (15F's new
purpose, below); (2) limit what the assistant can reach, since its Dropbox access is
wider than the Assistant folder.

**How a task is written matters more here (owner, 2026-12-28).** A clear request got useful work back; a
bare noun got a question. Of 81 recent tasks, 9 were too vague to act on. TODAY stays a place for quick
notes: help only when a task is about to be handed over, never ask for longer tasks on capture. This is
the new purpose to test for 15F.

### 11: Task enrichment

**Owner: [#15E](#15-sub-items), retaining ID 11.** Web/Trello and Gmail ownership/controls are shipped, including fixed-concern next-use wording, exact-thread rejection/next selection and explicit bounded alternatives. Existing cache/source/grant/clear/expiry and late-response fences remain. Feedback makes no automatic request and accepted caches stay stable.

**Remaining:** the October 20 relevance verdict is overdue. Observe helpful context, wrong cards and useful cards withheld by matching, particularly booking email context. Fresh-arrival wake repair is verified; the cue's usefulness remains open. The actual eight-output web/Trello writing comparison was mixed/**iterate**, not evidence of broad learned taste; Gmail's actual writing/installed acceptance also remains open.

BUG-117 and other mail/account checks stay with `Bugs.md`. Opening/editing/copying a draft proves neither truth nor sending. No extra scopes, autonomous send, inferred provider preference, semantic mailbox model or importing others' email as tasks. Calendar's timing permission does not extend here. Contracts: [web/Trello](../docs/enrichment-feedback-plan.md), [Gmail](../docs/gmail-feedback-plan.md), `architecture/AI.md`, `research/Integrations.md`.


### 14: Habit contextual companionship

**Daily-suggestion progression (the owner, November 17):** gentle progression direction agreed; [research and candidate behavior](../docs/habit-suggestion-progression.md) recorded after reviewing primary sources and existing psychology/selection/temporal contracts. Local bounded-progression implementation and a fixed fictional comparison are now recorded there, including consolidation, maintenance goals, misses and incomplete evidence. No streak-to-mastery rule. Habit/task checks share a completion record, so exact suggested-action performance is unknown. This extends the existing fresh daily task, separately from Ask and the morning-reading follow-up; dev publication requested November 17. Next: normal-use relevance/effort acceptance after deployment; do not claim the weak fictional learning pair proves improved progression.

**Implemented:** desktop habit-specific Ask in v2.97.0, name-only input after an explicit tap. It is committed, not merely a local prototype. [Rejected UI, revised prototype, wording checks and release decisions](archive/Backlog-archive.md#habit-desktop-slice-and-completed-design-studies) are historical. **Verdict (the owner, 2026-10-25):** seldom used but kept — habits now act like tasks, which is consistent and worth having. Not crucial, but not a candidate for removal. The latest Read refinement was not live-sampled; this verdict is based on real use, not syntactic validity.

**Later:** the desktop habit Ask was retired with task Ask on 2026-12-26.

**Separate, unbuilt follow-up:** a meaningful preparation relationship in the existing morning reading, not a saved Moment field or reminder. Establish evidence, extra value beyond a name recap, competition with the ordinary reading, repetition/checked/weak-evidence withholding, privacy and selection before wiring. Keep ordinary daily delivery unchanged when no habit relationship qualifies; desktop question usefulness does not establish morning usefulness.

The underlying habit/context idea remains open. Preserve the actual Habits component, name/check-off flow, history/strength, ordering, archive/undo, sync, 3am grace and existing evening attention. No required cue-bearing name, new field, completion-triggered offer, task-linking setup, automatic check-off or retrospective cue-adherence claim. No unobserved call/meal/bedtime inferred from a check or Calendar. Substantive future design uses actual components with Claude as specified in `design/ProductThinking.md`; research/design limits live in `design/Personalization.md` and `research/Psychology.md`.

### Release verification

**Current hosted release proof:** the [canonical receipt](../docs/ci-release-evidence.md#recorded-full-release-proof) identifies the published exact-SHA dev/master validation. The CI-efficiency rollout is complete; installed/account and product acceptance remain separate.

**Still open:**

- BUG-118: phone/desktop morning delivery, legacy rejection recovery and strip/About agreement through normal use.
- BUG-139 (v2.106.2): deployed to dev/master (confirmed November 1). Verify the accepted About reading and vote survive completion/sync in real installed use; the fix leaves the writer unchanged.
- Post-add evening-review overlap (separate from [verified BUG-173](archive/Bugs-archive.md#bug-173--post-add-suggestions-hidden-behind-the-input-bar-but-counted-as-ignored)): the recorded 8pm–midnight review bar can cover the final new task/suggestion without enough scroll room. This adjacent layout follow-up remains unverified; the owner’s November 22 confirmation closes the add-bar visibility/exposure defect. Preserve the December 2 suggestion-usefulness checkpoint.
- November23 task-context failures: repeated production `task-enrich`502 responses include only “Enrichment unavailable”, which conflates transport, missing/malformed answers and tool/output/deadline limits. The dev categorical-diagnostic release adds no new requests, retries, model/routing change or data collection; inspect the next naturally occurring safe console reason on the updated dev build before claiming a root-cause fix. The separate `calendar-token`400 still has no response error classification; do not infer that reconnecting or a provider change is necessary.
- Deployed enrichment probe (November23, published to dev at `1afec8d2`; [CI passed](https://github.com/fixingman/TODAY/actions/runs/45267417260)): the [explicit live check](../docs/enrichment-live-check.md) exercises the real deployed web/provider response contract, separately from offline diagnostic regressions. The one authorized dev attempt reached v3.15.1 but returned400 credential-required; no approved environment key was available. This is blocked evidence, not a passing provider integration test. Complete one run with an approved test credential before claiming live transport acceptance; no automatic retry or recurring provider spend. Original502 cause, writing usefulness and personal account relevance remain open.
- Current installed Calendar/mail relevance and other explicit account checks remain with [Bugs.md](Bugs.md) and the relevant product item. Technical source/cache/request ownership BUG-127/128 and precache BUG-136 are independently verified and archived; this does not close account relevance or normal installed experience. BUG-137 is verified fixed in v2.106.4; BUG-141 retains the v3.0.8 feedback/CI repair history; current hosted proof is linked above.
- Ordinary two-device sync experience remains an installed check; BUG-130's confirmed unread-revision defect is already verified/archived and is not reopened as an implementation task. Do not promise a delivery SLA or lower polling to conceal latency.

Keep the normal fresh-poem/midnight and two-device zone behavior checks; their accepted technical bug fixes stay closed. The one untouched-default nudge upgrade remains bounded to 20 seconds/before noon/no real dismissal. Use the temporary content-free About → Today readout only until phone-first delivery is understood, then remove the readout and display audit events as a separate cleanup. Do not reset live caches/votes or force exposure to close a checklist.


### WEEK companion

Gated on 12c genuinely feeling like a companion. WEEK is accumulated relational awareness, not a planner; history volume or elapsed months alone is not an unlock.

### New week recognition

The repeated Monday intention was removed. A return needs a code-selected week-scale relationship/lifecycle change, a distinct useful choice beyond Today, novelty against Sunday/Today, honest abstention and a real-use verdict after 12c. No task-age/streak/peak-hour rewrite, badge rename or prompt-only return. Keep mixed-version Monday fields until a separate design decision.

### 9: Google Drive sync

**Parked:** one active provider; no Dropbox disruption/prompt, simultaneous sync or automatic cross-provider migration. Recorded direction is hidden app-data storage with one backup and manual export/import when switching; auth/API assumptions need revalidation.

Before building, review the current Connections lifecycle and extract/adapt shared merge behavior conservatively: pure primitives exist in `sync-merge.js`, while the full Dropbox controller remains in `dropbox.js`. Provider switching, deletion/merge parity, mutation saves, wake, tokens, Save/Restore/Forget and real-device convergence remain gates. No duplicated legacy controller or compatibility globals. [Historical draft](archive/Backlog-archive.md#google-drive-draft--historical-revalidation-required) is not current implementation authority; OneDrive/iCloud remain out.

---

## Watching / parked investigations

| Item | Current status / revisit trigger |
|---|---|
| Habit daily tasks learned from behaviour — v3.17 dev | Actual exposure +14 days | Baseline (Nov 11–25, counts only): habit checked on 13/31 AI-task days (42%), 0 dismissed, 0 edited; 6 of 9 habits have no note. W1 habit checked on ≥55% of AI-task days; W2 no "minimal" for a habit that holds on heavy days; W3 the owner says tasks feel placed in his day, snus tasks read as replacements. Also count the new reasons (too hard / not useful / did it my way) per habit. **Stepping (2026-12-27):** before the change 1 of 77 sized suggestions was a step up. Two weeks after it is in daily use, count steps per habit, how many were completed, and "too hard"; the owner says whether steps feel like a real but fair challenge. |
| Fresh daily habit progression — November 17 dev release | W1: meaningful depth without extra workload; W2: existing daily suggestion/setup, consolidation and steady maintenance. W3 checkpoint December 1 if exposed from November 17; otherwise actual exposure +14 days. Shipped version and exact commit belong to the matching Changelog entry and release receipt. Six local checks pass with no flakes; fictional learning-pair evidence is weak and does not close usefulness acceptance. [Policy, evidence and limits](../docs/habit-suggestion-progression.md#local-implementation--november-17-2026). **November 21 update (4433f9b4):** practice threshold lowered (3→1 completion); `return` now also fires on a week of drift (checked≥1, recentChecked=0, known≥3); `deepen` builds cumulatively on `lastStretch` (most recent completed stretch-day text) rather than always from the original routine; `earlier` field now instructs the AI to avoid verbatim repetition; `baseline` starts from an achievable first step and handles reduction habits (bounded constraint on current behavior, not full cessation). W3 evaluates the November 21 behavior. |
| Memory AI hypotheses | Inspect existing confirmation/usefulness before adding generation or data; keep separate from the KNOWN record verdict. |
| Suggestion outcome loop | Owned by #15F; preserve existing bounded policy rather than creating another build queue. |
| Shared ai-assist helper | D5 extraction stays deferred and is not a prerequisite for #15G. Reopen separately only with preserved per-surface delivery/privacy; no new orchestrator or broad rewrite. |
| Chrome Built-in AI | Parked, not adoption approval. Reopen for an actual local-classification need and revalidate official support/device/privacy/fallback constraints then. |


## Wallpaper Test — open verdicts

Resolve as **kept**, **iterated** or **removed** from actual exposure. No exposure means no verdict. Publication labels below reflect master history; deployed/installed exposure is still checked separately. Existing due/provisional dates are preserved, not silently restarted. [Resolved verdicts](archive/Backlog-archive.md#resolved-wallpaper-verdicts) remain archived.

### Dated checkpoints

| Surface | Due / trigger | Current status / next judgment |
|---|---|---|
| [#15A](#15-sub-items) — morning note and Sunday after the recovery (v3.23.5–6 + v3.23.9) | Master + 4 voted mornings; next 2 Sundays | **Context (counts only, owner's backup):** notes landed 4 of 4 on Nov 28–Dec 1 (free writing, ≤30 words, median 26); after the Dec 10 chosen-fact pipeline every voted note missed, mostly "already knew", at 9–18 words. v3.23.5 restores Buddie's base persona; v3.23.6 restores the 30-word limit; v3.23.9 (2026-12-21) brings back direct writing from the whole morning, lets recent votes guide the next line, expires old topic suppression, and keeps a Sunday recap visible when no reflection is ready. **Judge:** daily landed ≥2 of the first 4 voted mornings on master; Sunday shows a recap or reflection on both of the next 2 Sundays. This is the [rebuild](#15a-morning-line-rebuild)'s baseline; the rebuild goes ahead either way and must beat it on the test mornings. |
| [#15C / 12c](#15-sub-items) — pool morning / Sunday | 2026-10-15 — overdue | **November 1 checkpoint:** pool morning and Sunday feel really good in real use. Continue judging for novelty and earned silence. Ordinary morning quality/delivery does not close this gate or unlock WEEK/New week. |
| Sunday weekly fallback after one miss — November 22 dev release | December 6 if exposed from November 22; otherwise actual exposure +14 days | Shipped version/commit belong to the matching Changelog entry and release receipt. W1 a fresh qualified week can produce a reading after one rejected sentence; W2 existing Sunday block and seven-day evidence/repetition gate, with retirement and abstention preserved. User reported November 22 silence: retired `soon-pullback` plus an extra week from a prior `week-shape` miss. Verify normal installed delivery after publication; fictional writer checks do not establish novelty or usefulness. The broader pool/Sunday verdict above stays open. |
| Habit comeback morning line + Rules 35 identity wording (November 26 dev) | Actual exposure +14 days | Backup baseline: 72 habit restarts after 2+ missed days in 90 days (counts only), so it should appear about once a week (5-day cooldown). W1 the owner sees "X checked again after N missed days" and it reads as a fact, not praise; W2 landed vs not-landing votes on kind `habit-return` (two misses retire it). Rules 35: no AI line describes the owner with a trait. |
| [#15E](#15-sub-items) — Gmail email context rebuilt (judge-v1, November 23 dev) | Actual exposure +14 days | **Baseline (desktop audit, November 22):** 20 attempts in 14 days, 19 turned down as not-communication before any search, 0 searches, 0 matches. **Judge from `observationAudit().days`, counts only:** W1 ≥5 matches on real tasks with no action from the owner; W2 ≤1 "not this thread" per 5 matches; W3 the owner names one time it helped and sees no noise on unrelated tasks. If details are often empty or vague, consider one capped body fetch for the chosen thread (design OQ5). If it still does not visibly help after two weeks, reconsider rather than patch. Bugs 091/105/117 retire with the old pipeline once W1 holds. Also check on the phone: tapping ↩ opens the card; whether Open in Gmail reaches Extra (OQ2). |
| [#15E](#15-sub-items) — enrichment arrow arrival | **Closed 2026-12-30: keep** | The owner: "it's working better". Earlier: no exposure on November 1. Wake repair verified October 22 (BUG-116). Still judge W1 useful arrival versus distraction; W2 one flash for fresh context, quiet cached hover. No quality verdict yet. |
| Connections sign-in attention | **Closed 2026-12-30: keep** ("helpful") | W1 find the connection needing repair; W2 only expired Gmail/Dropbox/Calendar and quiet after opening Connections. Judge usefulness if reconnecting waits, not only the repair working. |
| [#15E](#15-sub-items) — booking email context | Judged with the ready card on 2027-01-11 | **November 1:** no exposure yet — Trello and Gmail context not encountered. W1 a relevant earlier confirmation can help rebook; W2 bounded task-grounded context without an automatic reply. Review wrong cards and useful cards withheld; BUG-117 verification remains separate. |
| [#15A](#15-sub-items) — daily nudge quality / thinking | **Closed 2026-11-19** | Met from the owner's backup (counts only): landed rose from 8 of 12 (Oct 19–31) to 15 of 18 (Nov 1–18). Ongoing quality is tracked by the one-sentence row (due 2026-12-02). |
| Daily nudge delivery — BUG-118 | **Closed 2026-11-19** | Delivery met (31/31 days in backup) and the owner confirmed strip/About agreement; BUG-118 and merged BUG-120 archived. |
| [#15B](#15-sub-items) — HOW DAYS FELT | With the Memory check, around 2027-01-26 | **2026-12-30:** the owner had not looked for a while, and may now that Memory is reorganised. **Personal style deferred to post-v3 (November 1).** Continue accumulating reaction signal (landed/hard to follow/wording concerns) for post-v3 design. W1 recognizable relationship; W2 qualified comparison or silence fenced to current evidence. Usefulness verdict remains open; style design intentionally parked. |
| [#15A](#15-sub-items) — nudge length recovery | **Closed 2026-11-19** | Met: all 31 morning lines Oct 19–Nov 18 are ≤30 words (15 in the 26–30 band), none withheld for length; the useful line survives. |
| Triage touch countdown | **Closed 2026-12-30: keep** (enough time to read) | **Re-observing.** W1 enough time to read; W2 hold only during the active countdown, resume on release/cancel. Physical-phone naturalness/scrolling/choice check is still owed. |
| Memory → PATTERNS | **Closed 2026-12-28: iterate** (Memory rethink) | **Re-observing.** W1 corrected useful timing/outcome comparisons without HOW YOU WORK echo; W2 bounded list/qualified evidence. Judge valued lines and continued suppression of AI restatements. |
| Calendar-supported daily writer | 2026-10-28 target — exposure unconfirmed; folds into the rebuild | The rebuild uses `readLoad` busy hours as a fact and keeps `writerTextIsBounded` until Calendar facts move into the code check. W1 supported same-task continuity contrast; W2 rare explicit evidence without forced content or title import. Confirm deployed build and actual eligible use; no exposure means no verdict. |
| Memory → KNOWN | **Closed 2026-12-28: iterate** (Memory rethink) | **Iterate October 18, v2.97.4 implemented.** W1 helps choose a return; W2 focus-backed returns lead, intentional waits inspectable. Judge whether it earns a visit without readiness inference or task reordering. |
| [#15A](#15-sub-items) — ordinary feedback (published v2.98.1 foundation) | **Closed 2026-11-18** | Checkpoint met from the owner's own votes (production backup, counts only): 31 morning lines Oct 19–Nov 18, 28 voted, 22 landed / 6 not really; reasons `already_knew` 4, `wrong_moment` 1, `not_true` 1. The landed/missed steering stays as is. |
| [#15A](#15-sub-items) — one-sentence morning line (v3.11.5) | **Superseded 2026-12-18** | Overtaken by the Dec 10 pipeline (every voted note after it missed) and the v3.23.6 30-word restore; quality is now judged by the recovery checkpoint (v3.23.5–6 + v3.23.9) and the rebuild's test mornings. Original row: prompt asks for one sentence (a second only if it adds) and, when naming a task, for what reading it would not tell. Compare the two weeks after release with Oct 19–Nov 18: one-sentence share (was 22/28 voted), landed rate (22/28), `already_knew` share of misses (4/6). Revert if landed falls or `already_knew`/`hard to follow` rise. Read counts only from the backup, never line text. |
| [#15B](#15-sub-items) — feeling feedback (v2.98.0) | 2026-11-08 | W1 a vote can withhold an unhelpful unchanged insight and preserve valid useful wording. W2 existing sentence/reaction patterns, explained first vote, review inline within HOW DAYS FELT block; no new panel/count or cross-surface sensitive input. Local checks are not a keep verdict; verify installed behavior and usefulness after release. |
| #15E natural lookup eligibility — November 19 iteration | Actual deployment +14 days | W1 specific checking/shopping wording reaches the right source and produces useful context; W2 routine tasks and rejected/ambiguous email remain quiet. Typed-entry/Focus fixture checks and old-code failure controls are technical proof; confirm the installed candidate and judge normal-use offers separately. |
| #15E Gmail next-result feedback (published v2.104.0) | 2026-11-11 provisional; confirm deployment/exposure | W1 a rejection changes the next same-task selection and an explicit wording concern reaches the next requested draft. W2 optional native controls inside the existing Gmail block, no automatic call/survey/panel. Judge real relevance/clarity rather than changed sentences; set the date from actual release. |
| #15C optional wording loop — v2.105.0, dev/master publication October 28 | November 11 (release +14 days) | W1 optional feedback addresses a concrete clarity/formality concern on the next eligible same-surface reading. W2 existing signal-gated sentence/reaction shell; no extra call or mandatory vote. Observe whether writing improves; no automatic keep verdict, WEEK/New week or inferred personal style. |
| [#15E](#15-sub-items) — wording / requested alternative (shipped v2.103.0) | 2026-11-11 — release +14 days | W1 future context can follow an explicit wording concern and a rejected card has a deliberate recovery path. W2 optional controls inside the existing card; fixed local bounds; no request on rating and one explicit alternative per visit. Actual fictional writing verdict iterate. Judge normal next-card/recovery usefulness and revise/remove if it does not earn its place. Release requested October 28; keep/iterate/remove remains open. |

### Exposure-dependent follow-ups

These already-shipped mechanisms still need a confirmed release/exposure date or natural use. Do not describe them as unbuilt/local prototypes, assign a new date without evidence, or manufacture exposure.

| Surface | Due / trigger | Current status / next judgment |
|---|---|---|
| Life Exploration session / native Memory / connected data (v3.2.0; layout restoration local v3.2.1) | Actual deployment +14 days; dev publication approved November 4 | W1 return to a meaningful question and optionally carry learning into a daily action. W2 one explicit conversation, optional Notes/context/action, lazy loading and no automatic exploration generation or personal import. Judge whether returning is easy and worthwhile and maintenance stays light. Session, native landing and bounded TODAY context approved for integration November 4; judge their everyday usefulness separately from technical passes. Live/account/writing usefulness unverified. November 4 feedback: restore approved conversation-first layout; checkpoints evolve in parallel outside TODAY, with no import dependency. W1 one clear next reply; W2 administration removed from conversation, optional inspection on demand. v3.2.1 dev publication approved November 4, verified with the corrected exploration suite,61 other regression suites and five performance runs; W3 stays deployment +14 days.  **November 6 iterate (the owner):** used Explore but purpose/progression remains confusing; plausible understanding, unresolved questions and optional action have not been experienced. No active source change was made. [Journey review](../docs/exploration-journey-review.md) confirms automatic freshness/task-graduation invalidation and missing cumulative/action continuity. BUG-145’s local source-window/notice repair is narrower. Implementation requested November 6. First deliverable: [existing-component journey prototype](../output/life-exploration/continuity/index.html), eleven scripted states, five-width layout/axe and interaction checks passing (`.context/explore-continuity/verification.json`); no live AI/Dropbox/privacy proof or runtime implementation claimed. Claude critique was attempted but its configured account hit the monthly spend limit. The owner rejected the additional-request architecture November 6. The approved [single-request plan](../docs/exploration-continuity-plan.md) is implemented locally in v3.5.0: one accepted reply/summary result, cumulative understanding within existing limits, semantic metadata handling and retained optional steps. Native journal schema3 reads1/2 and upgrades on deliberate writes; general backup remains5.5. Final fresh verification:13 first-attempt passes, zero failures/flakes/timeouts,37.9s, unchanged inputs (`.context/fresh-eifc2b/receipt.json`). Preserve the earlier misclassified timeout receipt; BUG-148 fixes its runner/fixture cause. Live writing comparison remains unavailable without an approved workspace key; transport checks do not establish usefulness. Dev publication authorized November6; full hosted/performance release proof and normal-use acceptance remain pending. No independent personal-note survival after genuine source withdrawal is promised; privacy fences remain. The earlier prototype’s independent-note behavior is superseded; it is not the current implementation contract. This is the existing Explore queue, not a new epic. |
| About → Today accepted-reading retention (v2.106.2, BUG-139) | November 1 deployment confirmed; +14 days = November 15 | W1 revisit the accepted daily reading and vote after task progress. W2 existing Today block, dated cache and feedback controls; no extra call, prompt or new UI. Judge normal availability in real installed use; broader writing usefulness remains #15A. |
| #15B optional wording feedback (published v2.100.0; approved October 27) | 14 days after actual release | **November 1 checkpoint:** one insight seen total, same wording as before AI work, voted "hard to follow." Second generation not yet observed — wording concern effect unverified. Low reflection data density likely limiting eligibility. Resume when a second qualifying insight appears. |
| #15E exact-card control (published v2.99.1) | 14 days after actual release | W1 remove unhelpful context and resume the task; W2 existing card/action row, optional local hide/Undo with no survey or extra call. Technical correctness is separate from relevance/style learning. |
| #15F post-add recovery (published v2.99.1, BUG-129) | 14 days after actual release | **November 18:** offers were being shown under the add bar (BUG-173), so this could not be judged; re-judge with the visibility repair row below. W1 useful capture-time help survives a brief outage; W2 latest unchanged capture only, two-minute window and one retry with existing frequency/viewport limits. Verify actual delivery/usefulness after release; no automatic old-task review. |
| #15F post-add suggestions — visibility repair (v3.11.6) | **Closed 2026-12-28: iterate** (0 of 8 used) | The owner never saw suggestions; 29 of 50 records were "ignored" because a row under the add bar counted as seen, which throttled every reason to one in four. Old ignores no longer count; offers now appear above the bar. Judge with visible offers: applied / dismissed / ignored per reason. The split reason still carries 10 real dismissals from September. |
| #15C Sunday fallback integration (published v2.99.1, BUG-126) | 14 days after actual release | W1 a reading respects rejected kinds and accurately describes supported actions; W2 existing Sunday component, one qualified reading or silence, no extra call/controls. Technical checks do not establish usefulness; the older pool iterate verdict stays open. |
| DreamBank M2 recurrence | next natural dream accumulation | **Extended.** M1 and dream sheet are kept/archived; M2 lacks enough exposure. Judge recognition versus a word count before M3. |
| Nudge readout / gentle default upgrade | once phone-first delivery is understood | **Temporary diagnostic.** Use the content-free Today readout to resolve the actual device path; then remove readout/`display` events. Judge the one bounded untouched-default upgrade separately. |
| Focus minutes / done count | Reopened November28 (BUG-176); dev publication requested, installed verification open | The owner reports Friday November27 focus minutes disappeared after being visible. Prior November20 loss and estimated1–2h remain history, not a recoverable total. Local regressions expose unbanked remote past-day counters, date-pair adoption for smaller/equal today totals, manual Restore banking/stamping and stale shared-history repair. Preserve same-day maximum, local-midnight focus, schema5.5 and the existing queue. Lifecycle probes use fictional shared Dropbox and both device orders. Exact installed cause, data recovery and installed acceptance remain unverified. The separate done-count follow-up stays on hold. |
| Connections privacy reassurance | next genuine setup exposure | **Extended since October 5.** Existing credentials may bypass it; judge only when a real setup exposes the reassurance. |

## Decisions & Boundaries

### Open decisions

| Decision | Status | Notes |
|---|---|---|
| **Life Exploration and Memory landing** | v3.1.0 on dev; native landing and TODAY-data integration approved for v3.2.0 November 4 | [Integration contract](../docs/exploration-integration.md): explicit Dropbox creation/import, one canonical Markdown journal, durable raw observations before AI, corrections/source choices, optional experiments/tasks and linked entrances. User approved the revised session. [Claude’s Memory landing study](../output/memory-landing/index.html) remains fictional design history; its hierarchy is integrated with native records. [Connected-data contract](../docs/exploration-data-integration.md) preserves source consent, live provenance, clear/retention and schema compatibility. No personal checkpoint imported by agent tools. Final local verification passes62 suites with zero failures/flakes and all five performance runs at unchanged limits; live/account/usefulness verdicts remain distinct; existing roadmap gates/order stay. |
| **Explore clarity integration** | Local v3.3.0; production integration requested November 4 | The approved [Claude-reviewed comparison](../output/life-exploration/clarity/index.html) now informs native experience-first Send, conversation, living note and focused secondary views. ✦︎ Explore label, visible capture and readable Memory rows; preload code/styles without personal reads. Journal/consent/source safety retained. W1 easier return to an unresolved question; W2 remove repeated labels and administrative work, keep source inspection deliberate. W3 due actual deployment +14 days. Personal checkpoints stay private; installed skill is not an automatic app capability. Dev/master publication authorized November 5; exact-commit hosted release proof and live usefulness remain separate. |
| **First-run / onboarding** | Open — needs a decision before building | A new user sees an empty list, a poem, and no explanation. Triage is invisible until 8pm. SOON/PAST are hidden until populated. The separate onboarding video does not resolve in-app orientation. **The question:** is this deliberate (philosophy: fastest path to add, calm over instruction) or unbuilt? If deliberate, record it here and close. If not, define the minimum orientation surface — the decision shapes every future AI surface and feature introduction. Do not build onboarding before the decision is written down. |

---

### Not implementing

| Decision | Rationale |
|---|---|
| Full-contrast completed tasks | Rows recede to 25% opacity. WCAG 1.4.3/1.4.11 accepted exceptions; semantics intact. |
| Visible pointer reorder controls | Drag-only; Option+Arrow for keyboards. WCAG 2.2 criterion 2.5.7 accepted exception. |
| Weather-aware nudges | **Rejected 2026-08-17.** Adds external-data dependency + new privacy boundary with no demonstrated need. Do not re-propose. |
| Truncating task text | **Rejected 2026-08-01.** Task text is primary content. Wrapping is correct; do not re-propose clamping. |
| Additional keyboard shortcuts (desktop) | Existing row/focus/capture shortcuts remain; add more only for a demonstrated workflow gap. |
| Widget / Home Screen | Needs WidgetKit / native Android — not reachable from a PWA. |
| Quick capture (without opening app) | No good cross-platform path. iOS has no PWA share target; Siri needs a native app. |
| Microsoft Notes integration | No clear user need. |
| Momentum integration | No public API; ICS is inbound-only. |
| Calendar integration as agenda | Timing context is input only; no agenda or event list. TODAY is not a planner. |
| Adaptive triage time | **Decided 2026-09-18.** 8pm is the fixed triage gate — no user-configurable time, no adaptive scheduling. The 8pm rhythm works as a day-closing ritual. Do not re-propose. |
| Email → task (label an email "TODAY") | **Parked 2026-11-22.** None of the owner's existing email actions mean "this is a task", and a new gesture would likely lapse like snooze did. Reopen if the owner finds himself regularly copying actions from Extra into TODAY by hand. |
| Personal background profile | **Closed 2026-11-22.** No moment where a stored fact about the owner would have helped; per-task email context delivers the contextual value without a lasting record. Reopen only for a concrete recurring miss. |
| Agent-help ↩ indicator on phones | **Noted 2026-11-22.** `.agent-indicator` is hover-only like the old Gmail arrow, so phones never show it. Same fix pattern as the judge-v1 Gmail button if the owner wants it. |
| Slack / stream extraction | Wrong trust model; renders others' demands into the calm list. Gmail enrichment (v2.75.1) is readonly and distinct. |
| Todoist integration | **Rejected 2026-08-21.** No demonstrated need for a second task-integration lane. Do not re-propose. |
| Push notifications | **Rejected 2026-08-21.** No demonstrated need. Needs server infra with no validated payoff. Do not re-propose. |
| In-app analytics / session replay | **Rejected 2026-08-11.** TODAY promises no observation. A tracker can expose OAuth tokens. Separate public landing surface only. |

### Rejected approaches

| Area | Rejected | Reason |
|------|----------|--------|
| Quick capture | iOS Share Sheet / Shortcuts | No PWA share-target support on iOS. |
| Quick capture | Web share target | Android-only, inconsistent. |
| Sync | Real-time WebSocket | Overkill for single-user; polling is simpler. |
| Sync | Conflict-resolution UI | Union merge + timestamps handles 99% of cases. |
| Sound | Web Audio with `.then()` | Lag after inactivity; play immediately instead. |
| Idle creatures | Complex AI behaviours | Simple random movement is charming enough. |
| Habits | Streak penalties | Anxiety-inducing; acknowledge, don't punish. |

---

*Completed build/study/release records and superseded handoffs are archived; current runtime contracts live in the architecture/design files. Product priorities and unaccepted verdicts above are unchanged.*


## Verification reminders carried from Rules

Defect IDs and technical status are owned by [Bugs](Bugs.md); their old versioned narratives remain in [the preserved context](archive/Structure.md#operating-context-snapshot-2026-11-05). Passing CI does not close live account, installed performance or writing/usefulness checks. Existing #15 and roadmap gates above remain authoritative.

The following uncoded reminders were retained verbatim during the cleanup; none was marked complete:

- **v2.64.23 ⏳** — verify appMemory convergence across two devices after a few 7s sync cycles: `today_memory.semantic.length` and newly confirmed inferences should match without manual Restore Backup.
- **v2.64.22 ⏳** — verify overnight sync hardening: streak does not re-inflate from yesterday, newest check/uncheck wins, and Trello configuration reaches the second device.
- **v2.62.1 ⏳** — verify: `appMemory.patterns.triageUndos` increments on triage undo; `soonPulls` increments on pull-from-soon; `reviveReasons` populated on revive; letting the undo toast expire records letgoReasons.
- **v2.62.0 ⏳** — verify: triage → completion screen → list is already clean behind overlay → Undo button visible → tap Undo → state fully restored → triage bar reappears. Also: wait 3s without tapping Undo → overlay closes → list stays clean.
- **Meeting attribution accuracy — ask the owner:** after a few real meetings, ask "how's meeting attribution doing?" and read `appMemory.meetingAttribution` (`mineKept/mineShown` precision, `othersSelected/othersShown` recall).
- **Noticed 7-signal expansion (v2.38.0)** — if it still reads as noise, ask whether Noticed needs a different shape.
