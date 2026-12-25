# Morning line rebuild

Approved by the owner on 2026-12-18. It is based on a research report on how AI products write proactive briefs and choose a voice, and it was revised after an independent code review. Nothing is built yet. The work queue lives in [Backlog → 15A rebuild](../memory/Backlog.md#15a-morning-line-rebuild).

**History.** The 5 December nudge graph experiment had the same skeleton: separate sources, a chooser, a voice, one line. It never fully landed, because the morning line never worked well enough to finish it. Pieces of it shipped: grounding in recorded work (v3.18.9), task clashes (v3.18.10), and gathering every source before choosing once (v3.19.0). The facts it gathered still came from the visible list, the voice stayed inside a rule-heavy prompt, and it was only ever tested on fictional mornings. This plan changes those three things.

## The problem in two lines

1. **"Already knew"**: the line can only use facts that are already on screen, so better wording can't fix it.
2. **Dry voices**: the writer prompts are rule-heavy, the voice is one sentence added at the end, and several kinds of fact use fixed sentences that every voice shares.

## What already exists

**Since v3.23.9 (2026-12-21 recovery)** the daily morning goes back to **direct writing**: one writer reads the whole morning context, recent votes guide the next line, and the qualified-pattern (pool) path stays. Choose-then-write is still there for Compare voices, which picks the fact once and shares it across voices (`sharedChoice`). Sunday keeps a recorded recap visible when no reflection is ready. That recovery is the **baseline** the rebuild must beat on the test mornings.

So this is not a new pipeline from scratch. The rebuild changes three things:

1. **What gets gathered:** facts that aren't on screen, each marked on screen or not.
2. **The writer prompts:** one short prompt per voice with example pairs, writing 3–4 drafts. This replaces the voice suffix and the shared template sentences.
3. **The wording regexes:** a code check that names, dates and numbers match the chosen fact.

Whether the daily path chooses first (as Compare does) or keeps direct writing is decided by the test mornings, not in advance: both run old vs new in the eval runner.

Also new: the chooser may answer "nothing", which leads to an honest fallback line.

## What the code review changed

| The first draft assumed | What the code actually has | Change |
|---|---|---|
| Calendar events (with titles) are available to the morning line | Events are kept in memory only, as start/end times with no titles. They are thrown away after 5 minutes. The morning line reads Calendar only for one task pattern, with an 800 ms limit. | Use `readLoad` (now in `assets/habit-task-policy.js`), which already computes busy hours and carry-over against the 14-day history. Drop "event matches task". |
| Trello card "untouched since moved to Doing" | The app only fetches name, due date, list, URL and labels. There are no move dates and no activity. | Use `today_trello_firstseen` and `lastactive` instead: "first seen 12 days ago, no focus since". |
| Soon items have dates | They don't. They have the date they moved to Soon, whether they returned from Past, and focus sessions, and these already go to the model. | Drop "Soon date arrives this week". |
| Past mornings can be rebuilt from the Dropbox backup | The backup is one file, overwritten on every save, with no past versions. | Build test mornings from the owner's real task lists (the owner's idea, see Phase 0) and capture real snapshots from now on. |
| Up to 4 calls is only a little slower | The AI line can replace the plain line only within 20 s of opening (`_NUDGE_SWAP_WINDOW_MS`). Today's path is already up to 3 calls (choose, write, shorten retry). | Live path: choose + one voice call returning drafts, with **no shorten retry** (pick a draft under 30 words) and **thinking off for the voice call**. The restating judge runs in the eval runner only. |
| Compare voices is a fair old-vs-new test | Compare voices runs without Trello and Calendar | The comparison must use the full morning inputs |

## Phases (new order)

Everything lands on dev behind the flag `nudge_pipeline_v2`. The current line keeps working until Phase 6.

### Phase 0: test bench (nothing visible changes)

- **0a. Snapshot capture, starting now.** Each morning, save that day's inputs on the device: what was on screen, which tasks and cards went to the model, the busy hours from `readLoad`, the line and the later vote. It never goes into the repo. Let it collect for 1–2 weeks in parallel with the other work.
- **0b. Test mornings from the owner's own tasks.** Build 30–40 mornings from the owner's real task lists in their Dropbox backup:
  - today's list, Soon, Past, the done history, focus counts, Trello first-seen dates, and the daily history (`tasksDone`, `dayStartCount`);
  - the voted lines with their reasons, used as known failures.

  They are read locally only: never committed, never sent anywhere except the Claude login. Fictional mornings only fill gaps real days don't cover, such as an empty day, everything overdue or no history. One limit: past Calendar and Trello wording are not in the backup, so those parts are approximate.
- **0c. Eval runner (extends what exists).** The bench already exists: `scripts/nudge-chooser-trial.mjs` runs two builds of the real app side by side through the Claude login, and `scripts/writing-evaluator.mjs` flags unsupported claims. What it lacks: its 10 mornings are fictional, nothing is scored, and each morning runs once. Phase 0 adds real test mornings, automatic scores per vote reason, and repeated runs. Its "fictional data only" header changes to match the owner's approval, and real mornings stay in a folder outside the repo. It runs the old and new versions on every test morning, 3 samples each. It prints pass rates for: true, restates the screen, which voice wrote it, and under 30 words.
- **Gate:** the runner scores the current pipeline badly on "restates the screen" for the mornings voted "already knew". If it doesn't, fix the checks first.

**Phase 0 as built (2026-12-20/21, shipped to dev 2026-12-21)**

- **0a, snapshot capture.** Off by default; a switch in Memory → Kept apart → Morning snapshots turns it on for that device, on any host. Each morning's inputs, the model requests and replies, the line shown, `readLoad` and the later vote are kept for 30 mornings (400 KiB) and copied to `/Morning Snapshots/` in the person's own Dropbox, apart from the backup. Fields, caps and clearing: [Data.md](../memory/architecture/Data.md#morning-snapshot-keys-morning-line-rebuild-phase-0a). It collects the owner's everyday mornings only once it is on master and switched on.
- **0b, test mornings.** `node scripts/morning-bench-extract.mjs` reads the owner's backup locally and writes a replay set to `~/.today-bench/mornings`, never into the repo. Captured mornings are read from the Morning Snapshots folder beside the backup (`--snapshots=` overrides it). The 20 Dec run produced 35 mornings: 8 historical reconstructions, 23 variants built from real lists, and 4 fictional gaps. Only 8 of the 76 voted lines have enough list evidence to replay, because the backup overwrites itself.
- **0c, runner.** `node scripts/nudge-chooser-trial.mjs --bench` compares `origin/dev` with the checkout, running each morning 3 times for each voice through the Claude login. Reports go to `~/.today-bench/reports`. `--mock` runs offline, and `--jobs=N` sets how many mornings run at once. The full 35-morning live score has not run yet: the 21 Dec pilot hit login and connection timeouts.
- **Gate status.** `--score-voted` judges old voted lines for restating the screen. Only 7 of the 19 "already knew" votes have enough reconstructed screen to judge, and 3 of them were restatements. That is too few to clear the gate. It waits for voted mornings captured with their real screen.

### Phase 1: voice step (moved earlier, because it doesn't need new facts)

- **One short prompt per voice**, written in that voice:
  - Buddie: a friend noticing, not a coach.
  - Butler: personal, anticipatory, has already looked at tomorrow.
  - Wizard: a soft sage who notices patterns across days.
- Each prompt has a character sheet giving each trait with its reason, plus 3–4 example pairs (neutral fact in, voiced line out). They rotate from a pool of 10–20 per voice and never share facts with the day's input.
- **One call writes 3–4 drafts**, with thinking off. Hard rules: at most 30 words, and name only what was given.
- **Removed:** the voice suffix and the fixed template sentences for typed facts.
- **Gate:** a blind test where a judge guesses the voice. Results near a 1-in-3 guess mean the voices still sound alike. "Not true" must not get worse.

**Phase 1 as built (2026-12-24).** The owner judged sample lines by ear over several rounds outside the app, then approved shipping to dev without the `nudge_pipeline_v2` flag. What the rounds taught:

- Character adjectives alone converge on one bland line; hand-written example lines carry the voice.
- Examples shaped "fact. Then joke." teach that shape. The voice has to be there from the first word, with the fact inside it.
- Every added detail needs a reason the reader gets at once. The joke comes from the thing itself, never from costume.
- A stronger model did more than a second editing call, in one request instead of two.
- Direct writing stays: the writer still reads the whole morning and picks its own subject.

Ten of the owner's mornings, one sample per voice, on the everyday path (`--bench --list`): judged true 48% → 80%, voice matched blind 41% → 93%, restates the screen 28% → 25%, AI line shown 29/30 → 30/30. The truth judge also counts some jokes as claims. The plain line was seen first more often (27% → 73%, through the slower test login), then replaced. Restating is unchanged, so Phase 2 is still needed.

### Phase 2: facts not on screen (stored data only)

| Kind | Example | Data |
|---|---|---|
| Load against the usual | More carried over than the 14-day typical, and 5 busy hours | `readLoad`, `dayStartCount` history |
| Done pattern | More finished yesterday than a usual weekday | daily history `tasksDone` |
| Open loop | A focus session on a task that is still open, no session since | `focusSessions`, `lastActive` (exists; now marked on screen or not) |
| Card going quiet | Trello card first seen 12 days ago, never focused | `today_trello_firstseen`, `lastactive` |
| Bounced | Back from Past, or 9 days in Soon after 2 focus sessions | `returnedFrom`, `zoneChangedAt` (exists) |

- Every fact carries `onScreen` and `saidRecently`.
- Calendar event titles in the morning line would be new data capture and a privacy decision. See decision 4.
- **Gate:** on the test mornings, most mornings have at least one fact that isn't on screen. If not, we know the data is the limit before going further.

**Phase 2 as built (2026-12-24).** 21 of 26 mornings (29 Nov–24 Dec) had at least one fact off the screen, 16 had two kinds. The owner's votes corrected the first plan: lines naming a listed task missed, lines telling something the list did not show landed, and a waiting task wears out fast, so it became the occasional subject. The owner read a 14-morning diary before anything was built and liked the lines linking yesterday to today. Ten mornings through the app (`--bench --list`): restates the screen 23% → 7%, judged true 57% → 77%. The writer picks its subject in the same request, which covers most of Phase 3.

### Phase 3: the chooser upgrade

- It returns `{factIds, whyItMattersToday}` or `nothing`.
- It sees a short list of the fact types voted "already knew", visible and clearable in the Memory panel.
- **Gate:** chosen facts are mostly not on screen, and "not true" does not get worse.

### Phase 4: code check replaces the wording regexes

- Every name, date, time and count in a draft must match the chosen fact.
- **Removed:** `wordingAllows`, `listedAllows`, `broadAllows`, `alternateAllows` and `_observationTextIsGrounded`. The Calendar check `writerTextIsBounded` stays until Calendar facts move into the new check.
- **Kept:** the stale-list checks, the vote fingerprint (`observationChoice`) and the pool path's saved wording.
- **Gate:** zero "not true" on the test mornings, and no previously passing morning fails.

### Phase 5: honest fallback

- If the chooser says "nothing", or no draft passes, show the neutral plain line.
- Log the fallback rate.

### Phase 6: the owner compares, then it switches

- **Old vs new on real mornings**, with the full inputs, in Compare voices.
- **One 30–60 minute rating session on the owner's own mornings**, with their context shown. This calibrates the restating judge.
- **Switch the default** when the new version wins. Master only on the owner's word.
- **Missed votes become new test mornings.**

## Not affected

- The Sunday badge and habit cues.
- The 5 s plain line, the 20 s swap, the daily cache, votes, About and day rollover.
- `nudge-evidence.js` loads lazily, so the payload budget barely moves.

## Decisions

1. **Example pairs in the voice step only: approved 2026-12-18.**
2. **Test mornings from the owner's own task lists, read locally: approved 2026-12-18.** No hand-tagging.
3. **Speed: no slower than today: approved 2026-12-18.** Two calls in a row, no shorten retry, thinking off on the voice call, and the judge only in the eval runner.
4. **Calendar event names in the morning line: approved 2026-12-25.** Today's event names and times may be sent to the model with the morning request. The owner's reasoning: connecting the account is the consent. So it is on once Calendar is connected, the Connect text says so, and a switch turns it off. Guests, notes, locations and meeting links are never sent. This replaces the earlier "no title import" rule for the morning line only. Not built yet.
