# TODAY — Changelog

> Entries older than ~20 application versions → `archive/Changelog-archive.md`

## Bring a dream into Explore (app v3.49.0)

A deliberately selected dream and its AI reading can be previewed as separate sources before including them in an Explore reply. Copy controls keep sharing with another person under the owner's control. Opening does not write or call AI; included material is a separate copy in the existing Dropbox exploration document. A correction clears the old reading and derived symbols, with a choice to ask for a new reading. Dream uploads use Dropbox revisions; an updated-client conflict can be compared before choosing a version. Earlier Dropbox-retained versions can be viewed and copied without changing the current file. Older clients can still overwrite later changes, so the editor asks the owner to keep all devices updated; history availability depends on Dropbox. When Claude is selected, dream reading and extraction request Sonnet 5.5; other AI surfaces retain their existing model choices.

## Short links in task context (app v3.48.4)

Render web context URLs as compact links in the card, preserving surrounding text and cached content. Covered by task-enrichment browser regression tests.

## The morning note also comes on a late start (app v3.48.3)

The morning note stopped at 12:00, so a day first opened at 12:21 had none, while Noticed still showed. A day first opened between 12:00 and 17:00 now gets its note for two hours from that opening. Before noon nothing changes, and a day opened in the morning still loses the note at 12:00. `_noteWindow()` in `assets/nudge.js` replaces the separate noon checks.

An opening is a visible page or a hand on it, never a hidden app that syncs, and one before 5:00 counts as the evening before. Yesterday's review is kept until that first opening. The note's line carries `openedMin` (the earliest wins in the merge), so a second device opened after lunch does not repeat the morning's note. The writer is told it is the afternoon, and "this morning" in a fixed line becomes "today".

## The Focus chime is easier to hear (app v3.48.2)

`playChime` was the quietest sound in the app (peak gain 0.17, against 0.20 to 0.26 for start and checks), though it is the one heard while looking elsewhere. Its four notes are about 5 dB louder (0.30, 0.27, 0.27, 0.22), same pitches and timing.

## An assistant cannot overwrite a note it has not read, tick a habit through its daily task, or mistake a quiet list for a broken one (app v3.48.1)

Three gaps the assistant found by reading the code. **Notes:** the list shows each note with a code that changes with every edit; replacing or removing a note needs the current code (`note: #id ~code -> words`), otherwise it is refused with the reason and the words stay. Before, a later file won even when written without seeing the person's edit. **Habits:** a habit's daily task is marked read-only and every command on it is refused, because finishing it ticked the habit while the instructions said habits cannot be changed. **Freshness:** the list's first line now has `checked` and `last changed`, and it is written at least once a day TODAY is open. Tests: `assistant-inbox-test`.

## The README matches the app again (engineering, app v3.48.0 unchanged)

Added the assistant folder and its setup, task notes, voice notes, the star, Memory's three sections, Google Calendar and web lookups. Corrected the self-hosting steps: the Dropbox App key is a constant in `index.html` (there is no field for it), the Trello key is in `assets/trello.js`, Connections opens from Memory. Also the poem and function counts, fonts, the Calendar variables, where snapshots and dreams are found, and Focus as computer-only.

## An assistant can keep a note with a task, names it by a code, and reads what became of each change (app v3.48.0)

Three additions to the Assistant folder ([Sync](architecture/Sync.md#assistant-folder)), asked for after two days of real use. **Codes:** each task in `today-list.txt` starts with a short code (`_taskCode`, from the task ID, the same on every device); `done: #k3f9x` picks one of two tasks with the same name and survives a rename. **Results:** the list ends with "Latest changes", one line per file: applied, nothing changed, not applied and why, undone by the person; devices keep each other's lines. The list is written right after a change instead of after the next backup, and the inbox is looked at every 12 seconds instead of 30; 50 files a day instead of 20. **Notes:** `note: #id -> words` keeps one note (1000 characters) with a task in `note`/`noteAt`, newest wins; it shows in Focus and in the phone's card (`assets/task-note.js`, loaded with the first note opened) behind the same star, where the person can edit or remove it, and the list carries it back. Notes go to no AI feature. Tests: `assistant-inbox-test` (codes, results, a note both ways on two devices, reading and editing on phone and computer), `sync-merge-unit-test`.

## Undo stays in one place beside its message (BUG-228) (app v3.47.5)

The docked-panel `flex-wrap` on `.undo-main` is gone: the message shrinks and takes the lines it needs (`text-wrap: balance`, so no single word is left alone), long unbroken names break, and the buttons keep their place. The last button's label now meets the edge the reasons row uses. The box has one width and Undo sits on the message's last line, so a longer name no longer moves the button. Applies to removed tasks and archived habits too. Fixes BUG-228.

## Phone tests wait for the app after touch reloads the page (engineering, app v3.47.4 unchanged)

Dev CI for v3.47.4 failed in `task-actions-test`: Puppeteer reloads the page when `setViewport` turns touch on, and the test used `Today.use('connections')` before the app was back. Reproduced locally with a slowed page. It and `sidebar-test`, which had the same gap, now wait for the app after the switch. The app itself was not affected.

## Buttons no longer stay lit after a tap on a phone (BUG-227) (app v3.47.4)

66 `:hover` rules in `index.html`, `poem.html` and six feature stylesheets now sit inside `@media (hover: hover)`; shared `:focus-visible` and `:active` looks moved to their own rules, so keyboard focus and presses look as before. Design lint fails any `:hover` rule outside `(hover: hover)` or `(pointer: fine)`, with a probe in `design-lint-css-test`. The touch test also taps the three top buttons. "See more" in This week takes its base style from a class; ceilings fall to 141 #id rules and 16 repeated bodies. Fixes BUG-227.

## Checkboxes no longer stay lit after a tap on a phone (BUG-226) (app v3.47.3)

`.task-check:hover` and `.habit-check:hover` had no `hover: hover` guard. A phone keeps the last tapped element in `:hover`, so the green border and tint stayed until the next tap elsewhere; while checked, the fill hid it. Guarded, with the rows of the recording sheet. Fixes BUG-226.

## Backlog after the overdue checks and two parked ideas (engineering, app v3.47.2 unchanged)

Four checks from October answered by the owner; ideas for old tasks in Soon and for tidying a task are parked, not built.

## A dream kept without a reading can get one later, from Memory (app v3.47.2)

Opened in Memory, such a dream said "no reading was kept" for good. It now has "ask for one". The reading goes into the newest copy of its Dropbox file; every other line of the file, older notes included, stays as it was (`withReading`), and a dream deleted meanwhile is not written back. A reading that is still being tried says so.

## Add tasks keeps the sheet while audio is unread; a dream's reading can be asked for again (app v3.47.1)

Add tasks closed the review and with it the unread audio of v3.47.0. The picked tasks are now added once and the sheet stays with the rest; Discard still ends it. A dream's reading asks twice more when the AI answers 5xx, says so while it waits a minute, and after giving up offers Try again (`dreambank.readAgain`) while the sheet is open.

## A busy AI no longer costs you part of a recording (BUG-225) (app v3.47.0)

A chunk was tried twice in a row and dropped. It is now tried again after 1, 5 and 15 seconds, then kept in memory: earlier pieces are read when listening ends, and the review sheet says how much is missing with "Try again". A used-up quota or refused key is not retried but kept too. Closing the sheet still ends the audio. Redraws keep the tasks you tapped. Voice notes ask twice more when the AI answers 5xx. Fixes BUG-225.

## The error dot is small and sits in the header line (BUG-224) (app v3.47.0)

`background` came after `background-clip`, which reset it, so the 24px tap area was painted. The dot is an 8px element inside the button, before the done count on every screen; its log opens under that line. Fixes BUG-224.

## Best time in Memory shows a typical day for each day of the week (app v3.46.2)

Reads the hours kept for 90 days. Uses the middle day, counts empty days as none, leaves out today, and marks no bar. In 11 weeks of real use the average crowned Sunday because of two big days; the typical Sunday was ordinary. Hidden until each weekday has four days.

## Memory says what happens to tasks you move from Soon to Today; no more fullest day (BUG-223) (app v3.46.1)

The fullest weekday rested on four or five days of each kind, so one busy day decided it; its record is gone from Explore too. Let go gains the Soon line. Its chart called `soon_pull` "To Soon", but that event is a task moved from Soon to Today: now "From Soon". Fixes BUG-223.

## Many seasons change their picture partway through (app v3.46.0)

**Added** `later` in `season-data.js`: a second picture (`NNb-wide.webp`, `NNb-tall.webp`) with its own deep colour, optional fade and credit. `seasonOn()` returns it from the season's fourth day, counting a solar term's day; note, poem and name stay. `seasons.js` `datesOf()` now compares season instead of picture, so the note still gives the whole season's dates. `poem.js` mirrors the rule for chat previews, with 39 new files in `assets/share/`. Offline storage is unchanged: the picture in view and the next.

Sources and licences are in `docs/season-pictures.md`. Tests: `seasons-test.mjs` checks the change of day (after a term, in a leap February, in the south, and for a season without a second picture), the files and previews, agreement between app and shared page on all 366 days, and the splash and About on a later day.

`ci-plan.mjs` knows the `NNb` picture and preview names. `drag-test.mjs` waits up to 3 s for the ghost row to leave instead of a fixed 50 ms past its animation, which a busy machine could miss; a stuck ghost still fails.

## Your patterns in Memory all use the last 30 days; the season's name in Read me is calmer (app v3.45.7)

Best time read 90 days, the fullest day about 30, pace the last 20 tasks and let go 30, each with its own label. All read 30 now, labelled once. Pace comes from the dated outcome log (typed tasks, calendar days, each task once) instead of the undated 20 samples; let-go reasons and have-tos come from the same log. `peakHour` uses 30 days everywhere, so About agrees; equal hours go to the busier part of the day (midnight and 5pm were level).

Season name: 14px medium was too much; it has the card's size and weight, and the note under it is quieter.

## The reconnect test passes the retry its own clock was holding back (app v3.45.6)

`assistant-test` replaces timers. When the first request after reconnecting still failed, the app scheduled its 5-second retry and the test never advanced to it: 2 failures in 3 runs on a busy machine. Reproduced by failing that first request. Found by running all 76 suites three times under load (225 of 228 passed; the third was Chrome taking over 30 seconds to start).

## Explore's button is marked as open while Explore is still loading (BUG-222) (app v3.45.6)

`sidebar.prepare()` opened the frame without updating the header, so the button stayed off until Explore's code arrived. Fixes BUG-222. Found by repeating suites on a busy machine: `accessibility-test` failed 1 time in 5. It now checks the state in the same moment as the click, and waits for panels whose styles load late.

## The release evidence names the test Chrome of the updated tools (engineering, app v3.45.5 unchanged)

Dev CI for v3.45.5 passed every suite, then refused its own evidence: `release-evidence.mjs` still named Chrome 152 while the updated Puppeteer uses 158. Both now match, and `release-evidence-test` compares them, so a future update fails locally first.

## The sound check watches an untouched page; fresh checks find the shared test browser (engineering, app v3.45.5 unchanged)

`sound-test` read the page through Puppeteer, whose code counts as a tap. Chrome 158 can still be preparing the audio output then, and the "tap" started it: one failure on dev CI for v3.45.5. The check now reads without a tap and asserts there was none. In both Chrome versions the untouched page stayed silent in 120 of 120 tries. `workspace-tools` also looks in the shared browser cache that the suites install into.

## TODAY no longer keeps counts of the words in finished tasks (app v3.45.5)

`patterns.taskKeywords` had no reader left, and entries from before the 90-day rule (`_legacy`) never expired: 3,100 of 3,700 words, a third of the backup. Recording and merging are gone, the stored counts are emptied on load, and counts from a device on an older version are not adopted. The key stays as an empty object because older versions write into it.

Test tools: puppeteer-core 25.19.0 and its `ws` and `zod`, which clears four audit warnings. Nothing in the app uses them.

`startup-test` compares which Focus files a page loads, not the number of request events: the updated tool reports a preload and its script separately while the service worker is bypassed. A normal load still fetches each file once.

## Backlog after the first morning votes and the assistant's new rules (engineering, app v3.45.4 unchanged)

Morning votes read (counts only), Memory's rows follow its release, and vague tasks are tried in the assistant's chat before anything is built.

## Backlog after the assistant's first real use (engineering, app v3.45.4 unchanged)

Item 16 is built and used with the real list; what is left is some weeks of use and two later ideas. Memory's redesign is on master.

## The season's name in Read me reads as the heading of its note (app v3.45.4)

The name had the poem's own size and weight. It is now 14px medium like panel headings (`.ht-title`), its dates are quieter, and a name on two lines keeps its distance from the divider.

## Two checks that failed on slow machines are steady (app v3.45.4)

`reflection-feedback-test` opened Memory before its lazily loaded view existed, so Dreams and days stayed folded and a later tap hit nothing (dev CI, v3.45.1 and v3.45.3; reproduced by delaying `memory-view.js`). It now waits for the section. `startup-test` takes the best of three blocking times: 213ms against 200 failed v3.44.1 on a busy runner.

## The season note shows its dates without naming the calendar (app v3.45.3)

Owner: "One of Japan's 72 seasons" read as redundant under the season's name. Terms drop their line too. "Read more" still explains the calendar.

## Due and checklist chips line up with the task name when they wrap (BUG-219) (app v3.45.2)

The gap before the chips was a left margin on the chips, which stayed when they wrapped. It now belongs to the link or star before them. Fixes BUG-219. Test: trello-test measures the gap, the wrapped position, and the same with a star.

## Panels on a phone close with motion instead of vanishing; every number uses full-height digits (BUG-221, BUG-220) (app v3.45.2)

Phone panels: only the contents faded while the opaque sheet stayed, then went in one frame. The sheet now leaves whole over the page it returns to; inline Habits folds up. Fixes BUG-221.

Digits: `font-variant-numeric: lining-nums` on the page, so Syne's low default digits are gone from the done count, versions and the focus timer. Fixes BUG-220.

Feelings in Memory: opening Dreams and days no longer redraws the block (`readingShown`), which could swallow a tap; the feedback test waits for the late wording controls. That race failed dev CI once for v3.45.1. Tests: sidebar-test pauses each panel halfway out at 390px.

## Connections opens in the side panel from Memory, as it does in Explore (BUG-218) (app v3.45.1)

Memory's header carries Explore's plug instead of a footer link; "Memory" leads back to it. Connections is now a sidebar panel of its own (`register('connections')`) and shares `placePanel`/`releasePanel` with Explore, so the old version in the main column is gone. A manual Trello load that fails opens it there too, and closes it only when it is that panel. The side-panel styles moved from `exploration.css` to `connections.css`; the header's button row is shared shell CSS. The attention dot shows on both plugs. Fixes BUG-218.

## Memory is three clear sections instead of a long list (app v3.45.0)

Owner: "Memory is hard to read, scan". `memory-view.js` now draws Your patterns (three About tiles as tabs, each with a small chart and sentences), What TODAY noticed (AI readings with "not me") and Dreams and days (folded). Headings are 16px with content in a box. Pace uses the middle task instead of the average; best time is the peak hour with its busier neighbour.

Off the screen, data kept: returning tasks, open have-tos and Soon waits (still in `records()` for Explore), coverage totals, longest streak, and the Explore question with the document read it caused on every visit (`exploration-entry` preview removed). The morning snapshots switch and its export and clear moved to Connections, state unchanged. Memory's icon is a clock, since the star is Explore's and the AI mark. `.info-stat-val` uses Syne's full-height digits, in About too.

Tests: memory-panel (tiles, arrow keys, empty state, same line open or closed, records without a place on screen, snapshots row at both widths), exploration, visual, design-lint ceilings (id rules 170 to 144).

## Build hours count again, including the time that was skipped (BUG-217) (app v3.44.3)

`release:cut` reads session logs of any length, and time it can't read is left for the next cut. Tests: `release-cut-test`.

## The shared poem page has no big logo on a computer, and saved images carry a shorter credit (app v3.44.2)

The small TODAY at the foot of `poem.html` stays and links to the app. Phones, chat previews and saved images keep the big logo. Three pictures require a credit: the saved image now has one short, fainter line instead of the full one. Test: `seasons-test`.

## The season test tells its browser it has a mouse (engineering, app v3.44.1 unchanged)

CI machines report no mouse, so the shared poem page used its touch path in the desktop check of `seasons-test`. The suite now sets the same desktop input flags as the other suites. Reproduced locally with a browser that reports no hover.

## A computer saves a shared poem as a wide image (app v3.44.1)

`poem.html` draws the saved image in the screen's shape, dims the web address, and on a computer downloads the file instead of opening the system share sheet, where copying pasted two pictures. "Open TODAY" is a small dim logo there and lights up on hover. Test: `seasons-test`.

## The season lives in the Read me card, and a shared poem carries its picture (app v3.44.0)

The day's poem and season share one card in About, every day. It replaces the separate Season block (first days only) and the season line under This week. The share button is always visible and takes one tap; the poem is no longer a click target. `seasons.js` also stores the tall pictures on wide screens for the card.

`poem.html` follows the splash. `scripts/share-cards.mjs` draws 96 JPEG chat previews into `assets/share/`, and the edge function picks one by date. The three pictures that need a credit show it in the note, on the page and in the saved image.

Tests: `seasons-test` (card, note, term day, missing picture, shared page on phone and desktop and without season files, preview for all 366 days), `about-test`, `smoke-test`.

## The new-version card has a breathing green dot (app v3.44.0)

The card lost its star in v3.31.0, when ✦ came to mean AI only, and nothing replaced it. It now carries a 7px accent dot that breathes with `_breathe()` and stays still with reduced motion. The options line up under the sentence. Test: `service-worker-test`.

## ChatGPT can mark tasks done, rename them, and move them between Today and Soon (app v3.43.0)

Second step of the assistant over Dropbox (Backlog 16). New one-line notes: `done:`, `rename: old -> new`, `soon:`, `today:`. A note must match exactly one task by name, otherwise nothing changes and it is set aside. Changes carry the note's own time, so two devices agree and anything the person did later wins. One message with Undo for the whole batch; notes wait during Focus, a drag, a hidden window or another message. TODAY had no rename, so `textAt` and `sync-merge.keepNewestNames` carry a new name across devices, also against a device that still has the old one. Contract: `architecture/Sync.md` § Assistant folder.

**Checks:** `assistant-inbox-test` (six changes on two devices that both see every note, undo on both, a later uncheck, twins, unknown names, habits, Focus), `sync-merge-unit-test`.

## Daily habit tasks may be a full sentence (BUG-216) (app v3.42.2)

`habit-tasks.js` asks for at most 100 characters instead of 70 and accepts up to 160. A longer answer is refused instead of being cut, for fresh tasks and for prepared sets. Tests: `habit-tasks-test`.

## ChatGPT access is a switch among the other assistants, with shorter text (app v3.42.1)

Moved from under Dropbox to under the AI providers, in its own container so a redraw never clears a half-typed key. The row says "Reads your list, adds tasks" in both states, and uses the shared switch instead of a button.

## Backlog after the assistant and Dropbox experiment (app v3.42.0)

Item 16 records the results of 2026-12-29: a scheduled pick and a scheduled note both worked, with the limits found.

## ChatGPT can read the open list and add tasks through Dropbox, off by default (app v3.42.0)

First step of the assistant over Dropbox (Backlog 16). `assets/assistant-inbox.js` writes `today-list.txt` in TODAY's own Dropbox folder and turns each one-line `add:` note in `Inbox/` into a task, once across devices, with the muted star and Undo. Unclear notes are set aside; nothing is deleted or edited from a note. Loaded only while the switch is on, so startup is unchanged. The switch syncs; turning it off or Forget removes the list, also when another device wrote it. Contract: `architecture/Sync.md` § Assistant folder.

**Checks:** new `assistant-inbox-test` (two devices sharing one pretend Dropbox: off by default, list content, one task per note, undo on both, unclear and failed notes, daily limit, switch and Forget, 320–1200 px).

## The season test's blocked pictures stay blocked (app v3.42.0)

`seasons-test` failed now and then on a busy machine: the service worker, whose requests pass by the page's blocking, took over in time and fetched the blocked picture, which TODAY then rightly showed. Pages without a worker case now bypass it. The failing step passed 96 of 96 repeats under load.

## The nudge test loads the lazy writer files before it starts timing (engineering, app v3.41.0 unchanged)

`nudge-test` waited a fixed 30–60 ms for the first morning request, which now loads `nudge-evidence.js`, `nudge-voices.js` and `morning-subjects.js` first. On a slow CI machine they arrived later and v3.41.0 failed twice in two different cases. The fixture loads the three files before any scenario, and the length-repair and rollover cases wait for the request or result itself. With the files delayed by 120 ms the old test fails and this one passes. No app code changed.

## Explore writes with Sonnet 5.6, in shorter replies with one clear question (app v3.41.0)

The owner compared blind samples from Sonnet 5 and Sonnet 5.6. Explore moves to `claude-sonnet-5-6` at low effort with a 4096-token ceiling that includes its thinking; a refused request goes once to Sonnet 5 with its old settings. The Explore prompt limits a reply to 2 plain sentences under 35 words and the question to a single thing. Sunday and the weekly note stay on Sonnet 5, but may no longer call an open task untouched, ignored or avoided: the app only knows it is open. Tests: `ai-assist-unit-test` (model, settings, fallback). Not yet timed with a real key against Explore's 25-second limit.

## Tests wait for About's panel (engineering, app v3.40.1 unchanged)

Dev CI for v3.40.1 failed in `nudge-delivery-test` and `nudge-test`. About's panel now loads just after startup, but tests
opened About and read it at once, which a slower machine lost. The shared readiness check and the suites with their own
fixtures now wait for `about-panel`. The midnight case waits for its two requests instead of a fixed 20 ms. No app change.

`seasons-test`: a blocked picture could come from the memory of a browser that had already loaded it, so those pages now
have their own browser. `pool-wording-test`: two cases that hold back a file now bypass the service worker, which could serve it.

## Phones skip Focus, and About's panel loads after the first screen (app v3.40.1)

Focus needs a mouse, so phones no longer download its two files (about 69 KB raw); desktop keeps the same order, with
preload links so nothing waits. `about.js` keeps only what startup needs (8 KB); the panel (43 KB) moved to
`about-panel.js`, loaded once the app is usable. Dreams, voice notes and meetings still load at the start.

Measured on a simulated slow phone (4x CPU, 1.6 Mbps, first visit, median of 3): first screen 7.46 s before, 6.91 s after.
Tapping About in the saved app, a quarter second after start: 274 ms before, 284 ms after; later taps 50 and 46 ms. A tap at
the first possible instant is about 50 ms slower there. On a first visit over the slow connection the title shows at once
and the rest follows within a second.

A failed panel download shows a message and is tried again at the next open. Tests: `about-test` (opened early, over
another panel, failed download), `startup-test` (phones never ask for Focus; the panel is asked for only after startup).

The two nudge browser suites ran their cases one after another and passed their 3-minute limit on a busy Mac. Cases already
own their storage, so four now run side by side, with every check kept: about 60 s and 40 s with other tests running.
`seasons-test` opened all its pages at once; it now opens four at a time.

## Three more summer poems, and a lighter start (app v3.40.1)

Kālidāsa, Li Po and Suiriū, already approved as season poems, join the summer rotation; their season days stay.
The source notes, half of `poems.js` and never shown, moved to `docs/poem-sources.json`: about 22 KB less raw
startup code after the three additions. All 157 earlier poems are unchanged, in the same order, so only summer
days get a different poem. `smoke-test` pairs every poem with its source; `seasons-test` keeps the shared three identical; the source file is mapped to the poem checks.

## A phone looks again for older tasks, and price cards last 3 days (app v3.40.0)

A phone has no Focus, so a task without a stored answer never got another lookup. `enrichment-feedback.js` `lookAgain` asks quietly for at most 3 open tasks a day, one at a time, and leaves a row that is being dragged alone. Shown cards with a price expire after 3 days instead of 30; hidden cards keep 30 so they stay hidden. Comments in `platform.js` and `index.html` were shortened to stay inside the startup size limit. Tests: `ready-card-test` (3 a day, no overlap, dragged row untouched, nothing opens, computer unchanged), `task-enrich-test` (price life).

## Voice notes, meetings and the Gemini option move to Gemini 3.5 Flash-Lite (app v3.40.0)

Google retired Gemini 2.5 Flash on 2026-12-01 and redirects its calls. `transcribe.js`, `meeting-extract.js` and `ai-assist.js` now name the replacement, ask for its minimum thinking level, send no sampling settings, allow some tokens for thinking, and read every text part except thoughts. Tests: `ai-assist-unit-test`, `meeting-extract-unit-test`. Not yet tried against the live model: that needs a Gemini key. The email judge was also compared on fictional mail: Haiku 5.5 missed clear matches and once picked a paid invoice, so the judge stays on Sonnet 5; `gmail-judge-eval` gained five cases.

## Backlog after the owner's review (engineering, app v3.39.0 unchanged)

Memory gets a cleanup and rethink; post-add suggestions get a new purpose to test; Granola import is parked;
assistants reading and changing tasks is a new item (16) with its open server decision; season poems are the
first place to look for the missing summer poem; status lines for the morning note and ready card are current.

## Web suggestions look in your country and name one real thing (app v3.39.0)

The lookup never said where the person is, so shopping tasks got US shops, dollars and category-page blurbs. The client sends the device time zone; `task-enrich.js` turns it into a country for the search tool's `user_location` and the prompt, and retries once without it if the provider rejects the country. The prompt asks for one particular product, place, price, number or time and otherwise no card, and caps searches at two. The answer is now read from every text block after the last search, so a remark before the search or cited text split into blocks no longer loses the card. The writer moves from Haiku 4.5 to Haiku 5.5: on fictional tasks it answered in 9 to 15 seconds where 4.5 often passed the 24-second limit, kept the task's language, and costs a tenth per token. Token and search counts are logged without content. Cache v4 drops the old cards. Tests: `task-enrich-test` (country mapping, invalid zones, provider fallback, split answers, time zone on the request).

## Open in Mail goes straight to Mail in the installed app (BUG-215) (app v3.39.0)

The installed app's outside-link rule in `platform.js` now covers http(s) links only. The email action row shares one text line: the nested feedback group no longer adds the row's top gap a second time, and links use the buttons' line height. Tests: `gmail-test` (link routing in the installed app, one text line).

## Copy lines up with the task, and Memory opened from About goes back to About (BUG-213, BUG-214) (app v3.38.2)

**Focused row (BUG-213):** copy is centred on the title's first line, and the count's
reserved room is `--space-2` wider in every state, so titles still never move.
**Explore button:** the ✦ alone in an icon button drops the 2px lift meant for a star beside text.
**Sidebar (BUG-214):** `open(id, ctx, from)` records where a panel was opened from.
The header control and the phone's back gesture then return there, with its scroll position and focus.
About's *see more* uses it; every other way into Memory still hides. *see more* is also visible on
keyboard focus. Tests: `focus-test` (gap and level at 33 widths), `sidebar-test` (star, back, phone back).

## Clear and Bright has a Chinese painting (app v3.38.1)

Backlog 2b. `t07` changes from Levitan's "Spring in Italy" to a leaf of Chen Mei's "Album of Landscapes and Pavilions"
(Palace Museum, Beijing; public domain), with its own deep colour and fade. Source row in `docs/season-pictures.md`.
The backlog also records per-voice notes as a later step, once the voices are settled.

## The 24 Chinese solar terms get a day of their own (app v3.38.0)

Backlog 2a and 2b. Each term sits in `season-data.js` as `term` on the micro-season that starts the same day.
It has that day to itself on the splash, in About, in the empty states and on the shared page; the season follows
the next morning, so those 24 seasons start one day later. The other 48 are unchanged.

`seasonOn()` in `season-data.js` is the one rule for what a day shows; `seasons.js` and `_seasonPoem()` read it and
the shared page's edge function mirrors it. It replaces `seasonMomentForDate()` and its `insights.js` wrapper, which
takes the startup payload down slightly. The offline store holds the picture in view and the next one, term or season.

The nine seasons that still used the daily poem (1, 4, 5, 17, 23, 36, 40, 61, 62) have their own. Picture sources and
licences: `docs/season-pictures.md`. Monet's solstice boat is a CC BY-SA photo and is credited in the note.

`seasons-test` now covers terms: 48 more pictures, 366 days of agreement, term day and the day after on the splash,
About on a term day, the offline store across the change, and a broken `?date=`.

## The season picture no longer holds up the morning screen (app v3.37.1)

v3.37.0's dev CI failed the speed gate: the splash waited up to 1.8s for the season picture, so cold FCP was
8.1s (limit 7.0s), and lowering the words for the picture counted as a layout shift (CLS 0.13, limit 0.1).
The logo now waits only for season files the service worker already holds; on a first visit it does not wait.
The picture fades in out of the season's colour whenever it arrives, sized to the logo's position.
`#splash-inner` stays hidden until the reveal.

`seasons-test` holds the picture, and separately the files, back until the logo shows: nothing moves, the
poem is not swapped and no layout shift is recorded.

## The style comparison no longer reports two screens that did not change (app v3.37.0)

`css-compare` waited for a Connections button that Explore does not draw when nothing is connected, and
added its Memory sample rows before Memory's last redraw could wipe them. It now accepts Explore opening on
Connections by itself and waits for Memory to settle. `--only view,view` repeats single views.

`ci-plan-test` read only tracked files, so 144 new pictures without a classification passed every local run
and failed after the commit. It now reads new files too, and season pictures belong to the `seasons` group.

## Every five days, a new season picture (app v3.37.0)

Backlog 2a and 2b. `assets/seasons.js`, `season-data.js` and `seasons.css` load after the main script and
hold the splash picture, the opened Season note and the week line. 63 seasons bring their own poem on
their first day; `_seasonPoem()` and the shared page's edge function read the same data. The frog poem and
Dickinson's "The morns are meeker" moved from `poems.js` (159 → 157) so nothing repeats.

The service worker serves `/assets/seasons/` from the `today-seasons` cache, which holds two pictures and
survives version changes. Without the picture the splash keeps the season's colour; without the files it is
the plain splash. Picture sources and licences: `docs/season-pictures.md`.

New suite `seasons-test`: data, 366 days of agreement between the app and the shared page, splash on
desktop and phone, every fallback, the note, the week line and the offline store.

## Morning jokes make sense the first time you read them (app v3.36.2)

Takes back v3.36.1's ban on the friend talking about itself: it misread the owner's report and made
the lines dry. The real fault was a joke with a missing step, which had to be worked out. All three
voices are now told to say the missing step or drop the joke, and to pick a draft that is understood
at once. Checked on fictional facts for each voice; `nudge-test` keeps both instructions.

## The handled-timeout check no longer fails on a busy computer (app v3.36.2)

`ci-tooling-test` stopped its fixture after 150 ms. On a loaded computer Node had not yet installed the
fixture's signal handler, so the signal killed it and the control read the wrong result. That case now
waits 1.5 s; what it asserts is unchanged.

## Buddie no longer makes up stories about itself (app v3.36.1)

A real morning line turned a returning habit into Buddie's own invented history, which hid the fact
and read as a comparison. The friend's character text now rules out an invented past and setting
itself beside the person. Butler and Wizard keep their openly fictional selves. Checked on six
fictional facts, four drafts each, old against new: the old text still invented a life, the new one
did not in 24 lines. `nudge-test` keeps the rule in the prompt.

## Version 4 is a reliable morning note, not a dot that runs errands (app v3.36.1)

Records the owner's decision against a full errand-running dot, what v4 is instead, and the undecided
idea of a small opt-in list file that an assistant can read.

## Tap the task, not the star, to see what TODAY found (app v3.36.0)

**Why:** the owner found a tappable star inconsistent; what TODAY finds used to open in Focus.

`ready-card` decides once with focus.js's own hover test. With hover the star is a mark and Focus fills its two blocks; the card never opens, so the borrowed block ids (`_lent`) and Focus's exceptions for the card are gone. Without hover, a tap on the task's words opens the card when a star shows. `opened()` records both ways in; Focus also lets a waiting star through. `gmail-feedback-test` runs its card check as a phone.

BUG-212 ships with it.

## The step-up test opens at its width instead of resizing (engineering, app v3.35.2 unchanged)

Dev CI measured the step-up words and the Focus time side by side (66, 260, 260, 297). The same numbers appear locally when hover is off: a `setViewport` after loading resets hover to the machine's real hardware, and dev CI has no mouse, so the desktop-only Focus styles dropped out. `habit-tasks-test` now sets the width before the page loads and asserts the mouse is present. The app was correct; the right edge added in v3.35.2 stays as a safeguard.

## The step-up line always stops before the Focus time (app v3.35.2)

`.focus-timer-note` had no right edge, so its room depended on the font. It now ends at `--space-20` with an ellipsis. `habit-tasks-test` failed on dev CI (Linux) at 320px after resizing an open Focus; it now sets the width first and reports the measured positions. The cause of that one measurement was not seen locally: 32px of room with four fonts.

## The step-up test runs with a desktop mouse (engineering, app v3.35.1 unchanged)

Focus starts only where the pointer can hover. Dev CI's headless Linux Chrome reports no pointing device, so the new `habit-tasks-test` click never started Focus and failed v3.35.1 there. The suite now launches with the same desktop input settings as `accessibility-test`. Components.md records that the step-up line is desktop-only. No app change.

## Focus tells you when a habit task is a step up (app v3.35.1)

`stepNote` in `habit-task-policy.js` compares today's step with the last completed one and names the difference only when both carry one amount of the same thing. `focus.js` shows it in `.focus-timer-note` and adds it to the Focus announcement. The list is unchanged; nothing new is stored.

## The accessibility test keeps its morning clock until the note is open (engineering, app v3.35.0 unchanged)

The morning note opens only after the pointer has rested for a second. `accessibility-test` set the clock to 9 for one call, so after noon the held opening read the real hour and stayed closed, failing dev CI for v3.35.0. The clock now stays at 9 until the note is visible. Test only.

## Daily habit suggestions step up as you keep them (app v3.35.0)

**Why:** the owner said suggestions never got more challenging. 1 of 77 was a step up.

`signals()` in `habit-task-policy.js` steps up after three of the last four suggestions, with two days between steps and on busy days only for a habit that holds on them. `level`, the last completed step, is derived from saved occurrences and sent to the writer; ordinary days hold it. A missed or "too hard" step holds for a week. Doses, dieting and healing are never stepped up, and a step past a limit in the note is rejected (`overLimit`). "Did it my way" no longer counts as the suggestion having worked. Design: `docs/habit-suggestion-progression.md`.

BUG-211 ships with it.

## The ready card test no longer trips over the idle mail recheck (engineering, app v3.34.1 unchanged)

Once idle, the app rechecks mail for open tasks. On a slow CI machine that landed while the test was counting lookups, so it failed once and passed on retry. The test now starts with the day's recheck allowance spent; a lookup started by the card is still caught. Test only.

## Backlog records how season pictures are chosen and shown (engineering, app v3.34.1 unchanged)

The season notes item now says the picture splash shows every day and changes with each micro-season, how the phone layout gives the picture room, and which pictures to choose: nature first, filling the whole desktop screen. Documentation only.

## Focus stays bright when you move over the sidebar (app v3.34.1)

BUG-210: neither side dims on hover while a task or habit is in progress. The task composer still follows the pointer.

## Backlog gains a season poem search and the settled season design (engineering, app v3.34.0 unchanged)

Two new backlog items: 2a, a poem search of its own for the 72 micro-seasons, and 2b, the season notes and picture splash with the design choices settled in the prototype. Documentation only.

## The Sunday recap talks about your week (app v3.34.0)

`_buildWeekCandidates` adds four Sunday-only findings, in the owner's order, ahead of the older ones. They use data already on the device and may name the habit or task and its numbers; `_weekLineIsTrue` rejects any other number, praise and reproach. Quiet weeks and dropped habits are never mentioned.

A finding marked "already knew" no longer returns on Sunday until it has changed. The morning note's choice and wording are untouched.

## The Sunday recap says what it noticed (app v3.33.2)

BUG-209: the wording check in `week-reflection-policy.js` accepts ordinary phrasings, and `about.js` shows the finding's own sentence when a reply still fails it. Selection, cooldowns and the prompt are unchanged.

## The morning note waits for your hand (app v3.33.1)

BUG-208: `_openStrip` in `nudge.js` holds the strip until no pointer, touch, wheel or drag event has arrived for a second; the text, its timing audit and the later upgrade are unchanged. Hiding the strip cancels a held opening.

## The ready card test ignores the morning note's own request (app v3.33.1)

On a slow machine before noon the app's morning note request landed while `ready-card-test` was checking that opening the card starts no lookup. The check now looks past that one request; anything else still fails it.

## The ready card test keeps the page still while it taps (engineering, app v3.33.0 unchanged)

`ready-card-test` failed twice in dev CI on the phone tap. Before noon the morning note slides in above the list, so on a slow browser the star moved between being measured and being tapped, and the tap landed on the row beside it. The card itself was fine. The fixture now marks the note as dismissed for the day.

**Checks:** reproduced with an 8× slower processor (2 of 10 taps missed); after the change 48 taps at 6× and 8× all opened the card.

## Each morning voice learns from its Compare voices votes (app v3.33.0)

`voicePrompt` takes the Compare voices votes and adds a short note for the voice being written: up to three recent lines the person liked, up to three marked "voice off", and a request for plainer wording after "unclear wording". Only votes from the last four weeks, only the voice's own, and only the manner: reasons about the subject are ignored. Without such votes the prompt is unchanged. It applies to the daily note, the pattern note and Compare voices.

A live trial with fictional facts and votes (15 pairs, judged blind) put 12 closer to the liked manner than the same line written without votes; reuse of old jokes did not rise.

**Checks:** `nudge-test` covers which votes count, the daily request for each voice and all three Compare cards.

Also fixed: `styles-loader-test` failed now and then on a busy machine. The service worker's precache could use up the one failure planned for the page's own stylesheet request; only the page's requests are failed now.

## Tap the ✦ to open what is ready for a task (app v3.32.0)

The ✦ on a task is now a button everywhere. It opens one card under the task with the email match and the web answer, answer first, source after. Until now the web answer had no star on a phone, and on desktop both needed a Focus session. Opening the card starts no session, no lookup and no draft; a second tap or Esc closes it, and Focus still shows the same blocks under its timer.

At most three tasks show an unopened star at a time, newest answers first. Pressing the star never starts a drag, and the card stays under its task when rows move. `mailMatches` now also keeps web answers and whether an answer was opened, for the two-week check.

Ask in Focus is removed with its prompt, votes and wording store; `today_focus_wording_v1` is deleted at startup. Focus makes no AI request of its own. The app shell is about 13 KB smaller.

A delete check in `task-actions-test` waited a fixed time and failed once on a slow CI machine; it now waits for the row to go.

## Reference pictures show the new star (engineering, app v3.31.1 unchanged)

Dev CI failed `visual-test` on v3.31.0: the Memory scene still held the old heading star. The Mac measured 795 changed pixels, under the 1,000 limit, and Linux 1,473. All six reference pictures are refreshed; the only differences are the star and the default morning line without one. When a shared mark changes, refresh every scene that shows it, not only the one that fails locally.

## Compare voices votes reach every device and start fresh (BUG-206, BUG-207) (app v3.31.1)

`appMemory.nudgeCompare` had no entry in `_mergeAppMemory`. It now merges through `mergeCompareVotes` in `sync-merge.js`: one row per day, voice and sentence, the later vote wins by a new `at` stamp, one year, cap 400. A vote belongs to its sentence, because each device writes its own three cards; before, a vote on another sentence the same day replaced it.

Votes from before 2026-12-26 are dropped on load and on merge, at the owner's request: they judged voices that have since been rewritten. Votes on the morning note itself (`spokenLines`) are untouched.

**Checks:** `sync-merge-unit-test` (both directions give the same result, later vote wins, start date, clear, one year), `dropbox-test` (the real merge), `memory-panel-test` (clear) and `connections-test` (old votes are gone after opening the app).

## One quiet star marks everything the AI made; task titles keep their line breaks (BUG-205) (app v3.31.0)

**One mark.** Email ↩, web ↗, two habit icons, the hollow ✧ and several text glyphs all meant "AI". They are now one drawn `.ai-star` (CSS shape, 9px on tasks, 12px elsewhere). On a task it is soft white until its card is shown, then grey; a new answer flashes green once. AI-written daily habit tasks carry the grey star; the owner's own set lines and reworded ones don't. The morning line shows ✦ only when the AI wrote it, and the "new version" strip has none. The web star is now visible without hovering. The ↩ and ↗ in front of open cards are gone: ↗ only means "opens outside". Opened state lives in `today_ai_seen` on this device as short hashes. Rule: Design.md → The AI mark.

**Line breaks.** The Pomodoro count sits right of the title in room every desktop row always keeps, clear of × and copy; Focus no longer narrows the title. Windows up to 480px behave like the phone and reserve nothing. Copying a task no longer adds the ↩ to the text.

Tests: wrapping across 33 widths with a count and in Focus (`focus-test`), seen and new-again states (`task-enrich-test`), which daily tasks carry the star (`habit-tasks-test`).
`dropbox-test` counts its year of days from noon; between midnight and 2am the summer-time change gave two days one date.

## Email matches remember whether they helped (app v3.30.2)

Requested by the owner on 2026-12-25; it amends the October decision that kept email feedback on the
device. `appMemory.mailMatches` keeps one row per task: the task's words and whether its email match was
seen, used (opened in mail or drafted from) or rejected. It is saved with the backup, so wrong matches
can be studied. The email, sender, thread and draft wording choices still stay on the device, and
nothing here is sent to a model. Rows merge by latest change, a used match is never lost, rows expire
after one year (cap 400; the owner's choice, so learning has enough to work with), and clearing Memory removes them on every device.
Tests: `gmail-feedback-test`, `sync-merge-unit-test`, `memory-panel-test`.

## TODAY keeps a year of what it learns from (app v3.30.2)

Requested by the owner on 2026-12-25, so there is enough history to improve the AI from. Task outcomes
kept 300 rows (about 40 days in real use), morning lines with their votes 120 rows or 30 days, and
suggestion results 100 rows. All three now keep one year, with caps of 4000, 2000 and 500 that only
guard against a runaway list (`sync-merge.keepYear`). At the current pace this adds about 0.5 MB to the
backup over a year.

What reads them stays recent: votes steer the morning line for 14 days, prompts get the last 4 lines,
patterns read 30 to 45 days, suggestion chips judge the newest 100 offers and Memory the newest 300
outcomes. One use looks further back: how often a task came back from Soon is now counted over the year.
Saving a wording choice no longer rewrites the list from its newest 120 rows, and the line merge looks
rows up by key instead of scanning. History already trimmed cannot be recovered. Old comments were
shortened to stay inside the shell size limit.
Tests: `sync-merge-unit-test`, `insights-test`, `dropbox-test`, `pool-wording-test`.

## Tasks find their email more often (app v3.30.1)

Fourteen of the owner's real tasks were run through the real searches and the real judge (counts only
here), twice each. Before, 2 showed an email. Now 8 show the right one both times, one shows a loose match,
one shows its email in one run of two, and four show nothing. Previews of the latest message only, so the
app, which reads up to three messages per conversation, may differ.

- **Search:** names outrank longer words, so a short name such as an airline's is no longer dropped
  from a long task. The wider second search uses the task's names and skips newsletters, job alerts and
  other bulk mail, which filled the five places. Links in a task are ignored.
- **Check:** BUG-gmail-right-email-dropped.
- **Fewer AI requests:** a habit's daily task is no longer looked up, and a loose search that only
  matched bulk mail now ends without asking the AI.
- `gmail-test` covers names, the bulk filter, habit tasks, emails in another language and the corrected pick.
- Docs: the owner approved sending today's Calendar event names with the morning request (not built yet).

## The two slowest wording suites run their checks two at a time (engineering, app v3.30.0 unchanged)

`focus-wording-test` (66s → 35s) and `gmail-feedback-test` (34s → 19s) run independent checks two at a time through `runSideBySide` in `scripts/browser-fixture.mjs`. Each check already opened its own browser profile and still does, so nothing is shared between them. Three at a time gained little more. Both suites report the same 27 and 37 checks as before, and now fail if any check did not report.

**Checks:** `browser-fixture-test` proves that checks overlap, never more than two at once, that all of them run, and that one failure fails the suite and stops new checks from starting.

## Two sessions' local checks take turns (engineering, app v3.30.0 unchanged)

On 24 December two sessions ran `test:changed` at the same time. With four suites each, both took about twice as long (470s and 500s) and both failed on `nudge-test`. A side-by-side run now takes a turn for the whole computer (`~/.cache/today-suites.lock`); a second one says whose run it is waiting for and starts when that ends. A lock left by a stopped run is ignored. CI and single suites run by hand are not affected.

**Checks:** `ci-tooling-test` starts a second run while another holds the turn, sees it wait, then stops the holder and sees it finish.

## Five morning-line checks wait for the result instead of a fixed pause (engineering, app v3.30.0 unchanged)

The v3.30.0 dev run failed twice on "slow AI waits instead of showing the fallback". The app was
right; the check left 30 real milliseconds between the simulated reply and its look at the strip,
and v3.30.0 loads one more file before asking. It now waits until the line is on screen, while the
observer still fails the check if the plain line ever renders. Four neighbours with the same fixed
pause (memory readiness, failure fallback, two ordinary readings) wait for their result too. The
failure check allows 3 seconds, under the 5-second cap, so the cap cannot pass for the failure path.

## The morning line tells you something your list doesn't (app v3.30.0)

**Morning subjects** — the morning writer saw the same list as the reader, so it often repeated it. `assets/morning-subjects.js` now offers it a few true things that are not on screen (yesterday's finished work, habits that came back, unusual days, tasks returning from Soon), with deadlines and dated occasions first. The spoken line remembers its subject as a family and a hash, so it does not return within two weeks. How long a task has waited is only the fallback.

Finished tasks no longer reach this writer as unlabelled examples of the person's writing style; they appear only as finished yesterday.

If Claude refuses the Opus request for the morning line (400, 403 or 404), the proxy asks Sonnet 5 once, so the line still arrives. Limits, outages and bad keys keep their own status.

Bench on ten private mornings: restates the screen 23% → 7%, judged true 57% → 77%.

Tests: `morning-subjects-unit-test` (new), `nudge-test` (finished tasks, remembered subject, dated tasks), `ai-assist-unit-test` (fallback).

## Local suites run four at a time (engineering, app v3.29.1 unchanged)

`npm run test:changed` runs four suites at a time, slowest first, instead of one after another; `test:quick` is now the same command. Only `startup-test` and `sound-test` still run alone, at the end: they limit how many milliseconds the app may block, and `startup-test` read 203ms against its 200ms limit in a fourth run. The nine that used to run alone no longer do. A trial of three full runs on a busy machine (219 suite runs) had no failure and took 277–285s, against about 880s one at a time. The random failures recorded on 2 December did not return. A suite may take 180s instead of 120s when it shares the machine. CI still runs one suite at a time on each of its machines.

**Checks:** `ci-tooling-test` proves that suites overlap, that a known slow one starts first, that a speed-limit suite waits for the rest and that the report keeps suite order.

## A nudge style change runs the nudge's suites, not all of them (engineering, app v3.29.1 unchanged)

Nudge styles in `index.html` had no owner in `scripts/css-owners.mjs`, so changing one line selected all 73 suites. They now have one (`index.html#nudge`): the card, its vote row, the reasons and the wording panel. The rules stay inline because the nudge is on the first screen; a separate file would add a startup request or show the card unstyled. Replaying the BUG-203 style fix selects 33 suites instead of 73. Rules shared with other screens (the focus rule that also names the triage bar, the block shared with the season) still run everything.

Design lint accepts an owner whose rules stay inline and fails when a nudge rule appears in another screen's file.

**Checks:** `ci-plan-test` scans the suites for nudge markup and requires every one it finds to be selected; `design-lint-css-test` covers the misplaced rule.

## Verified bugs go straight to the archive (engineering, app v3.29.1 unchanged)

`memory/Bugs.md` kept filling up with finished bugs: `release:cut` added every new bug there whatever its status, and archiving was a separate manual step. A ✅ Verified bug now goes straight into `memory/archive/Bugs-archive.md` (row and detail); any other status still goes to `Bugs.md`. BUG-196–203 moved to the archive. The Bug Lifecycle rules no longer describe the retired waiting status, and leftover number placeholders for BUG-195 and BUG-203 in docs and tests are filled in.

**Checks:** `release-cut-test` covers a verified bug, an open bug, both in one release, an engineering release and two sessions cutting in parallel.

## The morning note's vote buttons stay attached while it opens and closes (BUG-203) (app v3.29.1)

CSS only: delayed gap and corner changes on `.morning-nudge`, animated padding on `.morning-nudge-react`, no hover outline while open. See BUG-203.

## CI spreads the suites over eight machines instead of five (engineering, app v3.29.0 unchanged)

Full dev runs had grown to 4.0–4.3 minutes. `ci-shards.mjs` now plans up to eight functional workers, one per ten suites, with weights refreshed from four December 22–24 runs. The projection is about 2.8 minutes; a held-out run replays at 93–107 seconds per worker. Every suite still runs exactly once, and the merge, evidence and performance gates are unchanged. `ci-tooling-test` expects four workers for its 36-suite fixture. Details: `docs/ci-release-evidence.md`.

## Butler, Wizard and Buddie each write the morning line in a voice of their own (app v3.29.0)

**Morning voices** — the three voices were one sentence added to a shared, rule-heavy prompt, so they read alike, and the line came out as a dry fact with a remark after it. `assets/nudge-voices.js` (lazy, precached) now gives each voice its own prompt with five fictional example lines in which the fact travels inside the voice. The writer sends four drafts and its favourite; the app shows the favourite, or the next draft that passes the existing length, grounding, deadline and repeated-miss checks, without another request. Broken JSON never reaches the strip.

The morning line alone moves from `claude-sonnet-5` to `claude-opus-5-6` at low effort (about twice the price per token, for one short request a day). Other AI features keep Sonnet. The provider row in Connections says "Claude" instead of "Claude Sonnet".

Bench: `--list` replays the everyday path, and each build now writes with the model its own proxy asks for. On ten private mornings: judged true 48% → 80%, voice matched blind 41% → 93%, restating the screen 28% → 25%. Details: `docs/morning-line-rebuild.md` → Phase 1 as built.

Tests: `nudge-test` covers favourite, refused favourite, odd reply and broken JSON; `ai-assist-unit-test` pins the model and effort to this surface.

## A tap right after typing a name in Connections no longer misses (BUG-202) (app v3.28.3)

Fixes BUG-202. Leaving the name field added the name and then pulled focus back, which could scroll the page under the tap. Only Enter now keeps the cursor in the field.

## The capture review screen loads separately from startup (app v3.28.2)

Moved the review shown after a recording (tasks, dream reading, titles) from `assets/meeting.js` to `assets/meeting-review.js`, about 6 KB off the startup size limit. It loads when the page is idle and again when a recording starts, and is precached for offline use. Recording, adding and discarding stay in `meeting.js`: if the review file cannot load, the tasks still show and can be added, and the failure is logged. `meeting-test` covers a late file and a missing one.

## Remove the temporary screen measurements from side panel titles (app v3.28.1)

The readout was a temporary aid for checking phone viewport sizes; the owner confirmed it is no longer needed. Frees about 1 KB of the startup size limit.

## HOW DAYS FELT compares weekends, finished tasks and focus time, and stops repeating itself (app v3.28.0)

Three comparisons join the four about commitments. "Many" and "more" are against the median of the surrounding daily history, stored with the evening as yes/no two days later, because that history covers only a month. A finding already shown on an earlier day steps aside until four new evenings on each side; the list of shown findings stays on the device and is deleted with the evenings.

The chance check covers all seven. Simulated with 250 runs each: coincidences pass 3.6–5.6% of the time; a real 30-point tendency in one comparison is found about 1 time in 25 at 21 evenings, 1 in 6 at 60 and 3 in 4 at 150. The older comparisons lose a little (80% to 73% at 150).

Weekends make fixtures depend on the date, so borderline ones in `reflections-test` were strengthened and the suite was run as if on every day of the week.

## A late morning line no longer replaces one you just touched or dismissed (BUG-201) (app v3.27.3)

Fixes BUG-201. The late swap checked its conditions, started a 0.3 s fade, then wrote the new line without checking again. The same check now runs before the fade and before writing, for a late first answer and for a background retry. `nudge-delivery-test` holds the real fade open on desktop and mobile through finish, cancel, touch, dismissal, noon, a new day, sync and the 20-second window.

## One yes keeps evenings for a year (app v3.27.2)

Removes the one-time "keep a year / stay at 30 days" question from v3.27.0, which never reached production, and its `keepDays` field. A `remember` policy keeps evenings for 365 days whenever it was given; any other policy stays at 30. The owner decided this on 2026-12-22: nobody else had used the feature.

## The missing-file check uses a file every device needs (engineering, app v3.27.1 unchanged)

Hosted run 51188852623 failed `browser-fixture-test` twice: it blocked `focus-session.js`, which startup needs only with a mouse, and the Linux runners report none. It now blocks `util.js`.

## TODAY recovers when a startup file is cut off (BUG-200) (app v3.27.1)

Fixes BUG-200: a classic script that fails while the page is loading triggers one reload before startup begins, at most once a minute. Covered by `startup-test`.

Tests: clicks from the shared launcher wait until a moving button holds still (the header slides back when a side panel closes, which matches the December 22 platform-test failure on CI). Every test page records failed files and errors from the moment it opens, and a failed wait prints them; that is what found this bug.

## Browser tests keep their pages drawing, and a stuck one says why (engineering, app v3.27.0 unchanged)

Of the 31 failed runs among 175 since November 26, the latest 14 were read: 5 passed on their retry. `focus-wording-test` read a row too early (fixed December 21) and `nudge-feedback-test` had found a real app bug (fixed December 12, 628bf82e). The other three were freezes: `platform-test`, `sound-test`, `focus-test`.

CI runs one suite at a time per machine, so overload is unlikely. A local probe showed that a page Chrome takes to be out of view gets no frames, and then clicks and animations never finish, which fits all three. The old logs did not record frames, so this is the likely cause, not a proven one. If a freeze returns, its failure now says whether the page was drawing.

All browser suites share `launchBrowser`; see Test-matrix, "Pages keep drawing". No app code, time limit for a wait, or pass condition changed.

## Evenings can be kept for a year, and HOW DAYS FELT ignores coincidences (app v3.27.0)

The owner approved a year on 2026-12-22. HOW DAYS FELT had shown nothing new since November, and on a month of evenings the old rule accepted shuffled feelings about 7 times in 10.

- Each evening keeps yes/no facts about its day, because the task log holds only 300 rows (about five weeks). No task text or ids.
- A consent given for 30 days stays at 30 until its own yes in Memory; new consents cover the year.
- An insight must beat shuffled feelings 95% of the time across all comparisons. The minimum gap is 20 points instead of 30, now that chance has its own check. In simulation chance passes 0–5% of the time; a real 30-point tendency is found about 1 time in 8 at 21 evenings, 95% at 150.
- Feedback on an insight still lasts 30 days. The hint under a chosen feeling no longer promises patterns after 7 evenings.

## platform-test says why a side panel did not open or close (engineering, app v3.26.5 unchanged)

Dev CI run 51158824571 (v3.26.5) timed out once in `platform-test` while a side panel was opening, and passed on the retry. The wait was already timer-polled, so frame polling was not the cause, and the log could not tell a missed click from an animation that never finished. A timeout now reports the panel, pass, classes, busy state, page visibility, whether frames run, and each animation's state. The limit and pass condition are unchanged. With an animation paused on purpose it names that animation; four parallel local runs passed, so the original cause is still unknown.

## HOW DAYS FELT stays hidden until it has something to say (BUG-199) (app v3.26.5)

See BUG-199. The thresholds for an insight are unchanged.

## Compare voices shows only lines each voice wrote (BUG-198) (app v3.26.4)

See BUG-198. `voice_off` votes from 2026-12-22 on v3.26.3 are about the fixed sentence, not the voices; leave them out when judging voices.

## Full validation for the master promotion of v3.26.3 (engineering, app v3.26.3 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Add optional miss reasons in Compare voices (app v3.26.3)

Adds optional voice, clarity, novelty, usefulness and accuracy reasons to comparison ratings. Reasons stay with the rated sample and clear when its text changes or its vote changes to landed. Connections tests cover choosing a reason, switching to landed and reopening the comparison.

## A frozen sound test stops after 15 seconds and names the step (engineering, app v3.26.2 unchanged)

`sound-test` froze once in dev CI (run 50930906552, 2026-12-22) and was cut off at the 2-minute suite limit with nothing in the log to show where; the retry passed. Each browser call now has a 15-second limit, and every run prints how long each step took. The slowest step took 1.4 s on a Mac, also with six copies at once. Lower the limit once CI logs show normal times there. A page frozen on purpose failed after 17 s with the right step named.

## Compare voices always picks one task for all three voices (app v3.26.2)

Before, a list with nothing clear to pick (no deadline, stated choice or shared word) let each voice read the whole list and pick for itself, so the cards could be about different tasks. The choice is now made once for any list (`canSelect` in `nudge.js`). The daily note is unchanged. `nudge-test` covers a plain list and fails on the old code.

## Landed and missed work again on the Compare voices cards (BUG-197) (app v3.26.2)

See BUG-197. `connections.js` votes on the cards shown; `insights.js` keeps the note text with the vote.

## A morning note left open past midnight can still be voted on (BUG-196) (app v3.26.1)

See BUG-196. Votes and reasons use the date of the line shown (`about.js`, `nudge.js`, `insights.js`).

## Memory visual baseline includes the Morning snapshots row (engineering, app v3.26.0 unchanged)

v3.26.0 added a row to Memory → Kept apart. Linux CI measured 1260 changed pixels against the old picture (limit 1000); macOS stayed below it, so the local run passed. The only region that differs is the new row.

## Morning snapshots work in the everyday app, off by default, with a copy in the person's own Dropbox (app v3.26.0)

The Phase 0 capture was limited to the dev site, which holds no real mornings. A per-device switch in Memory → Kept apart replaces the host and flag check. `morning-snapshot.js` copies its store to `/Morning Snapshots{env}/{device}.json` through the existing `dropbox-files` upload helper: debounced, marked pending until it succeeds, retried on reconnect or next load. Clearing snapshots or all memory empties the file. It stays out of the backup. `morning-bench-extract.mjs` reads that folder and merges devices, voted captures first. Tests: `morning-snapshot-unit-test` (off by default, upload retry, clear, races, merge).

## Retire the waiting-to-be-checked bug status; archive BUG-091, 105, 117, 145; the morning bench judges see the app's own evidence (engineering, app v3.25.0 unchanged)

A shipped fix is now ✅ Verified by its regression test. `release-cut.mjs` no longer accepts the hourglass status, and `ci-invariants` rejects it in Bugs.md. BUG-091/105/117 (gmail-test) and BUG-145 (exploration-test) pass on dev v3.25.0 and move to the archive; real-use behaviour is not separately confirmed.

Morning bench: the truth judge now receives the messages the app sent its writer, so app-derived facts are no longer marked false for missing evidence. The restating judge also sees the last seven morning notes. Model inputs are used for judging only and never written to reports.

## Backlog checkpoint judges the v3.23.9 recovery on master, daily and Sunday (app v3.25.0)

The dated 15A checkpoint now covers v3.23.5–6 plus the v3.23.9 recovery (direct writing, vote guidance, Sunday recap): 4 voted mornings and the next 2 Sundays on master. It is the rebuild's baseline. The open-verdict row and the superseded one-sentence row point to it.

## Morning line test bench (rebuild Phase 0) — device-only morning snapshots on the dev site, test mornings from the local backup, scored old-vs-new runner (app v3.25.0)

Phase 0 of docs/morning-line-rebuild.md, built in the morning-line-test-bench workspace. `assets/morning-snapshot.js` records morning requests, replies, the shown line, `readLoad` and later votes on the device only, and only on the dev host with localStorage `nudge_pipeline_v2=1`. It is capped at 30 mornings and 400 KiB, kept out of backup and sync, and visible, exportable and clearable in Memory → Kept apart. `nudge.js` gains two lazy hooks, which are skipped for Compare voices. `readLoad` moves into `habit-task-policy.js` so snapshots can reuse it. `scripts/morning-bench-extract.mjs` builds replay mornings from the local backup into `~/.today-bench`. `nudge-chooser-trial.mjs --bench` scores old against new, 3 samples per morning and voice, with a line judge (`scripts/lib/morning-judge.mjs`). New `morning-snapshot-unit-test`. Data.md documents the key.

## BUG-180, 182, 187–195 verified by their regression tests on dev v3.24.0 and archived (app v3.25.0)

Each archived record names the test that verified it; BUG-188 is verified by code check because v3.23.9 removed its dedicated test. Real-use confirmation is not implied. BUG-091/105/117/145 stay ⏳ Verify.

## Full validation for the master promotion of v3.24.0 (engineering, app v3.24.0 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Platform sidebar theme loop observes motion on a timer (engineering, app v3.24.0 unchanged)

`platform-test`'s theme-witness loop opens and closes each sidebar twice. It waited for `entering` to clear and for the root to hide with Puppeteer's default frame polling, which a ready background tab can stop. It timed out once in a 14-suite parallel local run and then passed alone. Both waits now poll every 50 ms, inside the unchanged 30-second default deadline. The pass condition is the same: the real entry animation must finish and the sidebar must hide. No timeout increase, retry or application change.

## Startup proof emulates the desktop hover hardware Focus requires (engineering, app v3.24.0 unchanged)

Dev run 50888883545 failed `browser-fixture-test`: Focus registers only on desktop hover hardware (`focus.js`), and the Linux runner's held-boot page had none. So the Focus and Focus wording conditions in the suspended-frame proof could never hold there. The proof's gated page now emulates the same hover/pointer predicates that `focus-test` and `focus-wording-test` use. The old frame-polled observer must still time out, and all nineteen conditions must still become ready through timer polling. Other gated-page checks keep native input.

## Observe the remaining suites' startup without depending on animation frames (engineering, app v3.24.0 unchanged)

Hosted run 50865736859 timed out in Focus startup and passed on retry. Its wait polled on animation frames, which a ready background CI tab can stop. Fourteen more suites now use the shared timer-polled `waitForAppReady` for their startup waits: Focus, Focus wording, Habit tasks, Platform, Netlify policy, Visual, Task enrich, Smoke, Service worker, Reflection feedback, Insights, Habits, Gmail and Connections. Each keeps its own total deadline and owner condition; the helper gains `args` for conditions that need a task id. The suspended-frame proof in `browser-fixture-test` now covers every converted suite's condition: the old observer still misses completion while all nineteen suites become ready. Focus wording also waits for the actual task or habit row before reading it, which fixes the null `classList` failure from run 49011147092. Splash, Startup and Performance measure startup and frames themselves and are deliberately unchanged, although they have the same exposure. No application, timeout or retry behavior changes.

## The 72 Japanese micro-seasons get their own Season block in About (app v3.24.0)

The 24 solar terms previously returned from `_noticedLines()` and took over the whole Noticed block on their day, under a "Noticed" label, although a calendar term is not something TODAY learned about the person. They now render in a new `#seasonBlock` (About, between Today and Noticed).

`noticed-model.js` gains all 72 micro-seasons (七十二候, 1874 略本暦 names and meanings; English as plain renderings with Nippon.com as reference): each `seasonMoments` entry carries `ko` (three labels) and `next` (the second and third start dates), flattened into `microSeasons`. On a term's day the block shows the term as its label, the first micro-season small, then the term's line. On the other two micro-season days the micro-season is the line. The Southern Hemisphere shift moves from 12 terms to 36 micro-seasons.

The block is stateless. Noticed filters season objects out of older `noticed_lines_<date>` caches, and `noticed.seasonDate` and `season:` eligibility stamps are left inert. `.noticed-term` CSS was removed, and the `runtimeShellRaw` ceiling moved to 1224 KB (Performance-audit).

Tests: `noticed-model-unit-test` (72 unique start dates, label shape, a later micro-season has no term line, hemisphere), `insights-test` (northern and southern micro-season), `about-test` (term day with Noticed kept and the legacy cache entry dropped, a later micro-season day, hidden on an ordinary day). Docs: Components.md Season Block, Performance-audit row.

## Long-press drag can't leave a stuck copy on screen (BUG-195) (app v3.24.0)

Touch drag now ends cleanly when the pressed row is re-rendered or a second finger lands; see BUG-195. `drag-test` covers the detached-row and second-finger paths.

## Rebuild plan names the v3.23.9 recovery as its baseline and the existing chooser trial as its bench (engineering, app v3.23.9 unchanged)

docs/morning-line-rebuild.md: "What already exists" now describes v3.23.9 (direct daily writing restored, Compare still chooses once, Sunday recap stays visible) as the baseline the rebuild must beat; whether daily chooses first is left to the test mornings. Phase 0c says the bench already exists (nudge-chooser-trial.mjs, writing-evaluator.mjs) and lists what it lacks: real mornings, scoring, repeated runs.

## Restore direct daily writing and keep Sunday reflections available (app v3.23.9)

Restore the direct morning writer alongside the existing qualified-pattern path. Recent feedback guides the next reading without sending private reason labels or disputed prose. Sunday keeps a recorded recap visible while the reflection is pending or unavailable. Older votes stop suppressing daily and Sunday topics, and a disputed pattern waits for fresh support. Coverage includes historical Sunday replays, mobile and desktop delivery, feedback revision and clearing, and ordinary writing when qualified topics are unavailable.

## Backlog and docs record the approved morning line rebuild plan (engineering, app v3.23.8 unchanged)

docs/morning-line-rebuild.md holds the approved plan (gather → choose → voice → code check → fallback, test bench first) with the code review findings and the owner's decisions. Backlog: 15A gets its own priority row and item section; the old 15A acceptance row, open verdict loop, one-sentence checkpoint and Calendar writer row point to the rebuild; the v3.23.5–6 checkpoint becomes its baseline.

## Compare voices picks the fact once and every voice writes about it (app v3.23.8)

Owner report (2026-12-18, production v3.23.6): Buddie and Butler timed out in Compare while
Wizard answered; Butler is the saved voice and its morning note works. Compare ran the whole
morning pipeline per voice, so when there are facts to weigh (deadlines, choices, clashes) the
voice-free choosing request went out three times beside three writers: six thinking requests
at once, each cut at 12 s on that build (24 s since v3.23.7), and each voice could pick a
different fact. The morning strip hides this with its 5 s plain line and background retries.
Compare now shares one choosing request (`sharedChoice`), then writes in all three voices in
parallel: four requests, one fact. nudge-test 3c.2 fails without the change.

Voice wording: the line appended after every voice direction asked to keep the reading "calm and
brief", which flattened Butler and Wizard. It now says the voice shapes wording, rhythm and
imagery and never the facts or their uncertainty. Live trial (fictional fixtures, CLI login):
voiced Wizard lines kept their facts and carried more image. Several fact kinds (recipient,
time clash, recorded focus) are shown as fixed sentences in every voice; that is unchanged.

## Backlog records the v4 TODAY dot idea and what must come first (engineering, app v3.23.7 unchanged)

Adds an unrefined v4 candidate (proactive errands) with the owner's preconditions from
2026-12-18: v3 hygiene (morning note, Gmail/Calendar context), the unused Focus enrichment,
and fixing plus deep research before any design.

## Compare voices waits long enough, retries after a miss, and uses the app's own switch and dropdown arrow (app v3.23.7)

Owner report (2026-12-18, desktop): all three Compare cards showed "request timeout"; the
dropdown arrow sat on the border; the checkbox was the browser's own.

Timeout: daily-nudge requests run with adaptive thinking, and each voice makes a chooser and a
writer call in turn; the client aborted at 12 s while the function allows 26 s. The limit is now
24 s. The morning strip still shows its plain line at 5 s, so mornings do not wait longer.
Replay: Compare cached its results for the browser session even when cards failed, so switching
off and on showed the same timeouts. Only an all-accepted set is cached now.

Controls: the habit editor's switch becomes the shared `.switch` (index.html shared components;
`habits.css` drops its copy, the editor keeps `ht-switch` as its hook); Compare voices uses it as
`button[role=switch]`. The voice dropdown sits in `.select-field`, which draws an inset chevron
(the native arrow cannot be moved off the border). A missing card says what happened in plain
words, and its class no longer collides with the task list's `.empty` padding.
Payload: decoded shell budget 1244160 → 1245184 bytes for the switch moving into the shell.
Checks: connections-test 14b (new), nudge-test, habit-tasks-test, design-lint, token-parity,
ci-invariants; before/after render of the rows.

## Full validation for the master promotion of v3.23.6 (engineering, app v3.23.6 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Morning notes can be as long as they were in November (app v3.23.6)

Since v3.19.0 (2026-12-10) the deadline, clash and waiting-task writers asked for "one natural
sentence under 24 words" (20 for waiting tasks from v3.23.0), and `wordingAllows` and
`listedAllows` rejected anything over 24 words. Notes fell from a November median of 26 words
(17 to 30, from the backup's word counts) to 9 to 18 words. Every writer now uses the November
rule, "One sentence, under 30 words; a second only when it adds something the first could not",
and both checks allow 30 words, matching `_responseVerdict`. Owner, 2026-12-18: go back to how
it was on length.

## Buddie writes in its original voice again (app v3.23.5)

v3.22.0 (2026-12-12) gave Buddie its own voice direction ("close friend… direct and genuine — no
ceremony" plus "keep it calm and brief"), which replaced the base persona line "Warm, plain,
grounded — a friend noticing, not a coach" and shortened lines. It was added to stop Butler's
"sir" leaking into Buddie's comparison card; BUG-191 (v3.22.1) fixed that leak at its source by
threading the compared voice through every writer. Buddie now has no direction again, so it
uses the base persona unchanged. The waiting-task writer goes back to "under 24 words" (20 since
v3.23.0). Owner, 2026-12-18: Buddie's tone changed and notes feel dull since the last few days.
nudge-test voice comparison identifies Buddie by the base persona line.

## "Fix BUG-190: butler/wizard voice no longer shows voiceless orientation card on grounding failure" (app v3.23.5)

BUG-190 fix was incomplete. The `voiceActive` gate at the AI-fallback branch blocked `rejected-inferred-evidence` for butler/wizard but not `rejected-grounding`, `empty-response`, or `unreadable-response`. When a task had recorded focus (`canSelect = true`), a grounding failure caused `specificOnly = false`, which allowed the orientation-card pool to include the "You have already given … recorded focus." template — a voiceless plain-text line that ignored the active voice register entirely.

Fix: extended the gate condition from `rejectedDraft && voiceActive` to `(rejectedDraft || missingWording) && voiceActive`, returning the AI failure result directly for any AI output problem when a styled voice is active. The morning stays quiet rather than showing an unstyled fallback.

Test: added nudge-test 8d — seeds focus time on a task (makes the orientation card eligible), sets voice=butler, stubs AI to return grounding-rejected text, and asserts the morning shows no orientation card and audit status is `rejected-grounding`.

## Order Bugs.md status key from resolved to open (engineering, app v3.23.4 unchanged)

Placed `🔧 Local` above `🔍 Open` in `memory/Bugs.md` so the status key runs cleanly from resolved (`✅ Verified`) through shipped (`⏳ Verify`) and local (`🔧 Local`) to open (`🔍 Open`).

## The floating Focus timer is its own small window again, without video controls (app v3.23.4)

Reverts the v3.22.0 switch to canvas-stream Video PiP (bd7f4853) and its follow-ups
(1aa73d49, 5fa1e029, bfcc1ff2). Chrome draws LIVE, mute, captions, a seek bar and
title-bar buttons over a video PiP on hover and a page cannot remove them; the owner
prefers the control Document PiP gives (2026-12-14). Trade-off accepted: Document PiP
always shows Chrome's title bar with the site name and has a larger minimum size.
`focus.js`, `focus-test.mjs`, `util.js`, `token-parity-test.mjs`, `architecture/Focus.md`
and `Test-matrix.md` return to their pre-switch content (no other changes touched them);
the Float button CSS and the v3.23.3 PiP tokens are removed from `index.html`.
Checks: focus-test, token-parity, ci-invariants, test:changed.

## The floating Focus timer's progress bar and task name are full strength (app v3.23.3)

The video picture-in-picture frame reused in-app fill strengths (bar 20 %, track 8 %,
name 50 % white), which read as dark olive and grey in the floating window. Measured in
headless Chrome: the canvas → video step changes no colour, so the dimness was the palette.
New Focus-only tokens: `--color-pip-fill-bar` full accent, `--color-pip-fill-track`
16 %, `--color-pip-label` 78 % white; meeting PiP keeps `--color-pip-muted`. Chrome's own
hover controls (LIVE, mute, captions, timeline, title bar with the domain) belong to the
video player and cannot be removed from a page. Checks: token-parity (new tokens),
focus-test, before/after frame rendered from the real tokens.

## A late retried note reaches the screen, and a Trello card's stamped due time is not read as an appointment (BUG-194) (app v3.23.2)

BUG-194: background retries that answer after the 5 s wait
now replace an untouched default (`onLate`), completing BUG-193.

Trello due times: the voice comparison on 2026-12-14 built all three lines on a card
"due tonight at 21:07". TODAY never writes due dates; Trello's picker can stamp the time
the date was set. A card due time now counts only when its minute is a multiple of 5;
otherwise the card is "due today" (or tomorrow) with no clock, and it is not treated as
passed until the day ends. Checks in `nudge-evidence-checks.mjs`.

## Code comment uses a fictional task example (engineering, app v3.23.1 unchanged)

A `namesSubject` comment in nudge-evidence.js used a fragment of a real task as its example; it now uses a fictional one.

## Voiced lines about waiting tasks keep to the facts, and a retried note reaches the screen (BUG-193) (app v3.23.1)

From live trials on the owner's real list (2026-12-13): Butler wrote "two days'
progress" because the item said "last worked on"; `lastActive` only moves on a focus
session, so it now reads "Last focus session N days ago; progress unknown", and progress
words are rejected. Wizard and Butler write numbers as words, which a digits-only check
rejected; numbers in words are now checked against the facts. A two-word task can be named
by its main noun ("the decoration"). The verdict moved to `listedAllows` with checks in
`nudge-evidence-checks.mjs`; the writer aims under 20 words. Final real-list trial: all
three voices accepted. Also BUG-193.

## The morning note weighs your whole list, not just one recorded fact (app v3.23.0)

Found on the owner's real list (run read-only from their browser session, 2026-12-13):
the chooser only ever saw recorded facts (focus time, a partly ticked checklist); plain
tasks were dropped whenever one existed, carried no context, and a single fact skipped
the chooser entirely, so a half-done Trello card won every morning. A habit's daily
step also appeared as a task.

- `offeredOrdinary` offers recorded facts and plain items together; only a deadline due
  soon skips the chooser (`onlyWritten`).
- Plain tasks and cards carry how long they have been on the list and since they were
  last worked on (`listedBasis`); habit steps are not offered; the cap is 8.
- The chooser is told to weigh what has waited against progress already recorded.
- A picked plain item is written by the AI in voice (`_fetchListedNudge`), checked for a
  recognisable name, known numbers only, no pressure; otherwise the plain sentence.
- `wordingAllows` accepts a recognisable name (`namesSubject`: most key words) instead of
  the task's full title verbatim, which had rejected nearly every voiced line.

Live trial on the real list (Claude, three voices): before, every voice gave the plain
built-in focus sentence; after, the chooser picked the task waiting 13 days and two of
three voices wrote it in voice. Checks in `nudge-evidence-checks.mjs` fail on the old
code; `nudge-test` updated where it encoded "a lone fact skips the chooser".

## A half-done Trello checklist is mentioned once per two weeks, not every time a box is ticked (app v3.22.4)

The typed checklist observation keyed on the card plus its done/total counts, so every
tick made it a "new" observation and a card that stays half done could return morning
after morning. The key is now the card alone; the existing 14-day heard window applies.
Check in `scripts/fixtures/nudge-evidence-checks.mjs` (fails on the previous key).

Also adds `nudge-test` 3d.4, a messy-morning case: voice selected, a sync changes the
list during the first request, the window wakes, the next request gets a 503. It must
end within 3 attempts with the accepted line on screen; it fails on v3.22.1.

## BUG-192 test also checks the accepted line replaces the default on screen (engineering, app v3.22.3 unchanged)

`nudge-test` 3d.3 now waits until the visible morning note shows the accepted line,
not only the internal status.

## The morning note tries again when your list changes mid-write (BUG-192) (app v3.22.3)

See BUG-192.

## Restore the floating Focus timer (app v3.22.2)

Prepare the canvas stream's first frame when Focus opens so video playback can start before requesting Picture-in-Picture. Keep a direct Float control for browsers that require a fresh click. Exercise real playback in the browser fixture and verify the native window in Chrome.

## Full validation for the master promotion of v3.22.1 (engineering, app v3.22.1 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Voice comparison writes each card in its own voice (BUG-191) (app v3.22.1)

See BUG-191.

## "Detect SW updates on window focus and reduce poll interval to 5 min" (app v3.22.1)

The 30-minute `setInterval` was the only reliable update trigger when the desktop PWA stayed visible (macOS PWAs can keep `visibilityState: 'visible'` while backgrounded, so the `visibilitychange` check never fired). Added a `window.focus` listener so the check fires as soon as the user switches back to the app. Reduced poll interval from 30 min to 5 min as a backstop. Both are gated by a 10-second debounce to avoid duplicate inflight `reg.update()` calls on rapid focus changes.

## "Replace Document PiP with canvas-stream Video PiP in Focus mode" (app v3.22.0)

Document Picture-in-Picture always renders a browser toolbar (URL bar + close button) and enforces a minimum size of around 200 px. The Video PiP API floats a `<video>` element with no toolbar and no enforced minimum.

**Implementation** — `initPiP()` in `assets/focus.js` now creates a hidden off-screen `<canvas>` and streams it into a hidden `<video>` via `canvas.captureStream(10)`. When the tab is hidden and a task is active, `video.requestPictureInPicture()` opens the overlay. The canvas draws the task name, elapsed timer, and progress bar every 500 ms while PiP is open. MediaSession `play`/`pause` handlers wire to the focus toggle, giving the native PiP control row pause/resume behaviour. `_pipSync` and `_pipClose` are preserved as before.

**Tradeoffs** — The "Open" and "Rest" buttons from the Document PiP panel are gone; the native Video PiP ↩ button returns to the tab, and MediaSession play/pause replaces the custom pause CTA.

**Test** — `scripts/focus-test.mjs` test 12 updated: Document PiP mock (intercepting `documentPictureInPicture.requestWindow`) replaced with Video PiP mock (intercepting `document.createElement('video')`, mocking `play()` and `requestPictureInPicture`, stubbing `navigator.mediaSession.setActionHandler`). Verifies: PiP opens on tab hide, MediaSession play/pause are registered, `_pipSync` doesn't throw, `_pipClose` exits and clears handlers.

## "Fix compare vote visual and voice register (BUG-nudge-compare-vote-voice)" (app v3.22.0)

Two bugs in the nudge-compare panel introduced with v3.21.0:

**Vote visual (BUG-nudge-compare-vote-voice)** — `.nudge-compare-vote.active` was added as `btn-sm primary`, but `.btn-sm.primary` is CSS-scoped to `.connection-row-actions`; the compare cards sit outside that container so the class never matched. Fix: reverted to an `active` class and added a 2-declaration `.nudge-compare-vote.active` rule directly on the compare selector.

**Voice register** — Buddie and Wizard both produced "sir" (butler register) because `NUDGE_VOICE_DIRECTION` had no entry for `'quiet-friend'`, leaving Buddie with no direction, and Wizard had no explicit prohibition on formal address. Fix: added a `'quiet-friend'` direction (casual, no formality, never "sir"), appended `'Address the person as "you" — never "sir"'` to Wizard, and tightened Butler's direction to anchor warmth rather than dry wit. The fallback-gate `voiceActive` was also narrowed to only block raw-observation fallbacks for butler and wizard (the elaborate-styled voices), not for quiet-friend, preserving existing test coverage.

## "Add nudge voice compare mode in Connections" (app v3.21.0)

Added a "Compare voices" toggle in the Connections panel (below the voice selector). When on, the voice selector is disabled and three parallel AI calls fire immediately — one per voice — using today's task list. All three results appear at once with landed/missed vote buttons. Results are cached in sessionStorage for the day so reopening the panel doesn't re-fetch.

Votes are stored in `appMemory.nudgeCompare` (`{date, voice, text, reaction}`), trimmed to 90 entries, separate from the real morning nudge votes in `appMemory.spokenLines`. The namespaces never mix.

Compare calls bypass the morning-only time gate and epoch stale checks so they work at any hour. The `voiceOverride` param was added to both `_requestNudgeAI` and `_fetchDayNudgeAI`; a non-null override activates `compareMode`, which skips the epoch/hour checks and sets `selectionIsCurrent` to always return true. `compareVoices()` is exported via `Today.define('nudge', ...)`.

CSS: reused `.connection-card-header` and `btn-sm primary` to avoid exceeding the CSS ceiling on repeated rule bodies.

## Fix morning nudge fallback and voice direction when AI reading is rejected (BUG-nudge-voice-fallback) (app v3.21.0)

Two fixes to morning nudge voice quality:

1. When voice (butler/wizard) is selected and the AI reading fails grounding checks, the fallback now returns the rejected status rather than the raw `qualifiedLine` template. `_raceAINudge` then shows the stats line (task count / yesterday summary) rather than a voiceless "You have already given X some recorded focus." line.

2. Both voice direction prompts were revised to remove language that pushes the AI toward forward-projecting statements blocked by `broadAllows`/`alternateAllows`. Butler's "anticipate what they will need" replaced with "let what is here speak; your voice warms the manner, not the matter." Wizard's "what has been waiting, what the day quietly holds" replaced with "the small weight things carry on their own."

BUG-nudge-voice-fallback filed.

## The morning note keeps your votes on a slow start (BUG-189) (app v3.20.3)

`_morningFeedbackPolicy` waits up to 2.5s (was 300ms) for `feedback-policy.js`. See
BUG-189. Regression in `nudge-feedback-test` with a delayed,
service-worker-bypassed load.

## Repair Bugs.md archive pointer and status summary (engineering, app v3.20.2 unchanged)

Archive pointer was missing 10 bugs in the 120–154 range (120, 144, 146–147, 151–152, 154 long-standing gaps) and 7 recently archived bugs (158, 176, 181, 183–186). Status summary still said BUG-176 was open (it was re-verified and archived Dec 12) and did not mention the Dec 11 archival of BUG-181/183/184/186.

Fixes: archive pointer now reads 088–119, 120, 121–144, 146–154, 155–165, 167–179, 181, 183–186. Status summary clarifies BUG-176's arc and adds the Dec 11 archival note. The pre-existing "BUG-088–119" range issue (091/105/107/117 still active but implied archived) is flagged for the owner to decide.

## Refresh performance baseline to v3.20.2 (engineering, app v3.20.2 unchanged)

Performance baseline was last captured on Dec 1 at v3.17.15. Refreshed to v3.20.2 (Dec 11 run). Two budget failures are noted in the baseline: cold FCP worst 7004 ms (budget 7000 ms, 4 ms over — runner variance) and enterFocus worst 378.5 ms (budget 300 ms — single first-run JIT outlier; other 4 runs: 51/40/35/39 ms). These are measurement artifacts, not code regressions; the median values pass. CI uses the same budget checks and would fail these two on a noisy runner; they warrant monitoring.

## Remove the owner's personal name from public files; plain bug status key (engineering, app v3.20.2 unchanged)

The repository is public, and a personal name had spread through ~75 docs, notes,
comments and test fixtures. Every use now reads "the owner" (test fixtures use the
fictional name Alex). The Bugs status key returns to plain rows ("✅ Verified — Fixed
and checked", "⏳ Verify — Fix shipped, not checked yet", "🔍 Open — Still being
investigated"); the longer definitions had been added inside an unrelated fix commit
on October 31 and grew from there. `ci-invariants` now fails on a personal name in
any tracked text file and on a changed status key, so neither can drift back.
Commits now use the GitHub no-reply address.

## Archive BUG-158, 176 and 185 after the owner verified them (engineering, app v3.20.2 unchanged)

The owner confirmed the three fixes in regular use (December 12, 2026). Rows and details moved
to the archive with a dated the owner verification line; no runtime change.

## Verify and archive BUG-181, 183, 184 and 186; record a BUG-188 live trial (engineering, app v3.20.2 unchanged)

BUG-183/184/186 checked against deployed production v3.20.2 in a fresh browser profile
(error dot geometry and edge clicks, phone voice pill position and dream styles, the
voice row on desktop and phone). BUG-181 verified from real-use counts in the backup.
BUG-188 live trial was inconclusive and stays ⏳. Records moved to the archive with their limits.

## Morning nudge shows AI text with butler or wizard voice (BUG-nudge-voice-chooser) (app v3.20.2)

Voice direction was injected into the chooser request, which needs JSON output; the model returned prose instead, leaving voice mornings on the stats fallback. See BUG-nudge-voice-chooser.

## Document one release workflow for Claude and GPT sessions (engineering, app v3.20.1 unchanged)

Point Claude and GPT sessions to the established TODAY publishing procedure. Use one publisher and reuse its CI receipt across agent handoffs.

## Declare desktop input in the live About regression (engineering, app v3.20.1 unchanged)

Linux headless Chromium can report no hover or fine pointer. Give the About activity fixture desktop input before startup so the same Focus interaction is tested on Linux and macOS.

## Refresh activity stats while About is open (app v3.20.1)

About refreshes its activity counters and weekly chart after recorded focus, task and habit changes, day rollover, and Dropbox merges. The refresh keeps the readings and poems mounted. The browser regression confirms that a completed focus session and task checks and unchecks update About without switching panels.

## Service worker test declares a desktop pointer for the update card (engineering, app v3.20.0 unchanged)

v3.20.0's dev CI failed: `service-worker-test` waited for `#updateNudge`, but CI's
headless Linux Chrome reports no pointing device, so the desktop-only card's
`(hover: hover) and (pointer: fine)` check never matched (macOS headless passes it).
The test now launches with the same `--blink-settings` hover/fine-pointer flag that
`accessibility-test` uses.

## A desktop card offers restart once a new version has downloaded (app v3.20.0)

A downloaded update waits until every window closes (BUG-156), and a PWA relaunch
often keeps a window alive, so the new version could sit unseen for days. Now, on a
desktop pointer (`(hover: hover) and (pointer: fine)`), once `reg.waiting` exists
(at load or when an installing worker reaches `installed`), `platform.js` asks the
active worker how many TODAY windows are open (`TODAY_WINDOW_COUNT` over a
MessageChannel, answered from `clients.matchAll` in `sw.js`). With exactly one, a
`morning-nudge` card is inserted after `#dayNudgeReact`, so with no morning note it
takes the note's place. The card shows only the sentence; clicking it opens the
existing `.nudge-react` row with `restart` (accent) and `later`.

- restart re-checks the window count and calls `location.reload()`; the v3.19.2
  reload takeover (`reloadIntoUpdate`) hands over to the waiting worker in one stand-in
  navigation. If a second window has opened since, the card steps aside instead.
- later sets a sessionStorage flag, so the card stays away until the next launch.
- A visibility change hides the card if a second window has opened.
- Phones and tablets never see it. A worker without the handler gets no answer within
  1.5 s, so the card stays hidden until the first update that has the handler.

Tests: `service-worker-test` covers the card in the only window: after the morning
note, closed by default, a click opens and a second click closes, later removes it for
the launch. With two windows, neither shows it. The final phase now restarts through
the card's restart button instead of `page.reload`, still in exactly two navigations,
into the new build with a single cache.

## Reloading the only open TODAY window picks up a downloaded update (app v3.19.2)

Since BUG-156 (v3.7.5) a downloaded update waited for every TODAY window to close, so
Cmd+R in the desktop PWA kept serving the old version (the owner, 2026-12-10). The service
worker now hands over on the person's own reload:

- Only a reload navigation (cache mode no-cache/reload) in the only open window, while a
  complete update is waiting. Opening another window, background checks and a second
  open window never switch; nothing reloads on its own.
- The active worker messages the waiting one (`TODAY_RELOAD_TAKEOVER`); the waiting
  worker accepts it only from a ServiceWorker source, so a page (including an older
  deployed one) still cannot force a takeover, and legacy SKIP_WAITING stays ignored.
- The reload is answered by a dark stand-in page that reloads once the new worker takes
  control (2 s fallback), so the app boots once, from the new version. At most three
  stand-ins a minute, then the installed version loads as before.
- First update after this release still needs closing the PWA once, since the handover
  lives in the new worker.
- service-worker-test: waiting update changes nothing on its own; a page message cannot
  force it; reloading the only window takes it with exactly one stand-in navigation;
  existing two-window, manual-refresh and last-window checks unchanged.

## focus-test allows 30 s for a test page to start on a busy CI runner (engineering, app v3.19.1 unchanged)

Dev CI run 48652220439 (the v3.19.1 master promotion) failed when the 21st focus-test
page took over 15 s to start on a shared runner; the retry passed. First focus-test
flake in 30 dev runs. Its three start-up waits (page load, app ready) now allow 30 s;
a real start-up stall still fails, and app speed is gated separately by the
performance budgets. Test-only change.

## Full validation for the master promotion of v3.19.1 (engineering, app v3.19.1 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Task rows keep their email and web arrows with the last word and use the full width outside focus (app v3.19.1)

On desktop the task text reserved 32 px on the right for the focus-mode copy button on
every row, though only the focused row shows it. With the About panel open, a title
plus its TODAY tag wrapped early and the email arrow (↩) fell onto its own line with
space to spare (the owner, 2026-12-10, PWA).

- The 32 px are reserved only on the focused row in focus mode (`.focusing .task.focused
  .task-text`). Phones already had no reservation; the × keeps its space there because
  it is always visible.
- `_attachRowIndicator` (util.js) places the email (↩) and web (↗) arrows in a
  non-breaking `.task-end` group with the title's last word, so a wrap moves them
  together. Used by gmail.js and task-enrich.js.
- Measured at the PWA width with About open: the reported title now fits on one line
  (was two); on a 390 px phone the arrow stays beside the last word.
- gmail-test: the arrow and last word share a line when only the arrow would overflow;
  the phone tap-target check undoes the grouping before swapping titles.

## Full validation for the master promotion of v3.19.0 (engineering, app v3.19.0 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## The morning nudge weighs every source, including written deadlines, before choosing what to say (app v3.19.0)

On 2026-12-10 the morning line came from the first source checked (a task with recorded
focus, reworded by the Wizard voice until the fact was unrecognisable) while "Reset Claude
before 10 Dec 10 PM", due that night, was neither recognised as a deadline nor compared.
Eng review decisions R1–R7 (review record in architecture/AI.md):

- Gather, choose, write: typed observations, the pool pattern, written deadlines, timing
  clashes and list observations are gathered in code; one chooser request sees every
  unheard specific candidate, with the principle that a deadline due today or tomorrow
  carries more weight; the pick goes to its own writer. A single writable candidate
  skips the chooser. At most two requests per morning (was up to three in sequence).
- One clock reader for clashes and deadlines; reads day + month, weekdays, today,
  tonight, tomorrow, 12- and 24-hour clocks, Trello due dates; tentative wording and
  times without a day are not deadlines; a deadline is never cut by the six-option cap.
- A voiced line must keep its fact (focus, Soon/back, checklist, the deadline's day or
  time) or the plain fact line is shown; deadline lines may not urge, order or rank.
- With no AI line in time, the fallback names a deadline due today or tomorrow.
- Bare "on your list" restatements are offered only when nothing specific is left.
- Tests: nudge-evidence checks (deadline reading table, gathering, cap, repeat, fact
  words, deadline wording) and a nudge-test end-to-end case shaped like Dec 10 (chooser
  picks the deadline; picks the focus; slow AI shows the deadline). Existing nudge-test
  expectations updated where the approved flow changes request counts or the offering.
- The live trial against the real model (R7) runs before this reaches the owner's mornings.
- Live trial (scripts/nudge-chooser-trial.mjs, real model via the local Claude login, 30
  fictional mornings × current/new): on deadline mornings the new chooser picked the
  deadline 11/12 and once preferred a timing clash; mornings without a deadline behaved
  as before; a deadline a week away was not treated as one. Trial slips led to two
  narrow deadline checks: no free-time claims ("unclaimed", "free", "nothing else") and
  no "has a due". Rerun: Trello due today and the Dec 10 shape both name the deadline.

## Full validation for the master promotion of v3.18.13 (engineering, app v3.18.13 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Morning nudge voice dropdown matches Explore's fields; its arrow stays inside the box (app v3.18.13)

In Explore's Connections view the voice dropdown kept the panel's 8px right padding and a
32px height (sized like Explore's buttons) while Explore's key field is 48px. Stretched to
the full column in narrow desktop windows, the browser's arrow sat against the border.
It now uses Explore's field sizing (padding, text size, 48px height, 16px text on
phones) with 24px of right padding for the arrow. The Connections panel is unchanged.
Measured: 48/48px at 1200 and 760px, 52/52px at 390px. `platform-test` (narrow desktop
window) now checks the height matches the key field, the text size matches, and the
arrow has at least 20px of room.

## Rebalance CI shards with current suite timings (engineering, app v3.18.12 unchanged)

Use the median suite duration from four completed Linux dev runs that executed all 72 functional suites. Replaying a fifth run estimates 160 seconds for the slowest shard, down from 190 seconds. The change updates scheduling weights only.

## Give Space to Breathe on the active Focus row (app v3.18.12)

Keep keyboard completion on the explicit checkbox and outside Focus. Return keyboard Focus exits to the list without a visible highlight. Outside Focus, keyboard completion advances to the next open row or the add field when the list is done. Cover pause, resume, completion and Tab in the browser fixture.

## Recover morning readings from verified facts (app v3.18.11)

Keep valid task titles intact in the local sentence and apply the common safety and length checks. If that sentence cannot be used, recover with a different specific, current observation without sending another request. An empty, unreadable or rejected plain-text reply from the broad writer can also recover from a current specific fact. Cover the strip, About and a single feedback record in the browser fixture.

## Bring verified task clashes into the regular morning nudge (app v3.18.10)

Retire the Claude-only task-clash picker. Compare explicit pickup or availability times with cutoffs for the same item in the regular verified observation selection. Preserve the morning voice setting and existing feedback records. Guard ambiguous, stale and resolved task pairs in the evidence and browser checks. Wait for the Habits panel close control in the sidebar focus check.

## Ground morning nudges in recorded work (app v3.18.9)

Build candidate observations from typed current tasks and fresh Trello records, with source checks and repeat suppression through the existing observation-choice attribution. Keep the existing observation pool, Calendar and Sunday ownership. Remove aggregate carryover from ordinary AI context and guard tested unsupported time, age and waiting claims. Use a separately checked alternate from the same ordinary response when the primary makes an unsupported inference. Keep Calendar wording within its recorded gap comparison. Use verified observation IDs and local recovery when the evidence supports a reading but the model wording misses. Prefer previously unheard decisions and questions before simple recaps, and avoid repeating unchanged recent observations. Use explicit criteria for choices and avoid resurfacing unchanged alternatives after superficial edits. The nudge suite covers the evidence rules, source changes, fallback delivery and votes.

## Wait until startup accepts clicks to show the error dot (BUG-183) (app v3.18.8)

The desktop dot could appear during startup while the document was still inert. Keep recording errors and reveal the dot when startup enables input. Verified in standalone Chromium with a startup error and real pointer clicks after initialization.

## Keep the morning nudge voice selector aligned in narrow desktop windows (app v3.18.7)

Let the voice control use its own full row when the docked Connections panel is too narrow for the label and control side by side. Keep the native select and cover the narrow layout in a standalone Chromium app window.

## Add a device-local switch for the morning nudge trial (app v3.18.6)

Add an opt-in switch next to the morning nudge voice. It uses the existing device-local preference and Claude requirement. The Connections test covers enabling, restoring and disabling the preference.

## Full validation for the master promotion of v3.18.5 (engineering, app v3.18.5 unchanged)

Requested by release:cut --full: CI-Validation: full on the dev head before the exact-SHA fast-forward to master.

## Keep mobile task rows evenly spaced (BUG-187) (app v3.18.5)

On touch screens, remove hidden enhancement markers and Pomodoro counts from layout. Keep the 24px email button without increasing the line height, and keep completed tasks' visible counts. The Gmail browser suite checks the gap for short and wrapped titles and verifies the email card still opens.

## Make morning nudge trial fixtures deterministic (engineering, app v3.18.4 unchanged)

Build the trial tasks from one clock sample to keep IDs distinct across clock ticks. Prepare the vote and stubbed response before allowing generation. Assert the settled reading and retain the observed nudge and generation status on failure.

## Prepare an opt-in morning nudge observation trial (app v3.18.4)

Add a local test switch for verified task relationships. The picker prioritises time clashes and passes over simple restatements. Buddie calls out clear pickup and closing conflicts in plain language. Missed feedback follows the same pair of tasks through timing rephrases while the weekday, clocks and qualifiers agree. Changed timing is reconsidered. The trial is off by default.

## Sync the morning nudge voice between devices (app v3.18.3)

Back up the last selected voice with its timestamp. A newer choice wins, including an explicit return to Buddie. Older backups and unknown voice values preserve the current preference. The browser test checks the actual autosave payload and applies it in a separate device context.

## Release notes are checked before the tests; promoting to master writes its own note (engineering, app v3.18.2 unchanged)

- `npm run release:check --prefix scripts` (`release:cut -- --check`) reads the notes
  only and reports format problems: a missing body, a bug note with no change note to
  ship it, a `BUG-{slug}` reference with no bug note. `npm run test:changed` and `test:quick` run the same check
  first and stops in a fraction of a second, instead of failing at cut time after the
  full test run (happened twice on 2026-12-02).
- `release:cut -- --full` on the published dev head with no notes writes the
  full-validation promotion note itself (one commit on top of dev), instead of a
  hand-written note and an extra commit. On an unpublished plain cut it re-cuts with
  `CI-Validation: full`; on a cut that already has it, it does nothing.
- `release-cut-test` covers both.
- `reflection-episode-test` found its helper relative to the current folder, so it failed
  under `npm run … --prefix scripts`; it now finds it from its own location.

## Publishing rides out brief GitHub outages (engineering, app v3.18.2 unchanged)

`release:publish` no longer stops on a passing GitHub hiccup (it stopped on an HTTP 500
while watching CI on 2026-12-02, and on network drops before that).
- Read-only calls (GitHub API reads, `git fetch`, `git ls-remote`) retry up to three
  times, after 15, 30 and 60 s, when the error is a GitHub/network outage (HTTP 5xx or
  429, timeouts, refused, reset or unreachable connections). Any other error still stops
  at once.
- The CI watch only waits: if it drops while the run is still going, it resumes up to
  three times; the run's own conclusion still decides. After that it stops and says to
  resume with `--run <id>`.
- `git push` is never retried automatically.
- `release-publish-test` covers outages that recover, a long outage, a failed push, a
  404 and a failed run after a resumed watch.

## Editing a test or dev tool runs the tests that use it, not all 72 (engineering, app v3.18.2 unchanged)

- `ci-plan` (local `test:changed` and dev CI): a changed `scripts/*.mjs` runs the suites
  whose test file reaches it through static imports or by spawning it. A test edit runs
  that test; `release-cut.mjs` runs the release tests; `design-lint.mjs` runs the lint
  tests; a manual tool such as `css-compare.mjs` runs the base checks.
- Full runs stay for the scripts that select, run or record tests (`RUNNER_CORE`:
  ci-plan, ci-policy, css-owners, test-all, ci-execution, ci-shards, ci-final,
  ci-invariants, release-evidence, test-browser, browser-fixture, install-ci-browser)
  and anything they load, for package files, workflows, renames and new or removed
  scripts. App JavaScript boundaries (foundation, sync, tasks, connections, about…)
  are unchanged: they were reviewed in October with reasons, and narrowing them needs
  evidence first.
- Group dependents now apply to code files, not test files: a test edit cannot break
  a consumer. `ci-plan-test` covers both rules.
- Replaying the last 114 non-release commits: full runs 63 → 42; average suites per
  change 49 → 36. Master promotion keeps the full run.

## A style change to one screen runs that screen's tests, not all 72 (engineering, app v3.18.2 unchanged)

- `scripts/css-owners.mjs` holds the stylesheet ownership map (moved from design-lint,
  which now imports it), which screens show each file's markup, and which index.html
  elements belong to a screen.
- `ci-plan` (local `test:changed` and dev CI) selects contextually:
  - a screen's stylesheet: that screen's suites plus the groups showing its markup
    (Explore for Connections and Habits), plus lint, contrast, loader and precache
    checks; even for groups that are otherwise "run everything" (connections, tasks);
  - index.html: each changed line is placed. A line inside a screen's markup
    (e.g. inside `#configPanel`) or in a rule whose selectors all name one screen's
    tokens maps to that screen. Anything else (scripts, head, shared or spanning
    styles, an element's own opening tag, a change too large to place) runs everything.
- Replaying this week's commits: the morning-voice row fix would have run 14 suites
  (57 s) instead of 72 (~10 min); every commit that also changed JavaScript or shared
  styles still runs all 72. Master promotion keeps the full run.

## Morning nudge voice row fits the Connections panel on desktop and phone (app v3.18.2)

Ships BUG-nudge-voice-row-layout.

## Undo toast countdown and hover pause are tested; the triage accessibility check waits for the settled sheet (engineering, app v3.18.1 unchanged)

- task-actions-test: new check that the undo toast hides after its 5 s countdown, that
  hovering it pauses the countdown and its bar, and that leaving resumes it with the time
  left (page timers 10x faster). Removing the hover pause fails it. The existing delete +
  undo check stays: it covers removing the task, showing the toast and restoring the task.
- accessibility-test: the triage dialog's axe audit waits until the sheet's title, Keep
  all and list have finished fading in. A half-faded button read as low contrast once on
  a loaded machine (passed on retry).

## Two flaky tests wait for the real outcome; nudge test faster; optional parallel local runs (engineering, app v3.18.1 unchanged)

- splash-test: the DAY fade is checked on the animation's own clock (wait until it is a
  fifth in, then for both fades to finish) instead of fixed 270 ms / 480 ms marks, which
  failed on a slow CI runner (dev run 46667552391). A fade that does nothing still fails.
- task-actions-test: delete + undo waits for the toast and the removed row (up to 3 s)
  instead of a fixed row-exit time, which failed twice on v3.18.0 dev CI.
- nudge-test: the two AI wait-cap tests run page timers 10x faster with the same order
  and proportions (47 s → 40 s). A wrong cap (1 s instead of 5 s) still fails.
- test-all: `--jobs n` / `npm run test:quick` run suites side by side; timing suites run
  alone afterwards. Default stays one at a time: 4 jobs halved a full run (591 s → 291 s)
  but on a busy machine each of four runs flaked a different timing suite. CI unchanged.

## Task enrichment cache syncs across devices via Dropbox (app v3.18.1)

The owner (2026-12-02). `dropbox.js` now includes all `agent_enrichment_*` localStorage entries in the backup payload as `task_enrichments`. Both `mergeRemoteData` and `dropboxRestore` apply entries using MAX-by-`fetchedAt` merge: newer entry wins, absent local always writes. `_agentRestoreAllIndicators()` is called after import so indicator dots repaint immediately. Validation (taskText match, boardId match, TTL) stays in the existing `_getCache()` read guard. Net result: enrich once on any device, all others get the card at no extra API cost.

## Full validation for the master promotion of v3.18.0 (engineering, app v3.18.0 unchanged)

The owner asked to push to master (2026-12-02). Master is at v3.17.6. The first full candidate (3b2fef6d, v3.17.15) passed full CI but was no longer the dev head when it finished (v3.18.0 landed); the owner chose to promote dev including v3.18.0. This engineering cut requests `CI-Validation: full` on the dev head (4f4330b5), whose own dev run failed once in `task-actions-test` (undo toast row not rendered; passes locally on that commit).

## Choose a voice for morning nudges (app v3.18.0)

Connections saves the morning nudge voice on the device. The default uses the original writer instructions. The Butler and Wizard add instructions about how to express the reading. Browser coverage checks the setting and the outgoing morning requests.

## Full validation for the master promotion of v3.17.15 (engineering, app v3.17.15 unchanged)

The owner asked to push to master (2026-12-02). Master is at v3.17.6; this engineering cut requests `CI-Validation: full` on the dev head (4a7da2fb) before the exact-SHA fast-forward.

## The panel-switch animation is inline, one less request before the first frame (engineering, app v3.17.15 unchanged)

`assets/sidebar.css` held only the panel-switch fade (`exViewIn`, `.ex-view-in` and its
reduced-motion rule) but was a stylesheet linked in the head, which holds the first frame
until it downloads. The three rules now open the first inline `<style>`, where the link
stood, so their cascade position is unchanged. The file, its precache entry and its CI
classification are removed.

No visible change: css-compare 41 views identical vs dev; in the browser the fade still
runs (`exViewIn`, one animation) and is off under reduced motion; the page no longer
requests the file.

## Start-up speed baseline re-recorded for the current app (engineering, app v3.17.15 unchanged)

The stored performance baseline was from v2.106.0 (2026-10-29), so the local gate refused
to run. Re-recorded on v3.17.15 (five runs, mobile-like CPU, 1.6 Mbps): budgets pass.
Limits in `scripts/performance-budgets.json` are unchanged.

- Cold start: FCP 6564 ms and LCP 9796 ms (median; were 6964 / 10116), total blocking
  0 ms worst (was 511), interactive 6512 ms worst (was 7156).
- Warm start: FCP 132 ms worst (was 1348).
- Add task 3–16 ms, enter focus about 37 ms. One earlier run had a single 112 ms first
  add (over the 100 ms limit); two runs after it passed with every add under 16 ms.

## Copied style rules for the same piece are now one rule (engineering, app v3.17.15 unchanged)

CSS architecture T8. No visible change.

- Seven rules that were copies for the same piece become one rule each: the focus-mode
  recede for section headers and the Habits panel header; the Gmail and agent focus
  cards' meta line, action row and small links; the fade under the header and under
  pinned section headers; the quiet week blocks (today's nudge, noticed); the two
  Connections card titles.
- Design lint ceilings drop to 173 `#id` rules, 27 `!important`, 20 repeated bodies.
- The other 20 repeats are coincidences (hover states and different components that
  happen to share three declarations); merging them would tie unrelated pieces together,
  so they stay, and the ceiling stops them growing.
- css-compare gains a `focus-cards` view (Gmail and agent card pieces, week blocks).
  41 views identical vs dev.

## Links open in system browser when running as installed desktop PWA (app v3.17.15)

The owner (2026-12-01). External link clicks in standalone/window-controls-overlay mode now escape the PWA window. `platform.js` registers a capture-phase click listener (runs only in standalone mode) that intercepts `<a href>` clicks on external origins, prevents default, and calls `window.open(url, '_blank', 'noopener,noreferrer')` so Chrome routes them to the system browser. Same-origin navigation is unaffected. The OAuth calendar popup (which uses `window.open` directly, not `<a>` tags) is unaffected.

## Habits' styles live in their own file (engineering, app v3.17.14 unchanged)

CSS architecture T7, last screen (Habits). No visible change.

- 67 rules from `sidebar.css` (daily-task mark and link, edit row actions, the daily-task
  editor) and 59 from `index.html` (rows, check, history dots, strength, countdown,
  edit and add rows, phone layout) move to `assets/habits.css` (precached), in their
  original order. `sidebar.css` keeps only the shared panel-swap animation. Rules shared
  with task rows (focus outline, drag, touch, hover handle) and the focus-mode and
  Explore rules that mention a habit stay inline: they apply while Habits is closed.
- Habits still opens at once: `habits.css` warms at idle. The sidebar gains `styles` on
  a panel registration; `sidebar.open` opens at once when that file is in, otherwise
  waits for it (a second tap does not double up; a close or another panel in the
  meantime wins), and if it cannot load the panel stays closed with "Could not open
  Habits. Try again."
- Lazy files' fixed order gains habits (after connections).
- css-compare: new `habits-states`, `habits-edit` and `habit-editor` views. Views now pin
  the clock to noon unless they ask for evening, so the 8pm bar cannot appear depending
  on when the tool runs. 39 views identical; dropping one moved rule fails 7.
- `styles-loader-test`: failed load keeps Habits closed; an early double tap opens it
  once, styled, after one request.

## Verify the emotional tone prompt in the dream browser test (engineering, app v3.17.14 unchanged)

Update the browser fixture to check that the AI reading request distinguishes feelings in the dream from waking reactions, keeps inferences tentative, and ends with one open question. The test still checks the exact retelling sent, provider selection, capture, display, and private storage. This repairs the stale wording assertion that failed in dev CI run 46730653129.

## Keep emotional tone in dream readings (app v3.17.14)

The retelling keeps the speaker's words for feelings and distinguishes feelings during the dream from reactions on waking. The reading ties feelings to specific moments, keeps inferences tentative, and ends with an open question about the dreamer's own associations. Symbols remain grounded in concrete images. The private file and synced index formats are unchanged. DreamBank and meeting extraction unit tests cover the existing request and storage paths.

## The Connections panel's styles live in their own file (engineering, app v3.17.13 unchanged)

CSS architecture T7, third screen (Connections). No visible change.

- 39 rules from `sidebar.css` and 25 from `index.html` (cards, rows, expanded board picker,
  offline banner, privacy note, AI key inputs, your-name card and chips, the phone
  stacking and check mark, forget hover) move to `assets/connections.css` (precached), in
  their original order. The rule that sizes every text input on phones stays inline.
- The panel never opens unstyled: `connections.css` warms at idle; `toggleConfig` and the
  Trello error path open through `whenStyled` (run now if loaded, otherwise wait; on
  failure stay closed with "Could not open Connections. Try again."). Explore loads it
  together with its own file before it shows, since it mounts the panel.
- Found by css-compare: Explore's overrides tie with Connections rules at equal
  specificity, so whichever file loaded last won. The shared loader now inserts lazy
  files in a fixed order (connections, memory-view, triage, capture, exploration),
  whatever loads first.
- css-compare: new `connections-states` and `explore-connections` views, and the style
  record now includes border, radius, shadow, weight, line height, letter spacing,
  visibility and size (the Explore border change showed only in pixels before).
  33 views identical vs dev.
- `styles-loader-test`: failed load keeps Connections closed; an early open waits and
  opens styled after one request; connections.css stays ahead of exploration.css even
  when Explore's file loaded first.
- Design lint: connections.css owns the panel's classes; exploration.css is a declared
  guest; the all-inputs phone rule is a listed spanning rule.

## The evening review sheet's styles live in their own file (engineering, app v3.17.13 unchanged)

CSS architecture T7, second screen (triage sheet). No visible change.

- 41 sheet rules (overlay, panel and its bar-to-sheet morph, header, rows, badges, finished
  state, countdown, undo) and the reflection prompt shown inside it, with its reduced-motion
  rule, move from `index.html` to `assets/triage.css` (precached). The 8pm bar, its buttons
  and the reason rows the task list reuses stay inline.
- The sheet still opens instantly: `triage.css` warms as soon as the 8pm bar appears. The
  shared loader gains `ready(name)`; if a tap beats the file, the sheet waits for it and
  then opens, and if the file cannot load the sheet stays closed with "Could not open the
  review. Try again." It never opens unstyled.
- `styles-loader-test` proves a failed load keeps the sheet closed, an early tap (file
  delayed 600ms, tapped twice) opens it styled after one request, and the service worker's
  precache requests are no longer counted as page loads.
- css-compare gains a `triage-done` view (decided rows, reasons, summary, undo, reflection
  prompt in each state). 29 views identical vs dev; dropping one moved rule fails it.
- Design lint: triage.css owns the sheet's ids, `.triage-*` (except the bar's shared
  pieces) and the reflection prompt classes.

## Memory's styles live in their own file (engineering, app v3.17.13 unchanged)

CSS architecture T7, first screen (Memory). No visible change.

- 25 Memory-only rules (blocks, headers, footer, clear and confirm actions, dream and
  memory row actions, new-dot, reveal animation) and 7 reflection rules shown inside
  Memory move from `index.html` to `assets/memory-view.css`, ahead of its existing rules
  so their order is unchanged. Memory already awaits that file before rendering.
- The rows and actions Explore also uses (`.memory-item`, `.memory-item-text`,
  `.memory-type-name`, `.memory-item-btn`) stay inline and start the "Shared components"
  section.
- Design lint: memory-view.css now owns `.memory-*` (except the shared four), the Memory
  reflection classes and `.dream-recurrence`.
- css-compare gains a `memory-rows` view (desktop and phone) that injects every Memory row,
  action and reflection state with the real classes, since the seed has none. 27 views
  identical vs dev; dropping one moved rule fails 6 views.

## Design lint knows which file owns each screen's styles and keeps CSS counts falling (engineering, app v3.17.13 unchanged)

CSS architecture T5 and T6 (eng review 2026-11-30).

- `scripts/design-lint.mjs` check 10, ownership map: capture.css, exploration.css,
  memory-view.css and sidebar.css list the class/id tokens they own; a rule using an
  owned token in any other file fails with `file:line` and the owner. Shell pieces that
  stay inline (Explore sheet and scrim, the meeting pill) are exceptions.
- Check 11, ceilings at today's counts: 174 `#id` rules, 28 `!important`, 27 repeated
  rule bodies (3+ identical declarations). Rising fails; falling fails until the ceiling
  is lowered, so the counts only go down.
- `design-lint-css-test` proves both: a capture rule in exploration.css fails naming
  capture.css; a new `#id` rule fails; a removed one asks for the ceiling to drop.
- Design.md gains "CSS structure" (layers, ownership, loader, load order, precache, PiP,
  no `@layer` yet, how to move CSS with css-compare); Tokens.md points to it.

No app code or CSS changed.

## CSS safety steps before any further CSS moves (engineering, app v3.17.13 unchanged)

Implements T1–T4 of the CSS architecture eng review (2026-11-30, plan `can-dev-design-20261130-css-architecture.md`):
- T1: `design-lint` checks `assets/*.css` with the same colour, motion and token checks as inline styles, reporting `file:line` (`design-lint-css-test` proves a raw colour and a raw motion value in a CSS file fail). The four existing CSS files were already clean.
- T2: `scripts/css-compare.mjs` renders 25 views from a base revision and this checkout (6 screens at rest, capture sheet, phone voice pill, focus on a task and a habit, triage bar and sheet, reduced motion; desktop and phone) and compares computed styles exactly and pixels within 2 levels; settles on network idle and loaded stylesheets, freezes looping animations and the live focus timer, and re-renders a differing view once. Verified identical against dev and against itself, and it flags the v3.17.11 phone voice-pill regression.
- T3: one shared loader `Today.use('styles').load(name)` (util.js) replaces three copies (exploration, memory-view, capture): one promise and one link per file, rejects and forgets on failure so the next call retries. The voice pill never unhides without its styles; a meeting or voice note does not start if they fail (`styles-loader-test`).
- T4: `service-worker-test` fails when any `assets/*.css` is missing from `CACHE_APP_SHELL`.
Housekeeping documents running the comparison before CSS changes.

## Show the AI habit task first when online (BUG-185) (app v3.17.13)

Fresh habit tasks previously showed the saved action while the AI request was running, so the wording could change on a healthy connection. Wait for up to three attempts before showing the saved action. When offline, show the saved action immediately and retry on reconnect if the task is still untouched. Dropbox merges the other device's suggestion before local reconnect retries. A checked fallback remains an explicit choice, and a stale fallback does not reopen exhausted retries. Browser fixtures cover a slow successful response, retry exhaustion, reload, reconnect and Dropbox merge ordering.

## Phone voice pill back above the add bar; dream text always styled (BUG-184) (app v3.17.12)

See BUG-184.

## util.js registers the capture-style module only inside the app (engineering, app v3.17.11 unchanged)

The previous engineering release failed `timezone-test` and `mailto-test`, which load util.js in Node without the `Today` runtime; `Today.define` threw. Registration is now guarded with `typeof Today === 'object'`.

## Capture-style loader is a Today module, not a new global (engineering, app v3.17.11 unchanged)

v3.17.11 dev CI failed `component-contract-test`: the new `_captureStyles()` was a top-level function, growing the global compatibility surface to 121 (cap 120). It is now `Today.define('capture-styles', { load })` in util.js; meeting.js and voice-capture.js call `Today.use('capture-styles').load()`. Behaviour unchanged.

## Voice and meeting styles load on their own, outside the start-up page (app v3.17.11)

The owner (2026-11-30), step 1 of moving CSS out of index.html one screen at a time. The ~284-line voice note / quick-capture / meeting and dream review section moved to `assets/capture.css` (precached in sw.js, CI group `meeting`). `util.js` `_captureStyles()` loads it once: warmed at idle when the meeting module starts, started at the beginning of a meeting and a voice note, and awaited before the voice pill and the quick-capture pill unhide; all three elements carry the `hidden` attribute, so nothing can show unstyled. A failed load resolves anyway so recording never blocks. The splash was not needed for this. Verified: 14 views (main, Connections, Memory, Habits, Explore, About and the capture UI forced open, at 1200 and 375px) are pixel-identical with unchanged computed styles.

## Remove CSS for 13 classes nothing uses (app v3.17.10)

The owner (2026-11-30). A scan of 508 CSS classes found 16 never referenced outside their own rules; `source-dropbox/-trello/-sync` are built dynamically (`error-monitor.js`) and stay. Removed rules for `config-grid`, `config-field`, `config-input`, `config-hint`, `config-actions`, `config-title-row`, `ai-nl-input`, `memory-type-desc`, `memory-block-action`, `app-date` (index.html) and `ex-today`, `ex-secondary`, `ex-thinking-dots` (exploration.css); shared selector lists keep their other members. Verified: 12 views (main, Connections, Memory, Habits, Explore, About at 1200px and 375px) are pixel-identical before/after, and every visible element's computed style is unchanged.

## Stop syncing the two pre-2.19.0 nudge-dismiss fields (app v3.17.9)

The owner approved (2026-11-29) after a read-only review of `dropbox.js`: of all legacy branches, only `trello_nudge_dismissed` / `morning_nudge_dismissed` in `_DISMISS_SYNC` were clearly dead (pre-2.19.0 devices, August 2026; the code said "remove once all devices are past 2.19.0"; every device is on v3). Removed both rows; old backups carrying them are ignored. Kept on purpose, because the owner's backup still needs them: the `_legacy` keyword/reason formats (3,104 of 3,552 keywords), the single-name fallback, habit dates without events and the legacy-token guard. `dropbox-test` now checks the retired alias is ignored and no longer written; `nudge.js` keeps its one-time local prune of the old keys. Sync.md updated.

## Housekeeping describes the new baseline publish checks (engineering, app v3.17.8 unchanged)

Documents the change in the previous release: every publish runs smoke-test, design-lint and ci-plan-test locally; `release:cut` lints its own About copy.

## Every push runs lint and the CI-plan check locally; release:cut lints its own copy (engineering, app v3.17.8 unchanged)

The owner (2026-11-29), CI reliability item 1. Two of the last dev failures were slips the local checks could not see: an emoji-capable ↩ in About copy written by `release:cut` (design-lint) and an unclassified new file (ci-plan-test). `release:publish` now always runs smoke-test, design-lint and ci-plan-test locally, and `--suites` adds to that baseline instead of replacing it. `release:cut` runs design-lint on its output before committing and restores the files on failure. Tests in `release-cut-test.mjs` and `release-publish-test.mjs`.

## triage-test waits for real animation end instead of guessed delays (engineering, app v3.17.8 unchanged)

The owner (2026-11-29), CI reliability item 2. `triage-test` failed about 1 in 4 local runs: four fixed delays (250–600 ms) guessed when the sheet morph and title fade were done, so under load the touch or measurement landed mid-animation. A new `animationsSettled()` waits for the element's own animations to finish (child timers such as the countdown are excluded on purpose); deliberate waits (holding past the countdown, mid-animation samples) are unchanged. 6/6 local passes after the change. Measured before touching others: nudge-test, meeting-test, gmail-test and assistant-test passed 3/3 each, and habits-test/sidebar-test had already been fixed by other sessions, so they stay as they are.

## Remove six unused functions and fail CI on new dead code (app v3.17.8)

The owner (2026-11-29). New `scripts/dead-code-test.mjs` (tooling group) fails when an app function in `assets/` or `index.html` is called by nothing in the app, or only by tests; a reviewed ALLOWED list holds exceptions (empty). First run removed: `continueTicking` (focus.js), `_getTriageHistory` (triage.js), `_kwCount` (util.js), `_suggestionStableBucket`, and the test-only wrappers `_suggestionOutcomeStats` / `_suggestionPerformanceContext` (insights.js); `suggestion-outcomes-test` now calls `suggestion-policy` directly. Verified the check fails on the previous code with exactly these six.

## Every test suite uses the pinned test Chrome, locally as in CI (engineering, app v3.17.7 unchanged)

The owner (2026-11-29). 43 suites defaulted to the installed Google Chrome locally while CI used the Chrome for Testing build pinned by Puppeteer; one suite hard-coded a worktree path. New `scripts/test-browser.mjs` `chromePath()` returns `CHROME_PATH` when set, else the pinned build from the repo or a shared `~/.cache/today-ci-browser` cache, installing it once if missing. Each suite calls it itself, so direct runs match runner runs. The performance tool keeps its own browser setup (CI already passes it the pinned build). Effect: `reflection-feedback-test`, which crashed on the Mac with "Target closed", now passes locally; `triage-test` still fails intermittently on fixed-delay animation checks (separate wait-replacement work). CI behaviour is unchanged (it already set `CHROME_PATH`).

## Classify the dev-hours ledger for CI and keep minutes in it (engineering, app v3.17.7 unchanged)

v3.17.7 dev CI failed `ci-plan-test`: `memory/dev-hours.json` had no CI classification (`scripts/ci-plan.mjs` now maps it to tooling). The ledger now keeps 4 decimals so rounding to 0.1h cannot drop minutes across many small cuts; About still shows whole hours.

## About's build time now counts agent-active hours (533h) (app v3.17.7)

The owner (2026-11-29): DEV_HOURS should grow with real work, measured as agent-active time only. New `scripts/dev-hours.mjs` reads local Claude Code and Codex session timestamps on TODAY (15-minute idle split, parallel sessions counted once, no multiplier); `release:cut` adds the time since `memory/dev-hours.json` `through`, rewrites DEV_HOURS and commits the ledger. Calibration: from mid-October, when both logs are complete, earlier manual increases tracked measured time about 1:1 (0.7–1.1). Starting value 533h = 501h (Nov 10) + 32h measured to 2026-11-29. Test in `release-cut-test.mjs`; Housekeeping rule updated.

## Full validation for the master promotion of v3.17.6 (engineering, app v3.17.6 unchanged)

The owner asked to push to master (2026-11-29). `release:preflight` found no reusable full proof for the dev head (32a9f0c1), so this engineering cut requests `CI-Validation: full` on identical application code before the exact-SHA fast-forward.

## Remove the spent other-email action from the focused task (app v3.17.6)

The existing alternative lookup already permits one attempt per visit, but kept
its disabled try-other-email CTA visible after completion, including alongside
the unavailable message. Render that action only before it is used or while its
lookup is pending. Keep looking… disabled during the request and preserve the
existing failure explanation and Undo/show-email recovery. Restoring and hiding
the source cannot revive the spent action. Search scope, request bounds, source
ownership, feedback and draft behavior retain their existing contracts.

Actual-component regressions assert the control is absent after no-result and
failed lookups, after successful replacement followed by rejection, and after
restoring/rejecting the original. Preserve pending/busy, original recovery,
no-extra-request, desktop/320px and axe checks. The no-result assertion fails
against the prior runtime in `.context/fresh-klcwkk/receipt.json`. Fixtures do
not establish why the user's live lookup failed.

Verification: Gmail feedback, Gmail integration and invariants pass (3/3, no
flaky results) in `.context/fresh-4EVgGS/receipt.json`. This is local fictional
browser evidence, not live account or installed-device acceptance.

## Give the desktop error dot its actual intended click area (BUG-183) (app v3.17.5)

Correct the desktop indicator's border-box dimensions to 24×24px. The prior
12px width and height already included its transparent borders, leaving a
12×12px target with no painted center despite the earlier intended 24px area.
The native standalone browser fixture measures the real target and uses center
and transparent-edge mouse clicks to verify the log opens and closes. Keep
installed-device acceptance separate from isolated browser proof.

## Verify nudge feedback interrupted before an optional reason (app v3.17.5)

Extend the actual-startup desktop/touch nudge feedback cases with a real reload
after not really, while reasons are still open and before dismissal. Assert the
saved miss and accepted sentence survive without an invented reason, dismissal
or replacement request. Reopen through the reading without voting again, verify
the selected vote and four usable choices, then exercise both reason submission
and tap-to-close without a reason. Preserve the existing uninterrupted cases
and post-dismissal reload checks. No runtime or UI changes.

Verification: `.context/fresh-dwYnBw/receipt.json` passes nudge-feedback and
invariants (2/2, no flaky results). Four additional actual-reload paths cover
desktop/touch and reason selection/closing without a reason. Earlier receipts
`.context/fresh-tSQCtw/receipt.json` and `.context/fresh-Z7f5L7/receipt.json`
preserve the failure at reason submission after successful vote restoration:
the driver clicked before cached startup entrance settled. Pointer actions now
wait for visibility, non-inert ancestors, completed ancestor animations and a
reachable hit target; completion asserts the handler's persisted outcome.
Deadlines are unchanged. These fictional browser checks do not establish
installed-device acceptance.

## Tapping a HOW DAYS FELT vote twice keeps it (BUG-182) (app v3.17.4)

See BUG-182. `feedbackVote()` no longer toggles; undo and clear vote pass an explicit null.

## Keep nudge feedback consistent across the task list and About (BUG-181) (app v3.17.3)

Task-list misses now save the vote before offering the existing optional reasons.
Choosing a reason or tapping the reading again completes the daily dismissal;
landed still dismisses immediately. Current-day Today votes in About use that
same dismissal without stealing About focus or closing its optional reason row.
The saved sentence is retained and voting never requests a replacement.

Regression coverage exercises real startup and desktop/touch feedback controls,
reason selection and tap-to-close without a reason, About votes, inert closing controls, focus and
same-day reload. Existing nudge cases retain later-tick dismissal and latest
merged-record controls. BUG-155 remains historical evidence of the prior flow.

## HOW DAYS FELT stops repeating an insight you said didn't land (BUG-180) (app v3.17.2)

See BUG-180. `feedback-policy.js` `suppressed()` gains a 4-evening/14-day return rule and two-miss retirement; `reflections.js` passes today's date. Unit tests added.

## Declare desktop input in the focus-history lifecycle fixture (engineering, app v3.17.1 unchanged)

Dev candidate c50b8324 (app v3.17.1) passed seven Mac checks, but Linux run46146719970 failed both day-lifecycle attempts waiting for the new restored Focus session to earn25minutes (line435). The fixture relied on native hover input; Focus intentionally returns before registering restoration on a no-hover device. Declare the same full desktop hover/pointer model used by the existing Focus suite before app startup. Keep real focus restoration, queued uploads, rollover, polling/reconnect, reload and stale-repair assertions unchanged; do not raise timeouts or change the app's mobile guard. A coarse-pointer negative control confirms Focus is not registered, no minutes are earned and the saved session remains; the desktop fixture separately requires registration. Owning suite plus invariants pass in fresh-UtWJNW (2/2, zero failures/flakes,24.9s). Preserve the failed Linux artifacts under .context/publish-lD33lm/failed-shard. This is a test-driver correction; application/SW version and bytes remain3.17.1. Installed incident cause, recovery and BUG-176 verification remain open.

## Retain past-day focus counters during delayed sync (BUG-176) (app v3.17.1)

Reopened BUG-176 after the owner reported Friday November 27 focus time disappearing after it had been visible. Reproduce an independent loss path with the actual component: a past-day dated remote live counter is ignored after local rollover when no equivalent history row exists. Fold that valid counter into history by existing per-field maximum in both sync and manual Restore, preserving date boundaries, richer rows, replay idempotence and the existing schema/retention. No live-account cause or recovery is claimed. Existing pre-fix reproduction fails on missing retained minutes; owning/adjacent tests cover sync, Restore, missing history, richer rows and invalid/current/future counters. Publication and installed acceptance remain separate.

The subsequent engineering audit follows the existing BUG-066 value/date-unit contract: bank a local past-day pair before adopting a today pair even when the number is equal or smaller, including manual Restore. A poorer shared focus snapshot queues normal repair even if this device’s richer state did not change. Shared fictional Dropbox tests exercise actual restored focus completion, queued upload, writer/receiver-first rollover, rendered About, both reloads, automatic stale-row repair and a quiet converged pull. No transport/tombstone/zone/auth/schema/routing rewrite or concurrent-total summation.

Pre-publication specialist review replaced an ineffective global autosave spy with the actual merge-result contract and a poorer-snapshot negative control; transport-upload assertions remain. Corrected owning-suite and invariant checks pass in fresh-ypJERl (2/2, zero failures/flakes). Prior six-suite runtime evidence remains; release publication runs exact-candidate checks again.

## Full validation for the master promotion of v3.17.0 (engineering, app v3.17.0 unchanged)

The owner asked to push to master (2026-11-26). `release:preflight` found no reusable full proof for 66329482 (its dev run covered selected suites), so this engineering cut requests `CI-Validation: full` on the identical application code before the exact-SHA fast-forward.

## Habit daily tasks learn from what you do, not from notes (app v3.17.0)

**Why (the owner, 2026-11-26):** suggestions felt "a bit dummy … random"; 6 of 9 habits have no note, and the old progression only adapted habits with a note (`progression()` returned baseline without one) and reset after any settings edit; "harder" days came from a fixed every-4th-day timer (`stretchDay`). Design + eng review + Codex outside voice: `~/.gstack/projects/fixingman-TODAY/can-dev-design-20261126-habit-daily-tasks.md`.

**Signals (`habit-task-policy.js`, pure `signals()` / `load()`):** usual time and stack partner from daytime check times (night logging ignored; partner must be checked before), recent outcome of AI-written tasks, heavy-day record from saved day loads, reduction goal from name/note, avoid list, own-way. Day load from carry-over vs 14-day median, calendar busy hours via `timingSnapshot()` (only when its day equals the habit day, so not between midnight and 3am), and yesterday's habits from completion records (not the midnight snapshot). Size replaces the 4-day timer; a heavy day alone never shrinks a habit that holds on heavy days. New principle-only prompt; labels only reach the model (plus the partner habit's name). Rules 35 guard on task text.

**Feedback:** habit tasks get their own reasons in the delete toast and evening review (too hard / not useful / did it my way), stored as `dismissReason` on the habit-day occurrence and kept out of task let-go statistics. "did it my way" checks the habit; Undo removes only the check that tap made (`reasonCheckAt`).

**Sync:** occurrence merge no longer treats automatic expiry as an explicit change (a stale device can't erase a reason), and `load` merges on its own (calendar-informed beats partial, else first write). `clean()` validates the new fields.

**Cleanup:** removed dead `changeToday()` (no caller since v3.10.0) and `_getProactiveObservations` / `_pickObservationToMention` (test-only).

**Tests:** `habit-task-policy-unit-test` (signals, night logging, reversed partner, sizes and spacing, heavy-day holds/slips, reasons, reduction, load, merge/clean), `habit-tasks-test` (payload labels, load stored, habit reasons in the toast, no task stats, my-way check and Undo, independent check kept, ordinary tasks keep four reasons), `triage-test` (evening review habit reasons), `insights-test` (dead code removed).

## Make phone context directly callable (app v3.16.3)

The Focus web-context card can show a phone number while offering no calling action. Add a native, accessible “☎ Call” link for the first explicit, valid international number on a call-intended card, including existing cached cards. Keep any HTTPS source link, labelling it Website when it previously said Call. Only explicit activation opens the device's configured calling app; no automatic call, extra lookup, location inference, new retention or prompt change. Do not infer country codes from national numbers, parse hours/dates as phones, dial overlong numbers or optional-trunk notation, or use a possibly truncated number at the body cap. Existing hidden/current-card controls fence the action.

The real-component task-enrichment regression fails before this repair and covers cached rendering, intercepted native keyboard activation (no real call), no extra lookup, invalid/ambiguous input, source-link preservation, hide, desktop/320px layout, 24px target and axe. Device-specific dialer handling and live source-number accuracy remain separate acceptance checks.

## Visible feedback when another email cannot be shown (BUG-179) (app v3.16.2)

The Gmail context retry announced an unavailable replacement only through the screen-reader announcer, then returned to a disabled action with no visible explanation. Show a visit-local status beside the existing controls for empty/failed lookups, expose the pending busy state, and retain the original email's restoration action. Do not infer a no-match result from a transport failure, broaden the search or add retries/storage. The existing real-component empty/error/held-request regressions now cover visible feedback, accessibility, narrow layout, request bounds and restoration; the empty case fails before the repair.

## Rhythms like "you tend to get most done in the afternoon" are back, and a habit comeback gets a warm word (app v3.16.1)

The owner (2026-11-26): v3.16.0 went too far; describing observed rhythms is useful and not a habit issue. Rules 35 restated: rhythms may be personal ("you tend to…", "you usually…"); no character judgements, identity labels, always/never about the person, or praise of character. Restored the original rhythm lines in `_memoryForAI` and observation text (peak hour, late additions, task lifespan, morning planning without "Good instinct"); kept "N tasks have been pulled back from Soon so far" instead of "tends to overestimate future availability". The owner asked to respect the tuned prompts: the morning (×2), About, Explore and evening-reflection prompts are restored byte-for-byte to their pre-v3.16.0 text; Rules 35 is enforced in code (context lines, candidate text, shared output guard). The one remaining prompt edit is Memory patterns: "stable traits across weeks" → "stable patterns across weeks", because it asked for traits. `habit-return` insight now invites a brief warm note about the comeback itself ("good to see"), never praise of the person (the owner chose the middle option over plain fact or praise). `_observationTextIsGrounded` now rejects always/never about the person, "overestimat", "procrastinat", "night owl", "morning person" and "good instinct", and allows "you tend/usually". Tests updated (`insights-test`, `observation-pool-test`); Personalization.md and AI.md follow.

## The morning line notices when a habit comes back, and AI text describes what happened, never who you are (app v3.16.0)

**Identity wording (Rules 35, the owner 2026-11-26, from Dr Tracey Marks' "identity trap"):** labels like "you tend to…" become prescriptions, so every AI instruction that writes about the owner now states the principle "describe what happened and what changed, never who the person is" (morning line ×2, About reading, Memory patterns, evening reflections, Explore; the About Today reading already said "never infer identity"). The context TODAY sends to the model (`_memoryForAI`) and its proactive observations are rewritten as observations with their basis: "Most completed tasks have landed in the afternoon", "Of the last 12 tasks added, 67% were added after 2pm", "The last 5 completed tasks took about 4 days on average", "4 tasks have been pulled back from Soon so far" (was "tends to overestimate future availability"); "Good instinct" praise removed. The Memory-patterns prompt no longer asks for "stable traits" (`semantic` now means "held across weeks"). `_observationTextIsGrounded` also rejects "you tend/usually/typically/always/never" and "good instinct". Personalization.md's Semantic/Procedural examples rewritten. New Rules 35. `insights-test.mjs` blocks trait openers in AI context/observations and checks every relevant prompt states the principle.

**Habit comeback (`habit-return`):** a new morning-pool candidate (score 90) when an active habit was checked yesterday after 2–60 missed days; evidence "Yesterday "X" was checked again after N missed days.", insight "The habit came back after a gap instead of stopping there." Only habit names and completion dates enter the pool; morning line only, 5-day cooldown, normal landed/not-landing votes and retirement apply. `sync-merge.js` pool-wording key accepts the new kind. Baseline from the owner's backup: 72 restarts in 90 days. Tests: `observation-pool-test.mjs` (candidate rules, eligibility, cooldown, retirement, trait rejection).

## Record review-tooling decisions and correct enrichment probe publication status (engineering, app v3.15.1 unchanged)

Record the agreed use of focused/gstack reviews and the owner's EGM removal, keeping the old small-sample benchmark distinct from evidence about updated tools and measured billing. Keep machine-specific versions and rollback receipts local. Correct the enrichment probe reminder from local implementation to published dev/CI-passed status without closing the credential-blocked live check, original502 diagnosis or account/usefulness acceptance. Completed release-worktree evidence was checksum-preserved before removing that session-owned worktree; other sessions' worktrees and machine rollback backups were retained.

## Add an explicit deployed task-enrichment contract check (engineering, app v3.15.1 unchanged)

Add a dev-default, pinned-origin live probe with version preflight and exactly one fixed public enrichment request. Accept a bounded valid card or explicit no-result; fail unexpected HTTP/JSON/card/network/timeout responses, and report missing credentials or version mismatch as blocked rather than passing. Enforce opt-in, no redirects/retries, request/body deadlines, bounded output and content-free evidence. Credentials come only from an approved environment or existing deployed configuration. Keep real provider calls outside automatic CI; exercise success,502, auth, malformed/oversized bodies, timeouts and privacy guards offline in task-enrich-test. Document cost, manual operation and acceptance limits. Initial dev attempt reached v3.15.1 but was blocked by missing credentials; no live provider pass or original502 root-cause fix is claimed.

## Compare Netlify builds with the last built commit (BUG-178) (engineering, app v3.15.1 unchanged)

The validated v3.15.1 promotion4c5529c7 passed dev45236065609/master45236938554 but production still served v3.14.1. Its ignore command compares only HEAD^ with HEAD: that returns no deployable change for a validation-only tip even when production has not received earlier app changes. Use Netlify’s CACHED_COMMIT_REF/COMMIT_REF deployment-context baseline instead, retaining the existing deployable path list and skipping only a successful no-change comparison. Missing, equal (uncached), or invalid refs continue the build. No app/SW/model/routing/auth/cache policy change or version bump. A real temporary Git repository proves the old rule skips the metadata promotion, while the new rule builds pending app/function changes and still skips docs-only changes after an app is built. Preserve the failing control and passing netlify-security suite (fresh-Ymcjaf,2 checks,0 failures/flakes). Revalidate the full exact candidate before promotion, then inspect live production. Reference: https://docs.netlify.com/build/configure-builds/ignore-builds/ and https://docs.netlify.com/build/configure-builds/environment-variables/.

## Request full release validation for the task-context diagnostic update (engineering, app v3.15.1 unchanged)

The owner authorized master publication of v3.15.1. The preceding dev-only run45225650172 passed selected checks but does not supply reusable full release proof. Request the full functional inventory and all five unchanged performance measurements through the existing CI-Validation trailer before identical-SHA promotion. Application/service-worker bytes and the enrichment diagnostic behavior remain unchanged; no new provider calls, data, configuration or diagnostic policy. The underlying live task-context502 and Calendar400 causes remain unverified.

## Distinguish safe failure reasons for task context (BUG-177) (app v3.15.1)

The current generic502 combines provider transport/response failures, missing or malformed cards, output limits, exhausted tool turns and deadline exits. Return fixed reason codes through the existing error response and allowlist them in the existing console warning, with numeric upstream status only for provider HTTP errors. Retain legacy error text/status, no-result and retry/cache semantics, owner/source/epoch guards and client deadline; recheck ownership after reading error bodies. Remove raw provider HTTP error-body logging. No stored diagnostics, telemetry, extra request, retry, provider/model/tool/limit/configuration change. Actual-handler and browser regressions cover categorical separation, original request caps, unknown/private error rejection and a held stale error body. Underlying live enrichment failure and Calendar400 cause remain unverified; this is a diagnostic improvement, not a claimed retrieval repair.

## Text-presentation ↩ in the v3.15.0 About line (Rule 20) (engineering, app v3.15.0 unchanged)

The v3.15.0 About/CHANGELOG line used a bare ↩, which design-lint flags as emoji-capable (Rule 20) and failed the dev functional shard (run 45224246598). Added U+FE0E in `index.html` CHANGELOG and its `memory/Changelog.md` mirror. The lint passed locally before the cut because the About line is only written by `release:cut`.

## Email context finds the email behind any task, and shows it on phones too (app v3.15.0)

**Why:** The owner's device audit (November 22) showed the old pipeline never searched: 19 of 20 logged attempts in 14 days were declined as "not communication" by the verb pre-filter plus AI classifier, 0 searches, 0 matches; the ↩ indicator was also hover-only, so phones never showed it. Design: `~/.gstack/projects/fixingman-TODAY/can-dev-design-20261122-011643.md` (office-hours + eng review + Codex outside voice, all decisions the owner's).

**Search → judge (`assets/gmail.js`, `GMAIL_MATCH_POLICY` `judge-v1`):** removed the verb pre-filter, `_classifyTask` query writing, `_buildQueryFallback`, `_gmailSearch` and MiniSearch ranking (vendor files, README and `sw.js` precache line deleted). One `_lookup()` serves task-add, Focus-open, background re-check and "try other email": up to four content words → Gmail AND query (`newer_than:90d`, calendar sender excluded), widened once to the OR of the two most distinctive words while fewer than five conversations return → ≤5 conversations fetched in parallel with one shared token refresh → one candidate per conversation (subject, first and latest two non-calendar messages, metadata only) → one Claude judgement (`surface: gmail-judge`, principle-only prompt, email text is data) returning `{index|null, message, evidence, detail}` → `_ground()`: `evidence` must be an exact substring of the chosen message and every number/date in `detail` must sit inside it, plus one non-task token. No candidates, no content words or no AI key: no AI call.

**Re-check, cost and queue:** open tasks whose match is missing or expired are re-checked once a day after boot settles (`requestIdleCallback`), newest first. A per-task check record (`gmail_check_<taskId>`) stores a content-free fingerprint (policy, task text, rejected IDs, candidate thread/message IDs) so an unchanged mailbox reuses the earlier decision without an AI call; only completed checks count as "checked today". Lookups run one at a time across windows (Web Locks), task-add/Focus first, capped at 30 a day with ≤20 re-checks (`gmail_daily_v1`). "Not this thread" rejections now outlive the 24 h match for the task's life.

**Display:** ↩ is always visible at `--opacity-soft`. On touch devices (no Focus mode) it is a native 24px button (`gmail.card`, `aria-expanded`) that opens the existing Focus email card as a sibling row under the task, shaped like the inline suggestion row and re-anchored after renders; a suggestion and the card never share a task (`assistant.js`). The card shows the one-line detail; Open in Gmail opens the matched conversation (`#all/<threadId>`) instead of a search; Draft reply targets the latest message not sent by the owner and is hidden when every message is the owner's own.

**Diagnostics:** the existing content-free log is kept 14 days by time instead of the last 20 entries; `observationAudit()` (schema 2) adds per-day counts of lookups, matches, abstains by reason and rejections. `gmail-disconnected` is logged for every task, not only contact-verb tasks.

**Tests:** `gmail-test.mjs` rewritten around a fictional mailbox (36 checks: content words, non-communication matches, no-candidate/no-AI, abstain, AND→OR, calendar exclusion, conversation shape, evidence vs reply message, grounding near-misses, fingerprint reuse, durable rejection, queue order and caps, policy retirement, always-visible indicator, phone card, 14-day diagnostics) plus the retained ownership/race/Focus/Mail/expiry fences; `gmail-feedback-test.mjs` and `service-worker-test.mjs` (offline: content-query builder and lazy card) updated; component-contract global cap lowered to 120; CI policy adds `assistant` as a `gmail` dependent. Hand-run `scripts/gmail-judge-eval.mjs` measures the real model on fictional cases (search recall separate from judge accuracy; pass: zero wrong picks, ≥4/5 clear matches).

## Preserve focus minutes when a daily-history row already exists (BUG-176) (app v3.14.1)

New-day cleanup skipped its entire outgoing-day snapshot when a row for that date already existed, then reset the live focus counter. A fictional existing zero-minute row reproduces loss of90 unbanked minutes. Merge the snapshot with the existing sync-merge per-field max/fixed-count contract before resetting, preserving richer focus/task/habit values and the30-row cap without adding counters. Keep BUG-063’s midnight snapshot and today-counter guard, day boundaries, backup schema and all other cleanup behavior. Regression coverage includes two isolated devices on Friday/Saturday, actual sync before rollover, converged About grids and stale-zero replay; that test fails with the original runtime and passes with the repair. Coverage also checks the real About week-grid result, richer-row retention, corrected added counts, midnight snapshot/live-counter separation and idempotence. The owner’s November23 report concerns Friday November20 and an estimated1–2h; the exact account cause and recoverable total remain unverified. No live data was changed or inferred.

## Record the owner’s verification and archive BUG-173 (engineering, app v3.14.0 unchanged)

The owner confirmed on November 22 that BUG-173 is verified. Archive its v3.11.6 add-bar visibility/exposure defect with full original history and confirmation, and update the Backlog acceptance status. Preserve the separately recorded evening-review bar overlap as an unverified follow-up and retain the December 2 suggestion-usefulness checkpoint. No app, data, feedback, version or service-worker change.

## Polish pivot UX before first test (engineering, app v3.14.0 unchanged)

De-sticky the pivot chapter break (was using ex-day's sticky positioning);
rename form title to "New question" (noun style); update label to
"What are you exploring now?"; drop muted footnote transplanted from
correction view.

## Add question pivot to Explore (app v3.14.0)

Let users change the exploration question without losing history. A pivot appends
a 'pivot' entry (kind, from, to) and updates doc.question in place. The old
question becomes a chapter marker in the conversation ("New question" divider +
text). A "change question" link appears below the title once the conversation has
started. Full history — observations, readings, pivots — survives across sessions.

## Keep the next Sunday eligible after one missed weekly sentence (BUG-175) (app v3.13.1)

The owner reported that only Today and Noticed appeared on November 22 in installed production v3.12.1. The saved Sunday audit found a retired soon-pullback candidate and a week-shape fallback blocked seven days after its previous reading; production policy bytes match the inspected checkout. A single missed sentence, including an older retained kindVerdicts miss, added a second week to the fallback cooldown. Keep week-shape at seven days after one miss. Preserve two-miss/persisted retirement, same-day suppression, fresh qualified seven-calendar-day evidence, grounding, request/cache/source fences and all other outcome-kind cooldowns. No feedback migration, new source/store, provider request shape, retry or forced generation. Regression checks cover both feedback stores and mounted block delivery/cache reuse; retain before-fix failures. Installed behavior and writing usefulness remain to verify after publication.

## Close BUG-135 after deployed measurements and installed-PWA confirmation (engineering, app v3.13.0 unchanged)

Live dev v3.13.0 / ae401c67 passes the unchanged five-run deployed budgets on a fresh pinned-browser Mac harness and on scheduled Ubuntu run45023287185, whose checkout log confirms the same candidate. Both use the existing deployed CPU1/network profile and complete SW-controlled warm visits. Preserve the earlier failures and fresh reports separately. The owner confirmed on November 22 that installed-PWA startup is working fine; BUG-135 is verified and archived, with its fulfilled Backlog reminders removed; no runtime, hosting, cache strategy, provider or budget change. Manual dispatch403 is retained; hosted proof is the existing scheduled run, not an agent-dispatched workflow.

## Fix mobile bottom-edge pixel sample to avoid card-border anti-aliasing (engineering, app v3.13.0 unchanged)

Shift the bottom-edge pixel assertion from x=8..15 to x=0..7. At 390px width
the sidebar's scroll content places a card border at x=15 whose anti-aliased
edge reads as (23,29,30) instead of the background (23,23,26), failing the
exact-color check. The leftmost margin (x=0..7) is always background.

## Stabilise mobile bottom-edge paint assertion in sidebar-test (engineering, app v3.13.0 unchanged)

Stabilise mobile bottom-edge paint assertion: fitViewport uses rAF so layout
updates before paint flushes; add one extra rAF wait inside the viewport-height
loop so the screenshot lands after the compositor paints.

## Add habit-task-editor in-place swap invariant test (engineering, app v3.13.0 unchanged)

habit-task-editor.open() replaces #habitsContent directly without changing
sidebar.active, so isOpen('habits') true does not mean the habits list is
present. Added two new assertions to habits-test: one that documents the
invariant (sidebar stays on habits, #habitList gone, .ht-editor present,
title and habit name correct), and one that verifies back() restores the
full list and exits edit mode.

## Fix daily-task link test after habit-task-editor in-place swap (engineering, app v3.13.0 unchanged)

Habits-test daily-task-link check timed out waiting for `#habitList .habit`
because `habit-task-editor.open()` swaps `#habitsContent` in-place without
changing `sidebar.active`. The old code called `sidebar.open('habits')` which
either closed the panel (toggle, when active was still habits) or re-opened it
(when habit-task-editor had switched active), creating a timing race.

Fixed to check `#habitList .habit` directly and reopen with `{fromDailyTask:true}`
only when the list is gone. `{fromDailyTask:true}` bypasses the toggle guard.
Also restores `habitEditMode=true` directly so `toggleHabitEditMode()` takes the
exit path without needing edit-mode DOM elements that may not exist.

## Fix About-sidebar teardown check in smoke test connections section (engineering, app v3.13.0 unchanged)

Smoke test connections privacy check opened the About sidebar panel via
`Today.use('about').toggleInfo()` but closed it by checking
`infoPanel.classList.contains('open')` — the old API. `infoPanel` never
gets an `open` class now that About is sidebar-based, so the panel stayed
open. On macOS, CSS animations run in headless Chrome, so
`sidebar.close()` was async; `ex-open` remained on the body, hiding
`#addTaskBar` with `pointer-events:none` and causing `page.type()` to
silently fail. CI passed because headless Linux runs no CSS animations,
making close synchronous.

Fixed to `Today.use('sidebar').isOpen('about')` / `close(true)`.

## Replace waitForFunction with RAF wait in daily-link focus test (engineering, app v3.13.0 unchanged)

habits-test: waiting for habitsTitle to change to "Daily task" timed out on CI
because the habit task editor lazy-loads its module. Focus-lock is synchronous
on click; switched to two animation frames which is sufficient and always fast.

## Adaptive habit progression — variety, responsive direction, cumulative deepen (app v3.13.0)

Shipped November 21 (commit 4433f9b4) to origin/dev. Changes to `assets/habit-task-policy.js` and `assets/habit-tasks.js`:

- **`earlier` repetition avoidance** — `FRESH_RULES` now explicitly instructs the AI to use the `earlier` field (past occurrence texts) to avoid verbatim repetition. Previously the field was passed but ignored by the prompt.
- **`practice` threshold** — lowered from 3→1 completion. Variety begins after the first success; waiting for three made rotation nearly invisible in practice.
- **`return` on recent drift** — added condition: `checked >= 1 && recentChecked === 0 && known >= 3`. A week without completion suggests a lower-friction angle even before the sustained-miss threshold (5 known / ≤2 checked) fires.
- **Cumulative `lastStretch`** — `progression()` now tracks the most recent completed stretch-day AI occurrence text as `lastStretch`. The AI is instructed to build on `lastStretch` for `deepen` direction, enabling push-ups to grow 10→11→12 over time rather than always referring back to the original baseline.
- **`baseline` rewritten** — now starts from "a genuinely achievable step toward the note's goal." Reduction habits (note contains quit/stop/reduce) get a bounded constraint on current behavior, not full cessation as the first-day floor.
- **`practice` direction** — now "offer a fresh approach at the same effort level using recentPractice — vary the angle, not the difficulty" (was: consolidate a familiar appropriate action).

Unit test (`scripts/habit-task-policy-unit-test.mjs`) updated for changed thresholds. Browser test (`scripts/habits-test.mjs`) adds click-propagation assertion for `.habit-daily-link`. W3 checkpoint December 1.

## Error indicator click target too small on desktop (app v3.13.0)

On desktop (≥640px) the error indicator button was 12×12px with a 3px transparent border — 18×18px total, below the 24px minimum. Increased border-width from 3px to 6px; total click area is now 24×24px. Visible dot size unchanged.

Root cause: the mobile size (24×24px + 7px border) was fine; the desktop override shrank the border without compensating.

## Adaptive habit progression — variety, responsive direction, cumulative deepen (dev, app v3.12.1+)

November 21 refinements to the fresh daily habit task progression (shipped to origin/dev, commits 4433f9b4, ce800473, 1bb7ab01). Behavior changes from the November 17 implementation: practice threshold lowered from 3→1 completion so variety begins after the first success; a new `return` condition fires when checked≥1 but recentChecked=0 and known≥3 (a week without completion suggests a lower-friction angle before sustained-miss threshold); `deepen` now references `lastStretch` (the most recent completed stretch-day text) so push-ups can grow 10→11→12 cumulatively instead of always returning to the original baseline; `earlier` field now explicitly instructs the AI to avoid verbatim repetition across days; `baseline` starts from a genuinely achievable step and handles reduction habits (bounded constraint on current behavior, not full cessation as the first-day floor). The W3 checkpoint on December 1 evaluates this behavior. Also: `.habit-daily-link` added to the focus.js document click handler exclusion list (bug fix); click-propagation browser test added to `scripts/habits-test.mjs`.

## Master candidate for current v3.12.1 engineering updates (full validation) (engineering, app v3.12.1 unchanged)

Prepare the current dev changes for the owner's authorized master promotion: verified-bug records, release-reference handling and opt-in checkout following after publication. App runtime and version remain identical to master. The prior selected dev run does not provide reusable full-release proof for this commit; the release cut requests all functional checks and all five performance runs through `CI-Validation: full`. Promote only the identical successful candidate after exact-commit preflight, preserving the existing publication, proof and permission boundaries.

## BUG-146, 147, 151 and 159 verified on device and archived (engineering, app v3.12.1 unchanged)

The owner confirmed on November 19 on the installed app: linked Explore controls no longer crowd task rows (146), desktop Explore docking and controls (147), no offscreen header haze entering Focus (151), and the Connections header layout (159). All four move to the archive with the verification noted.

## Folder sync after publishing is opt-in (engineering, app v3.12.1 unchanged)

The first live run of `syncWorktrees` (v3.12.1 engineering) moved the owner's `beirut` workspace as intended, but also four other sessions' Conductor workspaces and eight pinned `.context/` evidence snapshots that happened to be clean and behind. All twelve were restored to their previous commits from their own reflogs the same day (each checked clean). The sync is now opt-in: only checkouts holding an empty `.context/follow-dev` (gitignored) move; `beirut` has it. `release-publish-test` adds a clean, not-opted-in checkout that must stay put. Housekeeping updated.

## Publishing keeps other checkouts (Conductor workspaces) on the published commit (engineering, app v3.12.1 unchanged)

The owner's workspace folder was 46 commits behind dev: since November 15 each session works in its own copy and pushes to dev, so nothing moved the folders people look at. After a successful publish, `release:publish` now runs `syncWorktrees`: every other checkout of the repository that is detached, clean (no tracked changes), not mid-merge/rebase, without its own commits (dev already contains its HEAD) and not under the temp directory is fast-forwarded with `git checkout --detach <sha>`. Everything else is listed as left unchanged with the reason; a failure there never fails the publish. `release-publish-test` covers all six cases with real Git. Housekeeping documents it.

## BUG-144 and BUG-154 verified on device and archived (engineering, app v3.12.1 unchanged)

The owner confirmed on November 19: Explore opening/controls (144) and mobile panel header/bottom band (154). Both move to the archive with the verification noted.

## Engineering bug fixes keep their release reference; stale verified rows cleared (engineering, app v3.12.1 unchanged)

BUG-172 showed "—" as its reference because `release:cut` wrote "—" for any bug shipped in an engineering-only cut. Fixes in such cuts now record `v<current> (engineering)`; only rejected or open bugs get "—" (`release-cut-test` covers it). BUG-172's archive row now names v3.10.11 (engineering, CI-only fix).

Bugs.md still listed BUG-168 and 170–172 as ✅ after they were archived on November 17; those rows are removed. BUG-167 was marked verified but never archived; it moves to the archive with its detail. Bugs.md now holds only open, awaiting, rejected and merge rows, as its header says.

## BUG-152, 162, 165 and 169 verified on device and archived (engineering, app v3.12.1 unchanged)

The owner confirmed on November 19 on the installed app: native window controls keep Today's base theme with a sidebar open (152), the desktop PWA title area with a sidebar (162), the iOS add-task bar above the keyboard (165), and no zoom when renaming a habit on iPhone (169). All four move to the archive, newest first, with the verification noted.

## BUG-118 verified and archived with merged BUG-120 (engineering, app v3.12.1 unchanged)

The owner confirmed on November 19 that the morning strip and About show the same line; delivery was already met from the production backup (a line on 31 of 31 days, Oct 19–Nov 18, counts only). BUG-118 and its merged alias BUG-120 move to the archive with the verification noted; the Backlog delivery row is closed.

## Master candidate for v3.12.1 (full validation) (engineering, app v3.12.1 unchanged)

The owner asked to promote dev to master on November 19. Dev's latest run was selected-only, so this engineering-only cut carries `CI-Validation: full` (every suite plus the five-run performance gate) for exact-commit proof before `release:publish --master`. Master moves from v3.11.3 to v3.12.1. App code is unchanged by this commit.

## Close overdue morning-line Watching rows from backup counts (engineering, app v3.12.1 unchanged)

Three overdue rows settled from the owner's production backup (counts only, no line text): #15A daily nudge quality (landed 8/12 Oct 19–31 → 15/18 Nov 1–18) and #15A length recovery (31/31 lines ≤30 words) are closed; the BUG-118 delivery row records 31/31 days with a line, leaving only strip/About agreement for the owner. Remaining overdue rows need the owner's own judgement (pool/Sunday novelty, enrichment, booking email, Connections nudge, HOW DAYS FELT, triage countdown, PATTERNS, KNOWN).

## Backlog morning-line row names its shipped version (engineering, app v3.12.1 unchanged)

The #15A one-sentence Watching row said v3.11.4; the change shipped as v3.11.5 (the release tool assigned the number at publish time). Corrected so the 2026-12-02 comparison starts from the right release.

## Backlog #15F rows reflect the November 18 suggestion findings (engineering, app v3.12.1 unchanged)

The v3.11.6 release added a #15F visibility Watching row but left three rows saying suggestions had not been seen. The verdict-loop, sub-item and recovery rows now record the backup counts (50 offers: 29 ignored, mostly hidden under the add bar; 12 dismissed; 1 applied then reversed), BUG-173, and the 2026-12-02 re-judgement.

## Wait for settled Focus layout before comparing feedback geometry (engineering, app v3.12.1 unchanged)

Dev CI 44426188188 passed the enrichment checks but rejected focus-test's exact geometry assertion twice. Local reproduction records loaded fonts and identical x/width/height while y moves during startup/Focus entrance animations. Wait within a bounded three-second predicate for loaded fonts and existing finite layout-affecting motion to finish before and after feedback, excluding the independent progress-fill animation. Keep exact rectangle equality and report both rectangles on failure. Preserve the original failed run and controls; no product CSS, animation timing or geometry tolerance changes. The owning suite and an intentionally shifted feedback-answer control verify that real layout movement still fails.

## Task context recognizes natural lookup wording (app v3.12.1)

15E real-use diagnosis showed zero current tasks admitted by either lookup filter. Add bounded web check/view/track and specific shopping forms, plus Gmail artifact-lookup classification, without another judge call, broader source input or a change to provider/auth/relevance rules. Strip only recognized leading lookup scaffolding before the new Gmail fallback and relevance matching; preserve named evidence. Reconsider an old negative artifact classification once using lookupPolicy, then cache current declines normally. HTTP/response/network/timeout web failures emit content-free console stage/status and remain retryable rather than becoming false no-result cache entries. Tests cover natural eligible/ineligible cases, unchanged mailbox grounding, legacy/current rejection behavior and actual typed capture → source calls → indicators → Focus delivery with fictional responses. Live usefulness/account acceptance remains open.

## Focus offers help only when a suggestion is ready (app v3.12.0)

The owner approved one automatic task-only/name-only preparation per deliberate desktop Focus entry. Ask is hidden during preparation, abstention, malformed output and failure; one closed-format question/action can earn the existing button's quiet ready breath. Reveal is cached, not another request, and only then records a shown line/enables feedback. Dismissal consumes the visit; pause/resume, restoration, re-anchor and feedback never generate. Current-source/config/day/wording fences cover pending, ready and revealed states; no retry or second judge call. Whole votes remain transient, optional fixed same-owner wording retains its approved caps, and no prepared prose enters persistence/sync/backup. Owning Focus and wording tests cover availability, abstention, timers, source withdrawal, delayed bodies, deadline, keyboard/reduced motion and exact-answer feedback. Real-model usefulness and installed feel remain acceptance work.

## Post-add suggestions appear where you can see them (BUG-173) (app v3.11.6)

See BUG-173. `assistant.js` gains one visible-band check (below the sticky header, above `#addTaskBar` and a shown `#triageBar`) used for delivery and exposure; geometry is rechecked on scroll, resize and visual-viewport resize as well as intersection changes. A just-added task sitting just below the band is scrolled into view with room for its row; a row that still lands under the bar is lifted by the minimum scroll. New outcome records carry `exposure: 2`; `suggestion-policy` counts an ignore only with it, so the 29 earlier timeouts stop throttling. Explicit dismissals, applies and reversals still count (the split reason keeps its 10 September dismissals).

Tests: `assistant-test` 1b (13 tasks at 390px: suggestion shown above the bar; pushed under the bar it is not "seen"; record marked), the delivery tests now keep tasks genuinely out of view, and `suggestion-policy-unit-test` covers legacy ignores. Both fail on v3.11.5. Docs: AI.md outcome definitions; Backlog #15F visibility row due 2026-12-02.

## platform-test waits for the app document before touching storage (engineering, app v3.11.5 unchanged)

The desktop app-window fixture wrote `localStorage` as soon as the `--app` target appeared; on CI the document could still be committing, so Chrome denied storage ("Access is denied for this document", dev CI 44317846300, passed on retry). It now waits for the real URL and a non-loading document first. Three consecutive local runs pass. App code unchanged.

## Morning line prefers one sentence and adds to a named task instead of restating it (app v3.11.5)

Prompted by the owner's reading of HUMAN.md ("the sentence that ends one beat earlier") and checked against the owner's actual votes (production backup, counts only; no line or task text read out): of 28 voted morning lines Oct 19–Nov 18, one-sentence lines landed 20 / missed 2 and two-sentence lines 2 / 4. Task mentions were not the problem in themselves (no mention 16 / 3, mention 6 / 3); all three task-mention misses were two-sentence restatements marked `already_knew`.

Both morning writers' system frames change "One or two sentences" to "One sentence, under 30 words; a second only when it adds something the first could not". The task-reading frame adds "If you name a task, say what reading it would not tell them; do not restate it." Principles only, no examples; the 30-word guard, grounding, length recovery and landed/missed steering are unchanged. #15A's open feedback checkpoint is closed with the numbers above; a new Watching row (due 2026-12-02) compares the next two weeks.

The memory-file validator now skips pending `memory/changes/` notes (they are consumed by `release:cut`) while still requiring the README in the File Guide.

## Retry transient release-proof artifact downloads before full-validation fallback (engineering, app v3.11.4 unchanged)

Master run44183475116 repeated full validation after GitHub returned HTTP503 downloading otherwise eligible dev proof. Retry only the selected artifact ZIP acquisition for selected transient server/transport errors, with at most two extra attempts and1/2-second backoff inside the existing30-second total budget. Keep artifact identity fixed, discard failed partial output and log only classification/attempt/delay. Leave source-run eligibility, digest/archive/provenance/SHA/policy/full-inventory/zero-flake/five-performance verification outside recovery; permanent or invalid evidence still refuses reuse. Offline virtual-clock and real-verifier controls cover fast success, both recovery opportunities, exhausted attempts/time, permanent errors, corrupt bytes and failed-test proof. No application/runtime or permissions change.

## Use the shared boot-readiness observer in the meeting fixture (engineering, app v3.11.4 unchanged)

Full dev run 44186586652 passed the scroll suites and performance gate but rejected meeting-test's startup timeout followed by a diagnostic retry pass. Replace its older animation-frame owner-only observer with the existing timer-polled waitForAppReady helper, requiring completed boot and the meeting API/button within the unchanged15-second deadline. Gate the first real startup yield and suspend animation-frame callbacks until readiness succeeds, then restore normal frames before exercising unchanged capability/media assertions. Preserve the original failure: its log lacks boot/visibility diagnostics, so the exact hosted cause cannot be established retroactively. The shared helper adds those diagnostics for future failures. No application/runtime change.

## Limit mobile opening scroll-to-top to Habits (app v3.11.4)

The owner corrects the v3.11.3 scope: only the inline Habits sheet needs the viewport returned to its top-opening position. Restrict both immediate and generation-fenced layout resets to mobile Habits; remove the new reset from full-screen/loading panel entry. Remove Explore's new first-visit override and restore its original conversation-follow behavior. Retain Habits' free later reading/current-position close and desktop isolation. Update the platform/real-conversation regressions to require preservation of full-screen panel reading positions, alongside Habits opening/close tests. Installed phone acceptance remains separate.

## Align the inline Habits regression with mobile opening scroll behavior (engineering, app v3.11.3 unchanged)

Verification publication 82d4f942 incorporated the newer v3.11.3 mobile-panel opening behavior during release rebase. Hosted run 44180733130 retained the stale sidebar assertion that inline phone Habits should preserve the pre-open page scroll; it failed twice with 0 instead of 280, while the other functional checks passed. Update that fixture to require opening at the top, unlocked page scrolling, free subsequent reading and preservation of the current position on close. The earlier sidebar controller is rejected by the new opening check (retained negative receipt `.context/fresh-ks5pZ3/receipt.json`); the exact current runtime is restored afterward and passes Sidebar, Connections and invariants first try in27.8s with zero failures/flakes (`.context/fresh-A4p8cl/receipt.json`). No runtime, timeout, tolerance, app version or installed-device acceptance change.

## Verify BUG-168 and BUG-170–172 without device interaction (engineering, app v3.11.3 unchanged)

Verified the reported defects using existing actual-component/provider-contract checks and hosted evidence. Archived the full BUG-168/170/171/172 records with dated, scoped verification and retained historical failures. BUG-172 is confirmed by successful hosted single-worker run 43975777473; BUG-171 by stale-device merge/count/tick-log regressions; BUG-170 by both-provider error categories and browser recovery behavior. Expanded BUG-168's expired-sign-in regression from Gmail alone to Gmail, Dropbox and Calendar. The first six-suite fresh pass and the expanded Connections pass have zero failures/flakes. Physical iOS keyboard/zoom, native titlebar paint, live Gmail relevance and writing/usefulness verdicts remain open. No app runtime, account, permissions or app version change.

## Start mobile panels at the top when they open (app v3.11.3)

The owner clarifies this is mobile-only: opening a panel should return both viewport and panel content to the beginning. Reset phone panel scroll, including inline Habits, after mounting and once after layout, fenced against close/replacement/desktop transitions; preserve later reading and close behavior. Start mobile Explore's first loaded conversation at the beginning rather than following existing content to its end; preserve subsequent reply-follow and navigation-return behavior. Add long-list/mounted-scroll, real repeated About/Habits/Memory opening and asynchronous real-conversation regressions, with shipped-runtime negative controls. Native iOS acceptance remains open.

## Guard title-area blend edges and actual sidebar panels; require installed visual acceptance (app v3.11.3)

Extend platform-test with horizontal/vertical rendered blend scans that reject sharp side/bottom boundaries even when top-area samples pass. Preserve deliberately broken hard-edge screenshots and recovery assertions. Mount actual About, Habits, Memory and Explore panels on first/repeated opens at both-ended Mac overlay geometry, checking continuity, clearance, soft edges and real close controls. Add the installed candidate/version/origin checklist covering cold/warm native frame, resizing, long-list scrolling, Focus and overlay fallback, explicitly separate from CI. The available production PWA has an active paused Focus session; installed dev-candidate acceptance remains pending and the live session was untouched. No application/runtime change.

## Give the synthetic desktop WCO fixture explicit desktop input capabilities (engineering, app v3.11.2 unchanged)

Full Linux run 44021829209 rejected the new Focus step: headless Chromium reports hover:none, so the application correctly skips desktop Focus registration. Give only the synthetic WCO geometry fixture hover/fine-pointer predicates and assert them before clicking; keep real standalone renderer predicates, mobile fixtures, production behavior and all existing assertions/deadlines unchanged. Preserve the failed hosted evidence separately from installed native-frame acceptance.

## Restore the integrated desktop PWA title area (BUG-162) (app v3.11.2)

Restore the WCO sidebar to the top edge with internal native clearance, and retain the existing desktop glass header. Blend only the occupied native-control regions into the pane using titlebar environment geometry and the existing base colour, without mutating theme metadata or reintroducing its origin-label trigger. Preserve the opaque title underlay against scrolling text, dragging, narrow-layout header treatment, Focus and sidebar input. Correct the platform fixture's obsolete below-titlebar/opaque-header assertions; add both-ended Mac control geometry, pane/control paint checks, old-gap/missing-blend controls, bounded glass transmission and actual WCO-layout Focus/close actions. Installed native-control composition remains separate acceptance.

## Guard desktop standalone header paint in a real app window (engineering, app v3.11.1 unchanged)

Extend platform-test with an isolated Chromium app window using actual standalone media predicates and desktop input, without rewriting matchMedia/CSS, installing a PWA or touching the user's browser profile. Exercise real Focus entry/exit, wide/compact desktop resizing, long-list sticky positioning and the actual About sidebar. Compare rendered viewport pixels over contrasting fictional backdrops as well as computed glass/blur/visibility. The exact old opaque override and a separate opaque underlay must both eliminate transmission; the latter preserves correct computed header styles, proving the need for pixel coverage. Keep existing WCO opacity/title pixel protection and ordinary browser/mobile tests unchanged. This is test-only coverage; native OS frame composition, Safari Add to Dock and installed appearance remain device acceptance, not automated claims.

## Restore glass on the standalone desktop header (app v3.11.1)

Adopt the other session's one-line removal of the desktop standalone sticky-header opacity/backdrop override. Preserve document growth and pinned long-list geometry, the WCO opaque header/title underlay and its pixel-leak contract, and ordinary browser/mobile behavior. Extend the existing platform fixture to assert computed glass/blur for desktop browser and non-WCO standalone; the original CSS fails that assertion before the change. Platform, focus and invariant checks validate the scoped fix. Native installed appearance remains separate from emulated checks.

## Bound fresh habit suggestions to gentle practice and occasional depth (app v3.11.0)

The owner approved gradual depth without earning more work. A pure same-habit14-day policy selects baseline, consolidation, occasional small depth or familiar return, with no lifetime streak/level. Source-bound AI-written occurrences and effective habit checks support the policy; unknown/legacy/current/future days do not. Additive occurrence basis preserves exact setup/name support through normal backup/merge, without invented historical action completion. The fresh writer permits useful repetition, anchors effort to the saved routine and treats maintenance as steady; no varied-set progression. Source/config/history/AI/day/explicit-choice guards reject stale replies, with a12-second deadline and fallback on failure/overlong prose. Unit/browser checks cover evidence, spacing, misses, undo, rename, setup, key, detach and habit-day races, plus malformed/nontext/overlong replies and the actual timeout abort callback. Research, Claude critique and all six fictional paired outputs are retained with limitations; the weak learning pair is not an efficacy claim. No new UI, telemetry, provider/routing change or extra daily review call. Real-use relevance and effort acceptance remain open.

## Shift+D tidies finished tasks into Past (app v3.10.13)

Follow-up to v3.10.12, at the owner's request: Shift+D returns on desktop, but moves finished tasks to Past exactly as evening triage does (zone `past`, status `done`, `zoneChangedAt` now) instead of deleting them. Their ids stay done and checked today, so the top bar and the tick log agree; nothing is tombstoned, so Past can revive them. It is ignored during Focus (the list never moves under a focused task), announces the result to screen readers, and backs up like other zone moves (`dropboxBackup(true)`).

`zones.moveDoneToPast()` owns the move; `accessibility.js` binds the key outside text fields. `task-actions-test` 10c presses the real key and requires agreement plus Past, not deleted. Test-matrix 1.12 restored with the new behaviour.

## Remove the Shift+D "clear done" shortcut (app v3.10.12)

Shift+D (`_clearAllDone`, since v1.6.39) deleted done tasks from TODAY. That made the top bar drop work the tick log still counted as done today (probe: top bar 1, tick log 2), unlike evening triage and midnight rollover, which move done tasks to PAST. The owner chose removal over changing it to move to PAST. Nothing in the UI offered it.

Removed: the key handler (`accessibility.js`), `_clearAllDone` and its global (`task-actions.js`), its contract shim and task-actions test, and Test-matrix rows 1.12 / 9.1. The global compatibility cap drops from 122 to 121. `task-actions-test` 10c ("top bar matches the tick log") now covers every way done tasks leave the list.

## Share local and deployed performance version parsing (engineering, app v3.10.11 unchanged)

The November 16 deployed-performance run [43869978255](https://github.com/fixingman/TODAY/actions/runs/43869978255) stopped before measurement: its deployed parser accepted only single/curly quotes, while release:cut now writes double-quoted CHANGELOG keys. The live dev response is HTTP 200 and has the expected v3.10.11 key. Both local payload evidence and deployed preflight now use one parser accepting matching straight single/double quotes. Missing/mismatched versions, curly/mismatched quotes and non-OK HTTP responses remain failures. The performance harness covers both accepted formats and these negative controls. Budgets, profile and iteration count are unchanged; this repair does not establish a deployed performance pass or close BUG-135.

## Test that the top bar and the tick log agree on "done today" (engineering, app v3.10.11 unchanged)

BUG-171 slipped through partly because the app has two definitions of "done today": the top bar (`updateStats`) and the tick-log count About, the weekly graph and triage use (`_doneTodayCount`), each tested alone. `task-actions-test` 10c now requires the two to match after checking, unchecking, evening triage to PAST and a sync from a device that has not rolled over. On its own it fails on v3.10.9 (before the BUG-171 fixes).

Known remaining difference, not asserted: Shift+D (`_clearAllDone`) deletes done tasks, so the top bar drops them while the tick log still counts them (probe: top bar 1, tick log 2). Raised with the owner as a product question.

## Handle single-artifact downloads in the CI result combiner (BUG-172) (engineering, app v3.10.11 unchanged)

The documentation-only README publication reached dev at 90ae004e, but its final gate failed in run 43774360676 after both functional checks passed. The single matched functional artifact was downloaded directly into `.context/ci-shards`, even with `merge-multiple: false`; the combiner searched only subdirectories and reported a missing shard. Normalize the flat layout only for a canonical one-worker plan, retaining nested transport and every existing suite/provenance/input/environment/first-attempt-log check. Reject incomplete flat evidence, mixed flat/nested artifacts and flat evidence for multiple workers. The real plan/worker/transport/merge fixture now reproduces two-suite selected runs alongside the existing 36-suite multiworker case; it failed before the correction and passes afterward. No workflow permissions, validation requirements, runtime app code or app version changed.

## Update README development and reflection experiment guidance (engineering, app v3.10.11 unchanged)

Linked the offline commitment-episode experiment from the Development section without presenting it as a shipped app capability. Replaced stale module/test counts with the canonical inventory, documented workspace setup and scoped fresh checks, corrected browser setup, and replaced manual release-metadata edits with the change-note/cut/publish workflow. No runtime or app version change.

## Implement an offline commitment-episode reflection experiment (engineering, app v3.10.11 unchanged)

Implemented `scripts/reflection-episode-experiment.mjs`: a read-only local analysis of existing opt-in thirty-day reflections and task outcomes. It excludes ambiguous linkage/order and unknown endings, separates resolution types, deduplicates shared dates, compares start/resolution/baseline feeling frequencies and removes each contributing date to test sensitivity. Aggregate stdout omits private text, identifiers, reasons and per-episode dates; there are no network/model calls, state changes or report files. Screening remains exploratory with source/feedback/usefulness review required; it does not certify statistical significance or personal writing. Registered fictional linkage, sensitivity, source-boundary and CLI-privacy tests in CI and documented the command. The raw feeling-history UI proposal remains rejected. No shipping code, retention or permissions changed.

## release:cut --full marks a master candidate for full CI (engineering, app v3.10.11 unchanged)

The owner asked to push v3.10.11 to master. Its dev run was a selected run, so `release:preflight` found no full proof, and `release:dispatch` returns 403 for agent credentials (as recorded in the CI contract). The documented route is a dev commit carrying `CI-Validation: full`; `release:cut --full` now adds that trailer to the cut commit, so the normal dev push runs every suite plus the five-run performance gate and `release:publish --master` can promote the same SHA. Housekeeping's publish step names it; `release-cut-test` covers the trailer and unknown-option refusal.

## Sync no longer brings back earlier days' done marks (BUG-171, source fix) (app v3.10.11)

Follow-up to v3.10.10's display fix. `mergeRemoteData` now removes from the merged done set any id whose task is in PAST (and not in TODAY) unless it was checked today, matching what `applyNewDayCleanup` does when it graduates tasks. Earlier days' ids had lost their check history at rollover, so the no-history union fallback let a device that had not rolled over restore them. Today's evening-triaged tasks keep their done state (checked today); Trello and other ids are untouched. `dropbox-test` 9b fails on v3.10.10 and passes now; sync-merge, day-lifecycle, triage, task-actions, Trello, habits, habit-tasks, zones and timezone suites pass. Sync.md's done-ID rule records the change.

## The "x of y done" count only includes today's tasks (BUG-171) (app v3.10.10)

See BUG-171. `updateStats` counts PAST tasks only when they were checked today (`today_checked_ids`), which keeps evening-triaged work in the count and drops earlier days' done tasks. `task-actions-test` 10b fails on v3.10.9 (21 of 22) and passes now (1 of 2).

## The ✦ "fresh each day" mark matches the varied-set icon in size and alignment (app v3.10.9)

The owner: the ✦ next to a habit with "daily task · fresh each day" looked misaligned and faint. Measured at 3× in the real list: the ✦ was a text glyph at 12px (7.2×12 box, about half the visual weight of the 14×14 list-in SVG), sat on the text baseline 1.5px below the name's centre, and the set icon sat 1.5px above it.

Both marks are now drawn 14px SVG icons in `currentColor` (`--muted`); the mark box is one line tall (`1lh`, `vertical-align: top`), so both centre on the name's first line (within 1px). The same drawn ✦ replaces the glyph in the edit-mode link and the setup cards. `habit-tasks-test` checks both marks for size and centring; it fails on v3.10.6. The phone-width edit-row check from v3.10.6 now waits until the panel has moved into its phone host before measuring (it flaked once locally).

## Explain Explore reply failures and the action needed before retry (BUG-170) (app v3.10.8)

Normal chat failures previously discarded their specific reason, displaying a generic retry beside an unrelated earlier-reading context warning. Keep a fixed, page-held failure reason for the unanswered turn and show one actionable alert. The exploration-only proxy contract distinguishes explicit insufficient credit, billing, known spend/daily limits, credentials and ambiguous rate/usage limits; a token-capped response remains separate. Fixed copy keeps raw provider details out of UI/journal. Account problems offer AI connection and retry when ready; no immediate automatic retry or invented reset time. Explicit retry preserves the single original observation. Source withholding, saved history, data scope, providers/models/routing, request deadline and output budget are unchanged. Offline handler/browser coverage includes negative classification controls, explicit recovery, raw-data canaries, Connections navigation and existing late-response/withdrawal fences.

## Preserve the habit edit height requirement across fractional translations (app v3.10.8)

Dev run43730735458 failed only the phone edit-field height assertion, then passed its diagnostic retry. A native 44px field translated by a fractional CSS pixel reproducibly reports a 43.999996px DOMRect. Require the actual layout height to remain at least 44px and permit only 0.001px coordinate rounding in the visual rectangle. Browser controls reproduce rejection by the original strict comparison and verify the repaired predicate still rejects a real 43px field. No input size, application logic, timeout, retry or performance limit changes.

## Completed habits quietly recede for today (app v3.10.7)

Apply the existing 25% completed-task opacity token only to completed-for-today habit names and checkboxes, on desktop and mobile. Keep the checked accent fill and checkmark. History dots, strength, row position and layout retain their existing treatment; no strikethrough. Edit inputs keep the recently shipped habit-edit styling. Uses the existing done-today class, so checking, unchecking, re-rendering and the existing 3am rollover share the same visual state without changing data or sync.

## Habit edit mode uses the app's field and link styles (BUG-169) (app v3.10.6)

The owner found edit mode "terrible" and off-token. Investigation (desktop 1200px and phone 390px, real component):

- The name field was a 19px-tall outline hugging the text (`padding: 0 4px`, transparent, `--radius-md`, `box-sizing: content-box`), unlike every other field (44px, `--surface`, `--radius-lg`). Long names were clipped mid-word.
- On phones its font stayed 13.5px: a later base rule overrode the shared ≤600px 16px rule, so iOS zoomed on focus (Rule 5c; filed as BUG-169).
- Archive was a bare "×" glyph, 32×18px (under the 24px minimum target), with no accessible name beyond its title, in the strength slot.
- History dots and the strength ring stayed visible beside the field; on phones they squeezed it to ~175px. The hidden checkbox column left an empty indent.
- The daily-task link wrapped and centred on phones (button default `text-align`).

Now each row is a full-width 44px field matching `.habit-input`, then one row of quiet links (`daily task …` at the start, `archive` at the end, danger colour on hover/focus, `aria-label="Archive <habit>"`, 32px targets). Check, history and strength are hidden while editing and come back on Done; exiting now just saves names and lets `renderHabits()` rebuild. `habits-test` asserts the new contract at 1200px, a 360px sidebar and 390px (field height, full width, 16px phone text, hidden extras, actions below, targets, names) and fails on v3.10.4.

## Focus re-entry check asserts its real invariant at both scroll geometries (engineering, app v3.10.5 unchanged)

`focus-test`'s "An older exit cannot expose the new Focus header" failed intermittently (dev CI 43720860303, first attempt; every local run on Chrome 156). Probe: after Escape the restored scroll leaves the header fully above the viewport at 1280px (logo bottom −149px) but only 24px above it at 1024px with Explore docked (logo bottom +47px). In the second geometry the logo is legitimately visible before re-entry, so the old assertion (logo off screen or unpainted) could never hold; whether a run hit it depended on the restored scroll.

The check now records the logo before re-entry. Off screen: it must stay off screen or unpainted (the original condition, unchanged). Visible: it must not move (BUG-151's no-movement rule). Three consecutive local runs pass; app code is unchanged.

## Explore names why it cannot open, and opens by itself when you're back online (app v3.10.5)

Before, every failure to read the exploration said "Connect Dropbox or come back online to open your exploration." with a reload button, and nothing happened when the connection returned.

`exploration-files.js` now separates `offline` (the device reports offline; no request is made) and `not-connected` (no Dropbox grant) from `unavailable` (online, but Dropbox did not answer). Explore shows, in order: "You're offline. Your exploration is safe in Dropbox and opens when you're back." with no button; "Connect Dropbox to open your exploration." with **connect Dropbox** (opens Connections inside Explore; also used for an expired sign-in); "Dropbox didn't respond. Nothing was changed; try again." with **reload latest**. Sending and asking while offline say so too ("You're offline. Your text stays here; send it when you're back." / "…ask again when you're back.").

An `online` listener re-reads the document only while Explore is open and its last open failed for being offline. A failed reply is never retried automatically: that is an AI call the person chooses to make.

`exploration-test` covers the three openings, no request while offline, and a single read on reconnect; on v3.10.4 it times out waiting for the offline wording.

## Explore's Connections button carries the sign-in nudge (BUG-168) (app v3.10.5)

`_syncConnectionsNudge` now also sets `btn-icon-attention`, the WAAPI pulse and an explicit label ("Connections, a sign-in needs you") on Explore's `#exConnections`; Explore calls it after every header render. `_mountConfigPanel` marks `connections_nudge_seen_<day>` like the header path does. CSS keeps the accent colour under reduced motion. `connections-test` covers both; it fails on v3.10.4 at "the plug in Explore carries the nudge".

## Observe suite startup without depending on animation frames (engineering, app v3.10.4 unchanged)

Assistant, About, Explore and Sidebar still used frame-polled startup waits; the earlier Dropbox repair already demonstrated that a ready background device tab can stop notifying that observer. The five suites now share a timer-polled successful-boot prerequisite, including the interactive seal before component access. Each caller keeps its original total deadline and owner predicate; Sidebar mounting shares its existing 10-second budget. Common failure diagnostics identify the fixture, visibility, boot/seal state and errors. A held real MessageChannel startup and suspended driver frame observer prove the old wait misses completion while the repaired waits see readiness. Held startup and a missing owner still fail. Existing mobile Enter, viewport, painting and two-device sync assertions remain. No application, sync, splash, performance policy or retry behavior changes.

## Block the injected Netlify badge script with a deployment-scoped policy (app v3.10.4)

Add a script-element allowlist to the existing security header during Netlify's configuration preparation. Only this deployment's canonical, branch and immutable origins may load external scripts from /assets/; existing inline startup, service-worker, connection and other policy directives remain unchanged. Netlify documents that headers are read after the build command. Missing or invalid deployment URLs fail the deploy instead of broadening script access. The existing poem Edge Function preserves the returned headers. No new browser script, DOM-hiding loop, data collection or proxy is introduced. This blocks the current external HUD script, not arbitrary future inline injection by the host.

Verify the actual badge locally, then cover the generated header and build contexts, origin validation, permissive negative control, blocked requests/execution, app startup/capture/lazy panels, poem header preservation and offline PWA reload with deterministic fixtures. Verify actual dev and production headers and badge absence after deployment. Safari/PWA visual acceptance remains distinct from Chromium checks. Timing and payload limits stay unchanged.

## Releases are cut from notes; one worktree per session; dev runs no longer cancel each other (engineering, app v3.10.3 unchanged)

**Why (the owner, November 15):** parallel sessions shared one checkout and all edited the same lines on every release (top of the About CHANGELOG, `sw.js`, the top of this file, the Bugs.md table and the next bug number). On November 14 that produced two v3.10.2s, BUG-162/163/166 each claimed twice, curly quotes from a hand-resolved conflict that stopped the app from starting, and a session stuck mid-rebase in the shared checkout. Ten days of dev CI: 33 passed, 36 failed, 9 cancelled.

**Release notes.** Sessions now describe a change in `memory/changes/<topic>.md` (format in its README) and new bugs in their own note, referred to as `BUG-{slug}`. `npm run release:cut --prefix scripts` (new `scripts/release-cut.mjs`) fetches dev, drops the session's own stale cut, rebases, then writes the version (largest `bump`), the three About CHANGELOG entries in double quotes, `sw.js`, the technical changelog sections and Bugs.md rows/details with the next free numbers, deletes the notes and commits with a `Release-Cut:` trailer. If another session publishes first, git refuses the stale push and the next `release:cut` re-cuts on current dev. `release-cut-test` covers note validation, version/bug numbering, the written files and a real two-session race against a bare origin.

**One worktree per session.** Rules 30/33 and Housekeeping now require each session to work in its own worktree; `release:publish` accepts a detached HEAD there (only one worktree can hold `dev`), and `.gitignore` also ignores a symlinked `scripts/node_modules`, which the publisher otherwise refuses as untracked work. Its fresh check reuses the pinned test browser cached in any worktree of the repository instead of requiring each new worktree to hold its own copy.

**CI.** Each dev push gets its own concurrency group and is never cancelled; only superseded PR runs are. `ci-plan` metadata, `smoke-test`, `performance-test`, `task-bounce-test` and `reflections-test` read CHANGELOG keys in straight single or double quotes only: the previous patterns accepted curly quotes as valid keys, which is how the November 14 syntax error passed smoke, and the November 14 double-quote switch had broken the planner's metadata parser, the payload check and two static-wiring checks that only read single quotes.

**Flaky `pool-wording-test` (first flake fixed at its cause).** Before its contrast scan the test waited for animations inside `#infoPanel`, an empty placeholder since About moved into the shared sidebar (v3.7.0), so the wait passed at once and axe sometimes measured the panel mid-fade (4.39:1 against 4.5:1; CI 42653402306 and twice locally on November 14). A control shows the old wait reporting done while `#sidebarRoot` is still `entering`; the test now waits for the sidebar sheet and the Sunday block to finish. Its `sunday()` helper also read the placeholder to decide whether to open About, so it always toggled and would have closed an already-open About; it now asks the sidebar. Three consecutive local runs pass 53/53.

## Documentation housekeeping (November 10, application unchanged)

Keep the newest20 distinct application versions across prose and release rows; move older material intact to the archive, preserving evidence and relative links. Refresh the canonical hosted receipt and point current-status notes at it. Keep deployed/installed startup follow-up and overdue product reviews open. DEV_HOURS uses the owner’s confirmed estimate rather than an automatic per-release increment; the requested501h display remains a separate, unpublished app change.

## iOS keyboard positioning and explore button hide (app v3.10.2)

**BUG-165:** The add-task input bar stayed behind the iOS software keyboard in standalone PWA mode because `visualViewport.resize` is suppressed on iOS 18 when the keyboard opens. The 100ms `setTimeout` fallback ran before `vv.height` had changed. Fix: added a RAF polling loop on `input.focus` that detects the `vv.height` drop and calls `positionBar()` immediately when the keyboard opens.

**BUG-162:** The sidebar's `.ex-sheet` element bled its surface color into the WCO titlebar area on desktop PWA because it had no `top` override in the WCO media query. Fix: added `.ex-sheet { top: var(--window-titlebar-height); }` inside `@media (display-mode: window-controls-overlay)`.

**Release number:** committed as v3.9.2 with curly quotes in `CHANGELOG`, which broke the app on dev; renumbered v3.10.2 (it followed v3.10.1) and quotes restored.

**Explore button hidden:** `#explorationEntry` (the ✦ Explore button in the task list) is now hidden via `display: none` CSS. The exploration panel remains accessible from other entry points.

---

## Poem stays consistent across midnight (app v3.10.1)

BUG-163: an open About panel refreshes its poem at the day change. BUG-164: the splash coda records the day its poem was chosen for, so a coda fading in after midnight no longer suppresses the next morning's poem. Tests: `about-test` #21, `splash-test` midnight-crossing coda.

## Habit focus survives list re-render (app v3.10.3)

**BUG-167:** `renderHabits()` did `list.innerHTML = ''` to rebuild the habit list, which destroyed the focused `.habit` row and the `timerEl`/`kbdHint` inserted after it. Triggered by Dropbox sync, completing another habit, completing the focused habit's daily task, or crossing 3am. Fix: rescue `timerEl` and `kbdHint` to `document.body` before the wipe; after the rebuild, `_focusReanchorHabit(newRow)` updates `uiTaskEl`, re-adds `.focused`, reinserts the timer elements, and re-applies `_setFocusInert` on the new siblings.

---

## Habit daily tasks that change (app v3.10.0)

The owner's audit of v3.9.0: the daily task repeated the same wording because AI only drafted a fixed list at setup, the setup screen ignored tokens and hierarchy, and nothing in the list showed which habits had a task. Prototyped in `output/habit-daily/`; the owner approved both modes per habit with mode-specific marks.

**Two modes per habit.** *Fresh each day* (✦): the coordinator asks the connected AI once per habit per day per device for today's task, sending only the habit name, the user's note and up to 14 earlier task texts; the fallback task shows until it lands and stays if offline/unconnected. *A varied set, rotated* (list-in icon): up to 14 tasks prepared by AI (or added by hand); `choose()` skips recently used ids so the whole set rotates before repeating; the set refreshes weekly while removed wording is kept in `avoid` and excluded. No weekday scheduling in the UI (the owner).

**List and edit.** A monochrome mark after the habit name (`aria-label` names the mode). Edit mode keeps rename · daily task · archive; the daily-task button becomes a quiet link naming the mode.

**Setup screen.** Rebuilt on tokens: switch row, mode cards (native radios), note, set chips with remove/add, three-day preview, sticky cancel/save. The per-action days/keywords/minutes fields and the "change today's action" select are gone; existing Calendar flags are preserved but no longer editable.

**Tests:** policy unit (14-cap, mode defaults, rotation, AI-written merge preference); browser suite pins the page clock to its fixture day (it failed on dev once the real date passed 2026-11-10) and adds marks, fresh AI writing (request carries habit/note/earlier only) and set prepare/remove/add.

---


## Update pulse and focus sidebar lock (app v3.9.1)

**BUG-161:** The CURRENT badge breath and ℹ-button pulse on new-version install stopped working in v3.7.0 when About was migrated to a lazy sidebar mount. `breatheVersionBadge()` queried `#changelogPanel .version-badge` before `_renderChangelog()` had injected it, so the IntersectionObserver was never attached. Fix: capture the `btn-icon-version` flag before removing it, run `_renderChangelog()` first, then call `breatheVersionBadge()` after the badge is in the DOM.

**BUG-160:** Focus mode left the sidebar (`#sidebarRoot`) interactive — its date/section headers were unblurred, items remained clickable, and the scroll container was scrollable. Root cause: `_setFocusInert` only marked `sticky-header` and `triageBar` when focusing a main-app task; `#sidebarRoot` is a sibling of `#main-app` at the DOM root and was never reached. The `.focusing` class was also not applied to `#sidebarRoot`. Fixes: include `sidebarRoot` in the initial inert list; add/remove `.focusing` on `#sidebarRoot` symmetrically with `#sbContent`.

---

## Habit daily tasks — opt-in (app v3.9.0, uncommitted)

Per-habit opt-in adds a task to Today each day; checking either the task or the habit marks both done. Action wording can vary by day of week, Calendar event title, or explicit rotation. Configuration, occurrences and completion state travel in the normal private Dropbox backup under `habit_tasks_v1`.

**New files (lazy-loaded):** `assets/habit-task-policy.js` (config sanitization, merge, deterministic action selection), `assets/habit-tasks.js` (coordinator: task generation, completion bridge, occurrence state machine), `assets/habit-task-editor.js` (editor form with optional AI suggestion). None are eager-loaded; `today_habit_tasks_v1` presence triggers the import chain. All three are precached for offline use.

**Modified files:** `assets/habits.js` (Daily task button in edit mode, lazy import chain, two-way completion hook, archive reconciliation), `assets/task-actions.js` (task completion bridge, dismissal on delete, occurrence restoration on undo), `assets/day-lifecycle.js` (generated tasks protected from midnight done-task graduation), `assets/dropbox.js` (export/merge/readiness for new field), `assets/calendar.js` (`habitSnapshot()` for title-aware selection), `assets/triage.js` (occurrence bridge, Soon detachment, Undo ordering), `assets/connections.js` (age calculation for generated tasks), `assets/focus.js` (generated tasks recognized as list members), `assets/insights.js` (age recognition for `habit_task_` prefix), `assets/runtime.js` (`Today.has(name)` guard), `index.html` and `sw.js` (lazy references, precache, v3.9.0 version bump), `assets/sidebar.css` (habit editor CSS and connections panel CSS moved from inline `<style>` to stay within payload budget).

**Key behaviors:** 3am renewal boundary (matches existing habit rollover). Midnight task cleanup protects still-current occurrences. Deletion dismisses the occurrence; Undo restores it. Archive expires the occurrence; Undo-archive restores it. Moving to Soon detaches the task. Triage Undo restores check logs before calling the completion bridge. Sync merge is commutative and idempotent: automatic choices first-write-wins; explicit edits LWW; explicit beats automatic.

**Tests:** `scripts/habit-task-policy-unit-test.mjs` (11 unit assertions: key/taskId, config sanitization, clean, merge modes, choose determinism/keywords), `scripts/habit-tasks-test.mjs` (12 browser assertions: lazy load, task generation, check/uncheck bridging, delete/undo, disable, archive/undo, editor entry and layout at desktop/mobile, static wiring). Both registered in `scripts/ci-policy.mjs` under the `habit-tasks` group.

## Critical HTML icon extraction (app v3.8.14)

The v3.8.13 full functional gate passed, but one cold first paint measured7,004ms against7,000ms; retain run42717829906 and its original evidence. Remove the34,098-character inline Apple touch icon from the HTML ahead of the app scripts. Serve the identical25557-byte PNG as a separately cached asset; no artwork, splash choreography, font or timing-budget change. Regression coverage pins the original image digest, external link, offline precache and absence of large embedded images. This reduces the critical HTML transfer rather than accepting a retry or raising the first-paint limit. All five local measured runs pass (cold FCP worst6,748ms); six focused fresh-checkout checks pass without failures/flakes. Hosted verification still needs this exact fix commit.

## Explore conversation typography (app v3.8.13)

Apply the reviewed speaker split: user messages keep DM Mono13.5/300 with1.85 leading and−0.02em tracking; TODAY reply text uses Bricolage Grotesque14/300 with1.75 leading, natural tracking and24px turn separation. Controls, metadata, source pages and composer remain unchanged. Self-host the original22,232-byte Latin font instance at optical size14/weight300, load it through the existing lazy Explore stylesheet and precache for offline use. The font asset allowance grows from100KiB to116KiB to accommodate this explicitly chosen new face (actual combined fonts115,648 bytes); runtime/timing/eager-script limits remain unchanged. No AI/data changes.

## Dropbox fixture readiness (engineering; application unchanged)

Investigate dev42714056520 at63ead175: `dropbox-test` times out in `openPage` while opening the second isolated device, then passes on diagnostic retry; the strict gate correctly rejects it. A controlled real startup yield reproduces a missing nudge-component lookup while Dropbox exports already exist; the poller can time out even though boot and memory become ready. Guard only that expected registration gap, poll this model predicate independently of animation frames, and retain the original15-second deadline. Add a held-boot/suspended-observer regression plus boot/visibility/readiness/page-error diagnostics on failure. No sync/merge/backup implementation, timing limits or retry policy changes. Original hosted logs and controls: `.context/ci-63ead175/`. The full corrected Dropbox suite passes against isolated63ead175, including real two-device convergence. Both controls reject the broken paths while boot/memory are actually ready. Receipt: `.context/ci-63ead175/repair-receipt.json`; ongoing habit/task work stays out.

## Sources hierarchy and controls (app v3.8.12)

Prioritise Next reply and group notes/last-reply evidence as Reference. Carry the same wording-first typography, quiet date/provenance, native chevrons,44px controls and labelled policy disclosures through every child page. Show inclusion state alongside editable context; keep recorded reply sources read-only, paginate twelve at a time, and use visible/total counts plus consistent empty states. Short records no longer repeat their text or expose an expansion control with no additional content. Preserve eligibility, consent, AI input, full wording, source retirement and private storage. Returning from Privacy reveals its disclosure and restores the visible opener. Explicit reduced-motion summary/icon guards remove a transient default-colour outline caused by the global duration override.

Four final owning/design/component/invariant checks pass without failures/flakes; surrounding smoke checks also pass. Actual-component coverage includes four-width axe/containment, native Tab/Enter and accent focus, expanded/saved content, a25-reference reply displayed12/24/25, withdrawal fences and zero AI/document writes on browsing. Prior failed assertions, the reduced-motion correction, source hashes and fictional-data captures are retained in `.context/sources-refinement/receipt.json`; final subpage proof is `.context/sources-refinement/final/.context/fresh-lEajq4/receipt.json`. Dev publication authorised; hosted validation must use this candidate.

## Original cold-response delivery evidence (engineering, app v3.8.11 unchanged)

Investigate the retained1.708s live cold first byte: most of the wait occurs after the request starts, before HTML arrives; no app script or service worker is active. Preserve bounded public HTTP/browser comparisons without substituting them for the failure. Capture allowlisted delivery/cache headers, Netlify request ID and numeric CDP phases from each original measured navigation, rather than relying on a later trace replay. No new requests in the benchmark, response-cookie/URL capture, runtime/header/hosting change, threshold adjustment or app/SW bump. The real-browser fixture deliberately delays an HTML response1100ms and must still reject it under1000ms while retaining its original metadata; private headers and query values are excluded. Netlify-side logs are unavailable, so exact CDN/origin attribution remains unverified. Four targeted/invariant checks pass first try with no flakes in `.context/cold-start-nov9/verification/.context/fresh-wHNwow/receipt.json`. Findings and evidence are indexed by `.context/cold-start-nov9/receipt.json`. No runtime/hosting fix is claimed. Dev publication is authorised; the new candidate needs its own hosted checks.

## Assistant fixture boundaries (engineering, app v3.8.11)

Before this release, concurrent dev42644240308 at988f5921 failed strict CI because assistant-test timed out at its startup API wait, then passed diagnostic retry. Preserve the original first/retry logs in `.context/release-nov9/concurrent-failure/`. This fixture shared default-context localStorage and workers across scenarios and considered the component API sufficient before successful boot. Give each ordinary scenario an owned browser context, close that context with its page, and require the successful interactive mark and completed boot seal inside the existing15-second wait. A real overlapping-page control demonstrates the old shared-context seed clears the earlier scenario’s storage, while the owned default preserves it. This establishes the fixture boundary, not a definitive cause for every original timeout; add labelled boot/error diagnostics to future startup failures. Runtime, budgets and retries stay unchanged. Targeted validation is recorded with this publication’s receipt; exact-candidate full CI remains mandatory.

## Installed warm startup and runner rebalancing (app v3.8.11)

Use all64 measured first-pass suite times from successful dev42614802326 for the existing five-worker scheduler: projected groups121.8–122.4s versus104–137s measured previously. Coverage, runner count, proof and retry rules stay intact. Serve declared public app-shell files from the exact active version cache before network, including canonical root/index aliases; never cache private/API/unknown responses or rewrite an installed version from a later network miss. Fresh tabs and manual refreshes keep the coherent active version until the existing last-window update activation. Benchmark warm preparation now requires a controlling active worker and complete installed shell, reports preparation separately, and preserves original numeric navigation phases. All budgets, profiles, five runs and input/cold assertions remain unchanged. The prior October measurement-only record is preserved with the newly authorised November9 scope appended. Eight targeted/invariant checks pass first try with no flakes (`.context/ci-followup-nov9/validation/final/.context/fresh-6vrSEV/receipt.json`). The isolated final five-run4×CPU source benchmark passes unchanged limits (worst warmFCP148ms, interactive119.6ms); an earlier five-run1×CPU slow-origin comparison with350ms HTML delay passes with warmFCP76ms and interactive37.5ms (separately labelled diagnostic, with overlapping functional checks). Preserve the intermediate tooling fixture failure: shell parsing initially ran in payload-only mode against its deliberately empty worker; parsing now occurs strictly for timed-load measurement. Complete source hashes, original deployed failure, controls and measurements live in `.context/ci-followup-nov9/implementation.json`. Publication authorised; hosted/deployed verification must use the exact release candidate.

## Explore source navigation (app v3.8.11)

Replace the dense Sources page with Next reply / Your notes / Last reply destinations. Show compact source previews with native full-text disclosures, six recent notes per page, and a separate searchable twelve-record picker. Keep exact last-reading provenance distinct from upcoming selection, use the sidebar’s shared controls/tokens, and restore parent scroll/focus. No source eligibility, consent, persistence or AI behavior changes. The first local run exposed an old fixture assumption: the first displayed note was always supporting the previous reading. With newest-first ordering, the driver now explicitly withdraws/re-includes an actual supporting observation. Preserve that failed run in `.context/fresh-D9MqK4/`. Explore, design lint, component contract, smoke and invariants pass without flakes in `.context/fresh-InUWuh/receipt.json`; the final control-before-long-text refinement passes Explore/design/invariants in `.context/fresh-EEpdZI/receipt.json`. Dense fictional-data screenshots and four-width axe/containment checks pass. No hosted/installed acceptance claim. Publication authorised; exact-candidate hosted verification remains required.

## Release fixture boundaries (engineering, app v3.8.10 unchanged)

Release42613038866 stopped before master: sidebar paint sampled an in-progress phone `fadeIn` because its old name filter included only `fadeInPlain`; the nudge reconnect scenario contained audit events from earlier scenarios; one cold LCP sample was10548ms against10500ms (median10096ms, separate diagnostic replay10084ms). Preserve every failed report and trace under `.context/habits-compact-proposal/failed-ci/`. Make sidebar paint wait for actual finite motion and hold a real entrance halfway to prove sampling cannot proceed early. Give each default nudge scenario its own browser context and close that owned context with its page; explicit two-device contexts retain their existing ownership. An overlapping-page storage regression rejects the old shared-context control (`firstRetained:false`). No application code, wait deadlines, timing limits, browser/network/CPU profile, retry acceptance or collection changes. New exact-candidate full release proof remains required; the original performance failure remains failed evidence.

## Compact Habits and mobile inline panel (app v3.8.10)

Implement the approved native previews: header plus/pencil/checkmark controls, desktop strength above the latest ring and full-width fitted history with6px title/history separation; compact phone rows put title, recent dots and trailing strength on one line. Restore seven visible recent days at≤480px (up to21 at481–600px), with wrapped names and nonoverlapping checkbox hit areas. Only inline phone Habits uses an upward collapse chevron; all other chevrons remain unchanged. Move only mobile Habits back below TODAY in its original rounded normal-flow host. The shared controller reparents its single root, preserving drafts while crossing600px, and keeps the other phone panels modal/full-screen. Retain names/order/strength,3am rollover, sync/persistence and real-history limits. Full description accompanies the compact evening countdown; no new nav row. Extend actual-component tests for geometry, nine-row desktop capacity,320px header/wrapping, keyboard/adding/editing, host lifecycle, breakpoint drafts and the unchanged other-panel paint/viewport contracts. Decoded-shell allowance increases4KiB (1240064→1244160) for this added layout/lifecycle; compressed, font, script-count and all timing limits stay unchanged. Isolated/installed phone acceptance remains distinct from local Chromium proof. Unrelated Focus edits in this checkout belong to the other agent. Verification and retained failures: `.context/habits-compact-proposal/implementation-receipt.json`. Habits/sidebar/platform/component/smoke/design pass in `.context/fresh-ukBSHa`; the completed-task fade remains an accepted exception outside the new panel’s scoped axe audit. The added test waits for triage’s actual hidden state before clicking the next control. Accessibility passes in `.context/fresh-wM8tt6`, and the other agent’s latest Focus revision passes its owning suite in `.context/fresh-NiIl9C`; each final run includes passing invariants. The subsequent compact phone-row/up-chevron revision passes five affected checks first try in31.1s (`.context/fresh-zydzpc/receipt.json`), with desktop geometry and other-panel directions retained. No installed-device or release-proof claim.

## Browser fixture readiness during publication (engineering, app v3.8.9 unchanged)

The first five-worker run42594905333 passed62 checks first try and2 on diagnostic retry; the strict gate failed and the new publisher stopped before master. Preserve its reports under `.context/publish-command/ci-42594905333/`. Sidebar opened after a mobile/touch emulation reload while Habits was registered but init had not cached `$.configPanel`. The shared fixture now waits for the successful interactive mark and completed boot seal inside the original total10-second bound. A controlled real startup yield reproduces the old uncached-DOM failure and verifies the helper before/after mobile-mode reload. Explore's phone Enter check raced media-query composer replacement; wait for the existing font/layout frames after the viewport change, assert native typing/Enter reaches the replacement, retain pending/completed keyboard-focus assertions, and preserve key/composer diagnostics. No runtime, deadline, budget or retry acceptance change. Earlier owning checks pass locally; the authorised new candidate needs complete hosted proof. Receipt: `.context/publish-command/ci-repair-receipt.json`.

## One-command publication and measured five-worker scheduling (engineering, app v3.8.9 unchanged)

Add `release:publish` for a reviewed, committed, clean dev candidate: existing fresh validation, ordinary dev push, quiet exact-SHA CI watch, and—only with an authorised `--master` option—existing full proof/preflight, normal master promotion and master CI. Preserve explicit commit review, full-trigger semantics, source/ref/remote guards and stopped-run receipts; never dispatch/retry CI, amend or force. Offline publication fixtures simulate every remote write and exercise refusal/race/resume/lock paths. Increase the sharding maximum from three to five, replacing approximate weights with all measured suite durations from the successful first parallel release42530842799. Coverage increases only by the new publisher suite; performance budgets/profiles, deadlines and proof contracts are unchanged. Target about 110 seconds per functional worker and around three minutes overall; hosted speed remains unverified. Evidence: `.context/publish-command/receipt.json`. No app/SW version bump. Dev/master publication authorised; exact-candidate hosted proof is required before promotion.

## Parallel hosted CI (engineering, app v3.8.9)

Measure the actual bottleneck: dev42528361401 took555.1 seconds for sequential functional checks, versus seconds for setup. Run the unchanged selected/full inventory across up to three balanced, isolated Ubuntu jobs, overlap the unchanged five-run performance gate on a separate runner, and check payload before setup. Keep the final `test` check and exact-candidate proof reuse on master. Verify and retain every shard's original report/logs; reject incomplete, duplicate, failed/flaky, changed-input/environment and mismatched-SHA/run-attempt evidence. Synthetic actual-CLI transport and existing proof/final-gate fixtures cover refusal paths. Let the workspace launcher deduplicate the identical Node pin across jobs, and classify the reviewed isolated habit mock so fresh checks do not need an ad hoc exclusion. Evidence: `.context/ci-optimization/receipt.json`; hosted activation and speed await the authorized full dev run. Publish with the desktop habit change as v3.8.9; master requires exact-candidate proof.

## Desktop habit layout (app v3.8.9)

Finish the approved option 2+4 prototype: checkbox/name above a title-aligned full-width fading history trail, with strength at its end and 10px title/history separation. Fit additional existing days to the current sidebar width, stop at the earliest valid stored creation/completion date, and keep short histories compact. Observe the actual lazily mounted habit list and disconnect on unmount; retain edit drafts during resize. Preserve phone layout, habit-day rollover, ordering, strength and persistence. Update the completion summary and strength tooltip in the existing surgical check path, and contain desktop edit inputs. Reclaim redundant comments to retain the existing decoded payload budget. Regression coverage and screenshots use the actual component; verification evidence stays under `.context/habits-layout-options/`. Nine surrounding checks and the final expanded habit suite pass locally without failures/flakes. Dev/master publication authorized; require complete hosted proof before promotion.

## Connections action cleanup (app v3.8.8)

Dev42516176175 at12411c75 passes62/63 functional checks and fails only the component contract: the v3.8.6 Dropbox Save removal left `click:connections.dropbox-backup` registered without owned markup. Remove that obsolete registration, preserving the contract, automatic backup, Restore/Forget and all other connection behavior. The earlier v3.8.6 run42515783010 exceeded decoded payload by108 bytes; v3.8.7 already passes that gate. An isolated original-source control reproduces the orphan action, and the one-line cleanup passes five selected/invariant checks without failures/flakes in9.7s (`.context/mobile-panel-row-removal/ci-cleanup-validation/receipt.json`). Pending Habits edits are excluded. Release-metadata candidate verification is recorded under `.context/ci-connections-cleanup/`; hosted CI remains separate.

## Panel icon row removed (app v3.8.7)

The v3.8.3 entry recorded removing the section-icon row under phone panel titles, but the code change stayed uncommitted, so dev kept the row (the owner, November 8). This ships it: `renderPanelNav` and its `.sb-panel-*` styles are removed; panels are reached from the Today header. `sidebar-test` asserts no icon row at every width.

## Quieter Connections controls (app v3.8.6)

The owner, November 8: Dropbox's manual Save is removed (sync saves on every change; Restore and Forget stay). The default AI is a state, not an action: the chosen provider shows a read-only accent `default` label in the row-status token, and the other offers `make default`. The Your name card uses the connection-row card, title and status tokens, and its chips use the neutral reason-chip tokens (border, `--radius-sm`, 32px) instead of an accent fill. On phones, connected rows still show only Forget.

## Lighter connections icon (app v3.8.5)

Explore's connections button used a link icon drawn on a 14-unit grid but shown at 20px, so its 1.5 stroke rendered about 2.1px, heavier than the hide chevron and mic. The owner chose a plug (November 8), now drawn on the 20-unit grid at the shared 1.5px stroke.

## Readable chat history (app v3.8.4)

Earlier-visit AI replies that can no longer be supported (because the data they depended on has changed) previously showed a verbose "withheld" notice in every slot. They now render as the actual reply text at reduced opacity (`ex-turn-stale`, 38% opacity, non-interactive), so the shape of the conversation stays intact and both sides remain visible. The "Now" divider between prior visits and the current conversation is restyled as a chat-style horizontal rule with flanking lines, matching the visual language of every major chat app. No data changes — purely a rendering fix for `earlierHTML()` in `exploration.js`.

## Phone panel nav removed (app v3.8.3)

Phone panels no longer show a redundant row of section-nav icons at the bottom. The `.sb-panel-nav` / `.sb-panel-btn` styles and `renderPanelNav()` call were removed; `followPointer()` replaces the previous `hoverPane` initialization, and the `focusin` handler skips elements with `tabindex="-1"` to prevent spurious pane switches on programmatic focus.

## Connections inside Explore (app v3.8.0)

Connections settings and service management (Trello, Dropbox, Gmail, Calendar, AI keys) are now accessible from within Explore via a dedicated Connections view, reached by the link icon (⚡) in the Explore nav. When you open the Connections view, the existing `#configPanel` node is teleported into Explore's scroll area and given the `.open` class so all existing render functions (`renderConnections()`, `_aiRenderConfig()`, `loadTrelloBoards()`) continue to work without change. On leave/hide/go, the panel is restored to its original DOM position. The standalone `#trelloBtn` already opened Explore (since v3.7.0); the floating config panel trigger (`toggleConfig`) is no longer exposed in the top bar — connections live exclusively under Explore from here.

## November 8 CI repair (engineering, app v3.7.11)

Dev42474274958 and deployed-performance42475191526 fail only the decoded-shell limit:1240065 bytes against1240064. The deployed five-run timings pass. Reclaim557 bytes of redundant shell comments instead of raising payload/timing limits; preserve the phone diagnosis and behavior. Earlier dev42471710091 has60 passes and three diagnostic-retry flakes: Reflection mounts Memory before init fills `$`; Explore's phone fixture sends Enter while the captured focus is its heading; and the worker fixture can reopen a controlled client before last-window activation. Wait for successful startup, reuse the explicit input-focus Send helper, and observe the waiting worker's activated state from an out-of-scope blank page before reopening. Preserve all functional assertions, deadlines, baselines and failure evidence. Controlled pre-init delay, heading focus and delayed last-client closure compare old/repaired drivers. Targeted checks pass four suites without flakes; final combined checks, controls and publication status live in `.context/latest-ci-repair/receipt.json`. Hosted validation of the eventual committed candidate remains separate. The pending Explore output allowance has its own application entry below.

## Application releases

| Version | Key change |
|---|---|
| **3.8.10** | **Compact Habits; inline on phones.** Put New/Edit beside Hide, desktop strength above full-width history; compact phone rows place strength after recent dots and collapse upward. Restore only phone Habits below TODAY, with normal page scrolling and single-owner lifecycle; desktop and other panels retain their shells. Nine affected local checks pass with zero flakes; installed iPhone acceptance pending; dev/master publication authorised and exact-candidate release proof required. |
| **3.8.9** | **Desktop habit history.** Finish the approved hybrid at the existing panel width: full-width names, title-aligned fading dots fitted to stored history, trailing strength and 10px separation. Preserve mobile, edit/focus/reorder,3am and persistence contracts; cover mounted-panel geometry and lifecycle in the habit suite. Includes parallel CI scheduling with unchanged coverage/proof gates. Dev/master publication authorized; hosted verification pending. |
| **3.8.8** | **Connections action cleanup.** Remove the unreachable Dropbox Save registration after the control was removed; retain the component reachability guard and automatic backup/Restore/Forget. Preserve original hosted failures and isolated before/five-pass proof. Dev publication authorized; unrelated Habits work stays local. |
| **3.8.2** | **Phone header order and page backing (BUG-154 follow-up).** Put the protected title/close row before mobile navigation in actual DOM order, including Explore/Connections redraws; hide navigation until a loading header exists. Paint both narrow coarse-pointer page backings in the sidebar surface only while open, restoring Today on close without native theme changes or an invented screen-height viewport. Correct cold Explore panel selection toggling itself closed; save task-list scroll before open-panel clipping resets it. Reclaim redundant sidebar comments to retain the existing payload ceiling. Preserve keyboard fitting, privacy/data, modal focus, drafts and desktop behavior. Actual phone evidence is812px viewport versus874px screen,62px safe inset,61px header offset and zero scroll; screenshots share a186px band. Extend safe-inset geometry, backing, keyboard, redraw, close and scroll regression coverage. The isolated staged candidate passes12 suites without failures/flakes in103.1s (`.context/mobile-sidebar-investigation/staged-validation/receipt.json`), excluding the other session’s unfinished changes. Preserve earlier combined proof, controls and failed narrow-desktop run. Dev publication authorized; physical installed-PWA background fill remains unverified. |
| **3.8.1** | **Connections sidebar consistency (BUG-159).** Use a native44px link/Hide action group with Hide rightmost; keep one Connections title and place the quiet SVG return below the header. Apply existing type, border and spacing tokens; wrap service details/actions to the sidebar's width, avoiding mobile flex-basis height gaps. Preserve the mounted settings node during source/viewport redraws and correct its accessibility state. Return/close restores the original node, opener focus and unsent exploration draft. Actual-component regression checks connected and disconnected/key-entry states, offline status, five widths, header/control geometry, form lifetime, axe and no AI calls. Claude reviewed the actual component/proposal; fictional before/after captures and original failures remain in `.context/connections-ui/`. Remove an unused Earlier icon and reclaim redundant eager-shell comments without raising the payload limit. The fixture waits for a visible, non-inert writable composer after pane activation before typing. No connection/auth, source, journal/schema or provider-policy change. |
| **3.7.12** | **Wide-screen pane swap is the same on every panel.** Hover chooses the active input (task bar over the list, the panel's own input over the panel), but the swap was skipped whenever any text field had focus — so after clicking into the empty Habits field or Explore's reply, moving back over the list never restored the task bar. Now only daily capture's caret, or a panel field with text in it, holds the pane; an empty panel field does not. |
| **3.7.11** | **Explore output allowance (BUG-158).** The owner reports the explicit provider-cutoff error on Suggest something. Give the exact Explore surface2048 output tokens on both existing providers rather than the512-token short-helper cap for its combined reply, summary, question, evidence and six-field experiment. Preserve one call per explicit turn, no automatic retries,25-second deadline, disabled thinking, models/routing, input/field/source/acknowledgement fences and content-free cutoff failure. Ordinary helpers/daily policy stay unchanged; client overrides remain ignored. Both-provider handler fixtures reject the old allowance and verify complete results, exact markers, fixed ceiling and existing capped-result rejection. Offline checks do not establish live latency or writing usefulness. Local evidence: `.context/explore-output-budget/`. |
| **3.7.10** | **Phone sheet offset, second pass.** v3.7.8 did not fix the owner's iPhone: the sheet still sat ~62pt low (header low, unpainted bottom band) — an offset equal to the status-bar inset, with the sheet a direct child of body and no desktop titlebar rule active. Likely iOS home-screen behaviour drawing fixed layers offset by the page scroll: the page is now locked at the top while a sheet is open on phones (body fixed at −scrollY, restored on close). **Temporary diagnostic:** tapping a sheet title shows sheet/head/viewport/scroll/safe-area numbers; remove once the phone result is confirmed. |
| **3.7.9** | **Earlier folds into Chat (the owner, November 8).** The Earlier tab (a landing with one 'saved conversation' button) is removed. Earlier visits render above the current one in Chat, last 24 turns with 'show earlier' growing the window (scroll position kept), separated by quiet date dividers and a 'Now' divider. Old replies follow the current rule: shown while still supported, otherwise one 'withheld' line; your words always stay. The separate saved-conversation page and its 'read saved conversation' link are gone; the raw document stays readable via Document → read Markdown. No extra Dropbox read or AI context. |
| **3.7.8** | **Phone sheet fills the screen and holds still.** `fitViewport` pinned the sheet's top/height to the visual viewport at all times; iOS leaves a pan offset after the keyboard closes, so the sheet slid ~60pt down (low header, unpainted band at the bottom) and jumped on every focus/blur. Now it follows the visual viewport only while the keyboard is up (height < innerHeight − 120), otherwise is pinned to all four edges, resets the leftover pan on keyboard close, and locks root scroll while open. Verified with a driven visualViewport: open, leftover pan, keyboard and close all give correct bounds. |
