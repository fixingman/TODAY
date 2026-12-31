# Bugs Archive

> Verified fixed bugs, including user-authorized deployed and reproduction-equivalent automated checks. Each record states its verification scope; full root cause + fix detail is preserved here.
> Active / awaiting bugs → `Bugs.md`
> **Ordering rule:** newest first (highest BUG number on top, BUG-001 at the bottom).

---

## Status Summary — archived bugs (newest first)

> BUG-001–055 moved from `Bugs.md` 2026-09-01; BUG-056–087 moved 2026-09-27; verified BUG-088–119 moved 2026-10-25; verified BUG-122/126/129 moved 2026-10-27; BUG-121/123/124/125/132/133 archived after the owner accepted their browser reproductions on 2026-10-27; BUG-106/130 table rows archived 2026-10-27. `Bugs.md`
> now carries open, awaiting-verification, rejected, and merge-pointer rows only. Three rows in 001–087 are not verified fixes: BUG-061 is ⚠️ Stale
> (needs a fresh-device Sunday/habit badge check) and BUG-062/069 are 🚫 Rejected.
> BUG-138 closed/archived October 30 after the owner disabled Netlify RUM and all four public HTML checks confirmed removal. BUG-136/134/131/128/127 were independently verified and archived the same day at the owner’s request; their unrelated real-use/account verdicts remain separate.
> BUG-137/139–143/148–150/153/155–157/160/161/163/164 archived 2026-11-14: each record names its verification (reproduction-equivalent automated checks or hosted gate 43026453419).
> BUG-174–179 archived 2026-11-26 after accepted automated verification; BUG-176 reopened 2026-11-28 after a recurrence. Other records retain their verification scope and limits.
> BUG-091/105/117/145 archived 2026-12-21 when the ⏳ Verify status was retired: each regression test passes on dev v3.25.0.
> BUG-180/182/187–195 archived 2026-12-21 at the owner's request: each regression test passes on dev v3.24.0 (BUG-188 by code check, its test removed in v3.23.9). Real-use confirmation is not implied.
> BUG-158/176/185 archived 2026-12-12 after the owner verified them in regular use.
> BUG-181/183/184/186 archived 2026-12-11: 183/184/186 by checks against deployed production v3.20.2, 181 by real-use counts from the backup; limits in each detail.
> BUG-196–203 archived 2026-12-24 at the owner's request. From here `release:cut` files a ✅ Verified bug straight into this archive.
> Newest first, matching the ordering rule above. Not every row has a detail section —
> the earliest fixes were summarised only.

| # | Description | Status |
|---|---|---|
| 228 | A wrap rule for the docked panel let the button fall to its own line. | ✅ Verified by its test, 2026-12-31 (v3.47.5) |
| 227 | 66 mouse hover styles also applied to touch, where hover sticks. | ✅ Verified by its test, 2026-12-31 (v3.47.4) |
| 226 | Its mouse hover style also applied to touch, where hover sticks. | ✅ Verified by its test, 2026-12-30 (v3.47.3) |
| 225 | Two tries without a pause, then the audio was thrown away with only a red dot to show for it. | ✅ Verified by its test, 2026-12-30 (v3.47.0) |
| 224 | 24px red instead of 12px; the test measured the intended size, not the paint. | ✅ Verified by its test, 2026-12-30 (v3.47.0) |
| 223 | The label named the opposite direction. | ✅ Verified by its test, 2026-12-30 (v3.46.1) |
| 222 | The first opening showed the panel while the button still said closed. | ✅ Verified by its test, 2026-12-30 (v3.45.6) |
| 221 | Only the contents faded; the opaque sheet behind them was removed at the end. | ✅ Verified by its test, 2026-12-29 (v3.45.2) |
| 220 | Syne's default digits are old-style; full-height ones are now on everywhere. | ✅ Verified by its test, 2026-12-29 (v3.45.2) |
| 219 | The gap after the title stayed as a left indent when the chip moved to its own line. | ✅ Verified by its test, 2026-12-29 (v3.45.2) |
| 218 | Memory's link opened the old in-page panel; Explore showed the same settings in the side panel. | ✅ Verified by its test, 2026-12-29 (v3.45.1) |
| 217 | Release cuts added 0h once a session log passed 512 MB, and skipped that time for good. | ✅ Verified by its test, 2026-12-29 (v3.44.3) |
| 216 | Good suggestions over 70 characters were thrown away; habit tasks may now be a full sentence. | ✅ Verified by its test, 2026-12-29 (v3.42.2) |
| 214 | The header control in Memory hid the whole sidebar after About's *see more*. | ✅ Verified by its test, 2026-12-28 (v3.38.2) |
| 213 | In Focus, copy touched the 🍅 count and sat 3px too high. | ✅ Verified by its test, 2026-12-28 (v3.38.2) |
| 212 | On a phone, checking a task while its ready card was open marked it done but left the card under it. | ✅ Verified by its test, 2026-12-27 (v3.36.0) |
| 211 | A note such as "less than 20 minutes" made TODAY treat a habit being built as one being cut down, so its daily suggestions were written as replacements for an urge. | ✅ Verified by its test, 2026-12-27 (v3.35.0) |
| 210 | With a sidebar open on desktop, moving the pointer over it during Focus dimmed the task in progress, although the sidebar is switched off then. | ✅ Verified by its test, 2026-12-27 (v3.34.1) |
| 209 | The recap's wording check knew one phrasing per observation and dropped good sentences, so Sunday showed "N done · focus time" alone. | ✅ Verified by its test, 2026-12-27 (v3.33.2) |
| 208 | The note arrived one to five seconds after opening and pushed every row down, so a tap could land on the wrong task or miss a ✦. It now opens only after finger, pointer and scrolling have rested for a second. | ✅ Verified by its test, 2026-12-26 (v3.33.1) |
| 207 | “Clear all memory” left the Compare voices votes and their sentences in place. | ✅ Verified by its test, 2026-12-26 (v3.31.1) |
| 206 | A Compare voices vote never reached other devices, and the backup held only the votes of whichever device saved last. | ✅ Verified by its test, 2026-12-26 (v3.31.1) |
| 205 | The hidden 🍅 count took width at the end of the title, and Focus narrowed it, so words dropped a line for no visible reason. | ✅ Verified by its test, 2026-12-26 (v3.31.0) |
| 204 | Email context dropped correct matches whose summary was in another language than the email, or whose number sat outside the copied phrase. The copied phrase is now shown instead. | ✅ Verified by its test, 2026-12-25 (v3.30.1) |
| 203 | Closing the morning note dropped landed / not really / explore 16px below the card while they were still fading. | ✅ Verified by its test, archived 2026-12-24 (v3.29.1) |
| 202 | A tap could miss after typing a name in Connections | ✅ Verified by its test, archived 2026-12-24 (v3.28.3) |
| 201 | A tap, a dismissal or noon during the 0.3 s fade to a late morning line did not stop the swap, so the line changed under the finger. The conditions are now checked again after the fade. | ✅ Verified by its test, archived 2026-12-24 (v3.27.3) |
| 200 | Rarely, Chrome cuts off one of the app's own files while TODAY opens (`net::ERR_ABORTED`, only seen through the service worker). Startup then stopped and the page stayed unusable until a manual reload. The page now reloads itself once. Verified with an injected abort in `startup-test`; why Chrome aborts the file is unknown. | ✅ Verified by its test, archived 2026-12-24 (v3.27.1) |
| 199 | With no insight to show but an earlier vote on file, Memory drew the section title over an empty section. | ✅ Verified by its test, archived 2026-12-24 (v3.26.5) |
| 198 | When the checks rejected what a voice wrote, its card quietly showed the app's own fixed sentence, so two voices could be word for word the same. | ✅ Verified by its test, archived 2026-12-24 (v3.26.4) |
| 197 | Landed / missed on the Compare voices cards saved a vote without its note and never lit up. | ✅ Verified by its test, archived 2026-12-24 (v3.26.2) |
| 196 | Landed / not really on a morning or Sunday line drawn before midnight looked for a line dated the new day, found none, and silently did nothing. | ✅ Verified by its test, archived 2026-12-24 (v3.26.1) |
| 145 | Living note hides unchanged interpretations when source records leave display windows, and puts a generic status under “A possibility”. | ✅ Verified by automated check, 2026-12-21 on dev v3.25.0 (v3.5.0) |
| 117 | Gmail context includes automated booking and calendar notifications. | ✅ Verified by automated check, 2026-12-21 on dev v3.25.0 (v2.93.20) |
| 105 | Gmail context misses explicit email tasks. | ✅ Verified by automated check, 2026-12-21 on dev v3.25.0 (v2.92.5) |
| 091 | Gmail searches for a person when the task names a topic. | ✅ Verified by automated check, 2026-12-21 on dev v3.25.0 (v2.82.3) |
| 195 | After a re-render or a second finger during a long-press, the drag copy stayed pinned on screen. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.24.0) |
| 194 | BUG-193 covered only a retry answering inside the wait; real retries answer late and were kept as the default. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.23.2) |
| 193 | Background retries could not draw, so the default line stayed on screen while the real note sat in storage. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.23.1) |
| 192 | A sync or edit landing mid-request made the answer stale; the stale result was terminal, so the default line stayed all day. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.22.3) |
| 191 | Typed-observation and pool mornings wrote all three comparison cards in the saved voice; the panel also kept the previous build's results. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.22.1) |
| 190 | Butler/wizard voice shows voiceless "You have already given X some recorded focus." when AI output fails grounding. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.21.0) |
| 189 | The vote helper had 300ms to load; on a slow start the morning was written without past votes. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.20.3) |
| 188 | Voice direction injected into the chooser request caused non-JSON output, surfacing the stats fallback instead of AI text on voice mornings. | ✅ Verified by code check, 2026-12-21 on dev v3.24.0 (v3.20.2) |
| 187 | Hidden task details and the email arrow no longer add extra height on mobile. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.18.5) |
| 182 | A second tap on the already-chosen landed / not really answer removed the vote, so repeated votes looked like nothing happened. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.17.4) |
| 180 | A "not really" hid a feeling comparison only until one new evening on each side, so the same insight returned within days; no number of votes retired it. | ✅ Verified by automated check, 2026-12-21 on dev v3.24.0 (v3.17.2) |
| 185 | Fresh habit task changes after appearing in Today; the online path now waits for AI. | ✅ the owner verified, 2026-12-12 (v3.17.13) |
| 176 | Yesterday's focus time disappeared after being visible in About; rollover and sync repairs. | ✅ the owner verified, 2026-12-12 (v3.14.1 + Nov 28 repairs) |
| 158 | Explore's Something to try hit the short-helper output cap. | ✅ the owner verified, 2026-12-12 (v3.7.11) |
| 186 | Morning nudge voice row matches the other Connections controls on desktop and phone. | ✅ Deployed production check; 2026-12-11 (v3.20.2); scope and limits below |
| 184 | Phone voice pill sits 80px above the bottom; dream text styles load without capture.css. | ✅ Deployed production check; 2026-12-11 (v3.20.2); scope and limits below |
| 183 | Desktop error dot has a 24px hit area and a painted 12px dot. | ✅ Deployed production check; 2026-12-11 (v3.20.2); scope and limits below |
| 181 | Task-list misses offer the optional reasons; About's same-day vote dismisses the strip. | ✅ Real-use backup counts; 2026-12-11 (v3.20.2); scope and limits below |
| 179 | Show a visible status when Gmail cannot supply another email, while retaining the previous email. | ✅ Reproduction-equivalent automated checks; 2026-11-26 (v3.16.2); scope and limits below |
| 178 | The hosting skip rule compares only the final commit pair, missing app changes awaiting production deployment. | ✅ Reproduction-equivalent automated checks; 2026-11-26 (v3.15.1 engineering); scope and limits below |
| 177 | Distinct enrichment failures all return a generic502, leaving the console unable to distinguish the cause. | ✅ Reproduction-equivalent automated checks; 2026-11-26 (v3.15.1); scope and limits below |
| 175 | A single weekly-reading miss adds a second quiet week even when fresh weekly evidence qualifies. | ✅ Reproduction-equivalent automated checks; 2026-11-26 (v3.13.1); scope and limits below |
| 174 | .habit-daily-link inside .habit[data-habit-id] was missing from the focus.js document click handler exclusion list. | ✅ Reproduction-equivalent automated checks; 2026-11-26 (v3.13.0); scope and limits below |
| 173 | Post-add suggestions hidden behind the input bar but counted as ignored. | ✅ the owner verified, 2026-11-22 (v3.11.6); separate evening-review overlap remains unverified |
| 172 | Single functional artifact download fails the CI result combiner. | ✅ Hosted single-worker gate 43975777473; 2026-11-17 (v3.10.11 engineering, CI-only fix) |
| 171 | Earlier days' finished tasks inflate the done count after sync. | ✅ Reproduction-equivalent component checks; 2026-11-17 |
| 170 | Explore hides credit failures behind generic retry. | ✅ Reproduction-equivalent component checks; 2026-11-17 |
| 169 | The habit name field in edit mode stayed 13.5px on phones, so iOS zooms when it is focused. | ✅ the owner verified on device, 2026-11-19 (v3.10.6) |
| 168 | Explore's Connections plug misses the expired-sign-in attention state. | ✅ Reproduction-equivalent component checks; 2026-11-17 |
| 167 | Habit focus loses the timer and focused row after renderHabits() wipes the list (sync, completion, day change). | ✅ Verified (other session's on-device check, recorded in Bugs.md); archived 2026-11-19 (v3.10.3) |
| 165 | Add-task input stays behind the keyboard on iOS PWA standalone — bar not repositioned when vv.resize is suppressed. | ✅ the owner verified on device, 2026-11-19 (v3.10.2) |
| 164 | A splash poem fading in just after midnight is recorded as the new day's, so the next morning shows no poem. | ✅ Midnight-crossing splash regression fails on v3.10.0, passes on v3.10.1; 2026-11-14 |
| 163 | About left open across midnight keeps showing yesterday's poem. | ✅ About-open midnight regression fails before, passes after; 2026-11-14 |
| 162 | Sidebar bleeds surface color into the WCO titlebar area on desktop PWA. | ✅ the owner verified on device, 2026-11-19 (v3.10.0) |
| 161 | CURRENT badge and i-button do not pulse after an update since sidebar migration. | ✅ New About regression fails with the fix reverted, passes on dev; 2026-11-14 |
| 160 | Focus mode does not obscure sidebar date/section headers, allows clicks and scroll through blurred UI. | ✅ New Focus regression fails with the fix reverted, passes on dev; 2026-11-14 |
| 159 | Connections displaces Hide, repeats its title and crowds the Explore sidebar. | ✅ the owner verified on device, 2026-11-19 (v3.8.1) |
| 157 | Opening Habits hides the task input; moving directly back over Today does not restore it. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 156 | A deployed update forces a second boot or refresh in an open desktop PWA session. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 155 | Task-list daily reading remains after not really; optional reason keeps the strip open indefinitely. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 154 | Mobile panels have a low header and dark bottom band; prior desktop/sidebar continuity repairs remain recorded below. | ✅ the owner verified on device, 2026-11-19 (v3.8.2 phone follow-up) |
| 153 | Shared sidebar migration loses panel styling, loading/cancellation, disclosure state and existing test coverage. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 152 | Native window controls turn gray only while a sidebar is open; retain Today’s dark base theme. | ✅ the owner verified on device, 2026-11-19 (v3.7.6) |
| 151 | Offscreen TODAY can flash as moving haze when entering Focus on a long list, with or without Explore. | ✅ the owner verified on device, 2026-11-19 (v3.6.1 follow-up) |
| 150 | Delete undo/reason bar stays centred on the window and overlaps Explore instead of following Today. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 149 | Explore shows an earlier suggestion failure when reopening Something to try, without a new request. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 148 | Functional runner accepts a timed-out child when its signal handler exits with code zero. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 147 | Desktop Explore covers Today, dismisses unexpectedly, and exposes competing inputs and chat controls. | ✅ the owner verified on device, 2026-11-19 (v3.4.2) |
| 146 | Linked Explore controls crowd daily/focus task rows. | ✅ the owner verified on device, 2026-11-19 (v3.4.2) |
| 144 | Exploration opens late, flashes content and exposes unclear or redundant controls. | ✅ the owner verified on device, 2026-11-19 (v3.3.0) |
| 143 | Exploration rejects valid structured AI replies and suggestions. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 142 | Full release visual gate samples the bottom input fade as page background at320px. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 141 | Repeated dev CI failures: legacy feeling-feedback records survive source edits or withdrawal. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 140 | Morning-reading reason chips and wording panel cut off on phones after "not really". | ✅ v2.106.11 — hosted CI and the owner on phone, 2026-10-31 |
| 139 | Accepted daily reading disappears from About after a completion shares a word with its prose. | ✅ Owning regression passes in full hosted gate 43026453419; 2026-11-14 |
| 138 | Hosting appends an unwanted Real User Monitoring SDK | ✅ Netlify setting disabled; deployed removal verified 2026-10-30 |
| 137 | Hosted regression gate fails pool feedback clearing and configured reflection display. Fixed; hosted dev run 41194963071 green. | ✅ v2.106.4 — hosted dev 41194963071 green |
| 136 | Dev app-shell precache lists an unpublished helper | ✅ Deployed/offline and update-rejection checks, 2026-10-30 |
| 135 | Startup performance exceeds release budgets | ✅ Live dev v3.13.0 five-run Mac/Ubuntu measurements and the owner’s installed-PWA confirmation, 2026-11-22; original reference v2.106.0 |
| 134 | Sunday overstates tied or missing let-go reasons | ✅ Policy and real-component verification, 2026-10-30 |
| 133 | A reordered new task jumps to the bottom as sync and an AI tip arrive | ✅ v2.101.0 |
| 132 | Long desktop task edits cannot visually scroll back to the beginning | ✅ v2.100.2 |
| 131 | Supported split actions rejected or obsolete offer applied | ✅ Confirmed verbs/source-index and stale-Apply verification, 2026-10-30 |
| 130 | Completed tasks can reach other devices late after a failed read or overlapping write | ✅ v2.98.6 |
| 129 | Split suggestions disappear after a temporary failure or offline capture | ✅ v2.99.1 |
| 128 | Gmail classifier and late lookup outlive their task | ✅ Request/cache ownership verification, 2026-10-30 |
| 127 | Web/Trello context outlives its task/source or focus | ✅ Request/cache/view ownership verification, 2026-10-30 |
| 126 | Sunday fallback bypasses feedback and overstates weekly evidence | ✅ v2.99.1 |
| 125 | Temporary Trello failures show a disconnected icon | ✅ v2.98.5 |
| 124 | Manual-task pomodoro counts revert after syncing | ✅ v2.98.5 |
| 123 | Feeling feedback can be lost before its source data finishes loading | ✅ v2.98.3 |
| 122 | Sync warns when zones agree, or keeps an older Soon copy after a Past move | ✅ v2.97.8 |
| 121 | Opening shortly before midnight can suppress the next day’s poem | ✅ v2.97.8 |
| 120 | Daily-nudge delivery follow-up (merged into BUG-118) | ↪ Merged; closed with BUG-118, 2026-11-19 |
| 119 | Red dot on a fresh mobile session: "Script error. at :0:0" — an error from a script TODAY did not load, details withheld by the browser | ✅ v2.93.26 |
| 118 | Daily nudge can be missing or disagree between the task list and About | ✅ the owner confirmed strip/About agreement, 2026-11-19; delivery 31/31 days in backup |
| 116 | Email and web context arrows blink repeatedly after returning to the desktop PWA — completed arrival animation replayed by wake repaints | ✅ v2.93.20 |
| 115 | Gmail kept retrying a refused sign-in (`gmail-token` 400 in the console) while Connections still said "Connected" | ✅ v2.93.17 |
| 114 | "Work yesterday felt like a bad dream" was kept as a dream — the BUG-110 short-dream wording outweighed the waking-comparison rule | ✅ v2.93.13 |
| 113 | Header, section labels, and Soon/Past headers looked darker than the page (most on mobile) — a full-page noise overlay lifted the page under opaque --bg bands | ✅ v2.93.12 |
| 112 | A saved dream could not be reread in Memory after its local body was pruned or on another device | ✅ v2.93.10 |
| 111 | With the dream sheet open on mobile, swiping scrolled the task list behind it | ✅ v2.93.8 |
| 110 | A one-sentence dream told to the mobile mic came back as "Nothing came up" — silent empty result from meeting-extract | ✅ v2.93.13 |
| 109 | Task list bobbed up and down after refocusing the desktop PWA while the morning strip was showing — wake repaint replayed its CSS open animation | ✅ v2.93.2 |
| 108 | Dragging a task on mobile left a neighbouring task looking highlighted — row :hover rules unguarded on touch | ✅ v2.92.5 |
| 106 | Three more features guarded on functions that moved into modules — focus ages, offline banner silently fell back | ✅ v2.91.1 |
| 104 | Web enrichment (↗) always empty — Haiku 4.5 sent an unsupported web search tool version; failures cached as no result | ✅ v2.90.53 |
| 103 | Yesterday’s undated Dropbox nudge dismissal can hide the new daily nudge after midnight | ✅ v2.90.54 |
| 102 | Triage review initially focused Keep all, making the bulk action look preselected and Enter-ready | ✅ v2.90.49 |
| 101 | Open morning-nudge reaction choices stayed bright and focusable during focus | ✅ v2.90.47 |
| 100 | Evening triage Review stayed keyboard-reachable and failed contrast while visually receded in focus mode | ✅ v2.90.46 |
| 099 | Completed triage can ask again on another device — first-open cleanup erased an adopted same-day dismissal | ✅ v2.90.44 |
| 098 | Header shoved off the top when a task near the bottom enters focus — sticky inside a fixed body | ✅ v2.82.4 |
| 097 | Header date stays on yesterday when the app is open across midnight — written once at init | ✅ v2.82.2 |
| 096 | "Clear all memory" left the companion slots intact; next sync undid the rest — no clear watermark | ✅ v2.82.1 |
| 095 | Task, habit and Ask inputs saved to the browser autofill store — no `autocomplete="off"` | ✅ v2.81.5 |
| 094 | "Undo" persists into the reflection step, reading as undoing the answer not the sorting | ✅ v2.80.6 |
| 093 | ↩ and ↗ enrichment indicators flash on tap on mobile — hover rule unguarded | ✅ v2.80.5 |
| 092 | Task cards don't age visually on mobile — desktop-only side effect of BUG-079 fix | ✅ v2.80.3 |
| 090 | `task-enrich` Netlify function returns 500 on every call — enrichment never loads | ✅ v2.77.7 |
| 089 | "Open in Mail" opens the browser before the native Mail app | ✅ v2.81.5 |
| 088 | Inline AI helper stays behind when its task is reordered | ✅ v2.77.3 |
| 087 | Emoji disappear or render broken in the animated task input | ✅ v2.77.2 |
| 086 | Completion rate in Memory exceeds 100% — wrong denominator (4th root cause) | ✅ v2.75.13 |
| 084 | Checkmark confetti is vertically offset from its checkbox on mobile | ✅ v2.71.8 |
| 083 | Past→Soon revive causes black screen — interface unresponsive until refresh | ✅ v2.77.10 |
| 082 | Post-triage done counter shows 0 after same-day triage | ✅ v2.71.34 |
| 078 | `TRIAGE_HISTORY_MAX` out of scope — `ReferenceError` on Dropbox pull/restore | ✅ v2.65.17 |
| 077 | Trello “Network error” flash on Dropbox reconnect or midnight boundary | ✅ v2.65.4 |
| 076 | Splash exit leaves `O` and `AY` visible while poem coda disappears | ✅ v2.65.3 |
| 075 | Tagged task flashes or shimmer-timing changes when hover overlaps arrival animation | ✅ v2.64.20 |
| 074 | Shared `/poem.html` links crash in Netlify Edge Function before static page loads | ✅ v2.64.12 |
| 073 | Focus Ask says “this late” without supplying the actual local time | ✅ v2.64.9 |
| 072 | Triage flow never completes — “Let go” tapped but completion screen never appears | ✅ v2.61.6 |
| 071 | App goes blank on wake/PWA background return while in focus mode (BUG-004/056 recurrence) | ✅ v2.61.5 |
| 070 | Undo toast reason chips unclickable on narrow screens | ✅ v2.61.4 |
| 069 | Poem OG preview may show wrong poem for southern-hemisphere users | 🚫 Rejected |
| 068 | Trello card 🍅 session count resets every morning | ✅ v2.52.1 |
| 067 | Focused task jumps near top of viewport after focus ends | ✅ v2.44.1 |
| 066 | Focus minutes from another device read 0 on second-device open | ✅ v2.43.8 |
| 065 | Focus mode re-opened after leaving; timer bar torn loose on fast task switch | ✅ v2.43.7 |
| 064 | Focused Trello card un-ages for one day then returns at a heavier dim tier | ✅ v2.43.6 |
| 063 | Focus sessions near midnight wiped by new-day reset race | ✅ v2.42.4 |
| 062 | Native share-sheet popover opens far from the poem's click point, not fixable from page DOM | 🚫 Rejected |
| 061 | Sunday/habit badges silently fail to show on a fresh device (same root cause as BUG-060) | ⚠️ Stale |
| 060 | Completed Trello card reappears as active after daily sync | ✅ v2.40.1 |
| 059 | Task card age reset by sync after focus — card re-dims on refresh | ✅ v2.36.5 |
| 058 | Noticed block in About shows different content between devices | ✅ v2.36.3 |
| 057 | About "This week" / "New week" AI text differs between devices (cache never synced) | ✅ v2.36.1 |
| 056 | BUG-004 recurrence — blank app after long Mac sleep (GPU wakeup too slow for 1500ms repaint ceiling) | ✅ v2.31.9 |
| 055 | Done tasks from today wiped on second-device first-open | ✅ v2.30.1  |
| 054 | Phantom old tasks resurrect in TODAY list via sync merge | ✅ v2.23.6  |
| 053 | Morning nudge dismissal not synced across devices | ✅ v2.18.38  |
| 052 | Splash dismissal slow — sync bookkeeping held the gate | ✅ v2.18.36  |
| 051 | Trello nudge dismissal not synced across devices | ✅ v2.18.23  |
| 050 | Sticky section headers — too low / mid-page snap / jitter / safe area / departure snap (seven passes) | ✅ v2.33.8  |
| 049 | New Trello card looks aged on arrival | ✅ v2.18.22  |
| 048 | Trello card aging not synced across devices | ✅ v2.18.17  |
| 047 | Dropbox connect on fresh install doesn't auto-restore | ✅ v2.18.16  |
| 046 | Trello board selector / Dropbox buttons flicker | ✅ v2.18.15  |
| 045 | Done-today count inflates | ✅ v2.18.21  |
| 044 | Delayed focus chime after Escape/task-switch | ✅ v2.18.6  |
| 043 | Aged card won't un-dim after focus session | ✅ v2.18.11, v2.18.17  |
| 042 | Trello card order scrambles across devices | ✅ v2.18.4  |
| 041 | White flash / splash logo from top on mobile (second pass) | ✅ v2.17.29  |
| 040 | Morning nudge reappears after dismiss | ✅ v2.17.139  |
| 039 | All-habits-done celebration never fires | ✅ v2.17.137  |
| 038 | Red dot on mobile when offline | ✅ v2.17.136  |
| 037 | Task list stale on morning open | ✅ v2.17.135  |
| 036 | This Week differs web vs mobile | ✅ v2.17.132  |
| 035 | Trello cards never age visually | ✅ v2.17.127  |
| 034 | Morning nudge AI text swaps mid-read | ✅ v2.17.125  |
| 033 | Morning nudge missing on first cold-start | ✅ v2.17.125  |
| 032 | Splash logo appears mid-animation on mobile | ✅ v2.18.27  |
| 031 | Red error dot invisible on mobile PWA | ✅ v2.17.75  |
| 030 | Checkmark animation lags ~30s on iOS PWA open | ✅ v2.17.105  |
| 029 | `_aiSendFromInput` undefined — crash on ✦ submit | ✅ v2.17.64  |
| 028 | Completed bar flash/pause on window return | ✅ v2.17.94  |
| 027 | Trello focus timer resets on re-open | ✅ v2.17.62  |
| 026 | Habit re-checks itself after uncheck | ✅ v2.17.53  |
| 025 | PiP "Again" lost / shows 25:00 after sleep/wake | ✅ v2.17.52  |
| 024 | Focus minutes carry over to next day | ✅ v2.17.48  |
| 023 | Top panels flash twice on desktop PWA restore | ✅ v2.17.37  |
| 022 | Focus fill bar pulsates during active countdown | ✅ v2.17.36  |
| 021 | Splash explosion invisible / freezes after typewriter | ✅ v2.17.27–29  |
| 020 | Streak double-counts across devices | ✅ v2.17.26  |
| 019 | Star explosion missing on mobile | ✅ v2.17.29  |
| 018 | Phantom SOON tasks reappear | ✅ v2.17.9  |
| 017 | Focus minutes only on full completion | ✅ v2.16.0  |
| 016 | AI chip labels generic | ✅ v2.15.6  |
| 015 | AI repeats same aging task | ✅ v2.15.2  |
| 014 | PiP not reappearing after restore | ✅ v2.15.5–2.16.19  |
| 013 | Focus timer jumps on restore | ✅ v2.14.9  |
| 012 | Overdue Trello card disappears on check | ✅ v2.16.5  |
| 011 | PiP ghost chime on wrong task | ✅ v2.16.9  |
| 010 | Habits didn't roll over | ✅ v2.12.74–77  |
| 009 | Task aging opacity broken | ✅ v2.12.73  |
| 008 | Drag jump-back on mobile | ✅ v2.12.72  |
| 007 | Triage bar flash after triage | ✅ v2.13.2–2.16.6  |
| 006 | `_onWake()` consolidation | ✅ v2.17.0  |
| 005 | Trello pomodoro badge vanishing | ✅ v2.12.56–66  |
| 004 | App blank after sleep/wake | ✅ v2.17.24  |
| 003 | Red dot on network loss | ✅ v2.12.58–2.14.1  |
| 002 | Dropbox sync fails silently | ✅ v2.12.58–61  |
| 001 | Triage dismissed cross-device | ✅ v2.12.59–60  |
| 029b | ✦ submit answer swapped by proactive load race | ✅ v2.17.93  |

---

## Verification batch — 2026-09-04

The complete Chromium gate passed **29/29 with 0 flaky** against v2.82.3. This re-exercised the automated portions of BUG-097/096/095/094/093/092/091/089/087/083/071: midnight refresh, clear/merge watermark, input attributes, triage wording/flow, touch-hover CSS, mobile age state, Gmail classification, mailto construction, grapheme preservation, zone/focus invariants, and wake handlers. These passes increase confidence but do not by themselves close bugs that still need a platform-specific reproduction.

Safari 26.6 remote automation was enabled with the owner's approval. A real Safari WebDriver pass completed 14 checks: startup, names/roles/states, axe on the main and poem surfaces, complex emoji entry/persistence/rendering, focus isolation and Escape, all four header disclosures, poem semantics/sharing, and narrow-layout overflow. Safari's window chrome stopped at a 336px content viewport, so the exact 320px case remains covered in Chromium. The pass also caught and repaired a missing skip link plus its missing test assertion. Remaining batch:

An iPhone 17e simulator running Mobile Safari 26.3 then passed 10 targeted checks in WebDriver: a touch-sized non-hover environment; old-card opacity for BUG-092; a synthesized tap with both enrichment indicators present for BUG-093; BUG-087's complex emoji through WebKit input, storage, and animated rendering; two consecutive BUG-083 Past → Soon revives with the app still visible, non-inert, and responsive; and the exact BUG-094 completion state reading **Undo sorting**. The owner accepted this reproduction-equivalent simulator pass on 2026-09-04, closing BUG-094, 093, 092, 087, and 083. The acceptance does not generalize to bugs whose defining behavior requires a physical installed PWA, browser AutoFill, GPU wake/background, a live account, or an OS handoff.

- iPhone installed PWA: BUG-095 and BUG-071.
- Safari/macOS UI: BUG-097 at a real midnight boundary and BUG-071 after a 5–15 minute sleep.
- External integrations: BUG-096 across two Dropbox devices, BUG-091 with real Gmail threads, and BUG-089 through the native Mail handoff.
- BUG-061 remains stale and needs a fresh-device Sunday/habit badge check before deciding whether to close or reproduce it.

## Verification batch — 2026-09-07

The owner verified BUG-071, BUG-095, BUG-096, BUG-097, and BUG-098 on real devices. All five are now ✅. Remaining open from the 2026-09-04 batch: BUG-091 (real Gmail), BUG-089 (native Mail handoff), and BUG-061 (stale, Sunday/habit badge).

---

## BUG-228 — Undo drops below the assistant's message when a side panel is open

Reported from desktop with a screenshot. With a panel open, `.undo-main` could wrap, so a long message pushed Undo to a second line, indented by its own padding. Verified by `assistant-inbox-test` at four sizes; it fails without the fix.

---

## BUG-227 — Buttons stay lit after a tap on a phone

Found after the checkbox fix: the same mistake was in 66 older rules, the three top buttons included. Tests checked what a tap does, not how the button looks afterwards, and the design lint had no hover rule. Verified by `task-actions-test` with real touch taps; it fails without the fix.

---

## BUG-226 — A checkbox stays lit after it is unchecked on a phone

Reported from the iPhone PWA. Verified by `task-actions-test` with real touch taps; it fails without the fix.

---

## BUG-225 — Part of a recording is dropped when the AI is busy

Reported from real use: "Chunk dropped — high demand". Verified by `meeting-test`.

---

## BUG-224 — The red error dot fills its whole tap area

Verified by `platform-test`, which now measures the painted element.

---

## BUG-223 — Memory's Let go chart said "To Soon" for tasks moved from Soon to Today

Verified by `memory-panel-test`.

---

## BUG-222 — Explore's button is not marked as open until its code has loaded

Verified by `accessibility-test`, which failed before the fix.

---

## BUG-221 — Panels on a phone vanish in one frame when closed

Reported from an iPhone. Verified by `sidebar-test`: Memory, About, Connections and Habits are half transparent midway, with the page ready behind.

---

## BUG-220 — Numbers in the display font sit low, so 13 looks like small letters

Seen in Memory's tiles, then in the done count. The property is inherited from the page.

---

## BUG-219 — A wrapped due chip on a Trello task is indented on a phone

Reported from an iPhone. `.task-meta` and its first badge carried 12px of left margin. Verified by `trello-test` at 390px.

---

## BUG-218 — Connections opened from Memory appeared in the main column on a computer

Memory closed the side panel and opened `#configPanel` where it sits in the page. It now opens in the side panel with a way back to Memory. Verified by `memory-panel-test` at 1200 and 390px.

---

## BUG-217 — The build hours in About stopped going up

**Report:** v3.44.2 was cut with "could not read local session logs … adding 0h"; About stayed at 613h.

**Cause:** `dev-hours.mjs` read each log into one string, and Node's longest string is 512 MB; one session log had reached 555 MB. The cut then still moved `through` forward, so the unread time was lost.

**Fix:** logs are read in 16 MB pieces, and logs not written since `through` are skipped. A cut that can't read the logs leaves `through` where it was. The ledger's `through` went back to the last good reading (2026-12-29 12:02 UTC), so the lost time is counted.

**Verified:** `release-cut-test` (unread stretch kept; lines and letters split at any point), and a measurement over the real 555 MB log.

---

## BUG-216 — A habit gets its default task because the AI's suggestions were a few characters too long

The owner saw a workout habit land with its default task while two other habits got their own. The saved record showed three failed tries within about 4 seconds, and 5 more defaults across the other habits in the previous 14 days. The refused replies are not saved, so today's cause is inferred. On made-up habits with the same prompt, 16 of 40 answers were 72 to 77 characters long and were refused by the 70-character check; nothing else failed.

The 70 limit existed only for these tasks: a person may type 120 for a habit and 500 for a normal task. The owner preferred longer tasks to shortened ones. The prompt now asks for at most 100 characters and the app accepts up to 160. Regression test in `habit-tasks-test`.

---

## BUG-214 — Memory opened from About closes the sidebar instead of going back

**Cause:** the sidebar kept no record of the panel another panel was opened from.
**Fix:** it now remembers, shows a back arrow named "Back to About" and returns to the same place.
**Verified:** `sidebar-test` on desktop and phone, including the phone's back gesture.

---

## BUG-213 — Copy touches the Pomodoro count and sits above the title's line

**Cause:** copy was placed from the row's edge, not the title's line, and is 44px wide where the count left 44px of room, so the gap was zero.
**Fix:** centre copy on the first line and keep the count `--space-2` clear of it.
**Verified:** measured in the browser before (0px gap, 3px off) and after (8px, level); `focus-test` checks 33 widths.

---

## BUG-212 — Ticking off a task left its email and web card open

**Cause:** checking a task updates its row in place, and the card only closed on a full redraw.

**Fix:** `toggleDone` closes the task's card.

**Verified:** `ready-card-test` checks a task on the phone with its card open; it failed before the fix.

---

## BUG-211 — A time limit in a habit note was read as wanting to do the habit less

**Cause:** `REDUCE` in `habit-task-policy.js` matched "less" and "no more" on their own.

**Fix:** "less than" and "no more than" are limits and no longer match.

**Verified:** `habit-task-policy-unit-test` covers both phrases and keeps "Less …", "No …" and "cut down" as reduction goals.

---

## BUG-210 — Hovering the sidebar in Focus dimmed the task in progress

**Cause:** the ordinary hover dimming in `index.html` also applied during Focus. In habit Focus the reverse dimmed the habit's timer.

**Fix:** hovering does not dim either side during Focus. The input bar still follows the pointer: shown over the tasks, hidden over the sidebar.

**Verified:** `sidebar-test` hovers each panel during task Focus and moves back, checks that dimming returns afterwards, and checks both sides during habit Focus.

---

## BUG-209 — Sunday recap showed only totals although an observation was ready

**Cause:** `_weekReflectionCarriesInsight` looked for fixed words. For "let go, mostly replaced" it wanted "room for something else"; the writer said "something new". With fictional findings, 12 of 12 replies failed for that observation, and one other observation could never pass.

**Fix:** the check accepts ordinary phrasings. A reply that still fails is replaced by the finding's own sentence.

**Verified:** 48 of 52 fresh model replies about fictional findings now pass, across all observations; the other four fall back. `observation-pool-test` and `about-test` cover both.

---

## BUG-208 — Morning note moves the list under a tap

**Cause:** the strip opened as soon as its line was ready, whatever the hand was doing. `ready-card-test` missed a star this way on a slow machine, which is how it was found.

**Fix:** `_openStrip` waits for a second without pointer, touch, wheel or drag events.

**Verified:** `nudge-delivery-test` keeps a finger or pointer busy while the line arrives: the rows stay put until the hand rests, and a new day cancels the held strip.

---

## BUG-207 — Clearing Memory kept Compare voices votes

**Cause:** the clear action resets each record by name and `nudgeCompare` was missing.

**Fix:** it is cleared with the rest, and the clear time removes earlier votes on other devices.

**Verified:** `memory-panel-test` and `sync-merge-unit-test`.

---

## BUG-206 — Compare voices votes stayed on one device

**Cause:** `_mergeAppMemory` is written field by field and `nudgeCompare` was never added, so a device neither received other votes nor kept them in the backup it wrote.

**Fix:** votes merge by day, voice and sentence; the later vote wins.

**Verified:** `sync-merge-unit-test` and `dropbox-test`.

---

## BUG-205 — A Pomodoro makes task titles break in odd places

**Report:** after a Pomodoro, task titles sometimes got strange line breaks.

**Root cause:** `.session-count` sat inline after the title at opacity 0 until hover, so its width still pushed the last word down (26 of 252 measured rows moved a word). Focus also added padding to the title. Habit names carried the same count, never shown at all.

**Fix:** on desktop the count is placed right of the text, in constantly reserved room; the Focus padding is gone; habit names no longer lay out their unused count. Phones are unchanged.

**Verified:** 0 of 294 rows move with a count or in Focus; `focus-test` checks 33 widths.

---

## BUG-204 — The right email was found and then thrown away

Claude picked the right conversation, then the check on its one-line summary refused it: the summary
had to share a word with the copied phrase, which an English summary of a Swedish email never does.
Sometimes the phrase was copied from one candidate and the number beside it named another. The phrase
is an exact copy, so it is now shown when the summary fails the check, and it decides which email is
meant when it is found in exactly one. An invented phrase still shows nothing.

---

## BUG-203 — The vote buttons jump out of the morning note when it closes

**Report (the owner, 2026-12-24):** opening and closing the note in the task list, the buttons jump out of its frame.

**Cause:** the card and its button row are siblings drawn as one surface. Closing removed `react-open`, which gave the card its 16px bottom gap and rounded corners back at once, while the row still took 150ms to fold. The row's own bottom padding also switched instantly, an 8px jump on opening. With a mouse, the hover outline went around the sentence only, leaving the buttons outside it.

**Fix:** the gap and corners change only after the row has folded, the padding moves with it, and an open card draws no hover outline.

**Why tests missed it:** `nudge-feedback-test` runs with reduced motion, and the other suites wait for the animation to end before looking. Both resting states were correct.

**Verified:** `nudge-feedback-test` now turns motion on, stops the real animation at four points while opening and closing, and checks at desktop and phone size that the row stays joined to the card and the list below never overshoots. It fails on the old code with a 16px gap.

---

## BUG-202 — A tap misses after typing a name in Connections

**Symptom:** After typing a name in Connections, tapping something else added the name but moved focus back into the field. The page could scroll under the tap, so the tap did nothing.

**Cause:** `addMeetingName` refocused the field after every add, including the one made by leaving the field.

**Fix:** Only Enter keeps the cursor in the field; leaving it adds the name and lets focus go. `connections-test` types a name and taps "Explore" straight away, and `meeting-test` checks focus both ways.

---

## BUG-201 — late-line-fade

Found in a November 28 review and fixed in a working copy that was never shipped; found again on December 23 while clearing old copies. The recovered test failed on v3.27.2 (a touched line was still replaced) and passes with the fix.

---

## BUG-200 — startup-file-cut-off

Seen three times on December 22: `util.js` in `focus-test`, `runtime.js` alone and three files together in a standalone probe. Every later script depends on the missing one, so startup threw, was caught, and never finished. Chrome's own second request rescues some cases; the reload covers the rest. Details in Test-matrix, "A cut-off startup file".

---

## BUG-199 — HOW DAYS FELT showed a title with nothing under it

**Report (the owner, 2026-12-22):** HOW DAYS FELT is still empty.

**Evidence (backup, counts only):** 21 evenings, 20 of them with task outcomes. No comparison qualifies: two have enough evenings, but their biggest differences are 25% and 29% against the 30% rule; two lack evenings on one side. One "not really" vote from November 29 remains.

**Cause (since v2.101.0):** `reflections.js` kept the section whenever earlier feedback existed, even without an insight.

**Fix:** the section is hidden until there is an insight. Earlier feedback stays reachable in the Memory footer.

**Verified:** `reflection-feedback-test` checks that no title shows and the feedback sits in the footer; it fails on the old code.

---

## BUG-198 — Compare voices showed the same fixed sentence under two voices

**Report (the owner, 2026-12-22):** Butler and Wizard had the exact same output, robotic and without tonality. The saved votes confirm it: both notes are identical and are the fixed "On your list this morning is…" sentence.

**Cause:** Compare wrote through two narrow writers, one prompt for plain items and one for typed observations. Strict wording checks fell back to a fixed sentence. Other kinds of list observation always used the fixed sentence. Choosing once for every list (v3.26.2) sent many more lists through this path.

**Fix:** after the shared choice, each voice writes with the daily note's own prompt about that choice. A rejected line gets one more try, then the card says it could not be written. The two narrow writers are gone; the daily note never used them.

**Verified:** `nudge-test` answers with the fixed sentence once for one voice and always for another: the first is retried, the second shows no line. Fifteen live notes on fictional lists were all accepted, none fixed.

---

## BUG-197 — Compare voices votes never showed as selected

**Report (the owner, 2026-12-22, with a screenshot):** landed and missed could not be selected on the Compare voices cards. The backup holds a Compare vote from that day with an empty note, which confirms the path.

**Cause (since 7bd509ad, 2026-12-12):** the cached comparison moved to a key with the app version, but the vote handler still read the old key with only the date. It found nothing, so it saved an empty note and skipped redrawing the cards. A comparison with one missing voice is never cached, so it would have failed the same way.

**Fix:** the vote uses the cards on screen, not the cache, with the day they were drawn.

**Verified:** `connections-test` clicks the real buttons with all three voices and with one missing; it fails on the old code.

---

## BUG-196 — Votes did nothing on a note left open past midnight

**Report (the owner, 2026-12-22, about 00:50):** the landed and missed buttons could not be selected. The backup shows the December 21 note without a vote and nothing saved after midnight, which fits this path; the device itself was not inspected.

**Cause (since v2.86.0):** the vote handlers in About and the task-list strip looked the line up by `_localISO()` at the moment of the tap, not by the date of the line on screen. After midnight there is no line for the new day yet, so `_memoryReactToLine` returned null.

**Fix:** the buttons and reason row carry their line's date, and the strip remembers the day its line belongs to. Closing yesterday's line after midnight no longer counts as dismissing the new day's note.

**Verified:** `nudge-feedback-test` votes and gives a reason after midnight, in both places, at desktop and phone size; it fails on the old code.

---

## BUG-145 — Living-note interpretation disappears behind a generic warning

**November 7 conversation-return follow-up (v3.5.4; regression added):** The owner reports a task-source warning while returning to a conversation and does not report changing a task. The warning proves a parsed document has a source-dependent reading, not a failed document download. The exact cause of the missing live dependency remains unverified. A fictional missing-source control shows ordinary saved replies withheld with no readable conversation recovery. Add deliberate **read saved conversation** inspection with historical labelling and no current-reading marker/composer. Preserve normal-view/source/clear/permission fences and future-context filtering; the owner can inspect the same retained record already exposed as Markdown/export. No live journal was copied or changed and no live AI was called. Do not describe this as proving a task was completed/deleted or repairing every missing-source cause.

**Report (the owner, November 6):** the living note repeatedly shows “The earlier reading is withheld because its sources changed. Your words remain.” under “A possibility”; no useful interpretation has been seen there.

**Reproduction:** fictional controls reproduce two false-unavailability paths: an unchanged returning record falls below Memory's five visible returns, or an unchanged manual task moves beyond the first100 selection candidates. Both still exist, but the source projection omits them and the reading fails its support check. This establishes a defect, not the exact cause in the owner's document: native app observation was available, but navigation/console controls did not respond, and no personal journal or credential was read.

**Local v3.4.1:** check up to96 already-declared dependencies against the same permitted stores beyond presentation/candidate windows; retained rows are support-only and cannot enter a new selection, even via a prior pin. Keep the existing100-task/50-Memory candidate windows, eight-record/two-interpretation writer caps, no raw source copies and all source edit/deletion/revocation/expiry/clear/readiness/permission fences. Memory's visible windows stay unchanged. The living note shows “A possibility” only with an actual current interpretation; a separate quiet notice explains changed/unavailable records, imported notes or scope changes. Own notes and the actual open question stay visible. No automatic AI call, journal rewrite or privacy/schema expansion.

**Verification:** original failing controls and passing repairs are retained in `.context/living-note-investigation/`. Fresh-check receipt `.context/fresh-orivqh/receipt.json`: seven first-attempt passes, zero flakes/failures in20.2s (invariants, Exploration, Memory, design, component, smoke and service worker); inputs remain unchanged. Actual-component checks cover no extra AI call, source-window retention, true edit/deletion/revocation/clear/readiness/permission fences, a separate specific notice, no empty interpretation heading, the original open question and320/390/736/1024px containment/axe. A separate same-input component run passes and supplies inspected fictional phone/desktop captures. No full release/performance gate or account cause is claimed. Local v3.4.1, not published; the owner's actual document remains unverified.

**November 6 journey review:** The owner reports no active source change and has not experienced accumulated understanding or optional action. Separate fictional controls execute automatic Memory freshness updates and new-day task graduation: both still withhold a reading under the existing contract even after this narrow repair. The broader [journey review](../docs/exploration-journey-review.md) owns that product/source-policy gap; BUG-145's window repair must not be described as resolving every automatic invalidation or the feature's usefulness. No broader runtime policy changed during the review.

**Verified 2026-12-21:** exploration-test (living-note source controls) passes on dev v3.25.0. The ⏳ Verify state was retired the same day; real-use behaviour is not separately confirmed.

## BUG-117 — Calendar reminder surfaced as focus email context

**Symptom:** The owner, 2026-10-06: “Book haircut” surfaced a calendar reminder rather than useful correspondence. The owner requested that calendar-generated reminders be ignored generally, not just for bookings.

**Cause:** `_gmailSearch` accepted the first thread and displayed its last message, without excluding calendar senders. Cached results were also accepted without this check. The reported sender has not been inspected directly; the bounded fix covers Google Calendar's known `calendar-notification@google.com` source, not every calendar provider.

**Fix (v2.93.20, shipped):** all Gmail enrichment queries, including AI queries, cached classifications and fallbacks, group the original query and exclude that sender. Message selection and cache reads enforce the same exact-address rule. Up to five threads are inspected if needed; mixed conversations skip the automated messages, and Apple Mail opens the selected message. Cached notifications are removed when read, hiding their arrows and preventing them from bypassing a new search. No subject-word or attachment blacklist, mailbox writes, extra AI call or change to calendar-as-input. Broader booking relevance is not claimed solved.

**Tests:** `gmail-test` covers calendar first / salon next, a mixed thread ending with a notification, calendar-only silence, a five-thread bound, exact/case-insensitive sender matching, harmless display names/lookalikes, old cached reminders, ordinary salon reminders, grouped OR queries, and content-free diagnostics.

**Verify:** after deployment, retry the haircut task in the desktop PWA; calendar notifications should not appear. A genuine confirmation may appear, or the block should stay quiet. If the reminder returns, inspect only its sender first: a different calendar source needs grounded coverage, not a broad “reminder” keyword ban.

**Verified 2026-12-21:** gmail-test (calendar-notification exclusion) passes on dev v3.25.0. The ⏳ Verify state was retired the same day; real-use behaviour is not separately confirmed.

## BUG-105 — Gmail enrichment misses explicit email tasks

**Follow-up report (2026-09-27):** The owner added “email to gaia for reservation” on desktop with Gmail connected and saw no email enrichment; an existing Gaia reservation thread was in that account. The task has since been deleted. BUG-105 remains unverified. The desktop TODAY app pointed to production v2.91.1, whose `gmail.js` included the original BUG-105 provider/key fix, so this was not explained by that fix being absent from deployment. The local insertion path calls `_gmailEnrichTask`, so neither a disconnected task-entry device nor the absence of a thread explains the report. At diagnosis, the fallback parser treated `gaia for reservation` as the entire addressee, producing `from:"gaia for reservation" OR to:"gaia for reservation"` if AI classification failed. This was a definite query defect, but there is no evidence that the failed attempt actually took the fallback path; AI classification, its cached query, Gmail search/auth failure, and silent no-result handling remain possible. The nine tests then in place passed but covered neither this `for …` phrasing nor a real Gmail search. Enrichment runs on local manual-task insertion and on focus demand; sync/render only restores already-cached indicators.

**Symptom:** Communication tasks rarely showed ↩ or matched the wrong thread, with no error.

**Root cause:** the 2026-09-05 boundary refactor (`906e71b6`) removed the `_aiGetProvider`/`_aiGetKey` globals. `_classifyTask()` still guarded on `typeof _aiGetProvider === 'function'`, so it sent provider `gemini` with an empty key; `ai-assist` returned 400 and the regex fallback query was cached as the task's classification. `gmail-test` mocked `ai-assist` as succeeding whatever it was sent.

**Fix (v2.90.53):** read provider and key from `Today.use('connections')`; cache only AI results (`source: 'ai'`), reclassify unmarked entries once, never cache the fallback. The test mock now rejects calls without the configured provider and key. Four more suspect guards were found at the same time; three were real and are fixed as BUG-106, `meeting.js:169` was a false positive.

**Follow-up fix (v2.92.5, awaiting live Gmail verification):** an explicit email task is still searched when AI returns `isComm:false` or an empty query, including when an older false negative was cached. The fallback parses “email to Gaia for reservation” as contact Gaia plus topic reservation, not a four-word contact, while preserving “Center for Reproductive Rights” as a name without an explicit `to`. If a valid AI query finds no thread, one person-plus-topic fallback runs; auth/network/API failures never trigger that retry. Task-add and focus-on-demand share this path. `Today.use('gmail').observationAudit()` keeps the last 20 local outcomes and stage/status codes with no task text, query, message or credentials. Mocked-browser regressions cover the exact wording and thread, AI decline, cached decline, no-match retry, focus, API errors and redaction. The original report's exact AI/Gmail response was not retained, so this fixes proven gaps without claiming which one caused that deleted task's miss.

**Live verification:** On an updated desktop with Gmail connected and an existing thread, add an explicit email task naming the correspondent and topic; ↩ should appear after the lookup. If not, `Today.use('gmail').observationAudit()` in that device's console shows the recent redacted attempt status. Do not include the task text, email query or message in a shared report.

**Verified 2026-12-21:** gmail-test (explicit email task fallback) passes on dev v3.25.0. The ⏳ Verify state was retired the same day; real-use behaviour is not separately confirmed.

## BUG-091 — Gmail enrichment picks wrong email for topic-based tasks

**Status:** ✅ v2.82.3 — fix covered by gmail-test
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

**Verified 2026-12-21:** gmail-test (topic vs person queries) passes on dev v3.25.0. The ⏳ Verify state was retired the same day; real-use behaviour is not separately confirmed.

## BUG-195 — A long-pressed task stays stuck as a narrow vertical copy at the top-left

Reported from an iPhone screenshot on 2026-12-20 ("Buy orchid fertiliser" stuck as a one-letter-wide column over the header). It couldn't be reproduced on demand.

**Cause.** Touch drag listened for `touchmove`/`touchend`/`touchcancel` on `document` only. When a re-render (sync arrival, rollover, a Soon pull) replaces the pressed row, iOS keeps firing the touch's events on the detached node, and those never bubble to `document`. So the drag never ended, and its ghost (a `position: fixed` clone) stayed. The long-press timer could also fire on a row already detached, cloning it at zero width, which gives the one-letter column. A second `touchstart` while a ghost was live started another ghost and orphaned the first.

**Fix** (`assets/drag.js`). Touch events are relayed from the pressed element while it is detached. A press whose row is gone by the time the timer fires is abandoned. A move or end on a detached source cleans up instead of reinserting the stale node. A multi-finger start, or a start while a ghost exists, clears state and never drags. Cleanup also clears any stale `.dragging` in the list.

**Test.** `drag-test` "a re-rendered row or a second finger never leaves a stuck ghost" fails before the fix (stuck ghosts, `.dragging` left behind) and passes after it. Installed check: long-press reordering still works on the iPhone, and no stuck copy appears over normal use.

---

**Verified 2026-12-21:** drag-test (re-rendered row / second finger) passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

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

**Verified 2026-12-21:** nudge-test 3d.5 passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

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

**Verified 2026-12-21:** nudge-test 3d.3 passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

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

**Verified 2026-12-21:** nudge-test 3d.3 passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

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

**Verified 2026-12-21:** nudge-test 3d.2 passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

## BUG-190 — Morning nudge shows raw observation template when voice is active and AI is rejected

When butler or wizard voice is selected and the AI produces a reading that fails `broadAllows`/`alternateAllows` grounding checks (`rejected-inferred-evidence`), the `chooseObservation` fallback fires and returns the raw `qualifiedLine` template text (e.g. "You have already given 'Optimise accounting' some recorded focus.") with status `accepted`. This text has no voice styling and reads like a system observation, not a butler or wizard line.

Root cause: `chooseObservation(null, false)` was called unconditionally on `rejectedDraft`, returning any available raw observation line as `{status:'accepted'}`. Voice selection was not considered.

Secondary cause: the butler voice direction said "anticipate what they will need" — this pushed the AI toward forward-projecting language (`before the day catches you`, `worth picking up early`, `should`, `before`) which are exactly the phrases blocked by `broadAllows` and `alternateAllows`, increasing rejection frequency.

Fix:
1. `nudge.js` — before calling `chooseObservation` on `rejectedDraft`, check if voice is active. If so, return the rejected `result` instead; `_raceAINudge` then shows the stats fallback line (neutral and correct) rather than a voiceless template.
2. `nudge.js` — updated both voice direction strings to remove projection-encouraging language. Butler changed "anticipate what they will need" to "let what is here speak; your voice warms the manner, not the matter." Wizard changed "what has been waiting, what the day quietly holds" to "the small weight things carry on their own" (removes "waiting" which is blocked by `alternateAllows`, removes "the day" framing that encourages projective statements).

Verify: morning nudge with butler/wizard voice active shows either a voice-styled AI line or the stats line — never a raw `qualifiedLine` template.

---

**Verified 2026-12-21:** nudge-test 8d passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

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

**Verified 2026-12-21:** nudge-feedback-test slow-helper morning passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

## BUG-188 — Morning nudge falls back to stats when butler or wizard voice is selected

Voice direction (`NUDGE_VOICE_DIRECTION`) was injected via `canShorten=true` into the chooser request (`_requestNudgeAI` with `choose=chooseObservation`). The chooser must return `{"observation":"id"}`; prose instructions in the system prompt caused the model to output prose instead, breaking the selection. When no specific observation could be recovered (plain-list mornings), `text: null` was returned and `_raceAINudge` showed the stats line.

Fix: `_fetchDayNudgeAI` now passes `!canSelect` as `canShorten`, so the chooser (canSelect=true) always gets `canShorten=false` and no voice direction; the typed writer (canSelect=false) keeps `canShorten=true`. A new test verifies that `calls[0].body.systemPrompt` does not carry the butler phrase while a later call does.

**Live trial — December 11, 2026 (inconclusive):** 6 mornings (plain list and a resurfaced task, three voices) through the Claude login, build before the fix vs v3.20.2. Every morning in both builds ended on AI text; the old build showed the stats line first once (plain list, butler) before its AI line arrived, the fixed build never did on plain-list mornings. One sample per cell does not reproduce the reported stats-only ending, so this stays ⏳ until a real voice morning on v3.20.2 is seen.

---

**Verified 2026-12-21:** code check: `_fetchDayNudgeAI` still passes `!canSelect` as `canShorten` (nudge.js:913), so the chooser gets no voice direction; its dedicated test was removed in the v3.23.9 rewrite. Installed real-use behaviour is not separately confirmed.

## BUG-187 — Extra gap around task details on mobile

An invisible Pomodoro count could wrap onto an extra line; the email button could also increase line height on its own. Browser regression tests cover both. Verify on installed iOS in regular use.

---

**Verified 2026-12-21:** gmail-test row-height checks passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

## BUG-182 — Tapping a HOW DAYS FELT vote again silently cleared it

**Report (the owner, 2026-11-29):** after BUG-180, the device probe showed no feeling votes saved between Nov 10 and Nov 29 although the owner voted several times; a vote made while probing saved normally.

**Cause:** `reflections.js` `feedbackVote()` toggled: `next = choice === row.reaction ? null : choice`. Tapping "not really" (or "landed") on a reading already carrying that answer cleared it, with no visible signal beyond the button losing its pressed state. Repeating a vote, the natural reaction when an insight keeps returning, erased it.

**Fix:** a repeated tap keeps the vote; clearing stays explicit through undo (after "not really") and "clear vote" in feeling feedback. Test in `reflection-feedback-test.mjs`.

---

**Verified 2026-12-21:** reflection-feedback-test repeated tap passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

## BUG-180 — HOW DAYS FELT shows the same insight for weeks despite "not really" votes

**Report (the owner, 2026-11-28):** HOW DAYS FELT has shown the same item for weeks although he voted on it several times.

**Evidence (backup, counts only):** 26 reflections Oct 28–Nov 26; 3 feedback records (landed Nov 4 on feeling-vs-focus; not really Nov 10 and one cleared vote on feeling-vs-revive); nothing saved after Nov 10. A local simulation on the backup shows feeling-vs-revive is again the only qualifying comparison and is shown; a "not really" tap saves locally. Why later votes are missing from the backup is not yet known (device/sync); a read-only console probe (counts only) was prepared.

**Cause:** `feedback-policy.js` `suppressed()` lifted a "not really" hold as soon as one new evening fell on each side of the comparison; with near-daily reflections the same claim returned in a day or two with fresh wording, and repeated votes never retired it.

**Fix:** a "not really" now holds the comparison until 4 new evenings on each side, or 14 days with at least one new evening each side; two "not really" votes on the same comparison retire it while the votes are kept (30 days); a later "landed" or a cleared vote lifts the hold. When nothing else qualifies, HOW DAYS FELT stays quiet. Tests in `feedback-policy-unit-test.mjs`.

---

**Verified 2026-12-21:** feedback-policy-unit-test hold and retire passes on dev v3.24.0 (f88a95d0). Installed real-use behaviour is not separately confirmed.

## BUG-185 — Fresh habit task changes after appearing in Today

**Verified — December 12, 2026 (the owner):** The owner confirmed the reported behaviour is fixed in regular use on the installed app (v3.20.x).

The list used to render the saved action before calling AI, even with a healthy connection. The online path now shows the AI result or, after three failed attempts, the saved action. Offline access still shows the action immediately. Browser fixtures verify the normal online path and disconnected recovery. Verify in regular use on the deployed version.

---

## BUG-176 — Daily-history row can swallow unbanked focus minutes at rollover

**Verified — December 12, 2026 (the owner):** The owner confirmed the reported behaviour is fixed in regular use on the installed app (v3.20.x).

**Reopened — November 28, 2026:** The owner reports that Friday November 27 focus time disappeared again after it had been visible in About. Device, installed version, exact minutes and loss timing are not yet established. The November 26 automated verification below covers a narrower rollover defect; it does not close this recurring symptom. No personal history has been changed or estimated minutes restored.

**November 28 local investigation:** A new actual-component regression fails on the current runtime: after local rollover, an incoming backup can contain yesterday’s valid dated live counter (90 minutes) but no banked history row. Sync date-gates the counter out of today, then ignores it for yesterday too; an existing zero history row stays zero. Control `.context/fresh-uwfKct/receipt.json` fails `retained:false` while the date boundary, row uniqueness, task count and error checks pass. This is a separate reproduced defect, not the confirmed cause of the owner’s November 27 loss.

**Local repair (unpublished):** Both automatic merge and manual Restore fold a valid past-day remote counter into existing daily history by per-field maximum before discarding it as a current-day counter. No new backup fields, requests, estimated totals or addition across devices. Current/future/invalid dates and invalid/non-positive minute values do not create historical rows. Preserve richer history and existing retention. The first five-suite pass is `.context/fresh-Qi2eU8/receipt.json`; final `.context/fresh-6IBBsE/receipt.json` passes all five suites (invariants, day lifecycle, Dropbox, sync-merge unit and About), with zero failures/flakes in28.7s. It includes absent/partial history, richer rows, replay and invalid/current/future date/value boundaries. Investigation report: `.context/focus-history-recurrence-20261128/report.md`. Exact installed symptom, old data recovery and deployment remain open.

**November 28 engineering audit (local, unpublished):** Read the existing value/date-unit contract (BUG-066), snapshot ordering (BUG-063), per-day maximum (BUG-036/176), mutation saves (BUG-124) and consumed-revision rules (BUG-130). Further red controls expose smaller/equal remote today totals losing to a stale local yesterday number (`fresh-dY00ug`), explicit Restore losing that dated pair (`fresh-5mN35W`), and a retained local history failing to heal a stale shared snapshot (`fresh-nJ0XtU`, repair-upload wait timed out). Bank dated past-day local evidence before adopting today’s pair regardless of numeric ordering, stamp Restore’s adopted/reset date, and queue normal focus-only repair when the incoming snapshot is poorer. No new accounting schema, summation, transport, polling, zone, tombstone, auth or model policy.

**Final scoped evidence:** all six affected suites pass in `.context/fresh-wfDqs7/receipt.json` (85.2s; zero failures/flakes): invariants, day lifecycle, Dropbox, sync-merge unit, About and Focus. Final lifecycle/invariant run `.context/fresh-lFnl8n/receipt.json` also passes (24.8s), adding actual polling/reconnect repair and quiet converged-pull checks; runtime/other-suite fingerprints are unchanged. The two isolated stores use actual restored focus completion and queued upload, writer/receiver-first rollover, rendered About, both reloads and stale shared-backup replay. Audit and limits: `.context/focus-sync-integrity-20261128/engineering-review.md`. This still does not identify the owner’s actual Friday loss, recover data or establish deployed/installed acceptance.

**Pre-publication review — November 28:** Native specialist review found the earlier quiet-save spy watched a global property rather than Restore’s closure-local save function; that assertion was not valid proof. Replace it with the actual merge result: a converged shared snapshot must return false, while a negative control changing only Friday’s focus to0 must return true. Actual queued-upload, polling/reconnect and reload checks remain. Corrected lifecycle/invariant run `.context/fresh-ypJERl/receipt.json` passes with zero failures/flakes in22.5s. Runtime code is unchanged from the six-suite pass above. The review found no introduced runtime defect; installed cause and recovery remain open.

**Verified — November 26, 2026:** The two-context Friday/Saturday regression passes: both devices converge on 90 minutes and About shows 1h 30m, resisting stale-zero replay, duplicate rows and next-day carryover. About, merge and Dropbox fixture suites also pass. This verifies the rollover defect; the owner’s historical loss cause, recovery and installed acceptance remain unverified. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

**Report (the owner, November23):** Friday November20 focus minutes disappeared from About after previously showing approximately1–2h. Exact minutes, device sequence and when the disappearance occurred are unknown. Related repairs BUG-063 and BUG-066 cover midnight snapshot ordering and adopting synced counters with their dates; those fixes remain in place.

**Reproduction:** seed a fictional outgoing-day history row with focus0 and a correctly dated local live counter of90. `applyNewDayCleanup()` finds the existing row, skips the snapshot and resets the counter to0; About cannot show those minutes. The actual-component regression fails before repair with `minutesRetained:false`, other row/count/reset checks true and no app error. This establishes an independent defect, not the confirmed cause of the owner’s historical data.

**Repair:** merge the outgoing-day snapshot before reset through existing `sync-merge.mergeDailyHistory` and `_sanitizeDailyTasksAdded`, preserving per-field maxima, fixed-count precedence, one row/date and30-row retention. Never add totals. Preserve richer rows and the BUG-063 distinction between yesterday’s snapshot and today’s minutes. No live history or backup was read/rewritten and no estimated minutes were restored.

**Verification:** retain failing control and final scoped evidence in `.context/friday-focus-history-20261123/`. Tests cover About’s visible1h30m, a richer120-minute row against90, corrected task/habit values, midnight45 versus today90 and repeated cleanup. Final fresh check `fresh-kCZ0Bs` passes all5 suites (invariants, day lifecycle, About, sync-merge unit and Dropbox) with0 failures/flakes in27.3s; payload, memory inventory and whitespace also pass. Actual Friday cause, recovery and installed acceptance remain unverified after publication.

**Stronger regression (November23):** the existing CI-owned day-lifecycle suite now runs Friday November20/Saturday November21 in two isolated browser contexts. One device banks0; the other merges that row before banking90. Both must converge on90 and display Friday1h30m; stale-zero replay, duplicate rows and next-day carryover are rejected. An isolated original-runtime control fails specifically with `syncedPartial:true`, `retained:false`, `todayReset:true`. The fixed same-test owning-suite run `fresh-FgosJa` passes both checks with0 flakes/failures in12.1s. The earlier five-suite pass remains recorded separately.

---

## BUG-158 — Explore suggestion hits the short-helper output cap

**Verified — December 12, 2026 (the owner):** The owner confirmed the reported behaviour is fixed in regular use on the installed app (v3.20.x).

**Report (November 8):** The owner sees “The AI answer was cut short. You can ask again.” after requesting Something to try. This specific notice maps to provider token-cap metadata; no personal journal, provider key or raw answer was inspected.

**v3.7.11:** Explore's reply, cumulative summary, question, evidence IDs and six experiment fields shared the ordinary512-token ceiling. Give the exact Explore surface a fixed2048-token maximum on both existing providers. Preserve one request per explicit click, disabled thinking, model/routing,25-second deadline, field/input bounds, source fences and content-free rejection of capped results; no automatic retry or partial write. Other surfaces keep their limits. Both-provider offline checks fail the old512 request policy and verify the fixed ceiling, override refusal, intact six-field results, one call and retained cutoff rejection. Evidence and local verification live in `.context/explore-output-budget/`; live completion, latency and usefulness remain to verify.

---

## BUG-186 — Morning nudge voice row looks broken on desktop and phone

**Verified — December 11, 2026 (deployed check):** production v3.20.2, fresh profile. Desktop 1280px: the voice row is 53px tall, the dropdown (140×27) sits inside the row and matches the AI key input's 27px height. Phone 390px: the title block is 18px tall with no stretched blank space, the full-width dropdown and both key inputs are 16px text, and the arrow sits inside the field (captures inspected).

On phones the row's title block, sized for the side-by-side layout, became a fixed height when the row stacked (row 194px tall, blank space above the dropdown). On desktop the dropdown was bigger, brighter and placed differently from the key input and buttons beside it.

Fixed: the dropdown sits in the row's actions like every other control and shares the AI key input's shape and tokens; the hint wraps under the title instead of running off the card; spacing above the row restored; Explore's larger controls apply to it too.

Also on phones: the AI key fields and the dropdown were 10–11px, under the 16px that stops iOS zooming the page on focus (the shared all-inputs rule lost to a more specific row rule). Both are now 16px.

css-compare: only the six Connections views change. connections-test (no blank space in rows at 320–1440px) passes.

---

## BUG-184 — Moving the capture styles out of the page lowered the phone voice pill and could leave dream text unstyled in Memory

**Verified — December 11, 2026 (deployed check):** production v3.20.2 at 390×844 (mobile, touch): the shown `#voicePill` computes `bottom: 80px` and sits 80px above the viewport bottom; the `.dream-reading` rules are in the page's inline styles. No account data used.

**Found by** the independent review of the CSS architecture plan (2026-11-30); both verified in code. (1) `assets/capture.css` `#voicePill { bottom: 76px }` loads after the inline phone rule `#voicePill, #meetingPill, #meetingNamePrompt { bottom: calc(env(safe-area-inset-bottom) + 80px) }` at equal specificity, so on phones the voice pill dropped about 38px on a home-bar iPhone, near the add bar. The 14-view check missed it because the forced-open review sheet covered the pill. (2) `.dream-reading` / `.dream-told` render in Memory (dreambank.js) but lived only in capture.css, which Memory does not await.

**Fix:** the phone `#voicePill` position moved into capture.css beside its base rule; the dream styles are shared (Memory and the dream review sheet), so they moved to the page's inline styles. Verified headless at 390px: pill bottom master 80px / v3.17.11 76px / fixed 80px; dream text styled identically with capture.css blocked.

---

## BUG-183 — Desktop red error dot remains difficult to click

**Verified — December 11, 2026 (deployed check):** a fresh Chromium profile on production today-here.netlify.app (v3.20.2), 1280×800 with a declared desktop hover/fine pointer, logged a fictional error and measured `#errorIndicator` at 24×24px with a 12px painted centre. Real mouse clicks 1px inside the left edge, at the centre and 1px inside the right edge each opened the error panel. Installed standalone-window clicking by the owner is not separately recorded.

Reported again November 29, 2026. The earlier v3.13.0 border increase assumed
content-box sizing. The global border-box reset instead includes the two 6px
borders within the declared 12px dimensions: the actual pointer target remains
12×12px and its painted content is zero-sized. The earlier changelog's claimed
24px target was incorrect; retain that historical entry as evidence.

Set the desktop border-box to 24×24px, leaving the existing 6px transparent
borders and a 12px painted center. Mobile and titlebar offsets retain their
existing rules. No error-log, sync, focus or handler logic changes.

The real Chromium standalone fixture in platform-test reproduces the old
12×12/zero-content geometry in `.context/fresh-VGnT8L/receipt.json`. It measures
rendered bounds and painted interior, then uses actual mouse clicks at the
center and both transparent edges to open and close the fictional error log.
Corrected platform, design-lint and invariant checks pass (3/3, no flaky results)
in `.context/fresh-97DiST/receipt.json`. Installed-candidate acceptance remains
separate; the live app was not replaced or reloaded.

The existing installed production app's log opened through its accessibility
target and showed expired Gmail sign-in; this does not establish reliable
pointer targeting or verification of the local repair. That diagnostic click
also exited a paused focus view; no further installed-app action was taken.

---

## BUG-181 — Nudge feedback differs between the task list and About

**Verified — December 11, 2026 (real use):** The owner's backup (counts only, no text read) has 6 morning-nudge misses since the fix shipped (Nov 30–Dec 10), all 6 with a reason saved, alongside 4 landed votes. The nudge-feedback browser regressions still pass in CI on v3.20.2. Which surface each reason came from is not recorded, so this shows reasons are being entered after misses, not that every one came from the task list.

Reported November 29, 2026. The task-list handler dismissed after either vote,
so its optional reason row could not be used. This followed the earlier BUG-155
contract; the owner now explicitly wants reasons where the miss is entered. Separately,
the shared reaction event only refreshed the strip's pressed states, so voting
on Today's reading in About did not dismiss the task-list nudge.

The strip now saves a miss immediately and offers the four existing private
reasons. Choosing one or tapping the reading again dismisses it. Closing without
a reason retains the saved miss. No additional button is added. Landed still
dismisses immediately. About's current-day morning vote uses the same daily
dismissal path while keeping its own reason controls available. Other surfaces
and dates do not dismiss today's strip. The accepted sentence, feedback storage,
reason privacy, model inputs and sync engine retain their existing contracts.

The new actual-startup task-list regression fails on the unchanged runtime at
its visible-reasons assertion (`.context/fresh-GUYouj/receipt.json`). The repair
passes nudge-feedback, nudge, About, design, component contracts and invariants
in `.context/fresh-etl3Fl/receipt.json` (6/6, no flaky results). An intermediate
About automation failure remains in `.context/fresh-ahFwr5/receipt.json`: the
driver clicked while the block was entering. It now waits for the actual block
and reaction animations before clicking, without expanding deadlines.

The updated desktop/touch-input browser cases, nudge delivery, private feedback
and invariants pass in `.context/fresh-jWepv0/receipt.json`. That wider run is
failed overall: its 320px pool-wording case still expected a miss to dismiss
immediately. That case now explicitly skips the optional reason while retaining
its independent wording/vote assertions. The rerun passes (2/2, no flaky
results) in `.context/fresh-Cu5A1U/receipt.json`. This is a local repair, not deployed or installed-device acceptance.


**November 29 correction before publication:** the first local implementation
added a skip button on the assistant’s initiative. The owner rejected that inconsistent
control. It is removed from the runtime and styles; the existing tap-to-close
gesture completes dismissal after a miss, without requiring a reason. Updated
desktop/touch regressions assert exactly the four existing reason buttons,
reason selection and closing without a reason. They reject the earlier local
version in `.context/fresh-6ujpMN/receipt.json`. The preceding green receipts
cover that superseded local candidate. The corrected flow passes all six scoped
checks (feedback, nudge, pool wording at 320px, design, component contracts and
invariants; no flaky results) in `.context/fresh-kHutX0/receipt.json`. Publication and installed-device acceptance remain separate from these local
checks.

---

## BUG-179 — Try other email finishes without visible feedback

**Verified — November 26, 2026:** The actual-component Gmail feedback suite passes empty/error alternate-email results, visible status, restoration without another lookup, pending/stale requests, narrow layout and accessibility checks. This verifies the reported feedback defect; installed/live-mailbox availability and matching remain unverified. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

The owner reported that try other email appeared to do nothing in desktop Focus. The unavailable-result path announced only to assistive technology, left the action disabled for the current visit and swallowed rejected promises. The screenshot alone cannot distinguish no match from a network, credential or provider failure.

The repair displays a visit-local accessible status on an unavailable result, preserves pending feedback and allows the original email to be restored without a call. Existing search limits, source fences, one retry per visit and privacy boundaries remain in effect. Extended fictional actual-component tests reproduce the missing visible status before the repair and check empty/error/pending, restoration, narrow layout and accessibility. Local automated proof and the user's installed/live-mailbox acceptance remain separate; no live mailbox has been accessed.

---

## BUG-178 — Netlify can skip pending app changes behind a validation-only promotion

**Verified — November 26, 2026:** The actual configured Bash ignore command passes disposable real-Git cases for pending app/function changes behind a validation-only tip, unchanged deployed app bytes and missing/equal/invalid refs. This verifies the comparison defect; actual Netlify invocation/logs and deployed production bytes were not checked. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

**Observed:** master4c5529c7 and its full exact-candidate CI pass, while fresh production responses still show3.14.1. The configured parent-only comparison returns0 for that exact tip; comparison with the previously deployed98c27fcb returns1. Hosting logs are unavailable, so the skip mechanism is reproduced rather than inferred from a Netlify log.

**Repair:** compare the hosting context’s last built commit with the target via Netlify’s documented read-only CACHED_COMMIT_REF and COMMIT_REF variables. Retain deployable paths. Missing/equal/invalid refs build safely; docs-only changes after an already-built app still skip. Application bytes and version remain3.15.1.

**Regression:** the actual configured Bash command runs against real Git commits in a disposable fixture. Old code fails the validation-only promotion assertion; corrected code passes pending app/function changes, genuinely unchanged app and absent/equal/unknown-ref cases. The Netlify CSP/badge/offline tests still pass. Evidence: `.context/enrichment-master-20261123/hosting-before.log`, `hosting-after.log`, `fresh-Ymcjaf/receipt.json`. Live production verification remains separate from CI.

---

## BUG-177 — Generic task-context failures obscure their cause in the console

**Verified — November 26, 2026:** Actual-handler failure categories and client whitelisting, late-body source fences and no-failure-cache checks pass. This verifies the diagnostic defect; the original live 502 cause and separate Calendar token 400 remain unclassified. No live provider request was replayed. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

**Report (the owner, November23):** repeated production task-context502 errors during Focus entry; the Response body is `{"error":"Enrichment unavailable"}`. The deployed handlers are reachable and safely reject malformed JSON without any provider request. No actual credential, task payload or provider request was replayed. The separate Calendar token400 has not been classified.

**Diagnosis:** this exact generic error arises from multiple task-enrichment fallback paths; it does not identify whether the live failure is transport, invalid/empty card, truncated output, exhausted turns or deadline. Earlier request limits and provider configuration are retained.

**Change:** add fixed categorical reason codes to the existing response/console path; expose only a whitelisted reason plus numeric HTTP statuses. Ignore arbitrary upstream/error data and fence late error-body reads after source changes. Remove raw provider HTTP-error-body logging. No new telemetry/store, extra call, retry or changed generation policy. This makes a future natural failure diagnosable; its underlying live cause remains open.

**Tests:** actual handler cases for request failure, malformed/unexpected provider response, empty answer, invalid card JSON/shape, output cap, malformed/unsupported tool stop, exhausted turns, deadline and upstream HTTP status. Browser checks reject private/unknown fields, do not cache failures and withhold diagnostics after task rename while an error body is held. The pre-repair test fails on the absent reason code. Preserve raw evidence in `.context/enrichment-failure-diagnostics-20261123/`.

**Local verification:** `fresh-IZV8u7` passes invariants and task-enrich with0 failures/flakes in9.6s, including actual-handler cases and browser privacy/staleness checks. Payload, memory inventory and whitespace pass. The original reason-code assertion fails before the change. Installed reason-code verification awaits publication; no live provider call or credential use.

---

## BUG-175 — One rejected weekly sentence silences the following Sunday

**Verified — November 26, 2026:** Pure-policy and actual About checks pass for fresh weekly evidence seven days after one missed sentence, including retained single-miss verdicts, with retirement and adjacent suppression gates preserved. This verifies the eligibility defect; installed generation and writing usefulness remain separate. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

**Report (the owner, November 22, 2026):** installed production v3.12.1 shows Today and Noticed but no Sunday reading. Its saved aggregate audit is online with AI configured, no cached weekly reading and blocked-no-insight. soon-pullback is retired on October 25; week-shape is blocked as “already said 7 days ago on Sunday reflection”. Inspected live production policy bytes match the checkout. A one-miss line or retained one-miss kind verdict reproduces that exact gate; no provider request is made.

**Repair:** keep the existing weekly fallback cooldown at seven days after one sentence-level miss. Preserve historical feedback, two-miss/persisted retirement, same-day/less-than-seven-day suppression, qualifying fresh weekly evidence and the six other outcome kinds’ feedback gates. Do not force generation or restore a retired topic.

**Verification:** new pure-policy and actual About block checks cover a previous missed line and an older retained single-miss verdict, writer/cached-line delivery once, prior-text exclusion and feedback retention. Before the repair, two policy assertions and the mounted component eligibility assertion fail. Final scoped fresh check `fresh-SkAjwT` passes all five suites (invariants, observation pool, About, nudge and design) with zero flakes/failures in60.5s; payload, memory inventory and whitespace pass. Preserve those controls and the receipt under `.context/sunday-missing-20261122/`. Installed acceptance remains pending after publication.

---

## BUG-174 — Clicking the daily-task link in a habit row enters focus mode instead of opening the habit task editor

**Verified — November 26, 2026:** The actual habits-component click regression opens the Daily task editor without entering Focus; the owning habits suite passes. The owner accepts this reproduction-equivalent verification. Installed-app behavior was not separately checked. The owner authorized marking this technical repair verified and archiving it after the automated pass.

**Current evidence:** revision `c761b6215ca5e8fe1dfaed04a21a79037703f8a0`; `.context/fresh-LxQ1m7/receipt.json` records all 14 selected suites passing, with 0 failures/flakes (142.8s). Full scope and command: `.context/bug-verification-20261126/report.md`. These local receipts are not hosted release or installed/account proof.

**Report:** The owner noticed on desktop that clicking the "daily task" link in the habit edit panel caused the page to enter focus mode. A second click then revealed the habit task editor.

**Root cause:** `assets/focus.js` has a document-level click handler (line ~1135) that fires focus mode when `e.target.closest('.habit[data-habit-id]')` matches. The handler has an explicit exclusion list (`.habit-edit-input`, `.habit-edit-delete`, etc.) but `.habit-daily-link` was absent. Because `.habit-daily-link` lives inside `.habit[data-habit-id]`, the outer `.closest()` match triggered focus mode before the `data-today-click="habits.daily-task"` handler could open the editor.

**Fix** (commit 1bb7ab01): added `if (e.target.closest('.habit-daily-link')) return;` to the exclusion list in `focus.js`.

**Test** (commit bed8cf21): `scripts/habits-test.mjs` now clicks `.habit-daily-link` in edit mode, waits for `habitsTitle` to become "Daily task" (confirming the editor opened), and asserts `document.body.classList.contains('focus-locked')` is false.

**Verification needed:** confirm on the installed app that clicking the daily-task link in the habit panel opens the editor directly without triggering focus mode.

---

## BUG-173 — Post-add suggestions hidden behind the input bar but counted as ignored

**Verified — November 22, 2026:** The owner confirms BUG-173 is verified. This closes the reported add-bar visibility/exposure defect in v3.11.6. The separate evening-review overlap noted below remains an unverified follow-up in Backlog; this confirmation does not establish that adjacent layout condition is fixed.

**Report (the owner, November 18):** never sees post-add suggestions or splits, yet the backup holds 50 offers (Aug 28–Nov 16): 29 ignored, 12 dismissed, 1 applied then reversed.

**Root cause:** the exposure check counted a row as visible when 1% of it intersected the viewport, without regard to the fixed add bar. Reproduced at 390px with 13 tasks: the row rendered at 782–817px under the bar (top 776px), and `elementFromPoint` hit the input. On desktop the new task itself landed under the bar, so delivery (which waited for viewport entry) never fired. The policy then read those timeouts as rejections: every reason reached ≥70% and dropped to one in four.

**Fix:** see the release changelog entry. Verify: on phone and desktop, add a task with two actions or a vague wording; the suggestion appears above the input bar and the list scrolls just enough to show it.

**Still open:** between 8pm and midnight the evening review bar also covers the end of the list, and the page has no extra room to scroll above it, so a task added then (and its suggestion) can stay hidden. The suggestion now waits rather than being miscounted; the list layout itself is unchanged.

---

## BUG-172 — Single functional artifact download fails the CI result combiner

Observed in [README dev run 43774360676](https://github.com/fixingman/TODAY/actions/runs/43774360676) at 90ae004e: planning and both functional checks passed, but final merge failed with `Missing or extra functional shard`. The download log confirms one matched artifact extracted directly into `.context/ci-shards` despite `merge-multiple: false`.

The local real-command fixture reproduced that failure before the fix. The combiner now accepts a complete flat artifact only for one planned worker; multi-artifact layouts remain nested. It still rejects missing/extra/mixed shards, wrong SHA/run-attempt/input/environment, failed/retried suites and absent original logs. Two-suite flat and nested transport fixtures pass alongside the existing 36-suite multiworker fixture. Preserve the failed run; hosted verification of an actual single-worker selection remains open until observed.

**Verified November 17, 2026 — actual hosted single-worker recovery:** [dev run 43975777473](https://github.com/fixingman/TODAY/actions/runs/43975777473), commit `e39c2414a4fe7dc226e35d8838066509b778402e`, downloads one functional artifact directly into `.context/ci-shards` and successfully combines both planned suites across one runner. The run concludes successfully. The fixing commit is an ancestor and `scripts/ci-shards.mjs` is unchanged between it and the reviewed dev head. This observes the previously missing hosted path; preserve the original failed run as causal evidence. No device or account check remains for this CI defect.

---

## BUG-171 — Done count includes tasks finished on earlier days

**Report (the owner, November 15):** the top bar said 32 of 44 done; there were not 44 tasks that day.

**Root cause:** `updateStats` adds every PAST task whose id is in `doneIds`, meant for tasks done today that evening triage moved to PAST. Done tasks stay in PAST for 7 days. At the new day the first device removes graduated ids from `doneIds` and clears yesterday's check history; a device that has not rolled over yet still lists those ids as done, and `mergeRemoteData` keeps an id with no check/uncheck history by union. The ids return, and up to a week of finished tasks inflates both numbers. Reproduced in the real app: 1 of 4 done becomes 21 of 24 after one such sync.

**Fix:** count PAST tasks only when checked today. The merge still restores those ids into `doneIds`; nothing else reads them for PAST rows today, so the sync rule (a non-delegation zone) is left unchanged. Verify: the header count matches the tasks you see plus today's triaged ones, across midnight on two devices.

**Verified November 17, 2026 — reproduction-equivalent actual-component checks:** on dev `42a9d4b3dd13499814cc6c9129a1589805517dd1`, `task-actions-test` passes the twenty-earlier-PAST-task control and checks top-bar/tick-log agreement through checking, unchecking, triage, stale-device merge and Shift+D. `dropbox-test` feeds the real merge function a not-yet-rolled-over remote snapshot: earlier days' done ids stay out, today's triaged completion survives, Trello ids remain and storage agrees. Fresh receipt `.context/fresh-bS2jKL/receipt.json`: six first-attempt passes, zero failures/flakes. This verifies the reported count/sync defect using fictional tasks; it reads no personal state and does not require two physical devices. The original “merge left unchanged” description records the first repair; the later v3.10.11 merge repair is present in this verified source.

---

## BUG-170 — Explore hides provider credit failures behind generic retry

Reported Chat showed an unavailable earlier-context notice and a kept-message retry that did not help when AI allowance was exhausted. Normal reply handling discarded the typed failure used by suggestions, and the proxy preserved only an upstream message. Add exploration-scoped fixed failure categories and one actionable failed-turn notice; keep earlier source provenance on its existing inspection surfaces. Verify with fictional provider and browser cases, retaining saved-observation, source-withdrawal and late-response fences. Actual account balance has not been inspected.

**Verified November 17, 2026 — provider-contract and actual-browser checks:** on dev `42a9d4b3dd13499814cc6c9129a1589805517dd1`, `ai-assist-unit-test` covers explicit credit/billing/quota failures for both providers, credential and ambiguous-limit cases, and unchanged non-Explore error behavior. `exploration-test` injects those typed responses into the real Explore component and verifies the matching actionable notice, one saved observation/one failed request, no raw-provider-detail leakage or automatic retry, retained notice across Connections navigation and an explicit successful retry without duplicating the observation. Source-withdrawal and late-response fences also pass. Fresh receipt `.context/fresh-bS2jKL/receipt.json`: six first-attempt passes, zero failures/flakes. The defect's failure classification and recovery UI are verified; no actual account balance, provider availability or writing usefulness is claimed.

---

## BUG-169 — Renaming a habit on iPhone zooms the page

**Found (November 15)** while investigating the owner's report that habit edit mode looks off-token: computed font-size of `.habit-edit-input` at 390px was 13.5px.

**Root cause:** the shared ≤600px rule sets `.habit-edit-input` to `--text-lg` (Rule 5c), but the component's own base rule, later in `index.html`, set `--text-task` with equal specificity and won. The exit path's viewport `maximum-scale` reset existed to undo that zoom.

**Fix:** the component repeats the 16px rule in its own ≤600px query; `habits-test` asserts ≥16px at 390px. Verify on iPhone: tap a habit name in edit mode; the page should not zoom.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-168 — Connections nudge does not reach Explore's plug button

**Report (the owner, November 15):** the ✧ button blinks for a connection problem, but the Connections (plug) icon inside Explore does not.

**Root cause:** since Connections moved inside Explore (v3.8.5), `_syncConnectionsNudge` only toggled `#trelloBtn`, and the shared attention observer only watches the three header buttons. Separately, the seen flag was only written by the old header `toggleConfig` path, so opening Connections from Explore never marked the nudge seen and ✧ kept breathing for the rest of the day.

**Fix:** see the v-release changelog entry. Verify on device with an expired Gmail, Dropbox or Calendar sign-in: ✧ and the plug both breathe; opening Connections in Explore stops both until the next day.

**Verified November 17, 2026 — actual-component expired-sign-in checks for all three services:** expanded `connections-test` to seed Gmail, Dropbox and Calendar expired-sign-in states separately. At desktop width the main entrance and Explore plug both carry attention; the plug has an active animation and the accessible sign-in label. Opening Connections inside Explore, closing and reopening Explore leaves both attention indicators and the plug animation off with the ordinary label restored. All three cases pass with no page errors. Fresh receipt `.context/fresh-RMjGlE/receipt.json`: invariants and Connections pass first attempt with zero failures/flakes. This verifies the warning/seen behavior with fictional local states, not account reconnection or a real expired credential. No personal account or device interaction is required for the reported defect.

---

## BUG-167 — Habit focus loses timer and focused row on re-render

**Report (November 14):** While a habit is focused, the focus timer and the habit row content can disappear. The focused task itself vanishes from the DOM.

**Root cause:** `renderHabits()` in habits.js does `list.innerHTML = ''` to rebuild the habit list. This destroys all child elements including the focused `.habit` row and the `timerEl` / `kbdHint` that `openUI` inserted after it via `taskEl.after(timerEl)`. Triggered by: sync from Dropbox, completing another habit, completing the focused habit's linked task, or the day changing at 3am.

**Fix (habits.js + focus.js):** Before `list.innerHTML = ''`, if a focused habit is in the list, `timerEl` and `kbdHint` are moved to `document.body`. After the list is rebuilt, `window._focusReanchorHabit(newRow)` updates `uiTaskEl`, adds `.focused` to the fresh row, reinserts the timer elements, and re-applies `_setFocusInert` on the new siblings.

---

## BUG-165 — Add-task input stays behind keyboard on iOS PWA

**Report (November 14):** On iOS in standalone PWA mode, focusing the add-task input bar does not reposition it above the software keyboard. The bar remains at its default bottom position, hidden behind the keyboard.

**Root cause:** `visualViewport.resize` is suppressed in iOS 18 standalone PWA mode when the software keyboard opens. The only fallback was `setTimeout(positionBar, 100)`, but at 100ms `vv.height` has not changed yet, so `positionBar()` runs against the pre-keyboard viewport height and places the bar at the bottom of the layout viewport rather than above the keyboard.

**Fix (platform.js):** Added a RAF polling loop that starts on `input.focus` and detects when `vv.height` actually decreases (keyboard open). When the height changes, `positionBar()` is called immediately. The poll runs at ~60fps for up to 1500ms and self-cancels once `keyboard-open` is removed (blur). `resetBar()` also cancels the polling RAF.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-164 — Splash poem recorded under the wrong day around midnight

**Report (November 14):** The owner sees a new poem on the splash after midnight, then around midday feels About shows a different one.

**Root cause:** `splash.js` chose the poem at load (`_poemOfTheDay()`) but wrote `poem_splash_date = _localISO()` seconds later, when the coda faded in. When midnight fell in between, yesterday's poem was shown and recorded as today's; the next first open skipped the coda, so the day's real poem was first seen in About.

**Fix (splash.js):** Fix the poem and its day together at decision time (`_codaPoem`, `_codaDay`); the coda shows that poem and records that day. `splash-test` holds the clock at 23:59:58 until the poem is chosen, then jumps past midnight; it fails on v3.10.0.

---

**Verified (2026-11-14):** `splash-test` holds the clock at 23:59:58 until the poem is chosen, then jumps past midnight. It fails on v3.10.0 (records the new day) and passes on v3.10.1. Reproduction-equivalent; no installed check needed.

---

## BUG-163 — About keeps yesterday's poem across midnight

**Report (November 14):** Found while investigating BUG-164 with a fixture clock: About open at 23:40 still showed the previous day's poem at 00:20.

**Root cause:** `renderDailyPoem()` ran only in `_mountAbout`; the new-day path (`checkNewDay` in dropbox.js) refreshed tasks, date, stats and nudge but not the poem.

**Fix:** `checkNewDay` calls `Today.use('about').renderDailyPoem()` (now exported). `about-test` case 21 covers it.

---

**Verified (2026-11-14):** `about-test` #21 fails on v3.10.0 and passes on v3.10.1.

---

## BUG-162 — Sidebar bleeds surface color into WCO titlebar

**November 17 correction (awaiting installed verification):** The owner reports the separate dark title strip remains after the non-WCO header repair and asks to restore the earlier integrated PWA appearance. The below-titlebar repair here traded the native-control mismatch for a full-width strip; its test explicitly required that gap. Restore the pane to the top edge and place clearance inside its header. Blend the occupied native-control regions locally through the transparent drag region, using the reported titlebar geometry and existing base/pane colours; keep global theme metadata stable to avoid the earlier gray patch and origin-label retrigger. Restore desktop WCO content-header glass while retaining the opaque Today title underlay against scrolling text. The corrected geometry and pixel guards reject the shipped gap, missing control blend and opaque desktop header; Focus/input/native fallback remain covered. Installed native-frame acceptance is separate from synthetic renderer paint.

**Report (November 14):** In desktop PWA with Window Controls Overlay active, the sidebar's `.ex-sheet` element starts at `top: 0`, causing it to bleed its surface background color up into the WCO-controlled titlebar area, creating a color mismatch with the native OS titlebar chrome.

**Root cause:** `.ex-sheet` had no `top` override in the WCO media query. The WCO titlebar height is exposed via `--window-titlebar-height`, but `.ex-sheet` did not consume it, so its background started at the top of the screen rather than below the titlebar.

**Fix (index.html):** Added `.ex-sheet { top: var(--window-titlebar-height); }` inside the existing `@media (display-mode: window-controls-overlay)` block so the sidebar pane is pinned below the native titlebar.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-161 — CURRENT badge and i-button do not pulse after an update

**Report (November 10):** After installing a new version, the CURRENT badge in the About changelog no longer breathes and the i-button in the navigation no longer pulses.

**Root cause:** The sidebar migration (v3.7.0) introduced `_mountAbout` as a lazy mount function. Inside it, `Today.use('memory').breatheVersionBadge()` was called (line 92) before `_renderChangelog()` (line 94), which is the function that injects the `.version-badge` element into `#changelogPanel`. `_versionBadgeBreathe` runs `document.querySelector('#changelogPanel .version-badge')` immediately on call — the element doesn't exist yet, so the function returns early. The i-button pulse (via `checkVersionNudge` + `btn-icon-version` + util.js WAAPI observer) was unaffected by this but may also be missing since the same PR, as the class gets removed before the changelog renders.

**Fix (about.js):** Capture the `btn-icon-version` flag into `_newVersion` before removing it, call `_renderChangelog()` first so the badge is in the DOM, then call `breatheVersionBadge()` after.

---

**Verified (2026-11-14):** `about-test` #22 (added 2026-11-14) opens About with the update flag set and requires the CURRENT badge to animate. It fails with b3b966c0 reverted and passes on dev.

---

## BUG-160 — Focus mode does not fully lock the sidebar

**Report (November 10):** When focus mode is active on a main-app task, the sidebar's date/section headers are not blurred, items behind the viewport are still clickable, and the sidebar's scroll container can still be scrolled.

**Root cause:** `_setFocusInert` only marked `sticky-header` and `triageBar` when the focused task is in `main-app` (`stop === app`). `#sidebarRoot` (which is a sibling of `#main-app` at the DOM root, not a child) was never added to the inert list. Separately, `focusing` was only added to `appEl` and `#sbContent` (when the task is in the sidebar), never to `#sidebarRoot` when focusing a main-app task, so the `.focusing .section-header` and `.focusing .app-date` blur CSS did not apply to sidebar elements.

**Fix (focus.js):** Three changes: (1) in `_setFocusInert`, include `g('sidebarRoot')` in the initial mark list when `stop === app`, making the sidebar inert (no clicks, no scroll) during focus; (2) in `openUI`, add `focusing` class to `#sidebarRoot` when the task is in `main-app`, so blur CSS applies to sidebar headers; (3) in `closeUI`, unconditionally remove `focusing` from `#sidebarRoot` on exit, matching the existing `#sbContent` cleanup pattern.

---

**Verified (2026-11-14):** `focus-test` BUG-160 check (added 2026-11-14) requires an open sidebar to be inert and blurred during Focus on a Today task, and released on exit. It fails with 1b229b9a reverted and passes on dev.

---

## BUG-159 — Connections header and embedded layout

**Report (November 8):** The owner supplied desktop screenshots showing the link icon pushing Hide toward the centre, a duplicate Connections title and an inconsistent return control. Connected service controls must fit the sidebar with the app's existing tokens.

**v3.8.1:** group link/Hide as44px native header controls, with Hide rightmost and page navigation on its own row. Keep one Connections title, move the token-sized SVG return below the header, and scope the legacy title suppression to the embedded panel. Reflow service/status/actions within the actual sidebar width, preserve mobile-safe input type and use native typography/border/spacing roles. Keep the live config DOM node through context/viewport redraws, expose it accessibly while mounted, and restore/hide it on return, panel switch or close. Drafts and focus return to the exact opener; settings navigation makes no AI request. Claude reviewed the actual component, tokens and proposed correction; actual-component phone/desktop captures are inspected separately. The original implementation fails the standard Hide-inset assertion. Evidence and final verification: `.context/connections-ui/`. Parallel pointer-ownership and historical-reading changes remain separate.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-157 — Habits leaves task capture hidden

**Report (November 8):** task input disappears immediately on opening Habits, before New habit or Edit, and does not return when the pointer moves over Today.

**Cause:** the native Habits opener sits on the Today side of the newly opened sidebar. Opening selects the sidebar but records the pointer as already over Today; subsequent movement within Today never crosses the recorded boundary. Memory can share this geometry. Existing tests mounted panels and checked crossings after deliberately entering the sidebar; they did not exercise this direct native-opener return.

**Fix (v3.7.7):** arm the first task-side pointer movement after opening Habits/Memory/About. Preserve Explore's composer/crossing behavior, active text input protection, explicit click/keyboard pane selection and mobile modality. No habit/task persistence or sync change.

**Verification:** retained fictional pointer/visibility trace and old-runtime regression failure under `.context/habits-capture/`. The native regression covers1280/736px, real capture visibility/hit testing/typing, capture/habit draft protection and the existing Explore/phone checks. Final fresh validation passes seven suites without failures/flakes in44.4s (`.context/fresh-UghkwD/receipt.json`): sidebar, Habits, Explore, accessibility, design, smoke and invariants. The first new draft assertion sampled a visibility transition; wait for the real settled state before checking retained focus. Installed acceptance remains separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-156 — PWA updates restart an open session

**Report (November 8):** after deployment, opening a fresh desktop PWA session or manually refreshing it is followed by another refresh without asking.

**Cause:** platform update listeners send `SKIP_WAITING` as soon as a replacement worker is installed, then reload any previously controlled page on `controllerchange`. A page that already fetched current HTML can therefore boot twice. The same path can interrupt a longer session; splash/sync gates do not request this reload.

**Fix (v3.7.5):** retain background registration,30-minute and visibility checks; remove forced activation and automatic page reload. A complete update waits for the last controlled app window/tab to close, then activates normally, purges old caches and claims the next visit. Ignore legacy takeover messages too, so an older open page cannot force this worker in. Manual refresh keeps the existing network-first response policy. Preserve first-install/offline caching, failed-install cleanup and API bypasses; no sync, splash, schema or provider change.

**Verification:** real-browser before-control records the unsolicited takeover message. Extend the actual service-worker lifecycle test across ready updates, fresh/second windows, manual refresh, draft/document preservation, legacy messages, last-window closure, complete/incomplete caches and offline lazy modules/fallback. Evidence: `.context/pwa-refresh/`. Fresh validation passes all seven selected suites without failures/flakes in60.3s (`.context/fresh-ZUIAyg/receipt.json`): real service-worker lifecycle, platform, splash, startup, smoke, design and invariants. Before-control fails on the unsolicited takeover message. The repaired real-browser flow preserves both sessions/drafts, permits exactly one requested refresh, ignores legacy takeover, activates after the final window closes, and retains complete/failed-install and offline checks. Tested owning input hashes still match. Dev publication authorized; hosted and installed acceptance remain separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-155 — Daily vote does not dismiss the task-list reading

**Report / reproduction:** a not-really vote is saved but returns before dismissal to keep an optional reason open. The previous test explicitly required the strip to remain visible. A new actual-startup native-input regression fails the old path at the existing5s state bound (`.context/nudge-vote-dismiss/before.log`). Landed already dismisses; cover both choices rather than claiming an unseen landed failure.

**Repair (v3.7.4):** either vote completes and dismisses the task-list strip. Preserve the accepted line, private verdict, per-day dismissal and existing sync contract. Optional reasons/revisions remain in About without another vote. Mark closing controls inert immediately, restore task-list focus and retain the existing close animation. Remove unused miss-timer plumbing. No writer, AI replacement, new data source or schema change. Keep real-startup desktop/touch negative-vote, same-day reload, positive-feedback cycle and About-reason coverage. Final fresh validation passes10 suites with zero failures/flakes in106.7s (`.context/fresh-5NK1AR/receipt.json`). Earlier payload/old-workflow failures remain retained; limits are unchanged. This release also includes the approved rounded1.5 Chat/calendar tabs; the already-pushed v3.7.3 desktop-PWA sticky header remains intact.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-154 — Desktop header and sidebar continuity

**Installed feedback (November 8):** The owner confirms the phone panel now paints the full background after the v3.8.2 repair. This accepts the background-fill part of this report. The owner rejects the extra section-icon row; its removal is shipped to dev in v3.8.7. Keep unrelated desktop/header acceptance separate; do not describe the physical phone background fill as still unverified.

**Phone follow-up (v3.8.2):** The owner confirms v3.7.8/3.7.10 did not correct the installed appearance. All four screenshots have the same186px/62pt bottom band. The supplied readout is `sheet 0–812 · head 61 · inner 812 · vv 812@0 · scroll 0 · safe 62 · screen 874 · lock 0`: the sheet fills its reported viewport, with no current/pre-lock scroll; the61px navigation row precedes the safe-area-padded header. Reorder the actual DOM so the protected header/close row leads and navigation follows, rebuilding that placement after Explore/Connections redraws. Paint both narrow coarse-pointer page backings with the panel surface while open, restoring original inline backgrounds on close and preserving native theme metadata. This treats the backing; it does not claim another62px of usable viewport. Keep keyboard fitting, modal focus and drafts. Capture task-list scroll before the open-panel overflow rule resets it; a controlled280→0 class toggle reproduces the prior lost return position. Correct the cold Explore panel-navigation entry so it enters rather than toggles itself shut; retain the normal repeated-header toggle.

**Verification scope:** the new native-safe-inset Chromium fixture rejects the old61px header offset and separately requires both document backing colours, DOM/visual ordering, redraws, native panel selection, keyboard dimensions, close restoration and desktop isolation. It cannot reproduce the physical iOS strip. Local evidence and the owner's actual readout remain under `.context/mobile-sidebar-investigation/`; installed full-screen/keyboard acceptance remains required. Earlier combined validation passed12 suites (`.context/fresh-7YEOkO/receipt.json`). The isolated staged publication candidate also passes12 suites without failures/flakes in103.1s (`.context/mobile-sidebar-investigation/staged-validation/receipt.json`), excluding the other session’s pending changes. Preserve the initial narrow-desktop failure and its verified coarse-pointer scope correction. Dev publication authorized; installed phone acceptance remains required.

**Reported November 8:** transparent native-title area exposes scrolling tasks. Explore refocuses instead of toggling closed, cursor motion can hide the active composer, and changing from another panel replays shell entry. The owner also requests a pinned desktop-PWA header and sidebar dimming during Focus, and reports a mobile bottom-edge paint gap.

**Repair (v3.7.3):** paint an opaque `--bg` title backdrop behind Today while retaining the continuous soft sidebar above it. Desktop standalone and window-controls-overlay documents grow to their content height so the full sticky header stays pinned; ordinary tabs and mobile standalone keep their existing scroll behavior. The mobile surface stays opaque and covers the layout viewport behind a composer fitted to the visual viewport. Explore closes on a repeated entrance click. Pointer movement activates only on a real pane crossing, leaves an editing caret alone, and explicit clicks/keyboard focus still choose a pane. Switching panels cancels obsolete shell motion, replaces content within the same root, and cancels an abandoned lazy import. Focus dims every desktop peer panel through the existing recede token; the active habit/timer inside Habits remains legible.

**Coverage gap:** the old platform fixture asserted transparent dragging and geometry without checking scrolled paint. Sidebar checks sampled settled panels, and the Explore fixture explicitly expected hover to park a focused composer; those checks encoded incomplete or superseded behavior. New checks exercise scrolling pixels, desktop-installed versus browser/mobile sticky bounds, cold/warm transitions and repeated toggles, caret ownership, Focus across all four panels and reduced motion. Final local checks pass nine affected suites without failures/flakes in51.6s, plus the final header-paint/invariant check in6.3s. Deliberate shipped-runtime, missing-title-backdrop and missing-mobile-backing controls are rejected. Native Chromium-owned controls remain a separate installed acceptance check. Local receipts and deliberate broken controls stay under `.context/sidebar-polish/`.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-153 — Shared sidebar integration incomplete

**Evidence (November 8):** v3.7.0 dev42424267836 and master42424288959 fail19 suites. Keep complete first-attempt logs and the hosted evidence under `.context/sidebar-completion/failed-evidence/`. Earlier v3.6.1 passed59 and failed3; no earlier receipt approves this repair.

**Repair (v3.7.1):** retain the shared sidebar architecture and token-based mobile navigation. Its CSS already exists; test servers must serve CSS, and Explore must scope content styles to its new mount. Centralize modal state, pointer/input ownership, close chevrons, focus restoration, cancellation and generation fencing. Register a cold Explore entry so all four panels remain reachable. Preserve drafts across panel changes and end private reads/AI sessions at close rather than after animation. Keep Memory feedback in its scrollable content and habit Focus controls within the panel. Update actual DOM consumers and fixtures to the mounted-panel contract; classify shared files for full CI, preserve lint ceilings/deadlines/budgets, and review only the changed Memory screenshot baseline.

**Hosted follow-up (v3.7.2):** dev42428237403 passes62/63 suites without flakes; Dreambank core unit boot exposes an unguarded document listener. Guard registration with the existing sidebar-root check; browser cleanup remains immediate. Retain the failed artifact and original logs. Six final fresh checks pass without failures/flakes in19.7s (`.context/fresh-cdKU3O/receipt.json`); exact-candidate full hosted proof remains required.

**Fixture follow-up:** dev42429152253 fixes Dreambank but retains two first-attempt failures (Dropbox/nudge, diagnostic retries pass). A held-startup control proves both tests were racing deferred boot. Wait for readiness before scripted recovery and actual accepted state after reconnect. Four fresh suites pass without failures/flakes; app behavior/version and acceptance limits remain unchanged. Evidence and procedures are recorded once in the technical Changelog and ignored publication receipt.

**Verification:** the final fresh snapshot passes26 suites with zero failures/flakes in204.9s (`.context/fresh-1C9alf/receipt.json`). Source fingerprints match. Earlier failed receipts remain retained. Full hosted validation is requested for the exact published candidate. New actual-panel regression covers desktop/phone/narrow widths, named modal state, navigation visibility, close hit targets, focus restoration and rapid reopen. Installed Chromium window paint, the original offscreen-logo report and live-account/AI-writing acceptance remain separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-152 — Desktop window controls sit on a mismatched background

**Origin-label correction (November8):** The owner notes the hostname did not appear this way before and is exposed during sidebar actions soon after launch. Browser ownership alone does not establish that the app is uninvolved: Chromium’s [ThemeColorChange browser test](https://chromium.googlesource.com/chromium/src/+/005c6a2094b83a0c665fbcca0d3b40e1d6e45f57/chrome/browser/ui/views/web_apps/frame_toolbar/web_app_frame_toolbar_browsertest.cc#3199) requires origin text to reappear, and [SetColors](https://github.com/chromium/chromium/blob/main/chrome/browser/ui/views/web_apps/frame_toolbar/web_app_toolbar_button_container.cc#L313) passes color_changed as show_text. Our removed sidebar hook changed exactly that metadata. An actual cold/warm native-button fixture captures repeated base/surface mutations with the original hook and zero with local v3.7.6, without document replacement (`.context/native-title-theme/origin-control.log`, `.context/fresh-PO6mUh/receipt.json`; three suites pass in24.4s). This removes an app-controlled retrigger; it does not claim suppression of Chromium’s ordinary launch indicator or directly observed installed paint. The earlier blanket platform-only diagnosis was too strong.

**November 8 follow-up (v3.7.6):** The owner confirms the gray top-left native patch appears only with a sidebar open. The platform hook still switches global theme-color from Today’s dark base to the softer sidebar surface. Remove that sidebar-dependent override; retain the manifest/meta base color through opening, switching, closing and overlay-mode changes. Preserve the opaque scrolling backdrop, sticky desktop header, continuous soft sidebar and native drag/control clearance. The updated existing geometry fixture rejects the original code specifically at controlsMatchToday; before log retained under `.context/native-title-theme/`. Native desktop/browser access is unavailable in this session, so installed Chromium paint still needs confirmation. This supersedes the pane-colored native-theme portion of the November7 contract below.

**November 7 correction (v3.6.1):** The owner rejects the dark strip introduced in v3.5.6 and carried into v3.5.7–8. Its fixture asserted that strip and could not catch the design regression. Restore Explore to the top edge, place native clearance inside the header, and match native overlay theme colour to the pane while open/closing. Restore the original colour when closed or when Chromium exits overlay mode. No icon replacement or claim of native transparency. The corrected regression fails shipped v3.5.8 for both pane top and control/pane colour; retain `.context/window-overlay-correction/before.log`. Nine fresh suites pass with zero failures/flakes in62.1s (`.context/fresh-p9J3cr/receipt.json`). Installed icon paint remains acceptance work; the isolated installation attempt did not yield a stable PWA window.

**Report (November 7):** after enabling Chromium’s title-bar chevron in v3.5.2, the browser-owned controls form a dark rectangle over Explore’s softer surface. Screenshot: `.context/attachments/qYalXB/Screenshot 2026-11-07 at 11.42.41 AM.png`.

**Local v3.5.6:** keep one continuous `--bg` window-control strip, matching the existing manifest/meta theme colour. Start Explore below the native title-bar height and let it fill the remaining height, including narrow desktop windows. Retain ordinary header padding, softer panel/composer, native drag bounds and header/Focus clearance. Tabs and mobile retain their existing layout. No theme/provider/sync/storage change.

**Verification:** the old layout fails the new pane-below-strip assertion with the existing native geometry fixture. Preserve before evidence in `.context/window-strip/`. Test left/right controls, compact/narrow desktop windows, zero-height overlay and ordinary-tab fallback; screenshots emulate native geometry and cannot establish browser-owned control paint. Fresh check retains five first-attempt passes (platform, visual, design, smoke and invariants) and one Explore failure in21.2s (`.context/fresh-pnzufE/receipt.json`). The same pending-reply focus assertion fails at the same line on unchanged v3.5.5 (`fb95fb13`), without the title-bar patch; preserve `.context/window-strip/control.log`. No failed assertion was weakened. Owning runtime/test hashes still match. Installed browser control paint remains to be checked; this was the pre-publication local receipt.

**CI completion:** the strip layout is already present in the published v3.5.7 shell. Full Linux42367097472 passes61 suites and fails the obsolete pane-at-zero assertion; this follow-up commits the missing geometry regression and owning documentation. Native browser control paint remains manual acceptance.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-151 — Focus entrance moves or reveals the header

**November 7 offscreen-paint follow-up (v3.6.1):** The owner still sees the offscreen logo as moving haze on long lists, with Explore both open and closed. On120 fictional tasks, geometry and a CPU4 screencast keep the logo offscreen; this does not reproduce the full installed rendering flash. The older test only compared rectangles and allowed offscreen chrome to enter the blur surface. Add paint eligibility assertions: exclude fully offscreen header groups before pinning; a wholly offscreen header creates no filter/transition layer. Keep visible/partially visible chrome on its existing fade/blur sequence. Restore normal visibility after exit animations, with the existing generation fence protecting rapid re-entry. Preserve scroll/anchor geometry, a11y for visible chrome, motion tokens and limits. The old runtime fails the offscreen-paint guard at42 tasks; include120-task and rapid-reentry cases with/without Explore. Final fresh combined check passes ten suites without failures/flakes in71.3s (`.context/fresh-AVMk3j/receipt.json`). Evidence `.context/focus-offscreen/`. Installed confirmation remains open.

**November 7 CI driver follow-up:** distinguish native pre-click preparation from Focus motion, and the app’s legitimate anchor correction from failed scroll restoration. Repair the fixture input boundary and verify visible task restoration without changing tolerances/deadlines. CPU4 and deliberately broken-runtime controls are recorded in Changelog and `.context/explore-ci-repair/`. This changes no runtime or installed acceptance verdict.

**Report (November 6):** entering desktop Focus makes the logo/chrome appear to move rather than blur; exit does not show the same noticed effect. The owner clarified that a long list and a task toward the bottom make it worse, briefly showing TODAY; Explore can also be open.

**Two reproduced causes:** (1) Focus switches the sticky header to fixed positioning for scroll lock (BUG-098). Beside Explore, `width:100%` then resolves against the whole viewport. At1280px it gains419.33px and logo/navigation move209.67px in the first29ms. The same short-list control with Explore closed records zero drift. (2) On a42-task scrolled list without Explore, the header was already partially scrolled out (`top:-77.80px`, logo bottom:-5.80px). Focus forces `top:0`, moving it77.80px and bringing the logo back into view before dimming. The long-list before-control still fails after the width-only repair. Original traces/failures: `.context/focus-header-motion/before.log`, `before-closed.json`, `before-docked.json`, `scrolled-before.log`, `before-scrolled.json`.

**Local v3.5.1:** capture the header’s actual viewport top before pinning and clear that owned inline top on unlock. Keep its available Today width when Explore is docked. Preserve scroll lock, flow-space padding, task adjustment, blur/opacity sequence, timer and restored document scrolling. No background/lifecycle/sync change. Shorten stale shell comments without changing budgets.

**Haze follow-up (v3.5.3):** The owner still sees a haze over TODAY during entry. Exact shipped v3.5.2 reproduction shows full6px blur on the first frame while header opacity is0.80; the SVG reference filter cannot interpolate from `none`, so its declared delay does not create a blur transition. Preserve geometry, background, scroll lock and recede timing; use interpolable CSS blur for the header alone. A native-click regression freezes the real transitions at0/60/120/150/180ms and checks dimming before gradual blur. It fails the shipped runtime (no filter transition, bright immediate blur). Before trace/screenshots/assertion: `.context/focus-haze/`. Other surfaces retain their existing noise treatment. Final fresh Focus/visual/invariant check passes3 suites without failures/flakes in36.4s (`.context/fresh-SmNAtk/receipt.json`); the earlier Focus/design/smoke/invariant check passes4 in32.9s (`.context/fresh-1nHLZq/receipt.json`). Final runtime/test file fingerprints still match. Before-control fails on shipped v3.5.2; entry screenshots and real-frame traces confirm blur stays0px during dimming after the repair. Dev publication authorized; hosted and installed acceptance remain separate. The previous published movement fix remains awaiting user acceptance.

**Coverage gap and repair:** earlier tests checked settled pinning/dimming/filter and a static sidebar, not the transition or a genuinely scrolled long list. New native tests sample actual header/logo/navigation on every animation frame, anchored to click/Escape, across entry/exit. Include closed/sidebar widths736/1024/1440px and42-task scrolled cases with and without Explore. Entry geometry must remain within1px. On deep exit the document legitimately restores its nudged scroll position, so offscreen chrome may move farther offscreen but cannot reappear; verify the restored scroll and retain all raw frames. The intermediate strict all-y exit assertion is retained in `scrolled-after.log` as test development evidence, not a runtime regression claim.

**Verification:** final fresh combined check passes12 suites with zero failures/flakes in78.2s (`.context/fresh-1h4UhX/receipt.json`), including Focus, Explore, task actions, triage, accessibility, visual, smoke/SW/component/AI-handler, design and invariants/payload. Both42-task entrance traces keep header/logo/navigation geometry unchanged across34 sampled frames, with and without Explore; exit restores the nudged scroll without revealing offscreen chrome. Captured runtime/test input hashes still match the workspace after the check. Owning initial width-only check and `.context/fresh-mLgaAF/` predate the long-list repair and remain historical. Earlier controls and the legitimate deep-exit test correction are retained. Dev publication authorized November6; hosted and installed acceptance remain separate.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-150 — Fixed task bars ignore the Explore column

**Report (November 6):** deleting a task with the sidebar open leaves the undo/reason bar at the window centre rather than shifting with Today.

**Cause:** desktop docking re-centres body content and the task composer; fixed `#undoToast` and `#triageBar` live outside that flow and retain `left:50%` and viewport-wide caps. At601px, the actual delete control produces a toast centred at300.5px while Today’s centre is165.28px. Its right edge reaches499.91px beyond the sidebar’s330.56px left edge; Edit, Undo and two reason buttons are covered. Before-control and screenshot: `.context/explore-undo-alignment/before.log`, `before-601.png`.

**Why tests missed it:** sidebar coverage asserted logo/header/list/composer placement and screenshots without a removal toast. Separate task-action tests checked removal/toast visibility/restoration without an open sidebar. Existing containment checks scoped to Explore descendants could not inspect a body-level fixed control. The combined delete-with-sidebar interaction was omitted; the old passing tests did not prove this layout.

**Local v3.5.1:** centre both fixed task bars in the same remaining Today column and bound their width to it; wrap the undo main row when narrow. Preserve existing positions at600px and below and with Explore closed. Left/width changes use existing motion tokens and reduced-motion handling. No delete, undo, reason, triage countdown, sync or persistence behavior changes. Extend the actual Explore test with native delete/reasons/keyboard Undo at601/736/1024/1440px, hit-testing every control, draft/sidebar preservation, screenshots and the real evening Review callout. The original undo assertion fails on the published layout. Closed-sidebar task-action coverage also asserts viewport centring.

**Verification:** final fresh combined check passes11 suites with zero failures/flakes in52.3s (`.context/fresh-e52gcO/receipt.json`): invariants/payload, Explore, task actions, triage, accessibility, design, smoke, service worker, visual, component and AI-handler checks. Native delete/reasons/keyboard Undo and evening Review alignment pass at601/736/1024/1440px. Earlier combined receipt `.context/fresh-6z69s3/` retains ten passing suites and a payload failure389 bytes over the existing raw limit; shortening480 bytes of outdated/redundant Explore-shell comments repairs it without changing budgets or behavior. Final payload1205.9KiB decoded /341.1KiB Brotli /38 eager scripts passes. Before/after601px captures and the failed original assertion remain under `.context/explore-undo-alignment/`. Dev publication authorized November6; hosted and installed acceptance remain separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-149 — Earlier suggestion error survives page navigation

**Report (November 6):** The owner opened **Something to try** and “The suggestion could not be completed. Try again.” was already present. It was not a newly observed request timeout. Personal journal/credentials were not inspected.

**Reproduction:** a fictional real-component failure followed by Back and reopening the step page retains the old error despite no new request. The before-control fails the empty-status assertion in `.context/explore-suggestion-repair/stale-status-before.log`. Full Explore reopening already clears the page-held message; navigation inside the same open session did not.

**Local v3.5.1:** clear a terminal suggestion status on entering the step view, preserving an active request’s thinking state. Navigation makes no request/retry or journal write. Also distinguish fresh cutoff, timeout, changed support, missing bounds, unreadable/invalid output, credential or rate-limit failures beside the existing action. Both providers’ token-cap metadata gets an Explore-only incomplete-response code without partial prose; the actual-handler before-control returned200 for that capped result (`.context/explore-suggestion-repair/before.log`). This is a separate confirmed error-handling gap, not proof that the original attempt hit its cap. One explicit request,25-second deadline, output ceiling, existing prompt, strict validation and acknowledgements remain. A proposed brevity change was withdrawn after the owner clarified that the error was already there on opening. No provider/routing/model/thinking, collection/schema or writing-policy change.

**Verification:** final fresh check passes seven suites with zero failures/flakes in22.5s (`.context/fresh-FiMufF/receipt.json`): invariants, native Explore, both-provider handler unit, design lint, smoke, service worker and component contracts. Actual-component assertions reproduce the old status on Back/reopen, then prove clearing with no request/write, retained thinking during a held request, all reason-specific failure cases and late-body rejection. Earlier seven-suite receipts (`.context/fresh-TUoPJn/`, `.context/fresh-1fxsxZ/`) precede the navigation fix and remain historical. Live writing and the older failed attempt’s cause remain unverified. Dev publication authorized November6; hosted and installed acceptance remain separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-148 — Timed-out child reported as passing

**Evidence (November 6):** `.context/fresh-F9H2cj/` reports ten passes, but its Exploration attempt records `timedOut:true` / exit0 after the runner deadline. This receipt is not accepted as a clean pass. The child handled the deadline signal and returned0; the runner checked only exit status.

**Local repair:** require zero exit, no spawn error and no signal for a passing attempt. Add a real child that handles SIGTERM by exiting0; it must still fail. Retain deadlines and retry/flake policy. Separately pin the Explore fixture to an advancing fictional morning for its morning-only nudge assertions and close fixture connections explicitly. No production deadline or nudge/sync behavior is changed by this test repair. Before/after actual-child control passes; the original exit-only control reports a false green, the repaired runner fails it even with exit0. Final fresh check passes13 suites with zero failures/flakes/timeouts in37.9s and unchanged inputs (`.context/fresh-eifc2b/receipt.json`). This is local verification, not deployed acceptance.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-147 — Persistent desktop Explore and responsive chat

**Report (the owner, November 6):** the sidebar should push the logo, navigation and tasks aside, stay open until its header close control is used, and follow pointer location for dimming and the active input. Chat thinking lacks animation, sent messages render late, and repeated Sources/correction links crowd the conversation.

**Repair:** dock above600px, reserve space for the complete Today column, keep both desktop panes usable, and dim only the inactive pane without intercepting clicks. Pointer and keyboard focus select the visible/reachable composer; drafts remain separate. Header close is the sidebar dismissal; Escape only returns from secondary views. Move Chat/Living note/Earlier/Sources into header navigation and retain immutable wording changes in the note. Render submitted observations immediately while Dropbox confirms; request AI only after confirmation. Inline dots use token-timed WAAPI and respect reduced motion. Release waiting uses one logged watcher, without repeated status checks.

**Verification:** Five fresh first-attempt checks pass after scoping the composer fade to Explore: invariants, Exploration, Focus, design lint and visual regression (39.7s, zero flakes/failures). About and nudge-feedback passed in the preceding owning run. Final captures retain736/1024/1440px docking, complete header containment and both active panes. Evidence: `.context/explore-dock/local-verified/`; the original Focus regression and development failures remain retained. Hosted full proof is still required; no installed/live-account acceptance is claimed.

**Linux release follow-up:** Full Linux run42175964210 retained61 passing suites and failed Exploration twice before desktop Focus opened; performance correctly did not run. Native Linux headless hover was false, unlike the local browser. Reuse the established Focus fixture contract by explicitly pinning mouse hardware in JS and mapping only CSS hardware predicates, preserving selectors/declarations, native width/motion and all deadlines. Assert that desktop Focus is actually installed. A deliberately touch-only control rejects that assertion; it cannot silently skip Focus coverage. Runtime code and budgets are unchanged; the repaired exact commit needs new full hosted proof.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-146 — Linked Explore tasks crowd the daily task row

**Report (the owner, November 6):** inline Explore buttons conflict with the existing task-row pattern; layout appears broken on desktop and mobile.

**Cause and coverage gap:** entry coordination appends a Memory-style button after the native task controls when a saved conversation references the task or an experiment creates it. The six canonical screenshot scenes do not load that saved conversation; Explore's containment checks inspect the Explore surface, not the daily rows after closing it.

**Follow-up (the owner):** the permanent “explore this →” below the nudge and task-level CTA in desktop focus also feel scattered or break layout. Keep daily-reading exploration beside the revealed feedback actions in the nudge and About instead.

**Local repair:** remove row-button injection and the permanent below-nudge CTA; add a separate non-voting contextual Explore action beside the daily reading’s existing feedback in both places. Opening snapshots the exact clicked AI wording as optional, initially unselected context, without a vote, model request or journal write. Desktop focus keeps its native controls.

**Original task-row repair:** remove row-button injection; retain the normal list/Memory entrances and task references/experiments within Explore. Add actual-component coverage that creates a saved conversation and linked experiment, closes Explore, rerenders tasks at390/320/1024px, and checks native controls and containment. The original published implementation fails the new assertion with an unexpected `explore` action; receipts and fictional images are in `.context/task-row-explore/`. Verification: the published implementation fails the new row-control assertion. The isolated repair passes invariants, design lint, six-scene visual regression and Exploration (four first-attempt passes, zero flakes/failures,17.4s). The combined local candidate also passes those four checks in17.4s (`.context/fresh-80HWJv/receipt.json`). Phone/desktop fictional captures were inspected. No live personal journal is read or changed. Publication and any further layout reports remain separate.

**Final contextual-entry verification:** fresh receipt `.context/fresh-lP3saa/receipt.json` passes seven owning checks in44.0s with zero flakes/failures (invariants, Exploration, About, nudge feedback, Focus, design lint and visual regression). Actual-component coverage checks linked tasks in desktop Focus, no permanent below-nudge CTA, both reading-to-Explore handoffs, unselected exact AI wording, unchanged votes/model requests/journal entry count, stale-reading refusal and320/390/1024px action containment. Reading payload metadata uses its own attribute rather than the rendered-reading marker. Captures are retained under `ci-test-results/task-row-explore` so hosted artifacts and fresh-check receipts keep them. Source/app changes remain local and uncommitted.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-144 — Exploration opening and control friction

**Report (November 4):** desktop Explore opens/content appears laggily; Start has no visible hover; question heading feels oversized; setup explanation, retry, Document tools and task-copy picker are unclear/redundant.

**Follow-up (the owner):** remove the unsupported list arrow and count-sized topic, restore daily capture in both Memory/Explore, and correct prose/navigation type roles. The owner approved the clarity study and explicitly requested production integration. Local v3.3.0 replaces the mixed Notes/source/admin view with focused pages and experience-first Send; Memory prepares code/styles ahead of use, increases prose/action sizing and removes routine repeated row labels. Claude reviewed both actual components and rendered before/after captures. Intentional entrance/capture changes refresh the six visual references without raising tolerances; the Memory scene waits for the actual lazy view and fonts.

**Local v3.3.0:** show the standard panel shell before lazy imports, keep cancellation/current-open fences, skip unrelated Memory rendering/preview and wait for CSS before replacing loading content. Loaded content fades and its height settles through shared motion tokens, with reduced-motion bypass. Use text-md for the question, token hover/focus for Start, Enter submission/Shift+Enter newline with IME/repeat guards and a small accessible send control. Preserve focus with readonly while waiting. Replace setup boilerplate with compact source scope; remove duplicate task-copy picker and generic tools while retaining old records and contextual recovery/export/clear. Retry is only shown for a failed/interrupted saved observation. Tests cover held imports/styles/downloads, cancellation, one canonical read, focus and keyboard, source safety and 320/390/736/1024px axe/containment. Local verification:46 affected checks passed with zero failures/flakes; the subsequent recovery changes pass nine final checks, including actual-component accessibility/visual and held stylesheet/write failure paths. Input fingerprints stay unchanged. Latest clarity follow-up:61 other full-run suites pass; the reflection feedback helper clicked beneath the restored task bar. A causal hit-test shows the task bar at the vote centre. Scrolling/hit-testing before the same vote preserves all feedback/privacy assertions; the suite and invariants pass separately. All five performance runs pass unchanged budgets. Original full failure and receipts stay in `.context/exploration-clarity/`. The current v3.3.0 full run has61 passes and one nudge browser-startup flake before navigation (diagnostic retry passes); it is not a green release gate. A final exact-native-title/first-save-export patch passes all six targeted checks, zero flakes/failures. Both frozen receipts are retained in `.context/memory-clarity/`; all five final performance runs pass unchanged limits at1197.6KiB decoded /339.2KiB Brotli /38 scripts. Installed smoothness remains a user verdict. The owner authorized dev/master publication November 5; exact-commit hosted release proof remains required.

**Verified (2026-11-19):** The owner confirmed on the installed app.

---

## BUG-143 — Exploration rejects the proxy's structured result

**Report (November 4):** Suggest something produced no suggestion. The unchanged ai-assist handler parses valid model JSON and returns it at top level; Exploration attempted to parse only content/message. A before-control with a fictional direct response times out waiting for a reading, preserving the failure in `.context/exploration-polish/direct-response-before.log`. This defect affects ordinary replies as well.

**Local v3.3.0:** validate both direct objects and wrapped JSON text. Preserve evidence-ID, source, epoch, revision and account fences. Requested suggestions must include all six bounds before any replacement reading is committed; pending, empty and failure states appear beside the action, and successful suggestions persist on resumption. The real handler runs against a fictional upstream response in an isolated VM; actual-component fixtures exercise both shapes and empty/failure/delayed results. No live provider request or personal record is used. Local verification:46 affected checks passed without failures/flakes, followed by nine final recovery checks, including real-handler direct JSON, wrapped JSON, empty/failure/pending suggestion states and retry after unconfirmed reading persistence. Input fingerprints remain unchanged. Live writing/usefulness and publication remain separate.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-142 — Mobile visual sampler overlaps the input fade

**Release blocker:** full Linux [41828799949](https://github.com/fixingman/TODAY/actions/runs/41828799949) at97fe749c passed61 suites but failed `visual-test` on both attempts: header14.67/page14.26. The v3.2.1 selected dev check had passed; it did not supply full promotion proof. Performance was skipped after the functional failure; master remains unchanged.

The point `lastRow.bottom +24` can enter the fixed add-bar fade after text wrapping. Pinned Chrome152 measurements place it at592.4px inside the589–599px fade. v3.2.2 samples beside a row wholly between header/footer fades and fails explicitly if no such row exists. Tolerance0.25, screenshot threshold/limit and all baselines remain unchanged; no product styling is changed. Two pinned-browser mobile captures pass at329.6px. A counterfactual restores the original BUG-113 noise CSS and is still rejected14.67 vs15.80. Original failure/control receipts: `.context/exploration-layout-restored/`. All five affected local suites pass with unchanged input fingerprints: invariants, design lint, smoke, six-scene/repeat visual and real service-worker checks. The owner authorized the repair as part of master promotion. Hosted exact-candidate release verification is required before master promotion.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-141 — Legacy feeling-feedback withdrawal fails CI

**v3.0.8 dev publication (authorized November 3):** dev runs [41514801226](https://github.com/fixingman/TODAY/actions/runs/41514801226), [41517387062](https://github.com/fixingman/TODAY/actions/runs/41517387062) and [41519328533](https://github.com/fixingman/TODAY/actions/runs/41519328533) repeatedly fail `feedback-policy-unit-test.mjs:48`. v3.0.5 retained voted records on every evidence change; v3.0.7 distinguished feeling edits only for records carrying new fingerprints. Older records still bypassed the original edit/withdrawal fence. Latest hosted run: 60 passed, zero flaky, one failed. Its final memory-check error follows skipped steps after that functional failure.

Retain votes after recent evidence changes only when valid stored/current feeling fingerprints prove an outcome-only edit. Feeling edits, deletion and missing legacy/partial fingerprints invalidate the reading; source-readiness deferral, consent/clear fences and natural expiry stay intact. Original local failure: `.context/feedback-ci-fix/before-unit.log`. Policy regressions cover both record formats, outcome-only retention, feeling edits/deletion, missing metadata, startup deferral and expired-record convergence. A separate local reflection-fixture flake sampled before the request/result after a fixed 50ms; result assertions now await rendered acceptance/rejection within the existing 3s fixture bound. Initial logs and retry remain under `.context/feedback-ci-fix/initial-targeted/`. The frozen full local gate then reports 60 passes, zero flakes and one Focus fixture failure (`.context/feedback-ci-fix/full-gate/`). Its 25-minute synthetic jump crossed local midnight, so the subsequent partial session correctly reset the daily minute counter. A fixed 23:50 control reproduces the same one-minute-versus-26 result; that same-day sync test now starts at fixed noon, with existing midnight history coverage retained in `day-lifecycle-test`. Control: `.context/feedback-ci-fix/focus-midnight-control-seeded.log`. The earlier targeted run was invalidated by version metadata edits and is not accepted as final proof. The focused follow-up passes Focus but exposes a day-lifecycle flake: a triage reveal animation frame queued before incoming dismissal can run after a newer hide. A generation/state guard in `checkTriageBar` prevents that stale reveal. A controlled queued-frame test fails before and passes after (`.context/feedback-ci-fix/triage-frame-before.log`); all six affected invariant/smoke/Dropbox/triage/day-lifecycle checks pass with zero retries (`.context/feedback-ci-fix/triage-targeted/`). Final combined local validation (November 3): all 61 suites passed on the first attempt, zero failures/flakes, 422.4s, with runtime/test/policy fingerprints unchanged (Node24.14.0 / macOS arm64 / Chrome156.0.8078.79). Payload passes at1205.2KiB decoded /341.2KiB Brotli /38 scripts; syntax, memory inventory and whitespace pass. Final receipt: `.context/feedback-ci-fix/final-validation/summary.json`. This is local functional evidence; hosted exact-commit and five-run performance confirmation remain pending. Dev publication authorized November 3; hosted confirmation pending.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

## BUG-140 — Strip reason chips clipped on phones

**Status: ✅ v2.106.11 — verified.** Hosted CI green on dev (41229774117) and master (41230671193); the owner confirmed on phone, October 31.

**Cause:** v2.106.7 replaced `display` toggling on `#dayNudgeReact` with a `max-height: 0 → 80px` fade. After "not really" the row holds landed / not really / wording plus four reason chips; measured content is 128px at 320/375/390px and 92px at 430px, so the bottom chips (and the wording panel, which opens in the same row) were clipped by `overflow: hidden`. Found when hosted CI on v2.106.7–.10 failed `pool-wording-test` at 51/53; bisected to `d92c2c28`.

**Fix:** `0fr → 1fr` grid reveal on a body wrapper, so the row opens to its content height with the same `--dur-fast` fade; collapsed controls are `visibility: hidden`. Measured unclipped at all four widths; `pool-wording-test` passes 53/53 without test changes.

---

## BUG-139 — A completed-task word hides the accepted daily reading

**Report (the owner, October 30):** a daily reading arrived after midnight, was voted on, then disappeared from About on all devices. Strip dismissal after voting is understood and is not this report. A subsequent task completion is a possible explanation; the exact historical task/reading relationship has not been inspected or established. No private reading, vote ledger or task was copied into the repository.

**Confirmed defect:** `_dayLineNamesDoneTask()` accepted any eligible shared word as proof that an accepted reading referred to a completed task. An unrelated completed task “Buy a library card” therefore hid a fictional reading about choosing a library book. Synced completions/recent-completion records apply the same inference on other devices. Voting in About itself does not dismiss the reading. The real-startup desktop before-control fails `complete-overlap: accepted reading remains in About`; original log: `.context/nudge-retention-fix/before.log`.

**Fix (v2.106.2 dev candidate):** both existing homes use the dated accepted cache without word-based completion retirement. Until a verified task relationship exists, local/synced completions cannot hide, replace or regenerate an accepted sentence; its existing feedback remains available. Writer selection, context, prompts, requests and model response format are unchanged; no forced task wording, model-reported task IDs, added metadata, new AI call, sync field or schema. Strip voting/dismissal/noon, actual day rollover, current-date sync adoption and explicit clear/data-loss boundaries retain their existing meaning. Completion still affects future generation's current task evidence. Future retirement needs an unchanged task/source identity plus evidence completion invalidates that reading; uncertain associations preserve it.

**Verification:** the original-code shared-word failure is retained. Updated regressions cover a single shared word, a literal task mention without a verified link, unrelated completion, local/synced completion, About vote survival, no replacement request, accepted cache at noon and next local day. Eight affected suites (`nudge-delivery`, `nudge`, `nudge-feedback`, `dropbox`, `about`, component contract, smoke and day lifecycle) plus design lint and CI invariants pass on Node24.14.0 / Chrome152.0.7977.75. The delivery suite covers56 desktop/touch cases; runtime/test/workflow inputs remain unchanged throughout. Current writer bytes match the original. Two intermediate new-test input failures are retained separately: the fixture clicked a closed/moving feedback row; a focused hit-test control shows the moving button centre hit a DIV, then the same real click after its existing animation settles records the vote. Production timing/deadlines were not changed. Full receipts and logs: `.context/nudge-retention-fix/verification.json`, `checks/`, `before.log` and `feedback-input-control.mjs`. This is targeted local verification, not full release approval; the dev candidate still requires hosted proof and installed pickup. General midnight delivery/real-use writing acceptance stays separate under BUG-118 and Backlog #15A.

---

**Verified (2026-11-14):** The owning regression described above (which fails on the original code) passes in the [hosted Linux gate 43026453419](https://github.com/fixingman/TODAY/actions/runs/43026453419) on `daadf199` (66/66 suites, zero flakes). Separately tracked acceptance noted in this record (installed paint, live accounts, AI usefulness) stays with its own bug or Backlog item.

---

---

## BUG-138 — Hosting appends Real User Monitoring

**Status: ✅ Verified October 30, 2026.** The owner reported disabling Real User Monitoring in Netlify. Fresh no-cache requests at 11:54 UTC returned HTTP 200 for `/` and `/index.html` on both production and dev, with neither `netlify-rum-container` nor the injected `/.netlify/scripts/rum` script present. All four response bodies match committed HTML exactly: production v2.106.1 (`946dc046`), dev v2.106.0 (`2b5f229c`). Content-free receipt: `.context/bug138-verification/deployed.json`.

**Resolution:** hosting-setting change; no application-code, CSP, provider or CI workflow change. Keep RUM disabled under Rule 32. This closes the confirmed injection defect; it makes no retrospective claim about what data reached Netlify or why/when the setting was enabled. The separate BUG-135 performance investigation remains open; no post-removal performance recovery is claimed.

**Confirmed October 28:** fresh public dev and production v2.103.4 HTML responses append a netlify-rum-container script after the repository HTML. Removing only that identified append produces the exact committed HTML; deployed sound.js and sw.js match byte for byte. No personal account, task content or diagnostic metric history was read. This establishes SDK injection, not what data successfully reached a collector; CSP may constrain its requests.

**Historical required action:** disable Real User Monitoring in Netlify’s today-here project, then verify the script is absent on both origins. Rule 32 excludes analytics SDKs even when anonymous. The [official Netlify instructions](https://docs.netlify.com/manage/monitoring/real-user-monitoring/#disable-real-user-monitoring) warn that disabling removes the RUM dashboard/metrics. The browser connector failed during setup and no Netlify credential/CLI configuration is available here; the owner has been asked to change the setting. Do not broaden CSP, normalize the injected SDK into an accepted source baseline, or claim this is fixed before deployed verification.

---
## BUG-137 — Clean CI fixture failures

**Status: ✅ v2.106.4 — verified.** [Dev 41194963071](https://github.com/fixingman/TODAY/actions/runs/41194963071) on `d2f8a22d` passed the full hosted Linux gate: 61 suites, zero failures and zero flakes.

**Root causes (October 31):** both failures are timing-dependent, not timezone-dependent: the same SHA passes and fails at different wall-clock moments. (1) `reflections-test`: each case replaces `window.fetch` and keeps the last body. The startup morning reading ("You are the quiet companion…") normally fires ~75ms after load, before the stub. On a slow runner it lands after, overwrites the reflection request (CI signature `resultShown:true`, `aggregateOnly:false`, `insightPrompt:false`) or counts against `noAIRequest` (the v2.106.3 `dominant feeling → silence` failure). An injected late request reproduces the exact signature on the old fixture. Fix: `openPage` routes only reflection requests to test stubs. (2) `pool-wording-test` (`sunday incoming-clear` / `wording-revision` / `memory-clear`): a runtime defect. Every Sunday About render without a cache started a new request. On a slow runner the panel rendered twice; the duplicate got an unheld response and cached before the change, so the late-body fence was never reached. Fix: `about.js` reuses the in-flight request for the same source key. A source change still starts a new fenced request. At 4× CPU throttle the old code fails 3/3 and the fix passes 3/3 (52 groups). A new group counts 3 requests for three renders on old code and 1 with the fix.

**Failed verification (October 30):** [master41042013402](https://github.com/fixingman/TODAY/actions/runs/41042013402) on `946dc046` ends with 59 passing suites, one flaky and one failed. `pool-wording-test` fails `sunday incoming-clear` on its first attempt and passes only the diagnostic retry; it correctly fails the gate. `reflections-test` fails “configured AI + 16 reflections → reflection shown” on both attempts. The earlier Calendar/enrichment/Focus fixture failures no longer fail this run, but these two current failures are unresolved. No fixture/runtime/environment cause is assumed. Failure log retained in `.context/independent-bug-review/master-failures.log`; no passing reroll replaces it. BUG-137 therefore still awaits an accepted verification pass; CI-efficiency implementation remains complete.

**Current verification (October 30):** v2.106.0 full hosted dev run40962438500 passed all 61 suites with zero failures/flakes and all five performance runs. The original Calendar/enrichment/Focus CI failures and causal controls below are historical evidence; that earlier hosted confirmation is complete. The later pool/reflection failures above remain unresolved. Physical-device acceptance is not needed to diagnose this hosted regression gate.

**Phase-2 local follow-up:** Calendar/Gmail-feedback/Sound static servers decode encoded font paths; layout checks require all six shipped font faces. Node-seeded About/day/habit/nudge date keys share a fictional browser origin while elapsed deadlines advance. Pinned-browser and clean-checkout verification are separate from hosted Linux and installed acceptance; retain historical failures.

**Input-model repair (v2.103.5):** both v2.103.4 hosted runs (40661801217 / 40661801762) still pass 52 suites and fail Focus. Diagnostics reveal 13.333px Arial and wrapping: JS forces desktop while native CSS has no-hover capability, so text length is not the cause. Test-only CSSOM hardware predicates now match the JS fixture; selectors, declarations and width/motion predicates are preserved and checked. The 320px feedback case deliberately uses native no-hover hardware; inconsistent input fails locally before, all 29 groups pass after. Resizing retains native device settings. Production CSS/input guards and all deadlines/assertions remain unchanged. The frozen v2.103.5 candidate passes all 53 functional suites with zero flaky/failed results and all five performance runs with unchanged limits; payload passes at 1201.1 KiB decoded / 340.9 KiB Brotli / 38 eager scripts. All 149 runtime/test fingerprints stay unchanged across the gates. Original failures and no-hover before/after controls remain retained. Exact-commit hosted confirmation and installed acceptance are separate.

**Hosted follow-up (v2.103.4):** both v2.103.2 runs (40612299853 / 40612299919) pass 52 suites and fail the same resize-to-scroll fixture. The original 243.7px answer fits the 284px answer area on Linux; stationary text is correct. A longer 14-word fixture now checks desktop fit/no motion before retaining the narrow-scroll, widening, exact-reply/rating and native-overflow-reporting assertions. No runtime, deadline, retry or budget changes. A proportional-font control passes the revised fixture; it alone did not reproduce the hosted geometry with the original sentence. The actual hosted failure is retained as the negative evidence. The revised isolated gate passes 53 suites with zero flaky/failed results. All five v2.103.4 performance runs pass unchanged budgets: worst cold blocking 67 ms / 200 ms, cold FCP 6712 ms / 7000 ms, warm FCP 124 ms / 500 ms and Focus 38 ms / 300 ms. Payload is 1201.1 KiB decoded / 341.0 KiB Brotli with 38 eager scripts. Hosted results are checked against the exact published commit, separately from installed acceptance.

**Focus ledger isolation:** the second full gate also reports52 passes/one flake/zero failures, with a habit Ask timing out while waiting for exactly one new request. Its mock held every ai-assist surface, so an unrelated writer could increment the same ledger. An injected overlapping background writer reproduces the exact three-second timeout. Restricting the mock to the explicit Focus rubric passes that control and the complete Focus suite, forwards the unrelated request normally and keeps the original deadline. Timeout diagnostics now expose bounded request counts and owner/UI/configuration flags, never credentials or prior private text. The original failed gate and negative control remain retained.

**Additional local gate evidence:** initial candidate gate reports 52 passed/one flaky/zero failed. The triage-close case samples 450 ms after Escape without waiting for collapse completion. A controlled 250 ms delay to its existing 300 ms collapse timer reproduces the identical barBack=false result. The fixture now waits for the actual overlay-hidden completion using the existing state-wait bound, then checks bar restoration and unchanged morph assertions. This does not change triage runtime, motion durations or performance budgets. Original52/1 gate plus deterministic before/after controls are retained.

**Confirmed run:** dev 40605616074 / commit 9f012a5e reports 50 passed, zero flaky, three failed. Enrichment tries to write a screenshot below a directory absent from a fresh checkout. Calendar builds an event ten minutes from wall-clock now, which falls outside today near midnight; its expected one-event context then never arrives. Focus waits for a button narrower than 250px although a valid resized answer can be wider on another platform. The source/user-input contracts are unchanged. Original logs: .context/15g-reliability/dev-ci-failure.log.

**Local repair (v2.103.2):** create the artifact directory before screenshot; freeze the integration fixture at UTC noon and build its token/event dates from that clock; compare Focus width with the actual desktop width while retaining scrolling/reply/rating assertions and deadlines. Final local verification: 53 functional suites passed with zero flaky/failed results; all five performance runs pass unchanged budgets (worst cold blocking59ms/200, coldFCP6748ms/7000, warmFCP124ms/500, focus35.9ms/300; medianfocus33ms). Payload1201.1KiB decoded/341.0KiB Brotli/38scripts. The About-history-only copy correction has identical version/executable behavior and passes subsequent syntax/smoke/design/payload checks. Original failures and causal negative controls are retained. Published as a2357665; both v2.103.2 hosted runs passed 52 suites and exposed the overflow-fixture assumption followed up in v2.103.4. No timeout or budget raised.

---

## BUG-136 — Dev app-shell precache lists an unpublished helper

**Verified independently October 30, 2026, under the owner’s request for checks that do not require his device.** Eight targeted suites pass (seven in the bounded runner plus the assistant integration suite), zero failures/flakes; no full-release approval is inferred. Node24.14.0 / Chrome152.0.7977.75. Runtime/test/workflow inputs match published `946dc046` and remained unchanged during the run. The assistant integration runs from an isolated checkout of that exact commit. Evidence: `.context/independent-bug-review/verification.json`, `targeted-results/summary.json`, `assistant-test.log`, `deployed-offline.json` and `published-assets.json`. Existing causal before-fix failures below are retained.

**Verification scope:** Fresh anonymous browser contexts on both deployed origins return HTTP 200 for the previously missing helper, cache all 72 declared shell resources plus the fallback, then reload the app/add field and import the helper offline. `service-worker-test` passes install/update/offline coverage, including failed/missing-resource update rejection that preserves the old worker/cache. This verifies the reported precache defect without access to the owner’s installed PWA.

**Historical implementation and release record:** earlier local/pending statements below are snapshots superseded by this verification.

**Automated deployed verification (October 28):** fresh anonymous browser contexts on both dev and production return 200 for the actual helper; all 69 declared shell resources plus branded fallback are cached. Offline reload shows the app/add field and imports the actual helper. No personal account, tasks or installed device was accessed. Deployed v2.103.0 repairs the missing file; accepted real-device verification remains separate. Local v2.103.2 additionally rejects incomplete updates and removes their partial caches, preserving the old worker/cache for both missing-file and network failures. Those new regression cases fail before and pass after; healthy update and offline/fallback paths pass.

**Discovery (October 28):** origin/dev 5d97baa1 includes /assets/enrichment-feedback.js in sw.js, but that commit does not contain the file. Direct dev fetch returned HTTP 404. The parallel metadata push included a prepared entry before the enrichment runtime was committed.

**Impact:** cache.addAll rejects the missing resource. Its install handler catches the error, so installation can complete without the full app-shell cache; this is an offline-precache defect, not proof that update installation stops.

**Fix (v2.103.0):** include the actual lazy helper already named in the shell. The real service-worker suite confirms all shell resources cache and the actual helper imports offline; full 53-suite gate passes. The owner requested dev/master publication October 28; deployed/offline acceptance remains pending. Performance failure is separately BUG-135.

---

## BUG-135 — Startup performance exceeds release budgets

**Verified — November 22, 2026:** The owner confirms the installed PWA startup is working fine after being asked to verify closing and reopening it. Combined with the passing live deployed measurements below, this satisfies the remaining BUG-135 acceptance condition. The installed build version and origin were not separately inspected; this records the owner’s confirmation, not another instrumented measurement. Historical failures remain preserved.

**November 22 verification update:** live dev v3.13.0 / `ae401c67d9bc33ee70291d636242b0e0371034fa` passes every unchanged budget in a fresh five-run Mac measurement and in [scheduled Ubuntu run45023287185](https://github.com/fixingman/TODAY/actions/runs/45023287185). The workflow checkout log confirms that exact SHA; both reports use Node24.14.0 / Chrome for Testing152.0.7977.75, CPU1×, 1.6Mbps down /750Kbps up and150ms latency. Hosted worst values: cold TTFB227.4ms/1000ms, cold TBT0ms/200ms, warm FCP/LCP92ms/500ms and warm interactive65.5ms/500ms. Fresh Mac worst values: cold TTFB466.7ms, cold TBT124ms, warm FCP/LCP108ms and warm interactive80.2ms. All five warm visits on each runner were SW-controlled with a complete active shell. Live HTML and SW bytes match the checkout. Original failed measurements below remain retained; no runtime, hosting, cache or budget changes were made. The new Mac run is a separate environment comparison, not substituted hosted proof. Manual workflow dispatch was denied403; the hosted evidence is the independently scheduled run. Raw reports, original delivery phases, logs and verification receipt are preserved in `.context/deployed-startup-evidence-20261122/`. **The deployed measurement gap is closed.**

**November 10 status:** the [current hosted release receipt](../../docs/ci-release-evidence.md#recorded-full-release-proof) verifies the published startup/icon fix and its unchanged local-source performance gate. This does not establish recovery of the separate live Netlify first-byte failure or installed startup; retain the measurements and follow-ups below.

**Cold delivery investigation, November9 (engineering, v3.8.11 unchanged):** retain the live post-release1.708s first-byte failure in `.context/release-nov9/publishing/.context/deployed-performance.json`. Its original navigation phases show15.7ms DNS,108.1ms connection establishment and1582.5ms from request start to first byte, with no service worker. Eight additional bounded browser delivery samples with page JavaScript disabled measure382–667ms and report Netlify cache misses/stale refreshes; these do not replace the failure or prove its exact server-side cause. Direct HTTP comparison confirms deployed HTML is byte-identical to the candidate, a cache hit around110ms, and normal static misses despite browser-facing no-store headers; do not infer a cache-header defect. The benchmark now captures allowlisted original-response Cache-Status, request ID, server timing and numeric CDP phases for each cold/warm visit. A deliberately1100ms delayed HTML response still breaches the unchanged1000ms limit. Browser/connector access to Netlify request logs is unavailable; precise attribution inside its delivery path remains open. No runtime/header/hosting/threshold change or fix claim. Evidence: `.context/cold-start-nov9/`.

**Local v3.8.11 repair, November9:** The owner authorised an optimised runtime repair after reviewing the failed deployed run. Declared public shell files now come from the complete active version cache; HTML/index aliases do not wait for a network response. Known misses use network without rewriting that installed version, and private/API/unknown resources stay uncached. Complete updates retain normal last-window activation; fresh tabs and manual refresh keep the active version until then. A real network-first worker control stalls on a held origin with a complete cache; the repaired worker loads native warm navigation/runtime with every public origin response held. Offline, partial install, API/POST and complete-update controls pass. Warm benchmark preparation explicitly requires a complete active shell and records preparation separately; original navigation phases are retained. Final verification is recorded once in `.context/ci-followup-nov9/implementation.json`. The cache repair is published; the original deployed failure and BUG-135 stay open pending a successful deployed run and installed verification of the repaired candidate.

**November 9 deployed follow-up:** [42621095874](https://github.com/fixingman/TODAY/actions/runs/42621095874) on dev build v3.8.10 / `31ddcabf` fails unchanged warm FCP/LCP500ms and interactive500ms ceilings: FCP/LCP236/284/248/532/284ms; interactive222.6/264.3/224.6/520/265.5ms. All five warm runs are SW-controlled, with no recorded cold/warm long tasks or blocking. The fourth navigation TTFB is340.2ms versus37.1–51.3ms in the other four; this points to pre-response navigation/SW/network delay but does not establish its cause. Exact-commit local-source release [42614802326](https://github.com/fixingman/TODAY/actions/runs/42614802326) passes64 suites first try and all five benchmarks; warm FCP worst272ms under its4×CPU profile. Deployed check uses1×CPU, so these are distinct measurements. Preserve original JSON/logs and separately labelled diagnostic replay under `.context/ci-followup-nov9/`; no rerun, threshold, cache strategy or runtime change. BUG-135 remains open.

**Release status (October 30):** v2.106.0 (`2b5f229c`) is published to dev/master. [Dev40962438500](https://github.com/fixingman/TODAY/actions/runs/40962438500) passed the exact-SHA full Linux gate: 61 suites, zero failures/flakes and all five performance runs. [Master40964846722](https://github.com/fixingman/TODAY/actions/runs/40964846722) verified reuse and passed in 15 seconds. Hosted release assurance is accepted; the retained local/deployed failures below and deployed/installed recovery remain open. CI efficiency completion does not close BUG-135.

**Configured comparison (same frozen source):** Node24.14.0 / Chrome for Testing152.0.7977.75 also fails its five-run gate: cold blocking511ms/200ms, FCP7148ms/7000ms, interactive7155.5ms/7000ms and warm FCP/LCP1348ms/500ms. Original attribution includes284.7ms in sound.js and other frame/layout work; it does not justify assigning every miss to audio. A post-run machine snapshot shows load averages20.03/13.80/9.36; this does not causally clear the benchmark. Neither browser/process settings nor limits were changed. Both failed measurements remain retained. The later accepted hosted proof and master reuse are recorded above; deployed/installed recovery is still unverified.

**v2.106.0 publication, original local run:** all 61 integrated functional checks pass on Node24.14.0 / machine Chrome156.0.8078.49. The retained five-run benchmark fails cold TBT381ms/200ms (381/27/20/0/11), cold FCP7044ms/7000ms and cold interactive7007.3ms/7000ms. Original-run attribution records416.1ms in unchanged sound.js, within a419ms long task. CI locks Chrome for Testing152.0.7977.75; the separately labelled configured-browser comparison above is retained without replacing this failure or claiming a new audio fix. Evidence: .context/15gd/publication/performance-failed.json.

**v2.106.0 dev continuation:** retained original deployed run 40861300900 records 397 ms cold blocking: sound.js accounts for a 200 ms long task and the main inline script 297 ms. The startup composition now yields between ordered owners, seals interaction until readiness, and preserves late load/DOMContentLoaded hooks and initial Dropbox ordering. A controlled coalesced-before / yielded-after browser check retains the same 200 ms limit; it establishes the grouping mechanism, not deployed recovery. Native audio initialization and all budgets remain unchanged. Final local gate evidence is recorded with the release; deployed/installed confirmation is still required.

**v2.105.1 CI integration, October28:** the original five-run local benchmark on Chrome152/Node20 fails cold TBT at244ms/200ms (runs244/0/0/0/0). Original-run attribution records225.5ms in unchanged sound.js and116.5ms in the page script. All58 functional suites passed on Node24 with zero failures/flakes. The benchmark shell selected unsupported Node20 in the isolated directory; a separately labelled explicit-Node24 comparison is retained without replacing this original or claiming it explains/fixes the browser stall. Published runtime bytes are unchanged; BUG-135 remains open. The explicit Node24.14.0/Chrome152 configured-environment comparison passes all five runs, worst cold TBT141ms/200ms. This does not erase the original Node20 failure or establish that Node caused or fixed the browser stall. All170 runtime/test inputs remain unchanged through both benchmarks; BUG-135 stays open.

**15G local repair (v2.103.2):** supported browsers first prepare a silent audio sink and asynchronously attach the system default; no device enumeration, permission request, tone shape or autoplay-policy change. Legacy/refused-option paths preserve existing behavior. A pending default-output connection cannot block Focus input; only the latest cue may wait, for at most one second, and closed/replaced contexts discard late work. The controlled 340 ms synchronous-default constructor fails the startup guard before and passes after; first-input and real native/default-output tests pass. A one-run diagnostic has cold TBT 81 ms and warm TBT 0 ms, but it is not the required five-run release result. Final verification: 53 functional suites passed with zero flaky/failed results; all five performance runs pass unchanged budgets (worst cold blocking59ms/200, coldFCP6748ms/7000, warmFCP124ms/500, focus35.9ms/300; medianfocus33ms). Payload1201.1KiB decoded/341.0KiB Brotli/38scripts. The About-history-only copy correction has identical version/executable behavior and passes subsequent syntax/smoke/design/payload checks. Original failures and causal negative controls are retained. Published as a2357665; both v2.103.2 hosted runs passed 52 suites and exposed the overflow-fixture assumption followed up in v2.103.4. Original failed evidence remains below.

**Discovery (October 28):** the stable isolated v2.103.0 candidate passes 53 functional suites with no flakes/failures and passes payload. Its retained five-run performance result fails cold FCP 7040 ms / 7000, cold TBT 492 ms / 200, cold DCL 7031.6 ms / 7000, cold interactive 7013.6 ms / 7000, warm FCP/LCP 704 ms / 500 and warm interactive 671.9 ms / 500. Input medians remain add 13 ms / focus 83.2 ms; worst focus 112.6 ms.

**Attribution/control:** the original first cold run records 434.8 ms in unchanged sound.js initialization. Chrome is 156.0.8078.49, compared with .48 in the prior passing baseline. One separate diagnostic run of published 512bc7b2 / v2.101.5 under the same current Chrome/Node also fails cold TBT 301 ms, with 338.6 ms sound initialization. This demonstrates a wider startup issue; it does not establish the browser update as cause, explain every load failure or clear the candidate. No enrichment/sound/harness/threshold workaround or successful reroll was substituted.

**15E publication status (historical):** investigating. The owner requested publication to dev and master on October 28 after that failure was reported; it did not establish a performance pass. The subsequent v2.103.2 repair has the passing local evidence above. Preserve original failed benchmark in memory/performance-baseline.json and .context/15e-adaptation/isolated-final-performance.json, plus the single-run control, logs and 149 source fingerprints. In-progress parallel Focus changes are excluded from this candidate. A causal startup repair must preserve first-input behavior and satisfy unchanged five-run budgets; technical loop completion and actual writing usefulness remain separate.


---

## BUG-134 — Let-go reason selection overstates its evidence

**Verified independently October 30, 2026, under the owner’s request for checks that do not require his device.** Eight targeted suites pass (seven in the bounded runner plus the assistant integration suite), zero failures/flakes; no full-release approval is inferred. Node24.14.0 / Chrome152.0.7977.75. Runtime/test/workflow inputs match published `946dc046` and remained unchanged during the run. The assistant integration runs from an isolated checkout of that exact commit. Evidence: `.context/independent-bug-review/verification.json`, `targeted-results/summary.json`, `assistant-test.log`, `deployed-offline.json` and `published-assets.json`. Existing causal before-fix failures below are retained.

**Verification scope:** `observation-pool-test` and `about-test` pass the strict-majority, both tie orders, plurality, missing-reason scope and actual Sunday writer/component checks. Production `week-reflection-policy.js` matches the tested commit. This verifies evidence-counting/grounding correctness; pool/Sunday usefulness remains iterate under Backlog #15C.

**Historical implementation and release record:** earlier local/pending statements below are snapshots superseded by this verification.

**Discovery (15C review, October 27):** the existing builder selects a reason shared by three of six reasoned releases as a majority. Input order decides which tied reason wins. Four relevance reasons out of seven also produce an unsupported claim that competing energy reasons were rare. With three energy reasons, one relevance reason and twenty unreasoned releases, the selected insight generalizes across all releases rather than the four supplied reasons. Fictional controls reproduce these defects; no particular historical reading or quiet Sunday is diagnosed.

**Fix (v2.101.1 dev release):** require >50% of recorded reasons while retaining minimum four reasoned releases and three matching reasons. The aggregate audit uses the same boundary. Scope the four supported insights to reasons given/stated and remove the unsupported rare-competing-reason assertion. Unknown reasons remain unknown; no new coverage threshold. Kind identity, ranks, votes, retirement, cooldowns, material-change reopening, dated caches, existing writer and request count stay unchanged. Existing cached/spoken readings are preserved; the correction applies to new selections.

**Verification:** five new policy regressions and six relevant real-browser assertions fail before the fix. Afterward, all 130 policy checks and the complete About/Sunday browser suite pass in the working tree and against published dev 83aa057f plus only this patch. Coverage includes tie order, valid/narrow majority, plurality, missing reasons in all supported insights, competing candidates, fallback retirement, actual scoped writer input, no raw-record leakage and one existing call. Existing source/readiness/late-response and two-store sync controls still pass. Lint and unchanged payload budgets pass. Evidence: `.context/15c-reason-majority/`. Integrated gate: 53 passed, zero flaky/failed; all five performance runs and payload pass unchanged budgets, recorded in `combined-gate.log` and `integrated-performance.json` in that directory. Real-use usefulness remains iterate.

---

## BUG-133 — Sync sends a newly reordered task back to the bottom

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. The verified fix is included in the combined v2.101.0 dev/master release.

**Report (the owner, October 27):** add a task, reorder it, then an AI tip appears and the task moves to the bottom.

**Reproduced:** actual Add → desktop drag/touch long-press to the first position → merge a snapshot taken before capture → delayed AI tip. The task moves to the bottom in memory, storage and DOM while the tip stays correctly anchored. The merge respects a newer local reorder only among tasks already shared with the remote snapshot, then appends all local-only tasks. A just-added task is therefore displaced despite its newer reorder stamp. This confirms a matching sync failure path; the precise arrival order on the owner's device was not observed.

**Fix (v2.101.0):** when the local reorder wins, retain every eligible local task in its chosen position, including additions missing remotely, and append genuinely remote-only additions. When remote order wins, retain the existing remote-first/local-only-tail policy. Newer zone moves and deletion tombstones still filter membership. No AI request, tip placement, drag behavior, clock comparison, schema or polling change.

**Verification:** `assistant-test` fails before the fix (all three task-order assertions fail; one correctly anchored tip remains) and passes after for actual Add + desktop drag/touch long-press, with tip-before-sync and sync-before-tip. `dropbox-test` covers new tasks at head/middle, missing/older/newer/equal reorder stamps, remote-only additions, persisted/rendered order, deletion and remote Soon/Past moves, alongside existing progress/convergence cases. Evidence: `.context/task-reorder-tip-before.log`, `.context/task-reorder-tip-after.log`, `.context/task-reorder-sync.log`. Isolated committed-base candidate passes assistant, Dropbox, drag and smoke suites plus unchanged payload budgets (1203.6 KiB decoded / 343.1 KiB Brotli / 38 scripts); logs: `.context/task-reorder-isolated-*.log`. Browser verification accepted by the owner as recorded above; included in the v2.101.0 release.

---

## BUG-132 — Long desktop task edits stay visually scrolled toward the end

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. This acceptance closes the bug without requiring a physical-device run.

**Report (the owner, October 27):** while editing a long task in the desktop entry field, scrolling back to its beginning does not appear to work.

**Reproduced:** the real Delete → Edit flow fills the native input with a long fictional task. Scroll to the end, retain the caret there and scroll the input back to zero: native input is at the beginning, but `newTaskMirrorContent` still has a negative horizontal translation. `_syncScroll()` interprets every zero offset as iOS's missing scroll position and calculates an end-of-text offset on desktop too.

**Fix (v2.100.2 dev release):** restrict the existing canvas fallback to iOS, including touch-capable iPad desktop identity. Desktop always uses the native offset, including zero. No task data, save, selection, animation or sync change.

**Verification:** the new `task-actions-test` regression fails before the fix and passes after; it uses actual Delete/Edit controls, verifies start/end overlay alignment with the caret retained at the end, and types/saves a leading edit. All 12 task-action checks, 36 bounce wiring checks, smoke, service-worker, design lint and payload budgets pass. Evidence: `.context/task-edit-scroll-before.log`, `.context/task-edit-scroll-after.log`, `.context/task-edit-*.log`. The owner accepted the desktop browser reproduction as sufficient verification; no physical iOS verification is claimed.

---

## BUG-131 — Post-add splitting loses valid actions and can apply an obsolete offer

**Verified independently October 30, 2026, under the owner’s request for checks that do not require his device.** Eight targeted suites pass (seven in the bounded runner plus the assistant integration suite), zero failures/flakes; no full-release approval is inferred. Node24.14.0 / Chrome152.0.7977.75. Runtime/test/workflow inputs match published `946dc046` and remained unchanged during the run. The assistant integration runs from an isolated checkout of that exact commit. Evidence: `.context/independent-bug-review/verification.json`, `targeted-results/summary.json`, `assistant-test.log`, `deployed-offline.json` and `published-assets.json`. Existing causal before-fix failures below are retained.

**Verification scope:** `suggestion-policy-unit-test`, `suggestion-outcomes-test` and the actual Add → proxy → mobile Split cases in `assistant-test` pass, including the confirmed oil imperative, exact source-index copying, invalid replies and stale edit/delete/check/move application fences. Production policy/assistant files match the tested commit. This closes the confirmed verb and obsolete-Apply defects; unsupported syntax/languages, live model selection and useful offer frequency remain separate #15F acceptance.

**Historical implementation and release record:** earlier local/pending statements below are snapshots superseded by this verification.

**v2.106.0 dev publication:** include the pending confirmed `oil` imperative correction and its policy/actual Add → proxy → explicit Split checks. Existing tasks are still not automatically reconsidered; unsupported syntax/languages and actual installed usefulness remain open. Earlier v2.100.1 ownership and source-index fixes stay intact.

**15F audit/reproduction (October 27):** the fixed English verb guard rejects the explicitly written “Install the shelves and paint the wall” and “Translate the document and send it”. The earlier fictional probe is retained in `.context/post-add-split-review-2026-10-26.json`. Requiring the model to repeat every source phrase also makes paraphrases ineligible; the frequency of that behavior on the owner’s account is unmeasured. A new actual-component fixture shows an accepted split can remove a task after its text changes, recording application against the obsolete source. This is separate from BUG-129 transport recovery and does not explain every historical missing offer.

**Fix (v2.100.1 dev release):** expand supported English imperatives and ask the writer to confirm the complete zero-based source-clause index sequence. The client, not the model, supplies the child task wording. The same 2–3 complete verb-led clause guard remains; broad tasks, joined objects, unfamiliar/ambiguous syntax and unsupported languages stay conservative. Invalid indices or mixed invented text are rejected, with exact legacy-copy compatibility. No fuzzy semantic matching, inferred prep or unrelated task input. Applying the explicit offer rechecks its current identity, unchanged source and undone Today owner, revalidates the clauses, then preserves source text/tag inheritance. Stale application quietly dismisses the offer without a false miss or losing the owner.

**Verification:** policy regressions fail before and pass after for the confirmed verbs. The real browser reproduces stale edit/application before the fix. Actual Add → real proxy → fictional index-only provider → mobile keyboard Split covers two/three actions, exact spacing/case/punctuation/tags and one applied outcome. Reversed/duplicate/out-of-range/missing/sparse/wrong-type indices, invented mixed responses, legacy paraphrases, single activity/objects, and edit/check/move before Apply remain rejected. Existing offline/transient/deadline/terminal/owner recovery tests pass unchanged. Evidence is retained under `.context/15f-splitting/`. Final automated validation: 52/52 suites, zero flaky/failed; all five performance runs and payload pass unchanged budgets (1203.9 KiB decoded / 343.2 KiB Brotli / 38 scripts). Runtime/test source stayed unchanged. Installed acceptance and live model selection/usefulness are not established by mocked fixtures.

---

## BUG-130 — Sync acknowledges revisions whose content was never applied

**Report (the owner, October 26):** a task marked done appears completed on another device minutes later rather than seconds; possibly both while visible and after reopening. Slow internet may contribute, but the exact historical device sequence has not been observed.

**Reproduced causes:** (1) `syncDropbox()` assigned `lastDropboxRev` before `dropboxRestore(true)` downloaded/merged successfully. HTTP 503, a network rejection or invalid JSON then left the same revision skipped on subsequent healthy polls, while incorrectly advancing `last_sync_read`. (2) backup, manual restore and cold-start bookkeeping sampled metadata after uploading/downloading. Another device could write between the content operation and that metadata sample, causing an unread completion to be acknowledged. A slow metadata follow-up also unnecessarily delayed releasing a queued backup/startup bookkeeping.

**History:** both the pre-download assignment and post-upload metadata sampling exist in March 5/6 history (`34fcc62f`, `5f14aa67`) and in March 19 `439480cf`; August 17 `ba100923` moved the code into `assets/dropbox.js`. This is an existing failure-path gap, not evidence that the recent AI work or BUG-124 fix introduced it. Previous metadata-504 coverage did not exercise successful metadata followed by failed content or intervening writes.

**Fix (v2.98.6):** a polling revision/read timestamp advances only after successful download and merge. Backups seed only the revision in their own upload response; restore/startup seed only the downloaded content's `Dropbox-API-Result`. Missing or malformed content metadata keeps a subsequent poll eligible; polling can safely fall back to the revision observed before that successful download. Removes extra metadata round trips. No faster polling, new extraction, schema/provider change or retry framework; existing check/uncheck timestamp merge and the 800ms save / seven-second active poll remain.

**Automated verification:** `scripts/dropbox-test.mjs` reproduces failed-content and upload-race behavior before the fixes. It covers 503/network/invalid JSON recovery on the next same-revision poll, rendered completion, intervening writes after upload, manual restore with valid/missing/malformed metadata, startup, and actual check/uncheck plus wake/poll convergence across two isolated browser stores against a fictional Dropbox. The exact v2.98.6 release passes all 52 suites with zero flaky/failed tests and unchanged payload budgets. Release validation also restores documented Memory action target sizing and updates the reviewed visual baseline and Dreams manage fixture to match the preceding layout commits. Artifacts: `.context/sync-2986-gate.log`, `.context/sync-2986-payload.log`; original failure reproductions remain in `.context/sync-latency-*.log`.

**Remaining:** dev release; installed/account acceptance and the precise cause of the owner's historical delay remain open. On healthy visible devices the designed path is an 800ms debounce plus the next seven-second poll and network time, not a guaranteed delivery SLA. Background/suspended devices do not poll until return. Slow/unbounded requests, pending-backup deferral and retry backoff can add delay; this patch addresses confirmed unread-revision stalls, not every cause of latency. Release details: `.context/sync-latency-release-note.md`.

---

## BUG-129 — Post-add split delivery cannot recover from a transient request failure

**Report (the owner, October 26):** no split suggestions seen for at least ten days, including remembered compound tasks; a tentative two-action example passes the split guard. The historical causes on his device remain unconfirmed.

**Mechanical reproduction:** a fictional mobile browser uses the real Add/Enter action, actual `ai-assist` proxy and a mocked upstream model. Healthy request: 1 request → 1 visible offer. First request HTTP 503, then healthy connection: 1 request → 0 offers, including after `online`. Offline capture then reconnect: 0 upstream requests → 0 offers. A rapid subsequent ordinary capture also cancels the earlier compound analysis; that is the separately retained newest-capture contract, not evidence of a broken provider. Artifacts: `.context/postadd-mechanics-before.json`, `.context/postadd-mechanics-results.json`.

**Cause:** the controller attempts one request, silently returns on transport/non-OK failure, has no whole-response deadline and retains no recent eligible analysis for reconnect. Passing the split predicate alone does not establish delivery.

**Implementation (included in v2.99.1 dev release):** retain only the latest capture in memory for two minutes; keep the two-second debounce; bound request plus body to twelve seconds. Network/timeout/408/429/5xx failures may retry once after five seconds. Offline/hidden deferral consumes no provider attempt; online/foreground can resume after the same backoff. Before a request or result, require the same existing, unchanged, undone manual task and AI credentials. Edit/delete/complete/move/new capture/expiry/config change cancels recovery; stale queued callbacks cannot start a newer capture early. A model abstention, malformed/ungrounded response, reason suppression or permanent HTTP error is terminal. Existing prompt, exact-copy/verb guard, frequency policy, viewport delivery and explicit application remain unchanged. Failed attempts do not create offers or negative outcomes. No persistent queue, telemetry, extra UI, provider/model/routing or backup change.

**Verification:** `assistant-test` adds real Add → real proxy → fictional provider recovery and actual offline reconnect; whole-body timeout/late reply; terminal-result/two-attempt cap; and source/credential/age/supersession fences. No personal task wording enters fixtures. Assistant capture/recovery/fence tests, suggestion policy/outcomes, smoke, component contract, design lint and payload checks pass. The combined v2.99.0 gate now passes 52/52 suites with zero flaky tests, plus all five performance runs and unchanged payload budgets; both release changelogs include this fix. Commit/release, installed behavior and the precise cause of each past missed offer remain open. W1 useful capture-time help survives a brief outage; W2 only the still-current recent capture can recover, with existing frequency and viewport limits.

---

## BUG-128 — Gmail classifier and late lookup are not bound to the current task

**Verified independently October 30, 2026, under the owner’s request for checks that do not require his device.** Eight targeted suites pass (seven in the bounded runner plus the assistant integration suite), zero failures/flakes; no full-release approval is inferred. Node24.14.0 / Chrome152.0.7977.75. Runtime/test/workflow inputs match published `946dc046` and remained unchanged during the run. The assistant integration runs from an isolated checkout of that exact commit. Evidence: `.context/independent-bug-review/verification.json`, `targeted-results/summary.json`, `assistant-test.log`, `deployed-offline.json` and `published-assets.json`. Existing causal before-fix failures below are retained.

**Verification scope:** All 42 `gmail-test` checks pass against the current component: task/text/source/grant/cache/visit identity, held request bodies, edit/delete/move/check/config changes, refresh/Forget, cross-tab changes and deadlines. Production Gmail code matches the tested commit. This closes reproduced stale classification/cache/late-write ownership defects. Actual Gmail relevance, the original booking source and historical missed-thread outcomes remain open under BUG-117/105/091 and Backlog #15E.

**Historical implementation and release record:** earlier local/pending statements below are snapshots superseded by this verification.

**Audit (October 26, 15E):** isolated fictional actual-component probe (`.context/phase4-15e/gmail-audit-probe.mjs` / `.log`) seeds an earlier classification for a changed task. `_classifyTask()` reuses the AI-sourced query without matching task text; Gmail receives `from:previous-person` while the task now names Gaia. A held email-thread body is then released after removing the current manual owner; `_gmailEnrichTask()` still writes its selected email cache. No live mail/account or production incidence was inspected.

**Implementation (v2.99.1 dev release):** both existing caches bind exact retained task wording, ownership policy and a device-local origin-scoped digest of the current refresh grant. This is a sensitive connection marker, not an email address or proof of account identity; it never enters AI, diagnostics or backup. Access-token refresh stays within the same grant; reconnect/Forget and changed credentials fence old work. Late refresh/code-exchange responses cannot restore forgotten tokens. Requests require the current unchanged, undone Today owner, current AI configuration, cache adoption and request identity, with a 26s deadline. Focus-origin lookup/draft work is visit-bound and cancels on exit/switch; valid capture-origin lookups can still cache for their unchanged task. Current task text also governs indicators. Coalesced zone saves retain unchanged owners through moves and prune true deletion/edits; selected caches expire after 24h. No new scope, mail feedback, model instruction, collection or backup schema.

**Verification:** the original fictional audit shows old-query reuse and deleted-owner cache writes before, both fenced after. `gmail-test` uses real owners and preserves prior retrieval assertions, adding 24 classification/list/body races, visit/draft/cache-adoption guards, actual Focus Escape, real sync, token refresh versus Forget, cross-tab source changes, lookup/draft deadlines and Copy without regeneration. Final local validation: 41 Gmail checks, 37 enrichment checks and all 52 suites pass with zero flaky/failed tests. Five-run performance and payload pass unchanged budgets (1202.6 KiB decoded / 343.1 KiB Brotli / 38 scripts); audit refreshed. Final combined source hashes, 52-suite logs and five-run performance evidence are retained in `.context/dev-release-evidence/`; earlier Gmail failures remain in `.context/gmail-128/`. Dev release approved; installed-account and usefulness verification remain open. The stale-tab cache-pruning regression is reproduced/fixed; cache arrival preserves newer context from another tab. Existing booking/no-draft, MiniSearch ambiguity/calendar filtering and Apple Mail behavior remain covered. Actual connected-account/mobile acceptance and BUG-117 relevance stay separately open.

---

## BUG-127 — Web/Trello enrichment outlives its task/source and focus view

**Verified independently October 30, 2026, under the owner’s request for checks that do not require his device.** Eight targeted suites pass (seven in the bounded runner plus the assistant integration suite), zero failures/flakes; no full-release approval is inferred. Node24.14.0 / Chrome152.0.7977.75. Runtime/test/workflow inputs match published `946dc046` and remained unchanged during the run. The assistant integration runs from an isolated checkout of that exact commit. Evidence: `.context/independent-bug-review/verification.json`, `targeted-results/summary.json`, `assistant-test.log`, `deployed-offline.json` and `published-assets.json`. Existing causal before-fix failures below are retained.

**Verification scope:** `task-enrich-test` passes source/text/policy/expiry, pending owner/view races, failure-cache behavior, hide/Undo and zone/keyboard/accessibility controls against the current component. Production enrichment files match the tested commit. This closes the reproduced stale-card/cache/view ownership defects; connected-source relevance and actual writing usefulness remain under Backlog #15E.

**Historical implementation and release record:** earlier local/pending statements below are snapshots superseded by this verification.

**Reproduced (October 26):** the real browser shows an old “white paint” card after the same owner is now “blue paint”. `_getCache()` ignored task text/source and successful cache policy. In-flight lookups can write after owner deletion/rename/connection change; cached focus visits fail to restamp ownership and close leaves the request’s dataset owner intact. Network/exhausted/malformed server results can become HTTP200 null cards and poison a permanent negative cache.

**Local v2.99.0:** v3 cache validates retained manual owner/exact text across Today/Soon/Past, source board, policy and 30-day age; limits the prefix to 60 entries / 200,000 UTF-8 bytes. Pending headers/body check source/credentials/cache adoption and request identity, with 26s abort and safe supersession. Focus has independent view ownership and synchronous close invalidation. Failures are retryable 502; only explicit no-result is cached. Existing card gains exact-card local withholding/Undo/show context with neutral link semantics. Hidden state is authoritative and success-ineligible in the previous client as well; unchanged zone moves retain it and true deletion removes it. No preference inference, new prompt, extra feedback call, new synced data or Gmail controls.

**Verification:** before-fix browser fixture fails; targeted real-component tests pass for source/policy/expiry, pending races, keyboard/Undo/retained hiding, closed focus and 320px wrapping. Focused Claude review completed and its reproduced Undo-focus/label/hidden-state findings are corrected. Earlier slice 52-suite runs pass; cleanup passes 37 component checks including axe/real zone transitions, plus zones/drag/Focus/smoke and payload. Final integrated v2.99.0 checks now pass 52/52 suites (zero flaky), all six visual scenes, accessibility and five-run performance/payload with unchanged budgets. Memory targets and absent-insight feedback access were repaired while retaining the parallel styling; commit/release remains pending. No installed-account/usefulness acceptance claimed.

**Independent verification (October 30):** technical BUG-127/128 ownership defects are verified and archived. Real connected-account relevance and writing usefulness remain under Backlog #15E and the still-open Gmail reports; they are not prerequisites for closing a reproduced stale-owner defect.

---

## BUG-126 — Sunday fallback bypasses feedback and overstates weekly evidence

**Discovery (Phase 3 integration, October 25):** fictional source/component probes reproduced independent gaps in the v2.98.2 week-shape fallback: `_pickSundayInsight()` returns `week-shape` even when that kind is permanently retired; the audit reports no selected candidate while the UI picks that fallback; 5 let-go events versus 4 done + 2 Soon pulls are described as more than the others, and a 2/2 tie also claims more; unrelated prose passes the unknown-kind wording guard. The claimed seven-day inclusive window also includes the preceding Sunday. No real-user votes, keys or source history were read; these are deterministic integration findings, not a personal-usefulness verdict.

**Correction (included in v2.99.1 dev release):** route fallback through the existing kind feedback/novelty gate, using a seven-day base cooldown plus the existing extra week after one miss and retirement after two. Require a strict majority for directional claims; mixed wording needs all three actions, otherwise abstain. Use exactly today plus six preceding calendar dates with timezone-independent date arithmetic. Add week-shape action/direction anchors and include fallback selection/rejection in the existing content-free audit. Bump the Sunday evidence policy to earned-v5; replace only unvoted stale-policy same-day lines, retaining explicit old votes as gate evidence. Wait for initial memory readiness; fence late success/failure against relevant outcomes/feedback, Memory clear, day, credentials and an adopted cache. Unrelated Focus wording and source-row order do not cancel a valid response. A late quiet response cannot hide an already accepted synced/current cache.

**Verification:** pure policy cases cover minority/tie/presence claims, real wording guard, exactly seven dates/DST, weekly cooldown/miss/retirement and audit parity. Actual About browser cases cover voted policy migration, held response bodies and late failures after source/vote/clear/day/key/cache/readiness changes, initial sync, and two isolated stores through the real sync merge. Targeted suites and the full 52-suite run pass (0 flaky); payload is 1200.7 KiB decoded / 342.9 KiB Brotli / 38 scripts, within unchanged budgets. One five-run performance measurement passes (`.context/phase3-performance.json`); it does not resolve the retained earlier first-focus failure. The other session released ownership after committing v2.98.5; this correction is included in local v2.99.0, whose combined 52-suite and five-run performance/payload gates now pass with the audit refreshed; commit/release remains pending; no deployed/installed or product keep verdict is claimed.

---

## BUG-125 — Temporary Trello failures show a disconnected connection icon

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. This acceptance closes the bug without requiring a physical-device run.

**Report (the owner, October 25):** Connections showed lightning instead of the star; manually refreshing Trello restored the star, alongside network-change/DNS errors.

**Reproduced:** with saved Trello credentials and no cached cards, a rejected network fetch changes the icon to lightning. HTTP 429 and 5xx failures do the same. A successful read sets the star again. A temporary read failure does not remove the credentials.

**Fix (v2.98.5; browser verification accepted):** temporary network/rate-limit/server failures keep the configured connection star. Actual 401 credentials / 404 board failures still show lightning; Forget still clears the connection. The empty-cache network message explains temporary reachability rather than suggesting the user's credentials are wrong. No new indicator, animation or retry loop. W1: the existing icon describes the connection; W2: ordinary network interruptions do not demand reconnection.

**Coverage / verification:** `trello-test` exercises manual/background network, 429, 500 and 503 failures without cached cards, plus 401 attention and existing 404/Forget behavior. The owner accepted this reproduction-equivalent browser coverage as sufficient verification.

---

## BUG-124 — Manual task pomodoro progress overwritten by stale sync records

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. This acceptance closes the bug without requiring a physical-device run.

**Report (the owner, October 25):** a manual TODAY task's completed pomodoro count decreases after sync.

**Reproduced:** local `focusSessions:3` merged with the same task's remote `focusSessions:1` becomes 1 in memory/storage. The task merge spreads remote fields over local fields and protects only `lastActive`; badge changes are not detected when IDs/order stay identical. A later render exposes the lower count. Focus completion/exit also lacked the normal local-change stamp and autosave request, leaving the new progress local until another mutation caused an upload.

**Fix:** completion and partial exit now stamp the local change and queue retrying autosave (included in the concurrent v2.98.4 commit). The remaining merge fix is **v2.98.5; browser verification accepted**: preserve the maximum completed-session count and newest activity across every copy of the task in Today/Soon/Past, independently of the winning text/order/zone record. A progress difference refreshes the row and schedules the ordinary merged backup, healing a stale remote snapshot. Deletes, zone precedence, manual Restore's explicit overwrite and the backup schema are unchanged. Counts are cumulative per task; this is MAX reconciliation, not addition of concurrent sessions from equal starting counts. Already-lost counts cannot be reconstructed when no surviving copy has them.

**Coverage / verification:** the new `dropbox-test` regression fails before the fix; checks stale/repeated snapshots, storage/badge agreement, newer remote progress and 36 zone/direction/progress combinations. `focus-test` checks completion and partial exit queue sync without another edit. The owner accepted the local browser regressions as sufficient verification of the reproduced stale-progress overwrite. No real-account/device run is claimed.

---

## BUG-123 — Feeling feedback pruned against not-yet-ready source evidence

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. This acceptance closes the bug without requiring a physical-device run.

**Discovery (2026-10-25):** Claude’s independent #15 plan review flagged that `_reconcileEvidence()` can persist pruned feedback before the `_sourceReady` display/generation guard. Source review also found the backup path calls reconciliation. This is a source-readiness correctness issue to resolve before expanding feeling feedback, not evidence that the owner’s actual votes were lost.

**Isolated reproduction:** use the actual reflection component in a fictional browser; create a qualified insight and mark it missed; mark source readiness false; temporarily remove the fixture’s outcome evidence; call the real `_reflectionBackupFields()`; restore outcomes/readiness. The stored missed-record count is **1 → 0 → 0**. The record is not recovered by returning the sources. No live account, private reflection, network model call or production-state access was used. Exact probe/log: `.context/feedback-loops/claude-plan-review/source-readiness-probe.mjs` and `.log`.

**Cause:** `_reflectionEvidence()` projects source-valid records; `_reconcileEvidence()` writes that projection to storage without checking source readiness. `mergeRecords()` treats a missing/changed recent source version as withdrawal. `_refreshOpenMemory()` also removes feedback when policy is absent/not remember; startup/restore ordering needs review before relying only on a single write guard.

**Fix (v2.98.3):** Two-line guard. (1) `_reconcileEvidence()` write condition gains `&& _sourceReady` — prevents `_saveFeedback()` from persisting pruned records while outcome versions are incomplete. (2) `_reflectionBackupFields()` falls back to raw `_feedbackStore()` for the Dropbox export when `!_sourceReady` — prevents pushing pruned records to the remote backup. The explicit `feedbackClear()` / `feedbackVote()` / `_refreshOpenMemory()` delete paths are unaffected (they each guard `_sourceReady` independently or go through `localStorage.removeItem`, not `_saveFeedback`). The `_reflectionMergeRemote()` incoming-sync write uses the same `versions` issue and remains a known gap; fencing it conflicts with being the event that establishes coherence and is deferred to a follow-up.

**Tests:** `reflection-feedback-test.mjs` adds a BUG-123 regression case: vote missed → fire `today:memory-ready` with `ready:false` + clear outcomes → call `_reflectionBackupFields()` → assert storage still has the missed record; assert backup export also preserves it; restore readiness → assert vote still there.

**Follow-up (v2.100.0, committed to dev):** incoming feedback now merges with explicit source readiness. While evidence is incomplete, valid bounded records/revisions are retained without interpreting missing outcome versions as withdrawal. Consent/generation, clear watermarks and retention/caps remain live; natural expiry still strips prose/support. Readiness reconciles against the completed source snapshot, removing true edits/withdrawal. Unit and actual-browser reproductions fail before the change and pass afterward; real Dropbox merge and manual Restore preserve supported misses. Source withdrawal and deletion before readiness remain covered. No new persisted queue or backup fields.

**Status:** ✅ initial guards in v2.98.3 and incoming-merge follow-up in v2.100.0 verified through browser regressions accepted by the owner on 2026-10-27.

---

## BUG-122 — Zone agreement warned as a conflict; remote Past did not fence older Soon

**Report (the owner, 2026-10-22):** Dropbox metadata returned HTTP 504; a separate zone anomaly showed both copies in Past with different timestamps. Those messages do not by themselves show a failed upload or a lost task.

**Causes:** the zone logger compared operation timestamps without requiring different destinations, so same-zone reconciliation produced a conflict warning. An adjacent regression fixture found a separate merge defect: Soon exclusion checked only local Past stamps. A newer remote move to Past could therefore retain an older local Soon copy alongside the winning Past entry. This second defect is reproduced with fictional data, not established for the owner's reported task.

**Fix (v2.97.8):** zone warnings require different destinations; existing timestamp/freshness gates remain. Soon exclusion uses the newest Past timestamp from both devices. Newer revives still win, older duplicates are excluded, and same-zone stamps retain the newer entry. Metadata poll behavior is unchanged: a 504 skips that check and the next active tick retries.

**Tests:** `dropbox-test` adds sixteen zone cases (same-zone local/remote wins, contradictory moves in both directions, newer revives, stale operations, echoes, equal-time ties and legacy missing timestamps) and a mocked metadata 504 followed by a healthy check. The old code fails the same-zone cases and retains both zone copies in the remote-Past case. Fixtures use no live credentials or task data.

**Release:** included in v2.97.8 with the nudge/poem fixes. Real-device verification remains open: same-zone sync should stay quiet, and the newer zone move should converge on both devices.

---

## BUG-121 — Yesterday’s splash cooldown suppresses the new day’s poem

**Verified (2026-10-27):** The owner explicitly accepted the reproduction-equivalent local browser tests as sufficient verification. This acceptance closes the bug without requiring a physical-device run.

**Report:** The owner, 2026-10-22 shortly after midnight: repeated restarts showed the default daily nudge and no opening poem; the proper nudge was present by about 00:42. The About observation was under **Noticed**, not **Today**, so this report does not establish BUG-120’s strip/About mismatch.

**Confirmed cause (poem only):** `splash.js` checked a rolling 30-minute `splash_shown_at` cooldown before checking `poem_splash_date`. A 23:55 open therefore skipped the entire splash at 00:02, including the unseen new-day poem. Both dates are local; this is cooldown ordering, not a UTC or 3am day boundary. The nudge does not depend on this cooldown.

**Fix (prepared as v2.97.6, included in v2.97.8):** apply the 30-minute cooldown only when the previous splash was on the same local date. Crossing midnight allows the normal splash and first daily poem; another restart that day still skips within the cooldown. No new timer, storage key, collection or sync change.

**Tests:** desktop and touch browser fixtures at Istanbul 00:02, seeded with yesterday’s 23:55 splash and poem date. The test fails on the old code, then checks populated/visible new-day poem, its dated shown marker, and the next restart’s cooldown. Existing coda/exit timing and reduced-motion behavior remain covered by the release suites.

**Accepted verification:** desktop and touch midnight/restart browser fixtures are sufficient; the owner accepted their result on 2026-10-27.

---

## BUG-120 — Merged into BUG-118

Consolidated with BUG-118 at the owner’s request, 2026-10-22. The strip/About agreement investigation and v2.97.2 fix are preserved under [BUG-118](#bug-118--daily-nudge-delivery-and-recovery). This number remains a reference; it is not a separately open or verified bug.

---

## BUG-119 — "Script error. at :0:0" lit the red dot on a fresh mobile session

**Symptom:** The owner, 2026-10-10, phone, fresh browser session, no connections: red dot with "Script error. at :0:0".

**Root cause:** "Script error." with no file, line or column is what browsers report for an error thrown by a script from another origin — the details are deliberately withheld. TODAY loads no cross-origin scripts (fonts and every module are same-origin), so the error came from code injected into the page: an extension or content blocker, an in-app browser, or the browser's own translate/autofill. A headless fresh session at phone size, with both an iPhone Safari and a default user agent, loads with no page errors, no console errors, and an empty `_errorLog`. `window.onerror` logged every message and only labelled `[external]` errors that carried a foreign URL — a source-less one passed as if it were TODAY's.

**Fix (v2.93.26):** `window.onerror` drops "Script error." when it has no URL and no line: a `console.warn` only, no red dot. Errors with a source — including a "Script error." that names a file — still log. New `error-monitor-unit-test` runs the real file in a VM and pins both sides.

**Verification:** a fresh session on the same phone and browser shows no red dot. If a red dot appears with a file and line, that is a real error and should be reported with its text.

**Verified by the owner — 2026-10-22.**

---

## BUG-118 — Daily nudge delivery and recovery

**Tracking decision (the owner, 2026-10-22):** BUG-118 and BUG-120 are successive investigations of the same daily-nudge problem. Track delivery, rejection recovery and strip/About agreement here; preserve their distinct diagnosed causes and shipped fixes rather than counting two open bugs. BUG-120 remains an alias for older references.

**Current fix (prepared as v2.97.7, included in v2.97.8):** remove the word-pattern recap veto from ordinary/Calendar-supported output; a duration and waiting phrase without a contrast keyword cannot determine usefulness. Restore delivery through the existing grounding/30-word checks and writer, with feedback steering subsequent mornings. Old `rejected-recap` records may resume under the remaining original three-attempt budget; no new rewrite/retry loop or quota reset. Existing terminal grounding/format/permanent-error outcomes, noon, accepted lines, real dismissals, sync adoption and day epochs remain. One bounded rewrite was considered, then superseded by this regression repair.

**Still open:** accepted real-device/reproduction-equivalent verification of reliable morning delivery and strip/About agreement. The removed filter does not guarantee better prose; observe usefulness separately.

**Report:** The owner, 2026-10-07: both desktop and mobile showed the non-AI daily fallback and no Today line in About, following the earlier quiet-after-misses changes.

**Evidence:** read-only inspection of desktop v2.93.21 found AI configured, no October 7 cache/spoken line, and an `ai-assist` connection reset in the console (Dropbox had connection resets too). This does not establish which request failed or explain every earlier missing line. A synthetic first-request network failure followed by a healthy re-check produced exactly one request: `_nudgeRacing` was set at generation start and only reset at day rollover, never on failure. The latch predates the quiet change. v2.93.9 introduced a three-miss pause; v2.93.16 removed it but retained the bare-recap guard, whose rejection also yields a rule-based strip with no saved About line. These causes must not be conflated.

**Fix (v2.93.22, shipped):** per-request 12s timeout and settlement unlock; transient network/timeout/408/429/5xx failures can retry on a later natural wake/online check after 30s then 2m, with three generation attempts per device/day persisted across reloads. Offline/no-key does not consume an attempt. Permanent HTTP errors, invalid/empty replies and length/grounding/recap rejections are separately diagnosed, not repeatedly regenerated. Prompts and wording guards are unchanged. A recovered accepted line saves to the existing cache/spoken record for About; it cannot replace an already-visible fallback in its completion. Dismissal/noon gates remain and day epochs fence old requests from writes/lock release. Device-local `today_nudge_generation_v1` contains at most 20 categorical events and no task, response, error, key or reaction wording; not synced or sent to AI. Read it without generating via `Today.use('nudge').generationAudit()`.

**Tests:** failure/rejection matrix, timeout abort, recovered cache → About → later natural strip upgrade, no parallel calls/mid-read swaps, backoff/three-attempt cap across reopening, offline reconnect, dismissal/noon, late requests across midnight, and diagnostics privacy. Personal tasks/votes are not fixtures.

**Verify:** after deployment, observe the next desktop/mobile morning. If fallback/empty About returns, read each device's generation audit to distinguish request failure from rejected prose before changing any prompt/guard. Do not clear a real dismissal or fake the device clock to force a production generation.

**Follow-up (2026-10-09):** desktop v2.93.22 retained an accepted October 8 audit, but October 9 had zero attempts, today's dismissal, and no AI cache/spoken line. Dropbox also held today's dismissal with no AI line. The owner saw a plain count nudge and empty About. Dismissal blocked new generation as well as strip display; the first device's initial failure/rejection is not established.

**Follow-up fix (v2.93.23):** fallback dismissal now means hide the strip, not cancel missing-text recovery into About. An accepted cache or today's spoken record makes a real AI dismissal final, even if completions stale the cache or the cache is gone. Transient attempts schedule their own 30s/2m background callbacks before noon, still capped at three per device/day; offline/no-key, terminal rejection, noon and rollover gates remain. Timers never upgrade a visible fallback. Accepted recovery refreshes open About and queues normal Dropbox autosave, as does dismissal. A synced accepted line arriving during a local request wins over its late reply, preserving votes. Backup schema/merge policy is unchanged. Synthetic coverage uses two isolated device stores with the real backup serializer and merge, plus scheduled retries, cutoff/offline/rollover, real-AI dismissal and vote convergence. Daily Claude adaptive thinking is separately restored with bounded, text-only output. Do not mark delivery or quality verified from offline tests; the next real morning is still owed.

**October 13 report / diagnosis:** The owner saw the default nudge and an empty About on both desktop and phone. Read-only desktop v2.95.2 audit: one request at 04:14:51–54 UTC, `task: rejected-length`, no cache or accepted spoken record; the fallback was dismissed afterwards. The request returned within ~3s. This confirms a >30-word reply was rejected and made generation terminal, not a transport failure. The phone audit has not been inspected. The rejected wording was not retained or recovered. No live generation, dismissal/cache reset or vote write was called.

**October 18 delivery report / initial investigation (superseded by BUG-120):** The owner first saw the default strip on the phone while About held the full line, and dismissed only the strip. Desktop read-only evidence later showed today’s cache/spoken record and dismissal with a device-local October 17 audit; that audit could not establish the phone’s timing. Delayed-response tests reproduced one possible split after the five-second display deadline, but that was not sufficient to diagnose this report. The source-level staleness mismatch is documented and fixed under BUG-120, with completion/sync agreement and About-return coverage. No device audit is required to implement or verify that reproduced defect; the prior request for phone access was unnecessary.

**October 22 report / readout:** just after midnight, several checks/restarts left the default strip; by roughly 00:42 the proper line was present. About held a separate **Noticed** observation, not a daily **Today** line. The owner’s content-free readout: 00:00 `answered`, `rejected recap`, `rejected recap`; 00:01/00:02 `default`; 00:42 `line`. `answered` maps to `response-valid` (transport/length/grounding passed), then the ordinary task path’s recap check rejected the text; its second rejection event is the attempt result, not another failed request. This rejection is deliberately terminal for uncached local generation that day, so restarts do not retry it. The later `line` is display, not proof of a new local request; the excerpt contains no later request. A synced accepted cache can still be shown, but the excerpt alone does not prove its origin. The temporary display label infers local ownership from any `response-valid` event, even one later rejected as a recap, so `line` versus `line from other device` is not reliable provenance in this case. This is a content rejection, not delayed midnight rollover. The initial diagnosis left policy unchanged; the owner then authorized the regression review leading to the v2.97.7 fix described above. Missing poem: separately reproduced cooldown defect, BUG-121.

**Follow-up (v2.95.4):** one same-reading shortening pass for otherwise grounded overlong replies, within the existing attempt and strict 30-word cap. Grounding is checked before repair and after it; recap/unsafe/still-long replies still withhold. No new repair after noon/day change. A legacy length-only terminal state can recover at a natural morning check under the three-attempt quota, then persists `lengthRepair:true` to prevent repeated resets. Existing dismissal, About recovery and epoch/cache-adoption fences remain. Synthetic regression proves the mechanism; live phone/desktop delivery and quality still need verification through real use.

**Regression review / implementation (v2.97.7 prepared):** history traces the recap filter to v2.93.9 (October 4), then persisted terminal rejections to v2.93.22 (October 7). A fictional ordinary reading without a contrast keyword fails against the original source with `response-valid` → `rejected-recap`, and is delivered/cached/recorded without an extra request after removal. `nudge-delivery-test` now covers 46 desktop/touch lifecycles: midnight ordinary output; same-day legacy resume and the last remaining slot; exhausted quota, other terminal grounding rejection, noon, fallback/AI dismissal, existing cache, an unsafe recovery, prior-day reset; natural midnight wake and restart; existing delivery/sync/agreement cases. No live response or task is used as a fixture.

### Strip/About agreement — formerly BUG-120 (v2.97.2)

**Report:** The owner, 2026-10-18: the task-list strip showed the default count line while About's Today block held the full AI line at the same time — on the phone first, then seen on desktop. "That is weird — at the same time the nudge was ready in About."

**Cause:** the two homes of today's line judged it by different rules. The strip (v2.39.1 guard, `day_nudge_done_count_<date>`) dropped the saved line as soon as *any* task was completed after it was written — locally or synced in — and fell back to the count line or a fresh request. About (kept by the v2.90.43 fix so the line would not vanish from storage) showed the saved line regardless. One completed task therefore split them for the rest of the morning. Reproduced with no AI call or delay: three tasks, a saved line, one completion → strip "2 tasks still here from yesterday", About the full line. The earlier five-second-deadline theory (the note under BUG-118) is a separate, real path: a late line lands in About while an undismissed fallback strip only upgraded on wake.

**Fix (v2.97.2):** one rule, `_currentDayLine()` in `nudge.js`, asked by both the strip and About (`Today.use('nudge').currentLine()`): the saved line retires only when it *names* a task completed today (distinctive task words matched in the line; done texts from the lists and the synced `recentCompletedTasks`). Unrelated completions keep it in both homes; a named completion retires it in both, at once (the strip leaves immediately and the replacement or fallback slides back in). The stored key is never deleted — Dropbox still reads it (v2.90.43 rationale). Completion (`today:reflection-evidence-change`) and every sync merge re-check a visible line. Closing About now hands its line to an undismissed fallback strip. `day_nudge_done_count_<date>` is retired.

**Tests:** `nudge-delivery-test` (default gate, 20 real-startup cases on desktop and touch): the About-close handoff is now an assertion, and new agreement cases — named completion, unrelated completion, a line arriving by sync, a completion arriving by sync — check "strip and About show the same line" with About open, after it closes and after returning to the app. Reverting About to the old read fails the suite. `nudge-test` §5 rewritten for the shared rule (unrelated keeps, named retires everywhere, failed retry keeps the key, success replaces everywhere).

**Verify:** next mornings on phone and desktop: after completing tasks, the strip and About always show the same line (or the strip shows the count line only when About has none).

**Verified (2026-11-19):** The owner confirmed the morning strip and About show the same line. Delivery is met from the owner's production backup (counts only): a morning line exists for every day Oct 19–Nov 18, 31 of 31.

---

## BUG-116 — Enrichment arrows blink again on desktop PWA wake

**Symptom:** The owner, 2026-10-06: the task enrichment arrow blinked seemingly at random in the desktop PWA.

**Root cause:** both ↩ email and ↗ web indicators retained `.agent-indicator-arrive` after their 1.4s CSS animation ended. `_onWake()` repaints `#main-app` by toggling its display immediately and at 0.5, 1.5, 3, 5, 8, and 12 seconds. Each toggle restarts that CSS animation, so existing context looks newly delivered. A browser probe reproduced both arrows becoming fully visible without hover or a new lookup; this dates to the August 30 arrival cue, before v2.93.19.

**Fix (v2.93.20):** both modules call the shared `_playEnrichmentArrival()` utility once when fresh context is inserted. WAAPI survives a repaint during the cue and is released when finished; the CSS keyframes and persistent arrival class are removed. The same muted/accent palette, 1.4s cue (`--dur-mid` × 7), and per-segment `--ease-out` are retained. Cached restoration is quiet, hover still reveals the arrow, and reduced motion skips the cue.

**Tests:** `task-enrich-test` uses both real indicator owners inside `#main-app`, repaints during and after arrival, invokes the real wake handler, and checks hover, cache restoration, and reduced motion. The new regression failed on the old CSS animation.

**Verification:** in the desktop PWA, let a newly found context arrow finish flashing, switch to another app, then return and watch for 12 seconds. Existing arrows should stay quiet; hovering still reveals them. A genuinely new result should flash once.

**Verified by the owner — 2026-10-22.**

---

## BUG-115 — Expired Gmail sign-in retried silently

**Symptom:** The owner, desktop PWA console, 2026-10-06: `/.netlify/functions/gmail-token: Failed to load resource: 400`. No red dot; Connections still showed Gmail as connected.

**Root cause:** the only POST without a code is the refresh, so the 400 is Google's token endpoint refusing the saved refresh token — `invalid_grant` (revoked access, a password change, or the OAuth app still in *Testing* publishing status, where Google expires refresh tokens after 7 days). `gmail-token.js` passed the status through; `_gmailRefreshTokens()` returned `false` and every later Gmail lookup asked again, so the 400 repeated while the panel kept saying "Connected". The exact code on the owner's install is inferred, not seen.

**Fix (v2.93.17):** `gmail-token` returns Google's `error` code and `error_description` separately. On `invalid_grant` / `unauthorized_client`, the client sets `gmail_token_expired`, reports once through the red dot ("Gmail sign-in expired — reconnect in Connections"), and `_gmailFetch` stops calling Google until reconnect. Connections shows **Gmail · Sign-in expired** with **Reconnect** and **Forget**; reconnect or Forget clears the flag. `gmail-test` pins it: two communication tasks → one token call, one report, Reconnect shown.

**If it keeps expiring weekly:** the Google Cloud OAuth consent screen is in *Testing*; moving it to *In production* stops the 7-day expiry (a Google Console setting, not app code).

**Verification:** after deploy, reload the desktop app. If the sign-in is already gone: one red-dot note, and Connections → Gmail shows Reconnect; reconnecting stops the console 400.

**Verified ✅ (the owner, 2026-10-06).**

---

## BUG-114 — A waking "bad dream" comparison was kept as a dream

**Symptom:** The owner, desktop PWA, 2026-10-05, v2.93.12: "Work yesterday felt like a bad dream, I was drowning in emails" opened the dream sheet, kept *I was drowning in emails* as a dream, and wrote a reading. v2.92.1 had fixed exactly this case.

**Root cause:** the v2.93.3 BUG-110 hardening told Gemini that a dream account "can be a single plain sentence with no story, no feeling, and nothing strange", and that length and detail do not decide it. The exclusion for waking comparisons followed as a trailing clause; the allowance won.

**Fix (v2.93.13):** the dream definition now starts from the deciding condition — the speaker places it in their sleep ("dreamt", "saw it while asleep", in any language) — and only then allows a single plain sentence; without that, comparing a waking day or feeling to a dream or nightmare is waking life, and an ambition called a dream is a plan. `meeting-extract-unit-test` asserts both clauses. The same test pass also showed a Turkish reading prefixing its question with a label ("Bugün sorulacak soru:") and one English reading asking two questions; the reading prompt now asks for exactly one question as the last sentence with no label or lead-in (unmeasured by `dream-reading-eval`).

**Verification:** say the "felt like a bad dream" line again → Tasks or "Nothing came up", not Dream. Retell "I saw a dream last night…" → still Dream (BUG-110 must hold).

**Verified ✅ (the owner, phone, 2026-10-05, v2.93.13):** the "bad dream" line is not a dream; the plain one-sentence dream still is; "I dreamt I missed a flight… remind me to call mum today" gives the dream plus one task, "Call mum", with nothing from inside the dream.

---

## BUG-113 — Header and section labels darker than the page

**Symptom:** The owner, 2026-10-05: the "tabs" (top header, sticky section labels, Soon/Past headers) had a darker background than the app, clearly on mobile and slightly on desktop.

**Root cause:** `body::before` laid a fixed fractal-noise texture over the whole page at z-index 0 (~1 level of lift: 15.8 vs 14.67 mean RGB). Every element painted with an opaque `var(--bg)` sat above it and showed the true `#0e0e10` — a darker strip. Mobile showed it most because the header is solid there since v2.92.3. The bands did use the tokens; the page did not render the token colour.

**Fix (v2.93.12):** the noise overlay is removed; the page renders exactly `--color-bg`, matching the inline `<html>`/`<body>` base and `theme-color`. The focus-mode SVG `#noise` filter is unrelated and stays. `visual-test` mobile-320 compares the header band to the page beside the rows (fails at 14.67 vs 15.93 on the old CSS).

**Verification:** on the phone and desktop, the header and section labels should be indistinguishable from the page behind the tasks.

---

## BUG-112 — Memory could not reopen a saved dream on another device

**Symptom:** The owner's first kept dream was present in Dropbox and its summary reached desktop Memory, but **read** on a device with only the synced index showed a pointer to the Dropbox folder instead of the interpretation. The same happened on the capture device after the acknowledged local body was pruned.

**Cause:** `dreambank.js` intentionally removes raw retelling/reading from localStorage after upload, while `appMemory.dreams.index` stores only abstracted fields. Memory had no Dropbox download path; its **read** action only expanded that local/index row.

**Fix (v2.93.10):** **read** downloads only the selected Markdown file on demand, checks its id and sections, and displays its retelling, reading, and any legacy note as escaped, read-only text. The body is not saved or synced and is cleared when Memory closes. Offline, missing, malformed, and transient responses are visible and retryable; late downloads cannot reopen a collapsed or deleted dream. Browser and Dropbox tests cover cross-device retrieval and the privacy boundary.

**Verification:** after this version reaches a second device, open Memory → Dreams → manage → read on a dream saved from the phone. The interpretation should appear; close Memory, reopen, and read it again. If offline, the panel should say so without implying the file is lost.

---

## BUG-111 — Task list scrolls behind the open dream sheet (mobile)

**Symptom:** The owner, 2026-10-04: with the dream result sheet open on mobile, swiping scrolled the task list behind it.

**Root cause:** `#meetingOverlay` makes the background `inert` for keyboard and assistive tech, but inert does not stop touch scrolling. A pan on the backdrop or the sheet's head/actions scrolled the document, and a pan inside `#meetingItems` past its end chained to the page.

**Fix (v2.93.8):** `#meetingOverlay { touch-action: none }` and `#meetingItems { touch-action: pan-y; overscroll-behavior: contain }` — only the sheet's list pans and keeps its overscroll. `meeting-test` asserts both computed styles (fails without them). Headless Chrome cannot simulate an iOS swipe.

**Not yet changed:** `#triageOverlay` is built the same way and likely has the same gap.

**Verification:** on the phone, open a dream result and swipe on the backdrop, the header, and past the end of the text; the task list must not move.

---

## BUG-110 — A plain one-sentence dream came back as "Nothing came up" (mobile PWA)

**Symptom:** The owner, 2026-09-30, iPhone PWA, both v2.92.x and v2.93.0: said "I saw a dream last night, I saw a girl, she was 180 and 70kg" into the mic; the sheet said "Nothing came up". No red dot reported.

**What can produce exactly that, and only that:** `meeting-extract` answered 200 with an empty result on three paths that look identical to "no dream, no tasks": (1) Gemini returned no text (blocked or empty candidate, `finishReason` never inspected), (2) its text was not bare JSON (only leading/trailing code fences were stripped, so any prose around the object failed `JSON.parse`), (3) the model judged the clip not a dream. The prompt framed every recording as "a live meeting" and defined a dream account by narration, so a flat single sentence with measurements and no story is the weakest case for (3). Which path fired is **not confirmed** — no Gemini key is available to the agent, and the phone reports nothing on these paths.

**Hardening (v2.93.3):** Gemini now runs in JSON mode (`responseMimeType: 'application/json'`) and a failed parse falls back to the first `{…}` in the reply; the prompt states that a recording can be one person talking to their phone and that a dream account can be a single plain sentence with no story, feeling, or strangeness. Blocked/empty/unreadable replies now return a `note` (e.g. `empty: safety`, `unreadable reply`) and the client reports it through the red dot, so the next miss names its cause. `meeting-extract-unit-test` pins the three paths; `meeting-test` pins the report; `dream-live-test` gains the owner's sentence as `plain-en` and a `--say="…"` mode that prints Gemini's raw answer for any phrase.

**Desktop result (2026-10-05, v2.93.12):** detected as a dream with a reading and "Kept in your Dropbox".

**Verified ✅ (the owner, phone, 2026-10-05, v2.93.13):** "I saw a dream last night. I saw a girl, she was 180 and 70 kilos." opens the dream sheet with a reading. The exact failing path on the old build was never isolated (no live key available to the agent); JSON mode, the prompt change, and the empty-reply notes together resolved it, and the notes remain to name any future miss.

**To confirm the cause:** `GEMINI_API_KEY=… node scripts/dream-live-test.mjs --say="I saw a dream last night. I saw a girl, she was 180 and 70 kilos."` on the old prompt (git stash-free: check out `cf825d3d` in a worktree) vs this one; then retell it on the phone. A red dot with a reason = path 1 or 2; a dream sheet = fixed; "Nothing came up" with no dot = the model still judges it not a dream.

---

## BUG-109 — List bobs while the morning strip is showing (desktop PWA)

**Symptom:** The owner, with a screen recording, 2026-09-30: with the morning nudge on screen, the task list jumped up ~17px and eased back several times after the PWA window regained focus. Frame analysis matched the wake repaint schedule (jumps at 0.33s, 0.80s, 1.80s, 3.30s).

**Root cause:** `window.focus` runs `_onWake`, whose `_forceRepaint` toggles `#main-app` `display` about nine times over 12s (BUG-004/056/071). A display toggle restarts CSS animations from keyframe 0. The strip's `nudgeOpen` (a one-shot CSS animation collapsing padding/margin/max-height, added after the BUG-028 WAAPI rule) replayed on every pass, and the list moved with it.

**Fix (v2.93.2):** the CSS animation is removed; `_showNudge` runs the same open motion once via WAAPI (`--dur-slow`, `--ease-out`), which display toggles do not restart. Reduced motion skips it. `nudge-test` 11 shows the strip, toggles `#main-app` display like the repaint, and asserts the height is unchanged and no CSS animation is attached — failing on the old code.

**Verification:** on desktop PWA before noon with the strip showing, switch to another app and back. The list should stay still.

---

## BUG-108 — Neighbouring task looks highlighted after a mobile drag

**Symptom:** The owner, 2026-09-27: dragging a task on mobile sometimes left another task looking highlighted; intermittent.

**Root cause:** touch has no real hover, but mobile browsers apply `:hover` to the last element hit-tested under the finger and keep it there. During a drag reorder rows slide under the finger, so a neighbour could keep `:hover` — its left drag-cue line, surface background and border stayed painted. Several row `:hover` rules (task/habit rows, the drag cue, Soon/Past fades, delete and session-count reveals, the pull button) sat outside `@media (hover: hover)`. Same class as BUG-093.

**Fix (v2.92.5):** every task/habit row `:hover` rule is inside `@media (hover: hover)`; touch keeps its always-visible delete and pull controls. `drag-test` walks the live stylesheet and fails on any unguarded row `:hover` rule — it listed the offenders on the old CSS.

**Verification:** on a phone, long-press and drag tasks up and down several times; no other row should stay highlighted.

## BUG-106 — Three more features guarded on functions that moved into modules

**Symptom:** The focus companion never mentioned how long other tasks had waited; the offline banner could stay stale after the app woke from sleep.

**Root cause:** same pattern as BUG-105 — `typeof _getCreatedFromId === 'function'` (`focus.js`, `about.js`) and `typeof _applyOfflinePanel === 'function'` (`dropbox.js`) name functions that live only inside `connections.js` since the 2026-09-05 refactor, so the guard is always false. Focus sent every task's age as 0; About ignored `createdAt`; the wake handler skipped the offline refresh.

**Fix (v2.91.1):** call `Today.use('connections')` directly; ages use `lastActive || createdAt || _getCreatedFromId(id)`, as triage does. `meeting.js:169` was checked and is correct (same-closure function). `component-contract-test` now rejects any `typeof _x === 'function'` guard whose name is not declared in the same file or published as a property.

---

## BUG-104 — Web enrichment (↗) always came back empty

**Status:** ✅ v2.90.53 — verified by the owner, 2026-09-27.

**Symptom:** No ↗ indicator or focus card for any task since mid-September.

**Root cause:** `5ee16211` (2026-09-14) switched `task-enrich` to Claude Haiku 4.5 but kept `web_search_20260209`, which needs Opus 4.6+/Sonnet 4.6+/Sonnet 5. Every request was rejected; the function logged it, broke out of its loop and returned `200 {card:null}`, which the client caches permanently as `no_result`. `task-enrich-test` asserted both the incompatible pair and the `200 null` degradation.

**Fix (v2.90.53):** `web_search_20250305` for Haiku; provider errors return 502 (429 passed through) so they stay retryable; client cache entries carry `v: 2` and unversioned `no_result` entries are retried once.

---

## BUG-103 — Yesterday’s dismissal hides today’s nudge

**Status:** ✅ v2.90.54 — verified by the owner, 2026-10-05: the next morning's line appeared on the other device after a dismissal the day before.

**Symptom:** A new daily nudge failed to appear on the task list after midnight, even with open tasks and a line visible in About.

**Root cause:** `_DISMISS_SYNC` sent only `'1'` for a per-day dismissal, with no source day. `mergeRemoteData()` wrote any incoming `'1'` to `day_nudge_dismissed_<today>`, so yesterday’s last Dropbox snapshot could suppress today’s strip. The same flaw applied to its legacy aliases and the Sunday badge seen flag. The live report’s exact local flag was not available, but the old merge reproduced the mechanism in a failing browser test.

**Fix (v2.90.54):** Backups carry one source-local `per_day_dismiss_date`; only a matching current-day date allows registry flags to merge. Undated old snapshots are ignored; deliberate same-day dismissal still propagates. The browser test covers stale, undated, and current-day input plus the outgoing date. An already-written local flag is not automatically removed, since it could reflect an intentional tap. Verify on two updated devices across a day boundary.

---

## BUG-102 — Triage review opened on Keep all

**Symptom:** Opening evening review by keyboard put the accent focus ring on Keep all immediately. It looked like the bulk decision was selected, and a second Enter would apply it without the user moving to that action.

**Root cause:** `triageExpand()` passed the Keep all button as `_a11yOpenDialog()`'s `initialFocus`. The dialog title already supplies the accessible name but was not programmatically focusable.

**Fix (v2.90.49):** The title is a programmatic-only (`tabindex="-1"`) focus target with no action-style ring. Tab reaches Keep all deliberately; Enter on the title does nothing. The shared dialog trap now handles Tab/Shift+Tab from a static initial target and excludes display-hidden controls from its focusable set. Browser regression covers entry, both Tab directions, harmless Enter, axe, and Escape. Sheet spacing is unchanged.

---

## BUG-101 — Morning-nudge reactions remained active during focus

**Symptom:** Tap a spoken morning nudge to reveal “landed / not really”, then start focus. The sentence receded, but the reaction choices stayed bright, pointer-active, and keyboard-focusable.

**Root cause:** `#dayNudgeReact` is a sibling of the nudge button (correctly avoiding nested buttons), so the `.morning-nudge` focus selector did not cover it visually or in `_setFocusInert()`.

**Fix (v2.90.47):** The sibling reaction strip joins the nudge’s existing focus recede treatment and the reversible `inert`/`aria-hidden` state. A browser regression opens a real spoken-line reaction, starts focus, verifies the strip recedes and cannot take focus, then verifies the choices return after Escape. Task-list mutation handling is unchanged.

---

## BUG-100 — Evening triage Review remained reachable during focus

**Symptom:** In focus mode, the evening triage bar receded to 8% opacity and ignored pointer input, but its Review button still appeared in keyboard and assistive-technology navigation. Axe then reported low contrast for the bar text and button, even after focus-entry motion had settled.

**Root cause:** `_setFocusInert()` isolated non-focused rows, panels, and the morning nudge but omitted `#triageBar`; the CSS recede treatment alone did not change its accessibility state.

**Fix (v2.90.46):** The bar joins the existing reversible `inert`/`aria-hidden` focus state. Its visual treatment does not change. A clock-independent browser regression forces the bar visible, proves the previous omission fails, then verifies focus-mode axe and that Review returns to keyboard navigation after Escape.

---

## BUG-099 — Completed triage asks again on another device

**Symptom:** Triage was completed on one device, then appeared again on another device during the same evening. First reported 2026-09-21; an all-`Keep` pass was the likely path.

**Root cause:** completion stored `triage_dismissed` locally, but `triageApplyAll()` made its immediate one-shot Dropbox upload conditional on a task moving or being marked done. All-`Keep` therefore waited for `triageClose()` after the completion-summary timer; suspending or closing the first device in that interval left no remote dismissal. The direct `dropboxBackup(true)` calls also bypassed the normal pending/retry queue. Separately, merge only adopted a remote dismissal: if a stale device overwrote the single Dropbox snapshot with a blank field, a device that still held today's completion did not mark the merge changed and therefore did not restore the remote copy.

**First fix (v2.90.37):** completion, close, and undo queue the retrying autosave path immediately. Same-day dismissal merge works in both directions: a remote completion applies locally, while a local completion against a blank remote reports a merge change and heals Dropbox. Browser tests cover all-`Keep` immediate scheduling and both merge directions.

**Recurrence (2026-09-23):** phone completed triage, but the computer's prompt stayed visible beyond 10 seconds. On a desktop's first open since the previous day, cold-start sync merged today's dismissal, then `applyNewDayCleanup()` unconditionally removed it. Deferred sync bookkeeping could upload that blank field back to Dropbox. A failing browser reproduction confirmed both the lost local dismissal and the blank upload. This ordering and reset predate module extraction; the v2.90.37 merge's changed flag could make the blank upload sooner, but was not the underlying bug.

**Follow-up fix (v2.90.44):** new-day cleanup retains a dismissal dated today and clears only older/invalid dates. The browser regression runs the real first-open pull → cleanup → backup sequence with mocked Dropbox and checks the local flag, hidden prompt, and upload payload. A separate test confirms yesterday's dismissal still clears. Targeted suites passed; the full gate recorded an unrelated focus-mode accessibility flake.

**Verified ✅ (the owner, 2026-10-06).**

---

## BUG-098 — Header shoved off the top when a task near the bottom enters focus

**Status:** ✅ v2.82.4 — verified 2026-09-07

**Symptom:** Desktop. Clicking a task near the bottom of the list to enter focus makes the top nav slide up and away while the task moves into place — an awkward double motion. Tasks near the top don't show it.

**Root cause:** Focus locks scroll with `body { position: fixed; top: -scrollY }` and animates `top` to nudge the task into view. The header is `position: sticky`, and sticky has nothing to stick to inside a fixed body: it sits at the top of the body, which is already off-screen by `scrollY`, and then rides the nudge. Near the top `scrollY` is small so it went unnoticed.

**Fix (v2.82.4):** The lock adds `body.focus-locked`; under it the header is `position: fixed; top: 0`, exactly where sticky had it, and the body is padded by the header's height so nothing below shifts when it leaves the flow. `_doUnfix()` clears both. Alongside, the recede now covers the chrome as asked: header, morning nudge and triage bar dim and blur on the row beat; only the add bar and its mic buttons stay crisp. The header keeps pointer-events so its buttons still exit focus. Test 3b in `focus-test`.

**Verification:** Scroll so a task sits near the bottom, click it. The header should stay put and soften; the task and timer should settle in one motion. Escape restores everything. Compare with a task near the top — same feel.

---

## BUG-097 — Header date stays on yesterday when the app is open across midnight

**Status:** ✅ v2.82.2 — verified 2026-09-07

**Symptom:** With the app open past midnight (common on desktop), tasks, habits and the nudge roll to the new day but the date under the TODAY logo keeps showing yesterday until a reload.

**Root cause:** `#dateTag` was written once inside `init()` and nowhere else. `checkNewDay()` handles everything else at the boundary but never touched the header.

**Fix (v2.82.2):** `window._dateTagRefresh(animate)` in `index.html` computes the same string and, when it differs, crossfades: fade out over `--dur-mid`, swap, fade in over `--dur-slow` with `--ease-out` and a 3px rise. `checkNewDay()` calls it with `animate = true` right after `applyNewDayCleanup()`. Reduced motion swaps without animating. Nothing reloads and the splash does not reappear. Motion notes in `design/Motion.md`; test 12 in `day-lifecycle-test`.

**Verification:** Leave the app open across midnight (or set the clock forward with the tab open). The date should fade to the new day within a second of the boundary, with no flash of the splash screen.

---

## BUG-096 — "Clear all memory" left the companion slots intact, and the next sync undid the rest

**Status:** ✅ v2.82.1 — verified 2026-09-07

**Symptom:** Found while scoping 12d. Tapping *clear all memory* in the Memory panel wiped the AI hypotheses and the older pattern counters but left `returningTasks`, `taskOutcomes`, `obligationHistory`, `obligationLanguageTally`, `taskAgeBuckets`, `spokenLines` and `recentConversations` untouched — the most personal data in `appMemory`, including what the user has asked the AI. Worse: even the parts it did clear came back on the next Dropbox sync, because `_mergeAppMemory` unions every dated row and every hypothesis id from the remote copy with no notion of a clear having happened.

**Root cause:** `_memoryClearConfirm` predates the 12a/12c slots and was never extended. And `appMemory` had no clear-watermark — reflections solved the same resurrection problem with `today_reflections_cleared_at`, but memory never got the equivalent, so "clear" was local-only and short-lived on any synced device. That violates the hard constraint in `design/Personalization.md`: memory must be clearable, and deletion must trace through.

**Fix (v2.82.1):**
- `_memoryClearConfirm` now clears all seven slots and `recentConversations`, keeps `taskOutcomesBackfilled` true (re-seeding would resurrect what was just cleared), sets `appMemory.clearedAt`, tombstones the cleared hypothesis ids in `clearedHypothesisIds`, and pushes a backup promptly.
- `_mergeAppMemory` takes the max watermark across devices and drops rows from before it in all six dated-row unions (`taskOutcomes`, `spokenLines`, `obligationHistory`, `moments`, `recentCompletedTasks`, `recentConversations`) — on **both** sides, so a clear on one device propagates to the other rather than being undone by it. Hypothesis items carry no date and use the id tombstones instead.

**Documented edge:** rows carry a date-only field, so the watermark compares by day; a row from the same day as the clear is accepted. A handful of same-day rows can therefore survive. Chosen over the alternative, which would drop fresh rows written after the clear.

**Not changed:** max-wins scalars (`bestStreak`, `focusMinutesTotal`) still merge back. They are not personal in the way the cleared slots are, and full-clear already kept `focusMinutesTotal` deliberately.

**Tests:** `memory-panel-test` seeds every slot and asserts each is cleared, tombstones recorded, watermark set. `dropbox-test` exercises the watermark in both directions and the tombstones on both sides. One assertion was initially written against `localStorage` and passed vacuously false — the harness stubs `_saveMemory`; removed.

---

## BUG-095 — Task, habit and Ask inputs are saved to the browser's autofill store

**Status:** ✅ v2.81.5 — verified 2026-09-07

**Symptom:** A bubble appears above the add-task bar showing previously typed text. Reported by the owner with a screenshot: *"there is a strange tooltip on top of the task input bar what is this, never seen it."* It is Chrome's own form-autofill suggestion list — it renders *above* the field because the add bar is pinned to the bottom of the viewport, which is why it does not look like the usual dropdown. It only appears once the browser has stored entries for that field and the typed prefix matches, which is why it had not been seen before.

**Root cause:** `#newTask` (index.html:4316), `#habitInput` (4141) and `#aiNlInput` (4392) carry no `autocomplete` attribute, so the browser stores and re-offers their values. The convention already exists in the codebase and is applied to the credential and name fields — `#meetingNamePromptInput` (4360), the dynamically rendered API-key inputs (`connections.js:616`) and `#meetingNameInput` (`meeting.js:64`) all set `autocomplete="off"`. The three fields that carry the user's *content* were simply missed.

**Why this is more than cosmetic:** Rule 32 states TODAY's promise is the absence of observation, and the privacy model is that task data is local and user-owned. Without `autocomplete="off"`, every task title, habit name and question asked of the AI is copied into the browser's own autofill store — outside the app, outside Dropbox, and outside anything the app can clear. It survives disconnecting Dropbox and the Connections "Forget" flows, and it syncs to the user's Google account when Chrome sync is on. The Ask input is the most exposed of the three, since it holds free-form questions about the user's life.

**Fix (v2.81.5):** added `autocomplete="off"` to all three inputs. Deliberately *not* copying the full attribute set used on the name/key fields — `spellcheck="false"` and `autocorrect="off"` make sense for names and API keys but not for task prose, where they are typing aids the user may want. That is a separate UX decision, not part of this defect.

**Note:** stops future storage only. Values the browser has already saved must be cleared from Chrome's own autofill settings — the app cannot reach them, which is itself part of why the gap mattered.

---

## BUG-094 — "Undo" persists into the reflection step, where it reads as undoing the wrong thing

**Status:** ✅ Verified v2.80.6 via accepted iOS Simulator reproduction 2026-09-04

**Symptom:** After triage completes, the "All sorted" screen shows the reflection prompt — either the one-time opt-in ("Remember how days felt?" with *Remember* / *Not for me*) or the feeling picker. An "Undo" button sits directly beneath those choices, reading as a third, quieter option in the same group. Reported by the owner: *"i see undo, what does it undo? i am not sure if that is what i expect to see as a cta at these context."*

**Root cause:** `#triageUndoBtn` is shown when triage completes (`triage.js:455`) and only hidden once a feeling is selected (`reflections.js:202`), so it stays on screen through the whole reflection step — a step it has nothing to do with. Its label is the bare word "Undo" with no scope, while `triageUndo()` restores a full pre-triage snapshot: `manualTasks`, `doneIds`, `soonTasks`, `pastTasks` and the checked/unchecked id lists, then clears the dismissed flag, re-renders and pushes a Dropbox backup.

The combination is what makes it a real defect rather than a wording nit: the mislabelled affordance is also the destructive one. Read as "dismiss this question" or "undo my answer" — both natural readings in that position — it silently discards every sorting decision just made.

**Fix (v2.80.6):** Label changed to "Undo sorting" so the scope is explicit. Deliberately *not* hidden during the reflection step: the reflection appears immediately after triage, so those seconds are the main window in which a user would notice they mis-sorted. Removing the escape hatch to fix the ambiguity would trade one problem for another. Naming the scope fixes the reading without closing the exit.

**Verified:** The exact three-task completion flow passed in Mobile Safari 26.3 on an iPhone 17e simulator: the completion overlay remained visible and the control read “Undo sorting”. The owner accepted the simulator result as sufficient verification on 2026-09-04.

---

## BUG-093 — ↩ and ↗ enrichment indicators flash on tap on mobile

**Status:** ✅ Verified v2.80.5 via accepted iOS Simulator reproduction 2026-09-04

**Symptom:** On mobile, the Gmail (↩) and agent (↗) enrichment indicators briefly flash visible when tapping a task that has enrichment. The flash is random-feeling because users don't associate tapping with indicator visibility.

**Root cause:** Same class as BUG-079. `.task:hover .gmail-indicator` and `.task:hover .agent-indicator` were both outside any `@media (hover: hover)` block. Touch devices briefly fire `:hover` on tap, making the indicators momentarily visible.

**Fix (v2.80.4):** Both hover rules wrapped in `@media (hover: hover)`. On mobile, indicators are only visible during the arrive animation (on first enrichment) and inside focus mode.

**Verified:** Mobile Safari 26.3 on an iPhone 17e simulator rendered both indicators at opacity 0 after a synthesized tap in a non-hover touch environment. The owner accepted the simulator result as sufficient verification on 2026-09-04.

---

## BUG-092 — Task cards don't age visually on mobile

**Status:** ✅ Verified v2.80.3 via accepted iOS Simulator reproduction 2026-09-04

**Symptom:** Card aging (opacity 0.75/0.55/0.35 for young/mid/old tasks) visible on desktop PWA but absent on mobile — all cards render at full opacity regardless of age.

**Root cause:** BUG-079 (v2.66.1) wrapped the age-bucket opacity rules inside `@media (hover: hover)` to fix an iOS tap-flash: touch devices briefly fire `:hover` on tap, making the tapped task appear bright (0.85) while aged neighbours stayed at 0.35 — perceived as "tasks dimming when another is tapped." The fix removed the unintended hover-restore on mobile, but also silently removed aging entirely.

**Fix (v2.80.3):** Age-bucket opacity rules moved global (applied on both platforms). Only the `:hover` restore (0.85) stays inside `@media (hover: hover)` — touch devices have no `:hover` rule to misfire.

**Verified:** Mobile Safari 26.3 on an iPhone 17e simulator assigned an eight-day-old task the `old` bucket and computed opacity `0.35`. The owner accepted the simulator result as sufficient verification on 2026-09-04.

---

## BUG-090 — `task-enrich` Netlify function returned 500 on every call

**Status:** ✅ Verified v2.77.7
**Files:** `netlify/functions/task-enrich.js`, `assets/task-enrich.js`

**Symptom:** Every `/.netlify/functions/task-enrich` request returned HTTP 500, so enrichment cards never appeared from task-add or focus entry. The client treated 5xx as transient and retried on every later open.

**Root cause:** The function required `process.env.ANTHROPIC_API_KEY`, while the user's Claude key lives client-side in Connections. It rejected the request before parsing the body, so the key could never reach the function.

**Fix:** Parse the body first and resolve the key as the server environment value or the sanitized client key. The client includes `_aiGetKey('claude')`; absence of both keys is a clear 400 rather than an internal 500. Verified by the owner after v2.77.7. The provider/function contract now has dedicated non-live coverage in `task-enrich-test.mjs`.

---

## BUG-089 — "Open in Mail" opens the browser before the native Mail app

**Status:** ✅ v2.81.5 — verified by the owner, 2026-10-06

**Symptom:** Tapping "Open in Mail ↗" opens Chrome first, which then hands off to the mail client. The owner, 2026-09-02: *"first opened chrome then opened the mail client app, with an email draft"*, with `mailto:notifications%40kry.se?subject=…` visible in Chrome's address bar.

**Root cause:** the v2.77.6 attempt added `target="_blank"` on the reasoning that it would let the PWA shell delegate to the OS Mail handler. It does the opposite: `_blank` requests a new *browsing context*, so a browser is opened by definition; the browser then sees a scheme it cannot render and forwards it to Mail. That is the two-step hop.

**Fix (v2.81.5):** `target` removed; the click handler calls `window.location.href` instead. A same-context navigation to a non-HTTP scheme is intercepted by the OS protocol handler before any page load, so no browsing context is required. The `href` stays on the anchor so long-press and right-click → copy address still work.

Two adjacent defects fixed in the same place:
- **Address encoding.** The whole address was run through `encodeURIComponent`, producing `notifications%40kry.se`. Most clients decode it; it is not the correct form and not all do. `@` is now left intact in the mailto path.
- **Silent truncation.** Handlers commonly cut `mailto` around 2 KB, mid-sentence and without error. The body is now capped at ~1900 characters. The full draft stays visible in the block with its Copy button, so nothing is lost.

**Found while testing the cap:** trimming by string index can split a surrogate pair, and `encodeURIComponent` throws `URIError` on a lone surrogate — so a draft containing an emoji would have crashed the flow rather than shortened it. Now trims by grapheme via `Intl.Segmenter`, the same idiom `task-bounce.js` uses for BUG-087.

**Tests (post-v2.82.2):** the builder is extracted to `_mailtoDraftHref()` in `util.js` — pure, so `scripts/mailto-test.mjs` (17 cases) runs in Node with no browser: literal `@` in the address, the exact production-report form, the 1900 cap with a body that still decodes and is a prefix of the original, accents + emoji and a ZWJ family sequence trimmed on grapheme boundaries with no lone surrogate, null/empty inputs, and the 20-grapheme floor from both sides. One robustness addition beyond the refactor: a lone surrogate already present in the draft is dropped by a plain scan rather than thrown on — not a lookbehind regex, which is a parse-time error on older Safari and would take all of `util.js` down. Making `util.js` loadable in Node needed one change: its single top-level DOM write, `window.showStatus`, is now guarded.

**Pre-verification caveat:** if an iOS standalone PWA routes all outbound navigation through the default browser regardless of scheme, the hop may persist and would be a platform constraint rather than an app defect. `target="_blank"` guaranteed it, so removing it can only improve matters — but only a real device settles whether it is now direct.

**Verified ✅ (the owner, 2026-10-06).**

---

## BUG-088 — Inline AI helper stayed behind when its task was reordered

**Status:** ✅ Verified v2.77.3 on real device 2026-08-29
**Introduced:** v2.72.0
**Files:** `assets/assistant.js`, `assets/drag.js`, `assets/connections.js`

**Symptom:** Reordering a task while its inline helper was visible could leave that helper beneath a different task; a full rebuild could remove it.

**Root cause:** The helper is a full-width sibling while reorder controllers move task elements only. There was no reattachment path for an already-visible helper.

**Fix:** `_aiReanchorSuggestion()` resolves the owner from `_aiCurrentSuggestion.taskId` and moves the existing helper immediately after the current task element. Persisted reorder paths and `renderManual()` call it without resetting exposure or outcome state.

---

## BUG-087 — Emoji disappear or render broken in the animated task input

**Status:** ✅ Verified v2.77.2 via Safari and accepted iOS Simulator reproduction 2026-09-04
**Introduced:** v2.67.0 (animated task-input mirror)
**File:** `assets/task-bounce.js`

**Symptom:** Emoji typed into the task input can disappear or render as broken glyphs. The native input value is still correct, but its text is transparent while motion is enabled, so only the broken visual mirror is visible.

**Root cause:** The mirror rebuilt text with `val[i]`, which indexes UTF-16 code units rather than visible characters. A surrogate-pair emoji—and the multiple code points used by modifiers, flags, and joined emoji—was split across separate DOM spans, preventing the browser from shaping it as one glyph. Length and insertion calculations used the same incorrect unit.

**Fix (v2.77.2):** Segment both old and new values into Unicode grapheme clusters with `Intl.Segmenter`, use those arrays for insertion/bulk math and mirror spans, and retain `Array.from(text)` as a surrogate-safe fallback. The native input, IME path, task value, storage, and sync formats are unchanged.

**Verified:** Desktop Safari 26.6 preserved complex emoji through entry, persistence, and rendering. Mobile Safari 26.3 on an iPhone 17e simulator also preserved `😀`, `👍🏽`, `🇸🇪`, and `👨‍👩‍👧‍👦` through a WebKit input event, storage, and the animated mirror. The owner accepted the simulator result as sufficient verification on 2026-09-04.

---

## BUG-086 — Memory completion rate exceeded 100%

**Status:** ✅ Verified v2.75.13
**Files:** `assets/memory-panel.js`, `assets/day-lifecycle.js`, `assets/dropbox.js`

**Symptom:** Memory could say “completes 163% of tasks added — 80 done of 49 added.”

**Root cause:** The numerator counted every completion, including carried-over and Trello work, while the denominator counted only tasks manually typed that day. The two values described different populations.

**Fix:** Daily history stores `dayStartCount`; both completion-rate readers use `dayStartCount + tasksAdded` when available and fall back for older rows. Dropbox merges the snapshot with `Math.max`, and the label now says “tasks on the list.” This was the fourth root cause after earlier counter-reset, migration, and sync-artifact fixes.

---

## BUG-085 — NEW WEEK nudge names tasks completed before midnight

**Status:** ✅ Fixed v2.71.25
**File:** `assets/about.js` — `_fetchMondayIntention()`

**Symptom:** On Monday morning, the NEW WEEK nudge (About panel, `sundayBlock`) mentioned specific task names ("Unpack", "Move travel costs") even though all tasks were completed and cleared before midnight. Nothing was pending.

**Root cause:** `_fetchMondayIntention()` passes `_memoryForAI('weekly')` as context, which includes `suggestionHistory` — a log of AI suggestions made for specific tasks (with their exact text). When the task list is empty, the prompt asked the AI to be "specific, not generic," so it reached into `suggestionHistory` and named historical tasks as if they were still pending.

**Fix (v2.71.25):** Added `listIsEmpty` flag derived from the filtered task arrays. When the list is empty, the task instruction explicitly says "Do not name any tasks; the list is empty and clear." When tasks are present, the instruction says "Only name tasks from the list above, not from history." System prompt updated: "Speak about how this person works, not about specific tasks unless they appear in the current list."

---

## BUG-084 — Checkmark confetti offset on mobile

**Status:** ✅ Verified v2.71.8
**File:** `assets/celebration.js` — `fireEmberDrift()`

**Symptom:** On mobile, checking a task draws the confetti away from its checkbox. Desktop placement is correct.

**Root cause:** `.task-check.getBoundingClientRect()` supplies CSS viewport coordinates, but the celebration canvas draws in backing-buffer coordinates sized from `window.innerWidth`/`innerHeight`. Mobile Safari can render the CSS canvas at `100dvh`, a different height from that buffer, and scales the unchecked client coordinate into the wrong visible position.

**Fix (v2.71.8):** `fireEmberDrift()` converts incoming client coordinates through `#celebCanvas.getBoundingClientRect()` into backing-buffer coordinates before spawning particles. The conversion also accounts for a non-zero canvas offset. Desktop and all-done origins are unchanged.

**Verified:** Real-device iPhone PWA — confetti burst originates at its checkmark in both ordinary and final task flows, with browser chrome expanded and collapsed.

---

## BUG-083 — Past→Soon revive causes black screen, interface unresponsive

**Status:** ✅ Verified v2.77.10 via accepted iOS Simulator reproduction 2026-09-04
**Introduced:** unknown
**Affects:** PWA contexts with GPU compositing (confirmed: Chromium desktop; likely iOS Safari too)
**File:** `assets/zones.js` — `reviveFromPast()`
**Family:** BUG-004 → BUG-056 → BUG-071 → BUG-083

**Symptom:** After tapping "↩ soon" on a past task and selecting a reason, the interface goes black and is completely unresponsive. Only the task input bar is faintly visible but unclickable. After page refresh, the task has correctly moved to Soon (data saves fine).

**Root cause:** `renderSoon()` transitions `#soonSection` from `display:none` → `display:block` for the first time during a revive. iOS Safari's GPU compositor layer for `#main-app` goes stale on this visibility change and blacks out the screen — same mechanism as BUG-004/056/071.

**Fix (v2.71.13):** `reviveFromPast()` in `zones.js` runs an inline `#main-app` display-toggle IIFE after the renders. Equivalent to `_forceRepaint()` in `dropbox.js`, but inlined since that function is scoped inside `_onWake` and not exported. Diagnostic logging was retained through verification.

**Later cleanup (local v2.99.0):** after the September 4 accepted verification, remove temporary `_reviveDiag` / `_reviveDiagAsync` console snapshots and their 250ms probe timer. Preserve the compositor/focus guards and actual render-error reporting.

**Regression (confirmed v2.77.10):** The display-toggle fix itself causes a new stuck state when focus mode is active during the revive. `display:none` on `#main-app` tears down the focus UI while leaving `.focusing` on the element — result: all tasks dimmed/blurred, focus panel gone, clicks in the zone-list area blocked by the existing `.zone-list` early-return guard so the user can't escape. Only clicking the add bar (outside `.zone-list`) triggers `closeUI(false)` and restores the DOM.

**Fix (v2.77.10):** Added `if (el.classList.contains('focusing')) return;` guard to the display-toggle IIFE. When the compositor is already engaged for focus mode, the `soonSection` flash risk is negligible; skipping the toggle prevents the regression.

**Verified:** Two consecutive Past → Soon revives passed in Mobile Safari 26.3 on an iPhone 17e simulator; after each, `#main-app` remained displayed at opacity 1, non-inert, and the task input accepted interaction. The owner accepted the simulator result as sufficient verification on 2026-09-04.

---

## BUG-082 — Post-triage done counter shows 0 after same-day triage

**Status:** ✅ Verified fixed (v2.71.34; verified 2026-08-25 by the owner on real device)
**Introduced:** unknown
**File:** `assets/about.js`

**Symptom:** After triage / "clear done", About weekly graph and Flow % showed 0 done tasks for today.

**Root cause:** Both spreads computed done count from `manualTasks.filter(t => doneIds.has(t.id))`. `_clearAllDone()` in `task-actions.js` removes tasks from `manualTasks` AND calls `doneIds.delete(t.id)` — so both are empty after a clear. The v2.71.20 fix added `...pastTasks` to the graph bar spread but `pastTasks` doesn't hold cleared done tasks either; the v2.71.33 attempt was also wrong for the same reason.

**Fix (v2.71.34):** Both graph bar (line 229) and Flow % (line 185) now call `_doneTodayCount()` — a timestamp-based counter in `dropbox.js` that reads the check/uncheck log in localStorage, survives task clearing because it never relies on `doneIds` or `manualTasks`.

**Verified fixed:** ✅ 2026-08-25 (the owner, real device)

---

## BUG-081 — Task count shows done > total after triage ("8 of 5")

**Status:** ✅ Fixed (v2.69.10, 2026-08-20)

**Symptom:** The "X of Y" counter under the logo showed impossible values like "8 of 5" immediately after completing triage.

**Root cause:** `updateStats()` in `assets/task-actions.js` computed `total` from only current today tasks (`trelloTasks + manualTasks`) but computed `done` from both current and past tasks (`[...all, ...pastTasks].filter(doneIds)`). After triage, `_postTriageDone` moves tasks checked off during the day from `manualTasks` into `pastTasks` — shrinking `total` — while those same tasks' IDs remain in `doneIds` and continue to contribute to `done`. With 8 tasks completed during the day and 5 undone tasks kept, `total` became 5 and `done` became 8.

**Fix (v2.69.10):** Compute `pastDone = pastTasks.filter(doneIds).length` and include it in both `total` and `done`. The two values now share identical domains: `done` can never exceed `total`.

---

## BUG-080 — Soon and Past zones auto-expand on re-render

**Status:** ✅ Fixed (v2.69.9, 2026-08-20)

**Symptom:** The Soon and Past zones loaded expanded on app start (they should start collapsed). They also randomly re-expanded during normal use — e.g. after pulling a task from Soon into today.

**Root cause:** `renderSoon()` and `renderPast()` in `assets/zones.js` unconditionally set `list.hidden = false`, removed the `hidden` attribute, and flipped the chevron to the open state on every call — including re-renders triggered by task pulls, stats updates, and any other action that refreshes those zones. The HTML default (`aria-expanded="false"`, `hidden` on the list) was overridden on the very first render call.

**Fix (v2.69.9):** Both functions now check whether the section was previously hidden (`section.style.display === 'none'`). On first appearance only, the zone starts collapsed. On subsequent re-renders, the current expanded/collapsed state is preserved.

---

## BUG-076 — Splash exit leaves `O` / `AY` visible

**Status:** ✅ Verified fixed (v2.65.3; verified 2026-08-20 by the owner on real device)
**Introduced:** v2.64.24 (per-letter WAAPI exit)
**Files:** `index.html`, `assets/splash.js`, `scripts/splash-test.mjs`

**Symptom:** During the staged splash dismissal, `TO` and `DAY` normally fade smoothly before the star burst, but Safari could leave `O` and `AY` visible while the poem lines continued fading. Intermittent, not reproducible in Chromium.

**Root cause:** The exit created five accelerated opacity animations in two same-turn sibling batches: T/O, then D/A/Y 150ms later. Their final invisibility existed only in WAAPI `fill: 'forwards'`; no underlying opacity was written. The surviving letters match the later siblings in each batch, consistent with a WebKit compositor/fill handoff race.

**Fix (v2.65.3):** Static `#splash-word-to` and `#splash-word-day` wrappers now own one animation each. `_fade()` persists `style.opacity = '0'` beneath the animation, preventing a lost fill state from revealing content. Individual letter spans own no animations.

**Verified fixed:** ✅ 2026-08-20 (the owner, real device)

---

## BUG-075 — Tagged-task shimmer flashes when hover overlaps arrival

**Status:** ✅ Verified fixed (v2.64.20; verified 2026-08-15 by the owner on real device)

**Symptom:** Adding a task in `tag: task` format could show a short, differently timed flash instead of the established two-pass shimmer. Hovering tags could also look inconsistent immediately after insertion.

**Root cause:** New tasks started the arrival shimmer asynchronously through `IntersectionObserver`, while desktop hover was wired immediately. If the row appeared beneath a stationary pointer, `_soon-shimmer` could start first and `task-tag-shimmer` would be added on top of it. The later CSS hover rule won, and the shorter hover animation's `animationend` caused both independent cleanup listeners to remove their classes before the arrival animation completed.

**Fix (v2.64.20):** One exclusive tag-shimmer state owns pending, arrival, and interaction phases. Arrival reserves the state synchronously before observer delivery, so hover cannot interrupt it. Both animation classes share the exact same gradient declaration; only their intentional timing differs. The smoke test recreates the overlapping mouseenter and verifies priority, cleanup, and colour parity.

**Verified fixed:** ✅ 2026-08-15 (the owner, real device)

---

## BUG-074 — Shared poem link crashes in Netlify Edge Function

**Status:** ✅ Verified fixed (v2.64.12; verified 2026-08-15 by the owner on production)

**Symptom:** Opening a shared URL such as `/poem.html?date=2026-08-12` returned Netlify's “This edge function has crashed” page with HTTP 500. The static poem page never loaded.

**Root cause:** The edge function fetched `assets/poems.js` and removed `const POEMS =` only when that declaration appeared at the start of the file. The corpus begins with header comments, so the replacement did nothing. The generated body began `return // TODAY…`; automatic semicolon insertion made it return `undefined`. Parsing did not throw, so execution left the guarded block and crashed on `POEMS.length`.

**Fix (v2.64.12):** Extract through the actual declaration regardless of leading comments, evaluate the array as a parenthesized expression, require an OK asset response and an array result, and guard `poemForDate()` against non-arrays. Strip stale byte-length/encoding headers after rewriting HTML. The smoke test runs the handler against the real corpus and separately proves malformed input serves the static fallback.

**Verified fixed:** ✅ 2026-08-15 (the owner, production)

---

## BUG-073 — Focus Ask refers to lateness without a time value

**Status:** ✅ Verified fixed (v2.64.9; verified 2026-08-15 by the owner on real device)

**Symptom:** A late-night Focus Companion question could say “this late” without naming what time it was, making the observation feel incomplete.

**Root cause:** The context payload included only the broad `late night` label. The model could infer lateness but had no clock value to cite.

**Fix (v2.64.9):** The payload includes the device-local hour and minute alongside the broad period. The prompt requires that exact value whenever it refers to time, while leaving the model free to omit time when another signal is more useful.

**Verified fixed:** ✅ 2026-08-15 (the owner, real device)

---

## BUG-072 — Triage flow never completes after "Let go" is tapped

**Status:** ✅ Verified fixed (v2.61.6; verified 2026-08-20 by the owner on real device)
**File:** `index.html` — `triageShowReason`, `renderTriageList`

**Symptom:** After making all triage decisions including "Let go" on one or more tasks, the completion screen never appeared. The overlay stayed open with decided tasks showing badges.

**Root cause:** `triageShowReason(id)` only manipulated the DOM — it replaced the card's action buttons with reason chips but never set `triageDecisions[id]`. When any other card was decided, `renderTriageList()` re-rendered the entire list, wiping the reason chips. The "Let go" intent was lost; `remaining` never reached 0 and `triageApplyAll()` never fired.

**Fix (v2.61.6):** `triageShowReason(id)` now commits `triageDecisions[id] = 'letgo'` immediately and calls `triageApplyAll()` or `renderTriageList()` via the normal path. `renderTriageList()` injects reason chips inline for any letgo task awaiting a reason.

**Verified fixed:** ✅ 2026-08-20 (the owner, real device)

---

## BUG-071 — App blank on wake / PWA background return during focus mode

**Status:** ✅ v2.61.5 — verified 2026-09-07
**Family:** BUG-004 → BUG-056 → BUG-071 (third recurrence)
**File:** `index.html` — `_onWake`, `_forceRepaint`

**Triggers:** Two confirmed:
1. Mac sleeps with PWA in foreground while focus mode is active → wakes → app blank
2. PWA sent to background (Cmd+Tab or lock screen) while in focus mode → return → app blank

**Root cause:** GPU compositor layers go stale when the app is hidden. `_forceRepaint` toggles `display:none/''` to force layer invalidation, but the repaint schedule was capped at 5000ms — not enough for some GPU init times. The PWA-background case adds a second trigger path (short background, not a sleep) that was hitting the same blank via the same `visibilitychange → _onWake` flow.

**Fix (v2.61.5):**
- `_forceRepaint` now skips passes if `document.visibilityState === 'hidden'` (no point repainting while hidden)
- Repaint schedule extended: 500 / 1500 / 3000 / 5000 / 8000 / 12000ms
- `_wakeFocusCheck()` runs alongside every repaint: calls `_focusReanchor()` to re-attach `.focused` if sync re-rendered it away, and corrects `body.top` drift if the focused task scrolled out of viewport

---

## BUG-070 — Undo toast reason chips unclickable on narrow screens

**Status:** ✅ Verified fixed (v2.61.4; verified 2026-08-15 by the owner on real device)

**Symptom:** After deleting a task, the undo toast appeared with four reason chips (not relevant, no energy, lost interest, replaced), but only the Undo button was tappable. The chips were unreachable.

**Root cause (v2.61.3):** `#undoToast` used `flex-direction: row; flex-wrap: wrap` — the chips and the "Task removed [Undo]" row shared the same flex row. On narrow screens, chips extended off the right edge of the viewport and were unclickable.

**Fix 1 (v2.61.3):** Changed toast to `flex-direction: column; align-items: flex-start` with `max-width: min(420px, calc(100vw - 32px))`. Added `width: 100%` to `.undo-main` and `#undoReasonRow`. Changed chip separator from `border-left` (side-by-side) to `border-top + padding-top` (stacked below).

**Root cause (v2.61.4):** After the layout fix, there was still no visible feedback when a chip was tapped — the row dimmed to 35% opacity silently and the toast stayed on screen indefinitely.

**Fix 2 (v2.61.4):** `_recordDeleteReason(reason, btn)` highlights the selected chip, dims the other chips, and auto-dismisses the toast after 800ms.

**Verified fixed:** ✅ 2026-08-15 (the owner, real device)

---

## BUG-069 — Poem OG preview may show wrong poem for southern-hemisphere users

**Status:** 🚫 Rejected (platform limitation — won't fix)
**Introduced:** v2.59.1 (Netlify edge function for poem OG meta)
**File:** `netlify/edge-functions/poem.js`

`poem.html` uses `_SOUTHERN_TZ` to detect southern-hemisphere timezones client-side and flip the season by +6 months, so the poem matches the local season. The edge function runs server-side and has no access to the viewer's timezone — it can only use the date from the `?date=` param. As a result, the `og:description` (shown in OG link previews) is computed without the hemisphere flip, and may show a different poem than what the page renders for southern-hemisphere users.

Accepted edge case: affects a small minority of users, and only in the link preview — the page itself shows the correct poem. Server-side TZ detection would require a geolocation lookup, which is not worth the complexity.

---

## BUG-068: Trello card 🍅 session count resets every morning

**Status:** ✅ Verified fixed (v2.48.4)

**Symptom:** 🍅 badge on a Trello card showed sessions worked today but reset to zero the next morning. Manual tasks accumulated sessions indefinitely; Trello cards did not.

**Root cause:** `today_trello_focus` served two roles — (1) daily activity signal for un-dimming aged cards (BUG-043/064), and (2) display count. Day-rollover wipe at `applyNewDayCleanup()` cleared the whole map to reset the signal, discarding the display count with it.

**Fix (v2.48.4):** Added `today_trello_focus_total` — a permanent per-card lifetime counter. `_logSession()` writes to both maps. All display reads (badge, triage AI context, triage panel) use the total. Daily map keeps its un-dim role unchanged. Syncs cross-device via MAX-merge with no date guard (same pattern as `today_trello_lastactive`). Pruned in `loadTrello()` when cards leave the board (same pattern as `today_trello_firstseen` / `today_trello_lastactive`).

---

## BUG-067: Focused task jumps to top of viewport after focus ends

**Status:** ✅ Verified fixed (v2.44.1)

**Symptom:** A task that was mid-list and centered during a focus session appears at the very top of the viewport (almost out of view) once focus closes. The owner: "when i came back when focus was over, the task moved to the top of the view, and almost out of viewport on the scroll list."

**Root cause:** Focus mode locks scroll by setting `position:fixed; top:-${scrollY}px` on `body`, saving `scrollY` at lock time. While focus is active, `visibilitychange` on tab return fires `syncDropbox()` → `mergeRemoteData()` → `renderManual()`, which rebuilds the task list. If `renderManual()` reorders tasks (e.g. the focused task's `lastActive` was just updated to `Date.now()`, moving it toward the top), the task's document offset changes. On close, `closeUI` restores `scrollY` correctly — but the task is now at a different offset in the rebuilt DOM. At the original `scrollY`, the task now sits near the top edge rather than at center.

**Fix (v2.44.1):** `openUI` saves the task's viewport Y (`getBoundingClientRect().top`) into `dataset.focusTaskTop` at lock time, after any nudge scroll. `closeUI` compares this saved Y to the task's actual viewport Y after scroll restoration. If the task drifted more than 2px, `window.scrollTo` is called a second time to compensate by exactly the delta — restoring the task to the same visual row it occupied when focus started. No change when the DOM didn't move (delta ≈ 0).

---

## BUG-066: Focus minutes from another device read 0, and overwrite yesterday's history

**Status:** ✅ Verified fixed (v2.43.8)

**Symptom:** The owner worked a focus session on desktop PWA; opened mobile PWA later the same day; focus minutes showed 0.

**Root cause:** `mergeRemoteData()` adopted the remote `stat_focus_mins_today` but never wrote `stat_focus_mins_date` with it. `applyNewDayCleanup()` runs *after* the Dropbox restore by explicit design (`init()` — "so we always clean the freshest data"), so it read a stale date, concluded the just-merged minutes were yesterday's, wrote them into `today_daily_history` as yesterday's entry, and zeroed today's counter. Two harms from one omission.

**Not a regression.** The merge never stamped that date. Before BUG-063 (v2.42.4) the cleanup reset unconditionally and wiped harder; that fix added the right shape of guard but cannot help when nothing writes the date it reads.

**Fix (v2.43.8):** stamp `stat_focus_mins_date = _getAppDay()` whenever the merge adopts a value — safe because `mergedFocusMins` only differs from local when remote's date-gated today-value won, so the merged number is definitionally today's. Plus: if the local counter was still on yesterday with unbanked minutes, hand them to `stat_focus_mins_yesterday_snapshot` (the channel BUG-063 established) so stamping today does not cost yesterday its history entry.

**Lesson:** a synced value and its date guard are one unit. Writing the value without the guard leaves the next reader — here a cleanup that deliberately runs afterwards — to infer the wrong day. Sibling of the BUG-064 lesson in `Sync.md`: merge semantics are part of a key's meaning.

---

## BUG-065: Focus mode re-opens itself after you leave it; timer torn loose on fast switch

**Symptom:** The owner's report — switching focus between tasks quickly breaks things; focus comes back to a task after leaving it; "focus component leftovers stay on the screen." Suspected sync.

**Investigation (reproduced before any edit):** Not Dropbox sync and not the Trello focus map — but the 7-second sync tick was the trigger, since it drives `renderTrello()`/`renderManual()`.

**Root cause:** `closeUI(doResetState)` cleared `today_focus_session` only when `doResetState` was true. Every user-facing exit passes **false** — Escape, click-outside, task switch (inside `openUI`), PiP close; only `_focusOnCheck` passed true. So any exit short of completing a task left a live-looking session in localStorage, and `_tryRestoreFocusSession()` (wired into both renderers by v2.43.0) re-opened focus on it at the next render. Its only guard was `if (uiTaskId) return`, which passes once the UI is closed. Self-perpetuating: the restored session re-saves every tick. Reproduced with no switching at all — focus, Escape, `renderManual()` → focus open again.

**Second fault (older, latent):** `closeUI` defers DOM teardown 200ms for the CSS transition; `openUI` calls `closeUI(false)` synchronously when switching. The stale teardown then fired after the new session was live, running `document.body.appendChild(timerEl)` and `appEl.classList.remove('focusing')` — reparenting the timer out from under the active task. Predates v2.43.0 and used to self-heal via `_focusReanchor()`; v2.43.0 made the window destructive.

**Fix (v2.43.7):** (1) clear `today_focus_session` synchronously on every close, ungated; (2) `_restoreAttempted` latch makes restore cold-start-only, deliberately not set when the task element is absent so the Trello-not-yet-loaded retry survives; (3) `focusGen` counter lets the deferred teardown detect supersession and skip the shared timer chrome, while still releasing its own task and never stripping `.focused` from whatever is live (A→B→A within 200ms).

**Lesson:** v2.43.0 added a persisted key and a restore path, but did not audit who *clears* the key. The clearing was gated behind a flag that every real exit path sets to false — so the feature worked only on the one path that was tested (session completes).

**Verified fixed:** ✅ 2026-07-31 (the owner, real device) — same day as the regression shipped.

---

## BUG-064: Focusing a Trello card un-ages it for one day, then it returns dimmed worse

**Status:** ✅ Verified fixed (v2.43.6)

**Symptom:** An aged Trello card brightens after a focus session, but is dimmed again the next day — and at a heavier tier than before the work. The owner: "it feels like it might be broken... not sure to which level."

**Root cause:** The two task types un-aged by different mechanisms. A manual task's basis is `task.lastActive || created`, and focus sets `lastActive = Date.now()` — the basis genuinely moves. A Trello card's basis is `_getTrelloFirstSeen()[id]`, which never moves; instead `taskHTML()` carried a display override (`if (focusCount > 0) ageDays = 0`) fed by `today_trello_focus` — a map wiped every midnight. Focus was a 24-hour cosmetic mask, not an age reset.

**Fix:** New `today_trello_lastactive` map MAX-merging across devices, pushed forward at both focus sites — making the Trello age basis structurally identical to the manual path. BUG-043's override left in place, now harmless.

**Adjacent:** BUG-059 fixed the sync half of Trello aging; this is the day-boundary half.

## BUG-063: Focus sessions completing just after midnight are not recorded

**Symptom:** The owner's report — focus time completed shortly after midnight "does not record till 1am." A pomodoro finished in the minutes after the day rolled over showed no focus minutes at all.

**Root cause:** A race between the focus-completion write and the daily reset, both driven by the same 7-second ticker. `completeFor()` (or `_trackFocusTime()`) would add 25 minutes to `stat_focus_mins_today`; then, within the same ticker window, `applyNewDayCleanup()` would fire, snapshot the running total as *yesterday's* focus for the history entry, and reset the counter to 0 — discarding the session that had just landed. The window was small but real, and it caught exactly the sessions that straddled the boundary.

**Fix (v2.42.4), three-pronged:**
1. `completeFor()` and `_trackFocusTime()` now compare `stat_focus_mins_date` against `_getAppDay()` *before* incrementing. If the date has flipped, they snapshot the pre-midnight total into `stat_focus_mins_yesterday_snapshot` and start today from 0.
2. `applyNewDayCleanup()` consumes that snapshot for yesterday's `today_daily_history` entry when `stat_focus_mins_date` is already today, and skips resetting the counter — preserving the post-midnight session.
3. The Trello focus map (`today_trello_focus`) got the same guard via `today_trello_focus_date`, so 🍅 session badges earned after midnight survive the clear too.

**Related:** the shared recording path was later factored into `_recordFocusComplete()` (v2.43.0) specifically to avoid duplicating this day-boundary guard across call sites.

**Verified fixed:** ✅ 2026-07-31 (the owner, real device)

---

## BUG-062: Native share-sheet popover doesn't open near the click point

**Status:** 🚫 Rejected (platform limitation)

**Symptom:** Poem share (`_shareDailyPoem()`, `navigator.share()`) opens the OS/browser share sheet many pixels away from where the user actually clicked — reported across every trigger structure tried during the poem-share feature's iteration (v2.40.0 button, v2.40.4 corner overlay, v2.40.6/v2.40.7 whole-poem click target), with no change in position across any of them.

**Investigation:** v2.40.7 hypothesized the popover anchors to `document.activeElement` rather than literal cursor coordinates, and added a `.focus()` call on the small corner label immediately before invoking `navigator.share()`, to bias the anchor toward a small predictable element instead of the whole poem's bounding box. The owner's direct real-device test after that fix: "share sheet pop up is behaving exactly like before fix. nothing looks changed." Falsified.

**Root cause:** Outside our control — `navigator.share()`'s spec gives web pages no API to influence the popover's on-screen position; it's entirely rendered and positioned by the browser/OS. The fact that its position hasn't moved across several structurally very different DOM approaches is strong evidence this is fixed OS/browser chrome behavior. The disproven `.focus()` call and its `tabindex="-1"` were removed (v2.40.8). Revisit only if a future browser API offers real position control.

---

## BUG-061: Sunday/habit badges silently fail to show on a fresh device

**Status: ⚠️ Stale** — fix shipped v2.37.8, never verified on real device. Condition may no longer be reproducible.

**Symptom:** Found by audit after BUG-060, not yet reported in the wild. On a genuinely fresh device, the week-reflection badge (Sun/Mon) and the habits-button badge (10pm–3am) can silently fail to light up even when real, synced data exists that should trigger them.

**Root cause:** Same family as BUG-060. `checkSundayNudge()` reads `today_daily_history` and `checkHabitNudge()` reads `habitsList`/`habitCompletions` — both genuinely Dropbox-synced (backup payload + merge logic in `mergeRemoteData`), both module-level variables initialized once from local (pre-sync) `localStorage` at script-parse time. Both functions are called only from `init()` (`index.html:5251-5252`), which runs before the Dropbox restore lands — so on a fresh device they read empty/stale local state and simply return early (`if (!...length) return`), no badge. Unlike BUG-060, this is a false negative (something that should show, doesn't) rather than a false positive (something that shouldn't show, does) — same architectural gap, softer symptom. Neither function was ever added to the post-merge re-check pattern already established for `checkTriageBar()`/`checkDayNudge()`.

**Fix (v2.37.8):** added `checkSundayNudge()` and `checkHabitNudge()` calls alongside the existing `checkDayNudge()` re-check, at both post-merge points (Dropbox restore path and the primary cold-start load handler).

**Verify:** On a Sunday, Monday, or during 10pm–3am with real synced habit/week data, do a fresh PWA install / fresh Dropbox connect on a new device. The relevant badge should appear once sync settles, not require a manual refresh or reopen.

---

## BUG-060: Completed Trello card reappears as active — persists through normal daily sync

**Symptom:** The owner connected TODAY on a new desktop PWA; an old Trello task — already completed in TODAY, with a due date well in the past — showed up on the list as if still active.

**Root cause:** `loadTrello()` fires from `init()` (`index.html:5269`), which runs before the Dropbox restore lands. On a genuinely fresh device, `doneIds` (`index.html:3900`) is still an empty `Set` at that moment — nothing has restored `today_checked_ids` yet. The Trello fetch's own done-filter (`assets/trello.js`) checks `doneIds.has(id)`, finds nothing, and the overdue card passes the "overdue, not done → show" branch. It gets cached to `today_trello_cache` and rendered as active.

This would normally self-correct within one 7-second ticker cycle, except it can't: `syncTrello()` only re-fetches Trello when the board's own `dateLastActivity` changes, and that gets *seeded* to the current value right at load (`index.html:9115`), before the Dropbox merge even runs. Since the task was only ever completed inside TODAY — the actual Trello card was never archived or moved on the real board — `dateLastActivity` never changes again. The phantom card is stuck showing until something else happens to touch that board, or the user manually clicks Refresh.

Same bug class as `checkTriageBar()`/`checkDayNudge()` needing a post-merge re-check (see the `window 'load'` handler's existing "init() ran too early" comments) — `loadTrello()` had just never been given the same treatment.

**Fix (v2.37.7):** new `_reconcileTrelloAfterMerge()` in `trello.js`, called right after `mergeRemoteData()` in the load handler. Re-filters the already-loaded `trelloTasks` against the now-correct `doneIds`, using the identical done+grace-window rule `loadTrello()` itself uses (done, but checked today → still show; done and not checked today → hide). No extra Trello API call — purely a local re-filter of what's already in memory.

**Verify (v2.37.7):** On a device where a Trello task was completed in TODAY (but never archived on the actual Trello board) and has a due date in the past, do a fresh PWA install / fresh Dropbox+Trello connect on a new device. The card should not appear, even momentarily.

**Still persisting after v2.37.7 (the owner's report, 2026-07-28):** the fix only covered the cold-start load path. Traced `syncAll()`'s 7s ticker end to end: `syncTrello()` only re-fetches Trello when `dateLastActivity` changes, which — per the root cause above — never happens for a task only ever completed inside TODAY. So the periodic `syncDropbox()` merge (`index.html:8947`, the `fromSync` branch) is the *only* thing that ever learns about the completion during normal use, and nothing else in the tick re-filters `trelloTasks` against the corrected `doneIds` afterward — `mergeRemoteData()` never touches `trelloTasks` at all, and the unconditional per-tick `renderTrello()` just repaints whatever's already in memory. So the phantom card could resurface any time another device completed a Trello-linked task and this device's next sync tick merged that completion — ordinary daily use, not just a one-time fresh install. Separately, the manual "Restore from Dropbox" branch (`index.html:~8951` on) doesn't call `mergeRemoteData()` at all — it wholesale-overwrites `doneIds` directly — so it never had the reconcile call either.

**Fix, extended (v2.40.1):** verified `mergeRemoteData()` is fully synchronous end to end (no `await` anywhere inside it) before concluding it was safe to call `_reconcileTrelloAfterMerge()` immediately after any call to it — `doneIds` and `today_checked_ids` are both guaranteed correct and written before the function returns, no race window. Added the call to two more sites: `syncDropbox()`'s `fromSync` branch (`index.html:8947`) and the manual restore branch (`index.html:~8965`). Deliberately did NOT add it to the `online` reconnect handler (`index.html:9345`) — traced that path and found it already self-corrects via its own existing unconditional `loadTrello()` call a few lines later, which reads `doneIds` live after the merge has already finished; a reconcile call there would only remove a few hundred milliseconds of stale flicker, not fix a persistence bug.

**Verify (v2.40.1):** with two devices sharing a Trello-linked task, complete it on device A; on device B (already open, not freshly installed), wait for the next sync tick (~7s) rather than reloading. The card should disappear from device B without a manual refresh or page reload.

**Confirmed fixed (2026-07-29):** The owner verified — a Trello-linked task completed on one device correctly disappeared on a second, already-open device without a manual refresh.

---

## BUG-057: About weekly block differs between devices

**Symptom:** The "This week" (Sunday) / "New week" (Monday) AI text in About shows different sentences on different devices. Reported 2026-07-20 (a Monday).

**Root cause:** `week_reflection_<date>` / `monday_intention_<date>` were device-local localStorage caches — never in the Dropbox backup payload, never merged. Each device called the AI independently and kept its own text. Identical disease to the pre-v2.27.0 morning nudge (and BUG-036's week-grid divergence before it).

**Fix (v2.36.1):** Mirror of the `day_nudge_ai` pattern: both keys added to the backup payload (today's date), merged remote-always-wins in `mergeRemoteData` — first device to push Dropbox owns the day's text; both devices converge on it. About re-renders live if the panel is open when the merge lands.

**Verify:** On a Sunday or Monday, open About on both devices (let sync settle ~10s) — the weekly block should read identically. The device that opened *second* may briefly show its own text before the merge swaps it.

---

## BUG-056: BUG-004 recurrence — blank app after long Mac sleep

**Status:** ✅ Verified fixed (v2.31.9; verified 2026-07-18)

**Symptom:** App renders blank (white) after the Mac wakes from a long sleep; a click restores it. Same symptom family as BUG-004 (fixed v2.17.24 with deferred repaint passes on wake).

**Root cause:** `_onWake()`'s repaint passes topped out at 1500ms, but Mac GPU re-initialization after hours of sleep can take 3–5 seconds. The user's click restored the UI because pointer events get higher paint priority — the deferred passes just missed the window. No other code implicated: `_clearStaleFocusing` and the `fill._pulseAnim` toggle are both correct when no focus session is active.

**Fix (v2.31.9):** Two additional `_forceRepaint` calls at 3000ms and 5000ms in `_onWake()` (passes: 0, 120, 400, 900, 1500, 3000, 5000ms).

---

## BUG-055: Done tasks from today wiped on second-device first-open

**Status:** ✅ Verified fixed (v2.30.1; verified 2026-07-17)

**Symptom:** Tasks checked off on computer (after midnight) disappear from the main list and appear in PAST when the phone is opened for the first time that day. Done count drops.

**Root cause:** `applyNewDayCleanup()` guards on `stat_last_visit` (device-local). A phone that last opened yesterday correctly fires cleanup. After Dropbox restore pulls today's done tasks, the cleanup treats them all as "yesterday's done tasks" and graduates them to PAST — it has no way to distinguish tasks done today from tasks done yesterday.

**Fix (v2.30.1):** Before graduating done tasks to PAST, build `_checkedTodayIds` from `_getCheckedIds()` entries whose `at` timestamp falls on today's local date. Tasks in that set stay in `manualTasks` and keep their `doneIds` entry. `today_checked_ids` is already synced via Dropbox (since v2.18.21), so the second device has the timestamps it needs after restore.

---

## BUG-054: Phantom old tasks resurrect in TODAY list via sync merge

**Status:** ✅ Verified fixed (v2.23.6; verified 2026-07-11)

**Symptom:** Old tasks completed long ago reappeared in the manual TODAY list, unchecked — some with pomodoro icons and aged styling. No unusual device involved; localhost dev copy ruled out.

**Root cause (two holes, same class as BUG-018):** `mergeRemoteData` union-merges `manual_tasks`; a task is protected from resurrection only while tombstoned in `deleted_ids` or present in a local SOON/PAST zone. (1) `_purgePast()` dropped PAST items (done: 7d, let_go/aged: 30d) with no tombstone — once purged, any device whose state still carried the task could resurrect it. (2) `_cleanupDeletedIds()` pruned tombstones after 30 days, so explicit deletions also lost protection.

**Fix (v2.23.6):** `_purgePast()` now returns `{id, at}` tombstones; `applyNewDayCleanup` appends them to `today_deleted_ids`, `mergeRemoteData` injects them into `mergedDeletedMap` before its merged-log persist. Tombstone TTL 30 → 180 days + newest-2000 backstop. Merge filter hardened: `zoneChangedAt > deletedAt` keeps a legitimate pull-back racing a purge tombstone.

**Verified fixed:** ✅ 2026-07-11 — no phantom reappearance over ~2 weeks of normal multi-device use.

---

## BUG-053: Morning nudge dismissal not synced across devices

**Status:** ✅ Verified fixed (v2.18.38; unified under v2.19.0)

**Symptom:** "When I dismiss the manual task nudge on computer it is not dismissed on mobile." Same class as BUG-051 (Trello nudge), but for the manual/carried-over-tasks nudge.

**Root cause:** `morning_nudge_dismissed_YYYY-MM-DD` was written to localStorage on dismiss but never added to the Dropbox backup payload or `mergeRemoteData()`. The two nudges shared almost identical dismiss logic but only one got the cross-device fix (BUG-051).

**Fix (v2.18.38):** mirrored the BUG-051 fix. Added `morning_nudge_dismissed` to backup payload and a merge block in `mergeRemoteData()`. **Superseded by v2.19.0:** both nudges merged into `#dayNudge` with a single `day_nudge_dismissed_` key; `_DISMISS_SYNC` registry handles payload + merge. Legacy field names kept as transition rows.

**Verified fixed:** ✅ Jul 2026

---

## BUG-052: Splash dismissal sometimes slow — sync bookkeeping held the gate

**Status:** ✅ Verified fixed (v2.18.36)

**Symptom:** "Sometimes it takes a long time for the explosion and dismissal of the splash screen — things felt snappier before." Reported alongside BUG-032 (same surface, different mechanism).

**Root cause:** the splash dismisses on a two-flag gate (animation done + app load done). The load flag fired only after the ENTIRE startup sync chain completed serially: Trello board fetch → Dropbox token refresh (extra round-trip whenever the 4-hour token had expired — i.e. every first open of the morning) → backup download + merge → `get_metadata` rev seed → and, when local data differed from remote, an awaited full `dropboxBackup(true)` upload. The last two are bookkeeping — they don't change what's on screen — but added 1–3 awaited round-trips to the gate, up to the 6s safety cap on slow networks.

**Fix (v2.18.36):** `_onAppLoadDone()` now fires right after the pull+merge+render (the point where on-screen data is correct). The rev seed and conditional push-back run *after* the gate as `deferredSyncBookkeeping`, and `startTicker()` moved after that (preserving the "ticker only after rev baseline seeded" invariant — an unseeded rev would make the first tick redundantly re-restore). Gate now waits only for what the user can see.

**Verified fixed:** ✅ Jul 2026

---

## BUG-051: Trello nudge dismissal not synced across devices

**Status:** ✅ Verified fixed (v2.18.23)

**Symptom:** Dismissing the Trello morning nudge on one device leaves it visible on another device — it shows again even though the user already closed it.

**Root cause:** The dismissal flag (`trello_nudge_dismissed_YYYY-MM-DD`) was written to localStorage on click but never included in the Dropbox backup payload or `mergeRemoteData()`. The triage-dismissed state has the same shape and IS synced (BUG-001 fix); the nudge simply wasn't wired up the same way.

**Fix (v2.18.23):** Modelled exactly on `triage_dismissed`. Added `trello_nudge_dismissed` to the backup payload (`'1'` if dismissed today, `''` otherwise). Added a merge block in `mergeRemoteData()` after the triage-dismissed block: if remote value is `'1'` and local hasn't dismissed today, sets the local key and hides `$.trelloNudge` immediately. No full-restore handling needed (same as `triage_dismissed` — the next 7s merge tick applies it on any device that didn't catch the first sync).

**Verified fixed:** ✅ Jul 2026

---

## BUG-050: Sticky section headers — too low / mid-page snap / mobile jitter / iOS safe area / departure snap

**Status:** ✅ Verified fixed (v2.27.1 → v2.33.8, seven passes; verified on device 2026-07-18)

**Symptom (evolving across passes):** Section headers (Soon, Trello, Your tasks, Past) stick at `top: var(--sec-sticky-top)`. Initially: floated too low / snapped to mid-page once the logo header scrolled off. Then: few-px jitter during mobile scroll. Then: clipped behind the iOS status bar. Then: residual jitter at any scroll speed. Finally: a visible snap-apart between logo header and section headers at the departure moment, worse at fast scroll.

**The seven passes — each one's lesson:**
1. **v2.27.1** — replaced static `offsetHeight` with `getBoundingClientRect().bottom` tracking. *Fixed mid-page float; introduced jitter.*
2. **v2.27.3** — rect reads jitter on iOS (compositor scrolls ahead of main thread); switched to analytic `scrollY` math with rAF-coalesced updates. *Reduced but didn't eliminate.*
3. **v2.31.6** — `top: max(var(--sec-sticky-top), env(safe-area-inset-top))` floors the offset at the iOS safe area. *Fixed status-bar clipping.*
4. **v2.32.1** — CSS scroll-driven animation of `top`. *Failed: `top` is a layout property — WebKit samples it main-thread, one frame behind, the same lag it claimed to eliminate.*
5. **v2.33.1** — animation deleted; two-constant snap (`h` pinned ↔ `0` departed) + `#statusBarScrim` covers the safe-area strip. *Constants can't jitter, but jitter persisted anyway.*
6. **v2.33.3** — the real jitter cause: `.app`'s `overflow-x: clip`. On iOS WebKit ANY overflow clipping on an ancestor demotes sticky descendants to main-thread positioning. Removed; `html { overflow-x: hidden }` keeps horizontal protection (root-level doesn't demote — the smooth body-child logo header was the tell). *Jitter gone; the two-constant snap became visible at fast scroll.*
7. **v2.33.8** — final: `Math.min(h, Math.max(0, document.body.offsetHeight − window.scrollY))`. During departure this is exactly the logo header's visible bottom by geometry (header is body's first child, body = 100vh); outside it saturates to the constants. Continuous tracking without compositor reads. *Verified: snappiness good.*

**Companion polish (v2.33.9):** `.section-header::after` fade gradient (10px, `--bg` → transparent) — same softening as `.sticky-header::after`, so tasks dissolve under pinned labels instead of clipping at a hard edge.

**Durable lessons:** (a) never feed `getBoundingClientRect()` of a sticky element into layout during iOS scroll; (b) scroll-driven animations only help for compositor properties (transform/opacity), not `top`; (c) any ancestor overflow clipping demotes iOS sticky — Rules.md Rule 1; (d) pure scroll arithmetic is the only lag-free source for a sticky offset.

---

## BUG-049: New Trello cards look aged on arrival

**Status:** ✅ Verified fixed (v2.18.22)

**Symptom:** A Trello card that just entered the today list rendered dimmed (opacity ≈ 0.35–0.75) as if it were days old — even a card due *today* that was just given its due date in Trello.

**Root cause:** Trello card age was computed from the card's **Trello creation timestamp**, decoded from its MongoDB ObjectID via `_getCreatedFromTrelloId(id)`. A card created weeks ago in Trello but only just made relevant (due date added, moved to the right list) was therefore instantly "old" from the app's perspective.

**Fix (v2.18.22):** Age basis changed to a new `today_trello_firstseen` map `{trello_<id>: firstSeenMs}` — recording when each card first entered *your* filtered list. New helpers: `_getTrelloFirstSeen`, `_setTrelloFirstSeen`, `_trelloAgeBasis(id)` (falls back to `Date.now()` = fresh if unseen). Recorded and pruned in `loadTrello()` (departed cards dropped to keep the map bounded). Both age paths updated (Rule 27): `taskHTML()` and the `renderTrello()` 7s patch path. Synced via Dropbox: MIN-merge (earliest sighting across devices wins — a card's true first-seen is the earliest any device saw it), no date guard, NOT cleared in `applyNewDayCleanup` (must persist across days for the card to age). `_getCreatedFromTrelloId` removed (dead). One-time transition: on first load post-update all current cards got `firstSeen = now` → briefly fresh, then age naturally from that day.

**Verified fixed:** ✅ Jul 2026

---

## BUG-047: Dropbox connect on fresh install doesn't auto-restore

**Status:** ✅ Verified fixed v2.18.16 — verified 2026-07-08

**Symptom:** Installing the PWA on a new device, connecting Dropbox via OAuth, and finding the task list empty — even though a backup exists on Dropbox. The existing data was silently overwritten by the fresh install's empty state.

**Root cause:** `_dropboxExchangeCode()` (called after OAuth completes) unconditionally called `dropboxAutoSave()` — writing the device's current (empty) state to Dropbox immediately after receiving the token. The backup was overwritten before the user had a chance to restore.

**Fix (v2.18.16):** `_dropboxExchangeCode()` now detects a fresh install: if `manualTasks`, `habitsList`, `soonTasks`, and `pastTasks` are all empty, it probes Dropbox via `get_metadata` to check whether a backup file exists. If it does → `dropboxRestore(false)` (silent restore). If the probe fails or no file exists → falls back to `dropboxAutoSave()` as before. Reconnect on a device that already has local data also falls back to save.

---

## BUG-045: Done-today count inflates across check/uncheck cycles and cross-device sync

**Status:** ✅ Verified fixed (v2.18.14 date guard → v2.18.21 counter retired)

**Symptom:** The completed-task count shown in the evening triage summary and weekly grid blew up over the day — inflated by check/uncheck cycles (each check incremented, uncheck never decremented) and by cross-device `Math.max` merge (two devices each contributed their total and the higher won).

**Root cause:** `stat_tasks_done_today` was a monotonic increment-only counter. Three increment sites (normal checkbox, triage "done", `_focusOnCheck`) never decremented on uncheck. Cross-device merge used `Math.max(local, remote)`, so two devices that each did 3 tasks merged to 6. A date-guard was added (v2.18.14 — same class as BUG-024 focus minutes) but it only fixed midnight carry-over, not the inflation within a day.

**Fix (v2.18.21 — counter retired):** Fully removed `stat_tasks_done_today`: all 3 increment sites, the daily reset, the merge branch, the restore branch, and the backup payload fields. New `_doneTodayCount(dayISO?)` derives the count from `checked_ids` — entries dated for the target day whose check timestamp is newer than any matching `unchecked_ids` entry. Self-correcting: uncheck/re-check/cross-device sync all resolve correctly because the underlying `checked_ids`/`unchecked_ids` LWW arrays are already sound. Critical subtlety: `unchecked.get(c.id)` returns the `at` *string*, not an object — guard must compare `c.at > uAt` (not `c.at > u.at` which reads `.at` on a string → `undefined` → always false).

**Verified fixed:** ✅ Jul 2026

---

## BUG-044: Delayed focus chime when not in focus mode

**Status:** ✅ Verified fixed (v2.18.6)

**Symptom:** On desktop, a focus-session completion chime played — delayed — while the app was not in focus mode (no timer UI showing).

**Root cause:** `closeUI(false)` cleared the tick timer, closed PiP, and nulled `uiTaskId`/`_focusUIActive` — but did **not** set `st.running = false`. The click-outside handler stopped the session before `closeUI`, but Escape, task-switch, and other paths didn't. Later, `visibilitychange` correction iterated all running states, found the zombie, jumped `rem` to ≤0, and called `completeFor` → `playChime()` — a late chime with no focus UI active.

**Fix (v2.18.6):** `closeUI` now stops the closing task's session (`running=false, paused=false, wallStart=null`) right after `_trackFocusTime`, so no zombie survives any `closeUI` path. Correctness fix — `continueTicking` has no callers, PiP is closed by `closeUI`, so after any `closeUI` there must be no running session. `_trackFocusTime` (keys on `rem`/`tracked`) and resume-on-reclick (keys on `rem`) unaffected. Also fixed a latent "switch A→B leaves A running." No `_focusUIActive` guard on the chime (would mute the legitimate PiP completion chime).

**Verified fixed:** ✅ Jun 2026

---

## BUG-043: Aged Trello card won't un-dim after a focus session

**Status:** ✅ Verified fixed (v2.18.8 + v2.18.17)

**Symptom:** A Trello card dimmed by age (3+ days → 75%, etc.) stays dimmed even after a focus session on it. Manual tasks brighten back to full opacity; Trello cards don't. Also: focus-driven un-dimming was not synced cross-device (BUG-048, fixed v2.18.17).

**Root cause:** For Trello tasks the age basis was `_getCreatedFromTrelloId(id)` (creation timestamp, immutable), so the `today_trello_focus` map (`taskId → count`) was the activity signal. But `today_trello_focus` was only incremented in `_logSession`, called by `completeFor` (full 25-min pomodoro) and `_focusOnCheck` (task checked off while focusing). Closing focus via Escape or task-switch without completing — the common case — never set the count, so the card stayed dimmed.

**Fix (v2.18.4 → incomplete):** Wired `today_trello_focus` into `taskHTML` and the 7s patch path to gate the age bucket. Correct logic but the count was never set for partial sessions.

**Fix (v2.18.8 — root cause):** `closeUI` now marks the card engaged (`today_trello_focus[id] = 1`) whenever any focus time was spent (`st.rem < TOTAL`) and the count is still 0. Guard prevents double-increment when a completed pomodoro or `_focusOnCheck` already logged the session. Instant visual un-dim via `delete closingTask.dataset.ageBucket`; the 7s patch cycle confirms on its next pass.

**Fix (v2.18.17 — cross-device sync):** `today_trello_focus` was local-only. Added to backup payload (with `today_trello_focus_date` date guard), union-merged in `mergeRemoteData()`, and restored on full-restore.

**Verified fixed:** ✅ Jun 2026

---

## BUG-042: Trello card order scrambles across devices

**Status:** ✅ Verified fixed (v2.18.4)

**Symptom:** Custom Trello card order holds locally during the day but scrambles when a new day arrives / across two devices. Reordering on one device doesn't reliably stick on the other.

**Root cause (long-standing, not a regression — unchanged since v2.12.28):** `trello_order` was written into every backup, and `mergeRemoteData` adopted it unconditionally ("remote wins", no recency). Any unrelated write from another device re-asserted its possibly-stale order. Surfaces hardest at the day boundary: `applyNewDayCleanup()` removes `today_trello_cache` (forcing a re-fetch in Trello's native order) and both devices re-fetch + re-sync at once, so the clobber landed visibly.

**Fix (v2.18.4):** Added `today_trello_order_at` (ISO stamp set on reorder), carried in the payload. `mergeRemoteData` now adopts the remote order only if `remote.trello_order_at > local` or the device has no local order yet (bootstrap). Empty-string defaults: an untimestamped old-client backup never clobbers a timestamped local order. Full-restore path carries the stamp. Additive field — backward compatible, no schema bump. Neither `today_trello_order` nor `_at` is cleared at day rollover.

**Latent follow-ups (not blocking):** (1) `mergeRemoteData` adopts the order in-memory but doesn't rewrite `today_trello_cache` — a freshly-adopted order can look stale for one reload until the next live fetch. (2) "Newer reorder wins" comparison uses each device's wall clock — significant clock skew could mis-order adoption.

**Verified fixed:** ✅ Jun 2026

---

## BUG-041: White flash before dark on mobile cold start

**Status:** ✅ Verified fixed for the pre-web-content symptom below (v2.18.2 iOS, v2.18.7 Android/Arc, v2.18.13 OS launch screen). A *different* symptom under the same number — white flash during the splash reveal itself, not before it — went through three more passes (below) and was ultimately **🚫 closed 2026-07-24 as a probable iOS platform limitation, not fully fixed.**

**Distinct from BUG-032:** that bug is the *logo glyphs* painting mid-rise; this is the *page canvas* / OS launch screen flashing white — a separate root cause.

**Symptom:** On mobile cold start, the screen shows white for a brief moment before turning dark, just before the splash animation. Never on desktop / warm cache.

**Root cause (v2.18.2/v2.18.7 — WebView first-paint):** The dark background lived only in the stylesheet (`html, body { background: var(--bg) }`). The browser's first frame — before CSS parses — used the UA default white canvas. No `<meta name="color-scheme">` and no inline presentational background on `<html>`. iOS-only initially because Android Chrome bridges with manifest `background_color`; iOS Safari PWAs ignore it.

**Fix (v2.18.2 — iOS):** Added `<meta name="color-scheme" content="dark">` (UA paints a dark canvas pre-CSS) + inline `style="background:#0e0e10"` on `<html>` (applies on frame 1 before CSS vars exist — deliberate Rule 19 exception, documented inline).

**Fix (v2.18.7 — Android/Arc):** White frame survived on Arc (Chromium) in light system mode. Arc's pre-first-paint base-color heuristic was the culprit. Three additive changes: `<html>` `background` → `background-color`; inline `background-color:#0e0e10` on `<body>`; `color-scheme: dark` added to `:root` CSS.

**Root cause (v2.18.13 — OS launch screen):** The flash persisted on iPhone PWA cold launch because it was actually three frames. Frame 0 = iOS's *OS launch screen* (painted before the WebView exists) — not affected by any HTML/CSS/JS changes. iOS ignores manifest `background_color` for the launch screen; no `apple-touch-startup-image` was registered so the OS showed a white frame.

**Fix (v2.18.13):** Added a full set of `apple-touch-startup-image` links — one solid `#0e0e10` PNG per current iPhone resolution (exact physical-pixel dimensions + `device-width`/`device-height`/`-webkit-device-pixel-ratio`/`orientation` media query). Generated by `scripts/gen-splash.mjs`, stored in `assets/splash/`, precached in `sw.js`. Also added `apple-mobile-web-app-capable` meta (startup images only consulted in standalone mode). Critical verify note: iOS caches launch images at add-to-home-screen time — PWA must be removed and re-added after deploy.

**Verified fixed:** ✅ Jun 2026

---

**Second pass (v2.27.0) — different symptom, same number: white flash / splash logo appearing from the top.** Brief white flash at the very start of the splash animation, and the logo/star appearing to slide in from the top rather than fading in centered. Root cause: `#splash-star`'s `opacity`/`transform` transitions were set *outside* the `requestAnimationFrame` callback queuing the logo's own opacity fade. iOS WebKit promoted the star to its own compositing layer a frame before the logo's `opacity:0` baseline committed, so the star's white inner path (`fill="white"`, SVG `opacity=".18"`) briefly flashed at full brightness, uncomposited under the parent's fade. Fix: moved the star's transition/opacity/transform assignments inside the same `requestAnimationFrame` callback as the logo's fade, so iOS composites both together under the logo's `opacity:0` baseline.

**Third pass (v2.32.1) — persisted on iPhone 14 Pro after PWA re-add (2026-07-17).** Two symptoms: (a) brief white flash in light mode only, (b) logo letters appearing to come down from above mid-fade. For (b): `#splash` is `fixed; inset:0` and `#splash-inner` centers via `margin: auto 0` — on iOS PWA cold start the viewport settles (grows under the status bar) a few frames after first paint, re-centering the column downward mid-fade. Fix: `startSplash` now reads `#splash-inner`'s resolved `rect.top` before anything becomes visible and freezes it as an explicit `margin-top`, making later viewport growth a no-op. This fix verified as correct — letters-motion symptom (b) confirmed resolved in the fourth pass below. Symptom (a) needed a fresh light-mode test, flagged but not resolved this pass.

**Fourth pass (2026-07-22) — white flash (a) still persists; letters-motion (b) confirmed fixed.** Investigation ruled out every explanation reachable from app code: (1) all 11 `apple-touch-startup-image` PNGs sampled at RGB (14,14,16) — correctly dark, matches `--bg`, not a color mismatch; (2) iPhone 14 Pro's exact spec (393×852@3x) confirmed present in the startup-image media-query list (`splash-1179x2556.png`) — not a missing-device gap; (3) confirmed running the latest deployed version — not a stale-cache/SW issue; (4) `<head>` order checked — no `<script>` before `<style>`, font `preload` hints are non-blocking, inline `background-color` on `<html>` is already the first thing set — no render-blocking resource widening the flash window. Light/dark system-appearance correlation was asked but never confirmed.

With those four theories closed, what remains is the gap between iOS's static launch image ending and the WebView's first painted frame — a handoff that happens before any in-page HTML/CSS/JS runs, with no hook available from web content. **Closed 2026-07-24** as a probable iOS platform limitation rather than an open app-code bug. Reopen only if new evidence turns up: confirmation of a light/dark-mode correlation, or the flash appearing even on a warm/backgrounded reopen rather than only true cold start (either would point back at in-page code instead of the OS handoff).

---

## BUG-040: Morning nudge reappears after dismiss on every wake

**Status:** Fixed v2.17.139

**Symptom:** Morning nudge appears, user clicks to dismiss it, and it comes back. Confirmed on desktop: every focus-away → focus-back of the window re-shows it with identical content.

**Root cause:** Regression from v2.17.128 (BUG-033 second pass). The dismiss handler removed `morning_nudge_count` and `today_day_review` but set no persistent dismissed flag. Each `visibilitychange` → `_onWake()` re-calls `checkMorningNudge()`, where the self-heal block (added v2.17.128) sees the count is missing, recalculates it from `manualTasks.filter(t => !doneIds.has(t.id))`, restores the key, and re-shows the nudge. The self-heal couldn't distinguish "dismissed today" from "count cleared by yesterday's dismiss."

**Fix (v2.17.139):** Added a per-day `morning_nudge_dismissed_<date>` flag (same pattern as the Trello nudge `trello_nudge_dismissed_<date>`). Dismiss sets it; a guard at the top of `checkMorningNudge()` returns early before self-heal runs. Per-day key, so tomorrow's nudge is unaffected and the self-heal still works across the day boundary. Old flags pruned on dismiss. Trello nudge got the same prune loop for parity.

**Verified fixed:** ✅ Jun 2026

---

## BUG-039: All-habits-done celebration never fires

**Status:** Fixed v2.17.137

**Symptom:** Completing the last habit of the day produces no glow, no extra embers, no extra haptic — just the normal single-habit celebration.

**Root cause:** `toggleHabitDone()` checked `habitsList.every(h => ...)` which includes archived habits. Archived habits have no completion for today, so `allDone` was permanently `false` for any user who had ever archived a habit. Broke silently when habit archiving landed in v2.17.106.

**Fix (v2.17.137):** Added `const activeHabits = habitsList.filter(h => !h.archived)` before the check, then used `activeHabits` in both the length guard and `.every()`. Matches the pattern already used in `renderHabits()`.

**Verified fixed:** ✅ Jun 2026

---

## BUG-038: Red dot appears on mobile when offline (SW update rejection)

**Status:** Fixed v2.17.136

**Symptom:** Going offline on mobile PWA triggers the red error dot. Tapping it shows a message about sw.js failing to load.

**Root cause (two gaps):**
1. Both `reg.update()` calls (30-min interval and visibilitychange) had no `.catch()`. On iOS Safari, unhandled rejections from SW update checks can route through `window.onerror` instead of `unhandledrejection`.
2. `window.onerror` had no network-error filter — it always showed the red dot. The `unhandledrejection` handler already had the filter (including `'Failed to update a ServiceWorker'`), but `window.onerror` didn't.

**Fix (v2.17.136):** Added `.catch(() => {})` to both `reg.update()` calls. Added the same network-error string filter to `window.onerror` that already existed in `unhandledrejection`.

**Verified fixed:** ✅ Jun 2026

---

## BUG-037: Task list appears stale on morning open (day-cleanup backup race)

**Status:** Fixed v2.17.135

**Symptom:** On morning open (app resuming from background on a new day), the task list shows yesterday's state — tasks completed on another device are missing. Doesn't self-correct during use; only resolves when the other device makes another Dropbox write.

**Root cause:** The `visibilitychange` path calls `checkNewDay()` **before** `syncDropbox()`. When `checkNewDay()` detects a new day it calls `applyNewDayCleanup()`, which fires `dropboxBackup(true)` without `await`. If that upload completes before `syncDropbox()`'s metadata fetch returns, `syncDropbox()` then downloads the device's own just-uploaded (stale) data — `lastDropboxRev` is updated to the stale rev, and the 7-second ticker sees no further rev change, leaving the task list stuck until another device writes.

The `window.load` path is unaffected — it pulls Dropbox first, then calls `applyNewDayCleanup()`. `zoneChangedAt` timestamps protect done→PAST moves independently, so the delayed backup is safe.

**Fix (v2.17.135):** Wrapped the cleanup `dropboxBackup(true)` call in a `setTimeout(..., 3000)`, giving `syncDropbox()` time to complete its pull first. 3s matches the existing triage grace window (`_triageBarSilent`) — same race class, same fix.

**Verified fixed:** ✅ Jun 2026

---

## BUG-036: This Week data differs between web app and mobile app

**Status:** Fixed v2.17.132

**Symptom:** The "This Week" grid in About shows different past-day tallies (tasks/focus/habits) on the web app vs the mobile app. Today's column matches; prior days diverge.

**Root cause:** `today_daily_history` was local-only — never included in the Dropbox backup payload. Each device writes its own snapshot of "yesterday" in `applyNewDayCleanup()` when it first opens after midnight, and those snapshots never crossed devices.

**Fix:** Added `daily_history` to the Dropbox backup (schema **5.2 → 5.3**) and union-merged it on both restore paths via `_mergeDailyHistory(local, remote)`: union by date, on a duplicate keep the richer snapshot (higher `tasksDone`, tiebreak `focusMins`); cap 30 days. Backward compatible.

**Verified fixed:** ✅ Jun 2026

---

## BUG-034: Morning nudge AI text swaps mid-read (Tier 1→2 upgrade)

**Status:** Fixed v2.17.125

**Symptom:** User is reading the rule-based nudge message; 1–5 seconds later the text fades out and is replaced by the AI-generated version. Surprising/jarring even with the 200ms fade.

**Root cause:** `checkMorningNudge()` always performed the DOM swap when the AI fetch resolved, regardless of how long the nudge had been visible. No guard on elapsed time.

**Fix:** Added `const _nudgeShownAt = Date.now()` before the async `_fetchMorningNudgeAI()` call. In the `.then()` callback, if `Date.now() - _nudgeShownAt > 3000`, the DOM swap is skipped. AI text is still written to localStorage cache — shows immediately (no swap) on the next cold start.

**Verified fixed:** ✅ Jun 2026

---

## BUG-033: Morning nudge missing on first cold-start of the day

**Status:** Fixed v2.17.125

**Symptom:** Cold-start the app in the morning — nudge doesn't appear. Switch away and back → nudge appears via `_onWake()`.

**Root cause:** `morning_nudge_count` is set by `applyNewDayCleanup()`, which runs in the sync startup block *after* `init()` has already called `checkMorningNudge()`. If the user dismissed yesterday's nudge (click removes the key), `init()`'s call finds no count and hides the nudge. `applyNewDayCleanup()` recalculates the count from current tasks but `checkMorningNudge()` is not called afterward — nudge never appears until `_onWake()` fires on next focus. Dropbox restore path already fixed this for Dropbox users; local-only path and Dropbox-failed-restore fallback were missing it.

**Fix:** Added `if (typeof checkMorningNudge === 'function') checkMorningNudge()` after `applyNewDayCleanup()` in the sync startup block. Idempotent — safe even if Dropbox path already ran it.

**Verified fixed:** ✅ Jun 2026

---

## BUG-032: Splash logo appears mid-way through splash animation (mobile)

**Status:** ✅ Verified fixed v2.18.27 — verified 2026-07-08

**Symptom:** Sometimes on mobile, the TODAY logo appears mid-way through the splash animation. The letter-rise animation occasionally starts late or logo appears unexpectedly during the sequence. Intermittent on cold start. Never on desktop.

**Root cause (two parts):**
1. The logo letters' rise animation started immediately from page render (CSS `animation-delay` from .06s), but the typewriter waits for `document.fonts.ready`. On mobile cold starts Syne isn't loaded yet, so the logo rendered in the fallback font; when Syne arrived the swap changed the logo block's metrics, and `#splash` (`justify-content: center`) re-centered the column — a visible shift right before typing starts. Desktop has fonts cached → never reproduces.
2. `startSplash` could fire twice when fonts take >800ms: the fallback timeout fires it, then `fonts.ready.then()` fires it again — restarting the star transition and double-running the typewriter rAF loop.

**Fix (v2.17.97):** Letter-rise animation moved behind a `#splash-logo.go` gate; `startSplash` adds the class after fonts are ready. `_splashStarted` guard makes `startSplash` idempotent.

**Recurrence + refix (v2.17.112):** v2.17.97 gated `.go` on `document.fonts.ready`, but iOS Safari resolves `.ready` *before* custom fonts actually paint on cold start. Refix: gate on specific faces via `document.fonts.load('800 96px Syne', 'TODAY')` + `document.fonts.load('300 13px "DM Mono"', 'JANUARY')` (FontFaceSet.load() resolves only when truly loaded — reliable on Safari). Also added `<link rel="preload">` for both splash woff2 files.

**Third pass (v2.17.126):** True mechanism found: all `@font-face` use `font-display: block` (no fallback swap) — the issue was desync between the rise animation start and font paint. If Syne lands mid-animation, logo appears partway through its rise. The `setTimeout(startSplash, 800)` fallback could fire before Syne painted. **Fix:** replaced with an rAF poll of `document.fonts.check()` — `.go` only added on a frame where both faces are usable. 2500ms ceiling with `.instant` static-reveal modifier.

**Fourth pass (v2.17.130):** `document.fonts.check()` confirms face loaded but glyph raster cache is per-size; logo renders at `clamp(48px,9vw,96px)`, not the 96px checked. First paint at real size collided with animation start. **Fix:** paint `.l` letters at `opacity:0.02`, force layout, then next rAF revert + add `.go` — rise runs on already-rasterised glyphs.

**Fifth pass (v2.17.133):** `opacity:0.02` warm was compositor-skippable. Root insight: per-letter opacity ramp always raced real paint on iOS. **Fix:** `#splash-logo` → `visibility:hidden` (no paint, stays in layout); gate → `fonts.load()` promise raced against 2000ms ceiling; double-rAF forces full-opacity raster before fading whole container in as one unit. Transform-only keyframe runs staggered rise.

**Sixth pass (v2.18.18):** Rise itself abrupt/stuttery — `translateY(0.12em)` over easeOutExpo did 90% travel in 120ms, then ~1px pixel-snap tail. **Fix:** gentler easeOutQuint inlined `cubic-bezier(0.22,1,0.36,1)`, distance `0.12em→0.18em`, duration `.4s→.55s`, stagger `.04s→.07s`.

**Seventh pass — final fix (v2.18.27):** "letters coming up from bottom" persisted. Approach structurally unwinnable: CSS `transform` animation on iOS/WebKit promotes each `.l` to its own compositing layer at animation start → glyph re-raster mid-motion (the exact problem every pass was fighting). Also the v2.17.133 warm paint showed the logo fully opaque at the lowered position for ~2 frames — visible flash. **Fix (per the owner's direction):** per-letter rise deleted entirely. `#splash-logo` base: `visibility:hidden; opacity:0`. Animated path: flip visibility, commit baseline, fade whole logo to 1 over `.5s var(--ease-out)` — one unit, one layer, one raster. Ceiling path: static reveal. Fonts gate + 2000ms ceiling + `_splashStarted` guard unchanged.

**Motion.md rule added:** never use per-letter CSS transform animations on text — the animation itself promotes each element to a compositing layer and forces a re-raster mid-motion on iOS/WebKit.

**Verified fixed:** ✅ 2026-07-08 — iPhone PWA cold start confirmed: logo fades as single unit, no letter rise, no pop.

---

## BUG-031: Red error dot invisible on mobile PWA

**Status:** Fixed v2.17.75 — verified ✅

**Symptom:** When a sync/storage error fires on the installed iOS PWA, the red dot never appears in view — errors go unnoticed on mobile.

**Root cause:** `#errorIndicator` was `position: fixed; top: 8px`. The viewport uses `viewport-fit=cover`, so the standalone PWA canvas extends under the iOS status bar (~47–59px tall). The dot rendered behind the status bar — present in the DOM, outside the visible safe area. Other fixed elements (sticky header, add bar) already compensate with `env(safe-area-inset-top/bottom)`; the error dot and `#errorPanel` were missed.

**Fix (v2.17.75):** `top: calc(env(safe-area-inset-top, 0px) + 8px)` on the dot, `+ 24px` on the panel. Desktop unaffected (inset is 0).

**Verified:** Force-showed dot in desktop Chrome with 47px safe-area-inset injected via CSS override — dot rendered at top: 55px, fully clear of the status bar. Confirmed no active errors on the app (dot hidden = no errors, expected healthy state).

**Verified fixed:** ✅ (the owner, Jun 2026)

---

## BUG-030: Checkmark animation lags ~30s on iOS PWA open

**Status:** Fixed v2.17.71/72 — verified ✅

**Symptom:** For the first ~20-30 seconds after opening the PWA on iOS, checking a task shows a laggy or stuttering checkmark animation. After ~30s it becomes smooth and stays smooth.

**Root cause A — SVG stroke-dashoffset (main cause):** The old `checkDraw` animation used `stroke-dashoffset`, a paint-triggered CSS property that cannot be GPU-composited. It forces the SVG rasterizer to recalculate and repaint the stroke path geometry on every animation frame (CPU-only). iOS WebKit's JavaScriptCore JIT compiler spends ~20-30s JIT-compiling a large bundle; during JIT commit phases the main thread stalls briefly, which stalls paint-path animations.

**Root cause B — canvas Metal pipeline cold:** The first `fireEmberDrift` call (first task check after open) triggers iOS Metal GPU shader compilation for the Canvas 2D context — a ~100-200ms one-time stall.

**Fix (v2.17.71/72):** Replaced `checkDraw` (stroke-dashoffset) with `checkPop` (`transform: scale + opacity` on the svg element). Both properties are compositor-animatable — they run on the GPU thread entirely separate from JS/JIT. Also added a 2s idle canvas pre-warm (`clearRect(0,0,1,1)`) in `init()` to trigger Metal compilation before the first tap.

**Verified fixed:** ✅ (the owner, Jun 2026) — iOS warmup lag gone. Rapid back-to-back desktop checks improved but can still skip in extreme cases (edge case, low priority).

**Re-opened Jun 2026:** The owner reported checkmark still janky and slow for first ~20s on iOS cold start. WAAPI animation itself was correct; two remaining warm-up gaps were found:

**Root cause C — incomplete Metal pre-warm:** `clearRect(0,0,1,1)` only warms the basic Metal clear-rect shader. `fireEmberDrift` uses `createRadialGradient` + `arc`/`fill` + `fillText` — different shader types, each compiled on first use. These compiled mid-animation (during the 150ms `checkPop` WAAPI playback), causing GPU stalls that made the animation appear janky.

**Root cause D — haptic switch element lazy DOM creation:** `_iosHaptic()` created `<input type="checkbox" switch>` and appended it to `document.body` on the very first `_haptic()` call (inside the task check handler, before `svg.animate()`). The DOM append + style recalc added latency on cold first tap.

**Fix (v2.17.105):** Pre-warm now runs `createRadialGradient` + `arc`+`fill` + `fillText` at off-screen coordinates (-1000,-1000) during the same 2s idle timer, so all Metal shaders `fireEmberDrift` uses are cached before first tap. Haptic switch element moved to eager creation at IIFE init time, removing the DOM append from the hot path.

**Verify:**
- Force-quit iOS PWA, reopen cold
- Within first 5 seconds, check a task → checkmark should pop crisply with no stutter or jank
- Animation should feel identical at 5s and at 60s

**Awaiting re-verification** (the owner, Jun 2026)

---

## BUG-028: Completed focus bar — four sub-fixes

**Status:** Fixed across v2.17.63 / v2.17.65 / v2.17.68 / v2.17.94 — verified ✅

**Sub-fix A — v2.17.63: "again?" shown a tick late (all task types)**
`tickFor` hit 0, drew "00:00" + full bar, then scheduled another tick; `completeFor` only ran on the *next* tick (~1s later). Fix: call `completeFor` in the same tick that reaches zero and `return` — skip the dead "00:00" frame.

**Sub-fix B — v2.17.65: bar holds static ~1.5s on window return**
`_forceRepaint` suppressed `.complete` animation on every wake pass but only restored after 1500ms. Fix: restore infinite animations (`.complete`, `.ai-badge`, `.done-star`) on the very next `rAF` inside `_forceRepaint` itself.

**Sub-fix C — v2.17.68: bar flashes 2–3× on window return**
Sub-fix B's per-pass rAF created rapid suppress→restore cycles (each of the 4 passes suppressed then immediately restored). Fix: restore moved outside `_forceRepaint`; animations suppressed 0–500ms across all passes, then restored **once** at 520ms in a single external rAF. The 1500ms slow-GPU pass gets `skipAnimSuppression=true`.

**Sub-fix D — v2.17.94: still one flash on window return (reported after C was verified)**
Architectural dead end: with a CSS animation, every `display:none/block` repaint pass restarts it from keyframe 0 (opacity 1) — if the bar is mid-pulse (0.65) at wake, one visible jump is *guaranteed*; suppress/restore only relocates it. Fix: pulse converted to Web Animations API (`_pulseComplete(fillEl, on)` beside the fillEl definition; same approach as the v2.17.72 checkmark). A WAAPI timeline is unaffected by display toggles — measured continuous (opacity 0.766 → 0.760 across the exact `_forceRepaint` cycle, headless Chrome). CSS `timerCompletePulse` keyframes deleted; `.complete` removed from `_resumeAfterRepaint`; reduced-motion preference respected via `matchMedia` gate.

**Verified fixed:** ✅ (the owner, Jun 2026) — A–C verified earlier; D (WAAPI pulse) validated on device, no flash on window return.

---

## BUG-027: Trello focus timer — re-open idle 25:00 + completed bar stops pulsing

**Status:** ✅ Verified fixed (v2.17.62)

**Symptom (Trello cards only):** (1) complete a session on a Trello card, click away, click back → timer shows 25:00 but doesn't count down; needs an extra click (other task types start on first click). (2) After completion the bar stayed solid and didn't pulse.

**Why Trello-specific:** `openUI()` injects the focus `timerEl` + `kbdHint` right after the focused row, so for a Trello card they become children of `#trelloList` — the only task list re-rendered every ~7s (`loadTrello()` → `renderTrello()`).

**Root cause 1:** the click handler treated any `taskStates[id].rem < TOTAL` as a resumable partial session; a completed session has `rem === 0` (< TOTAL), so it opened the UI but the `rem > 0` resume guard failed → idle 25:00.
**Fix:** gate `rem > 0 && rem < TOTAL`, so a completed session falls through to `start()`.

**Root cause 2:** `renderTrello`'s reposition loop computed `stableChildren` from all `#trelloList` children minus `.removing`; the timer + kbd hint were counted as cards, corrupting the index→sibling mapping and churning the timer every 7s, disrupting the completed pulse.
**Fix:** filter `stableChildren` to `.task[data-taskid]` only (both branches).

---

## BUG-026: Habit re-checks itself after uncheck

**Status:** ✅ Verified fixed (v2.17.53)

**Symptom:** Uncheck a habit during the day → within ~10s it re-checks itself. Also reproducible on wake or tab return.

**Root cause:** `mergeRemoteData` used a pure set union for `habit_completions`. Uncheck removes today's date locally, but the 7s background sync reads stale Dropbox data (still has the date) and unions it back. The 800ms upload debounce creates a window where the sync fires before the local uncheck is uploaded. Tasks avoid this via timestamped `checked_ids`/`unchecked_ids` LWW arrays; habits had no equivalent.

**Fix (v2.17.53):** Added `habitEvents` — a flat LWW map `{ "habitId::YYYY-MM-DD": { type, at } }` from `today_habit_events` localStorage. `toggleHabitDone` records every check/uncheck with a timestamp. `mergeRemoteData` merges event maps (newer timestamp wins per key), then filters the union of completion dates — dates whose most recent event is `'uncheck'` are excluded. Old data without events passes through unchanged. Events purged after 30 days by `_cleanupHabitEvents()` in `applyNewDayCleanup`. Full-restore gap closed in v2.17.54 (reads `data.habit_events`).

---

## BUG-025: PiP "Again" lost / shows 25:00 on sleep/wake after session complete

**Status:** ✅ Verified fixed (v2.17.49 + v2.17.52)

**Original symptom (v2.17.49):** After a focus session completes, bring the desktop PWA back to foreground — the "Again" bar flashes twice before settling into normal pulsate.

**Extended symptom (v2.17.52):** Complete a session (timer shows "again?" pulsating, PiP shows "Again"), computer sleeps, on wake PiP shows 25:00 with "Breathe" instead of "Again"; main timer may revert to "00:00".

**Root cause — original flash:** `_onWake` calls `_forceRepaint()` 5 times, each cycling `#main-app` through `display:none → display:''`, resetting all CSS animations — including `timerCompletePulse` on `.complete` elements. 500ms and 1500ms passes produced two visible flashes.

**Fix (v2.17.49):** `_forceRepaint` suppresses `animation` on `.complete` elements after each display cycle; restored after the final 1500ms pass.

**Root cause — extended (three compounding issues):** (1) `pipTick` running branch calls `completeFor` then stops RAF without updating PiP display — the next RAF tick (paused branch detection) never fires. (2) `visibilitychange` PiP handler had `if (st.rem <= 0) return` at top, blocking restore sync for complete sessions. (3) `syncDisplay` called from `_focusReanchor` after sync rebuilds DOM set `timeEl.textContent = fmt(0)` = "00:00", overwriting "again?".

**Fix (v2.17.52):** (1) `pipTick` running branch explicitly shows done state before stopping. (2) `st.rem <= 0` guard moved inside `document.hidden` branch — restore path always syncs PiP. (3) `syncDisplay` re-applies `.complete` classes and "again?" text when `rem === 0 && !running`.

---

## BUG-024: Per-task focus minutes carry over to next day

**Status:** ✅ Verified fixed (v2.17.44 + v2.17.46 + v2.17.48)

**Symptom:** A task carried to the next day shows focus minutes accumulated from the previous day. Today's focus time counter appears inflated before any work is done. The 🍅 pomodoro count carrying over is intentional — only focus minutes should reset.

**Root cause (v2.17.44):** `stat_focus_mins_date` was only generated as `_getAppDay()` in the backup payload — not persisted to localStorage. On Day 2 startup, the pre-cleanup `dropboxBackup()` stamped yesterday's minutes with today's date. Next sync's date guard passed → `Math.max(0, 90) = 90` restored yesterday's total.

**Fix (v2.17.44):** `stat_focus_mins_date` now saved to localStorage when minutes are earned and on day-reset. Backup uses stored date (not `_getAppDay()`).

**Root cause (v2.17.46):** Backup payload fallback was `|| _getAppDay()` — users upgrading from pre-v2.17.44 (no `stat_focus_mins_date` in localStorage) got today's date stamped on stale minutes, bypassing the date guard.

**Fix (v2.17.46):** Fallback changed to `|| ''` so the guard rejects unknown-date data and treats remote minutes as 0.

**Root cause (v2.17.48 — true root cause):** `applyNewDayCleanup()` had an early `return` at the BUG-020 streak guard — when `stat_streak_date` already matched today (synced from another device), the function returned before resetting `stat_focus_mins_today`.

**Fix (v2.17.48):** Streak increment is now conditional inside `if (streakDate !== todayISO)` block; daily counter reset always runs after.

---

## BUG-023: Top panels flash twice on desktop PWA restore

**Status:** ✅ Verified fixed (v2.17.37)

**Symptom:** Panel open (Habits/Connections/About) → alt-tab away and back → panel flashes twice (brief disappear+reappear with fadeIn animation).

**Root cause:** `_forceRepaint()` sets `#main-app.style.display = 'none'` then `''`. CSS `animation` properties restart when an element re-enters the render tree after its parent was `display:none`. `.config-panel.open` has `animation: fadeIn` — every repaint pass replays it. `_forceRepaint()` runs 5 times on wake; the 500ms and 1500ms passes produce the two clearly visible flashes.

**Fix:** After restoring `display: ''`, synchronously set `animation: none` inline on all `.config-panel.open` elements — suppresses fadeIn before any paint. `toggleConfig()`, `toggleInfo()`, `toggleHabits()` clear the inline `animation` style on open so user-triggered opens still play fadeIn normally.

---

## BUG-022: Focus fill bar pulsates during active countdown

**Status:** ✅ Verified fixed (v2.17.36)

**Symptom:** During an active focus session the fill bar simultaneously fills left-to-right AND pulsates in opacity — pulsating should only occur when the session is complete ("again?" state).

**Root cause:** `timerCompletePulse` animation runs via `.complete` class on the shared `fillEl`. Two paths left `.complete` stranded: (1) PiP "Again" handler (introduced v2.17.35) reset session state but didn't remove `.complete` from main UI elements — on restore `visibilitychange` restarted `tickFor` so the bar filled while `.complete` was still active. (2) `closeUI(false)` (Esc or task-switch) skips the `remove('complete')` block (inside `if (doResetState)` only) — next `openUI()` called `syncDisplay()` which also doesn't clean `.complete`, so the new task's fill pulsated.

**Fix:** (1) PiP "Again" handler: after resetting state, removes `.complete` from `fillEl`, `timeEl`, `timerEl` and resets fill display. (2) `openUI()`: strips `.complete` from all three elements before `syncDisplay()` — covers all remaining paths.

---

## BUG-021: Splash explosion invisible / freezes after typewriter

**Status:** ✅ Verified fixed (v2.17.27–29)

**Symptom:** Mobile + desktop PWA — star doesn't explode on launch (app recovers via 2s fallback). Desktop PWA: animation freezes after typewriter completes, requires page refresh (no recovery).

**Root cause 1 — explosion invisible (retina):** `sctx.scale(dpr, dpr)` was called inside `sResize()`, which fires on every `resize`. `scale()` multiplies the existing transform — after the first resize the context ran at `dpr²` scale, corrupting all particle coordinates. PWA launch almost always fires a resize (viewport settling), so the explosion drew at the wrong position; on a 3× phone particles compressed into the top-left corner — invisible. Introduced v2.17.19 with DPR-aware canvas.

**Fix (v2.17.27):** Replaced `sctx.scale(dpr, dpr)` with `sctx.setTransform(dpr, 0, 0, dpr, 0, 0)` in `sResize()` — resets to exactly `dpr×` each call regardless of prior state.

**Root cause 2 — freeze after typewriter:** The two-flag splash gate (`_splashAnimDone` + `_appLoadDone`) had no top-level timeout. If `await _dropboxEnsureToken()` hangs (OS network stack not ready on desktop PWA), the chain stalls indefinitely — splash never dismisses.

**Fix (v2.17.27–28):** 6s safety timeouts on both gate flags so a stalled fetch degrades gracefully (`_splashAnimDone` timeout added v2.17.28 for symmetry).

---

## BUG-020: Streak double-counts across devices

**Status:** ✅ Verified fixed (v2.17.26)

**Symptom:** Streak was 108 on Friday. Opened app on Device A Saturday → 109. Opened on Device B Saturday → jumped to 110.

**Root cause:** `stat_streak` was merged with `Math.max` but had no date guard (unlike `stat_focus_mins_today` which has `stat_focus_mins_date`). If Device B received streak=109 via background sync from Device A's Saturday backup, then on first open `checkNewDay()` saw `lastVisit = Friday = yesterday` → incremented 109→110. Same calendar day counted twice across devices.

**Fix:** Added `stat_streak_date` (YYYY-MM-DD local) — set whenever streak is incremented in `checkNewDay()`. `checkNewDay()` skips the increment if `stat_streak_date === todayISO`. Merge adopts the lexicographically newer `stat_streak_date` from remote alongside `Math.max` streak. Full restore and backup payload also include `stat_streak_date`.

---

## BUG-019: Star explosion missing on mobile at splash end

**Status:** ✅ Verified fixed (v2.17.21 + v2.17.27 — see also BUG-021)

**Symptom:** Splash typewriter completes but star doesn't explode — app loads directly with no animation.

**Root causes (v2.17.21):**
1. **Canvas display size** — `position:fixed;inset:0` with `width=innerWidth*dpr` attribute caused some browsers to use the attribute as intrinsic CSS size, making the display box `innerWidth*dpr` px wide. Drawing coords landed at `x*dpr` on screen — burst appeared off-screen. **Fix:** explicit `style.width/height` in CSS px in `sResize()`.
2. **Burst origin unreliable** — `getBoundingClientRect()` at dismiss time returned stale layout values (parent opacity transition just triggered). **Fix:** capture star center 600ms after `startSplash()` into `_burstX/_burstY`.
3. **Animation sequence wrong** — app was revealed at T+630ms while explosion still playing. **Fix:** typewriter → explosion → app cross-fades in (sequential, not overlapping).
4. **Dark pause after explosion** — app reveal delayed `FADE_OUT+30ms` after explosion end. **Fix:** app cross-fade starts simultaneously with splash fade-out.
5. **Loop ran too long** — `SPLASH_MAX_FRAMES=240` kept invisible sub-particles alive. **Fix:** stop loop when `maxAlpha < 0.1`; cap reduced to 90 frames.

**Recurrence (v2.17.27 — BUG-021):** Bug persisted on retina devices after v2.17.21. Real root cause: `sctx.scale(dpr, dpr)` inside `sResize()` accumulated on every resize event — after first resize context ran at `dpr²` scale, compressing particle coordinates into the top-left corner (invisible on 2× and 3× screens). Mobile PWA launch always triggers a resize. **Fix:** replaced `scale()` with `setTransform()` which resets the transform each call.

---

## BUG-018: Phantom SOON tasks reappear after day

**Status:** ✅ Verified fixed (v2.17.9)

**Symptom:** Tasks moved to PAST reappear in SOON the next day after sync.

**Root cause:** `mergeRemoteData` excluded `deleted_ids` from SOON merge but not `pastTasks` IDs. Completed/aged tasks move to PAST (not `deleted_ids`), so remote backup still had them in `soon_tasks`. On next day's sync, merge restored them to SOON.

**Fix:** Built `pastIds = new Set(pastTasks.map(t => t.id))` before SOON merge. Added `pastIds` exclusion to both local and remote sides of the SOON union. Tasks already in PAST cannot re-enter SOON via sync.

---

## BUG-017: Focus minutes only recorded on full session completion

**Status:** ✅ Verified fixed (v2.16.0)

**Symptom:** Exit focus early → no minutes recorded for the partial session.

**Root cause:** `_trackFocusTime()` only called when `doResetState=true` in `closeUI()`. Only `completeFor()` passed `true`. Escape/task-switch/early close lost all minutes.

**Fix:** Removed `doResetState` condition. `_trackFocusTime` called on every `closeUI`. Guards (`st.tracked`, `timeSpentMins <= 0`) prevent double-counting.

---

## BUG-016: AI chip labels show generic "Add step"

**Status:** ✅ Verified fixed (v2.15.6)

**Symptom:** `break_down` action chips all labelled "Add step" regardless of content.

**Root cause:** `break_down` handler rendered chips with hardcoded `"Add step"` label instead of extracting step text from payload.

**Fix:** Chips use actual step text, capped at 28 chars. System prompt updated: banned colons in labels, banned mid-conversation openers.

---

## BUG-015: AI repeats same aging task suggestion every session

**Status:** ✅ Verified fixed (v2.15.2)

**Symptom:** AI keeps suggesting the same old Trello task every day regardless of cooldown.

**Root cause:** Suggestion cooldown pruning only iterated `manualTasks` IDs. Trello task IDs were never in the retention set → all Trello cooldowns deleted nightly → Trello tasks appeared perpetually "new".

**Fix:** Pruning builds ID set from both `manualTasks` and `trelloTasks`.

---

## BUG-014: PiP not reappearing after restoring app during focus

**Status:** ✅ Verified fixed (v2.15.5 + v2.16.19)

**Symptom:** Focus running in PiP → restore app → PiP window doesn't reopen.

**Root cause (original):** `requestWindow()` requires user gesture. Second minimize had no gesture.
**Root cause (v2.16.19 — manual restore):** Browser auto-closes PiP on dock/Alt+Tab restore (`pagehide` fires → `pipWindow = null`). OS minimize button has no accessible user gesture.

**Fix (v2.15.5):** `_pipRestoredFromButton` flag — PiP button tap carries gesture, keeps PiP alive.
**Fix (v2.16.19):** `_hadPiP` flag. On restore, if `_hadPiP` and focus active, reopens PiP using the dock-click gesture. `_hadPiP` cleared on explicit close or focus end.

---

## BUG-013: Focus timer jumps 8-10 seconds on minimize/PiP restore

**Status:** ✅ Verified fixed (v2.14.9)

**Symptom:** Switch away during focus → come back → timer visually jumps forward several seconds.

**Root cause:** `tickFor` used `setTimeout(1000)` which browsers throttle when tab is hidden (1s tick could take 1.5–2s). On restore, several missed ticks fired rapidly — timer jumped visually.

**Fix:** Wall-clock correction on restore. `wallStart` timestamp used to calculate true elapsed time. PiP RAF uses its own wall-clock anchor, immune to throttling.

---

## BUG-012: Overdue Trello card disappears on check / shows undone cross-device

**Status:** ✅ Verified fixed (v2.14.5 + v2.16.5)

**Symptom 1:** Check overdue Trello card → it disappears immediately before midnight.
**Symptom 2:** Check overdue card on Device A → Device B shows it unchecked.

**Root cause (original):** Race between `loadTrello()` and Dropbox sync — stale `doneIds` when filter ran.
**Root cause (Symptom 1):** Filter said `done + overdue = hide` without checking WHEN it was done.

**Fix (v2.14.5):** `mergeRemoteData` re-filters after updating `doneIds`.
**Fix (v2.16.5):** Both `loadTrello` filter and `mergeRemoteData` eviction check `today_checked_ids` timestamp — overdue + done + checked today → show until EOD. Only evict if checked before today.

---

## BUG-011: PiP ghost chime on wrong task

**Status:** ✅ Verified fixed (v2.13.5 + v2.13.6 + v2.16.9)

**Symptom:** Task A → PiP → restore → check Task A → start Task B focus → chime fires during Task B's session.

**Root cause:** `startPiPClock` captured `uiTaskId` by reference (closure). With BUG-014 fix keeping PiP alive, old RAF from Task A still ran. When its reference point hit zero, it called `completeFor(uiTaskId)` — but `uiTaskId` had changed to Task B.

**Fix (v2.16.9):** `clockTaskId = uiTaskId` captured by value at clock start. RAF stops if `uiTaskId !== clockTaskId`. Reused PiP path calls `startPiPClock()` for current task.

---

## BUG-010: Habits did not roll over at midnight

**Status:** ✅ Verified fixed (v2.12.74 + v2.12.77)

**Symptom:** Open app after midnight — yesterday's habits still show as completed.

**Root cause:** `checkNewDay()` used `_getAppDay()` string comparison, but habit completion was stored with UTC ISO timestamps. Near midnight, UTC and local date diverged → habits didn't roll over.

**Fix:** All habit date comparisons use `_habitTodayISO()` which wraps `_localISO()`. Day boundary unified at local midnight.

---

## BUG-009: Task aging opacity broken — day 1 immediately muted

**Status:** ✅ Verified fixed (v2.12.73)

**Symptom:** New tasks appear muted/faded immediately instead of starting bright.

**Root cause:** Age calculation used `Date.now()` vs task ID timestamp comparison in UTC, crossing local midnight boundaries incorrectly.

**Fix:** Age calculation uses `_localISO()` for consistent local-time date comparison.

---

## BUG-008: Dragged task jumps back to previous position

**Status:** ✅ Verified fixed (v2.12.72)

**Symptom:** Drag task to new position → it snaps back to where it was.

**Root cause:** `touchend` handler was calling `renderManual()` synchronously after drop, which rebuilt the list from `manualTasks` array (not yet updated with new order). Task appeared to snap back.

**Fix:** Drag-end updates `manualTasks` array order before triggering render.

---

## BUG-007: Triage bar stays visible during and after triage

**Status:** ✅ Verified fixed (v2.13.2 + v2.16.6)

**Symptom:** Triage bar visible while overlay is open; reappears briefly after dismissal on mobile.

**Root cause (original):** `_triageActive` flag not set during overlay open — `checkTriageBar()` showed bar while overlay was open.
**Root cause (mobile regression):** Backdrop tap during 3s post-triage summary called `triageMinimize()` which restored the bar even though `triageDismissedToday` was already true.

**Fix (v2.13.2):** `_triageActive` locks bar hidden while overlay is open.
**Fix (v2.16.6):** `triageMinimize()` checks `triageDismissedToday` — if true, routes to `triageClose()` instead.

---

## BUG-006: _onWake() consolidation

**Status:** ✅ Verified fixed (v2.17.0)

**Symptom:** Four separate `visibilitychange` handlers scattered across the codebase — maintenance risk, subtle ordering bugs possible.

**Root cause:** Wake-related logic (repaint, triage, sync) accumulated across multiple modules with no coordination.

**Fix:** Consolidated into single `window._onWake()` in global scope. Sync module's `visibilitychange` calls it after sync is triggered. Three handlers remain in their own closures where private variables are needed: SW update check, timer wall-clock correction, PiP show/hide.

---

## BUG-005: Pomodoro session count not shown on Trello tasks

**Status:** ✅ Verified fixed (v2.12.56 + v2.12.66)

**Symptom:** Pomodoro badge disappears from Trello task rows every 7 seconds.

**Root cause:** `newText` (used for innerHTML comparison in Trello patch path) didn't include the session badge. `innerHTML` was rewritten every 7s tick → badge destroyed.

**Fix:** Session badge included in `newText`. Comparison now stable — innerHTML only overwrites when text/link/badge actually changes.

---

## BUG-004: App blank after sleep/wake during focus

**Status:** ✅ Verified fixed (v2.12.57 + v2.12.66 + v2.16.20 + v2.16.21 + v2.17.1 + v2.17.24)

**Symptom:** Focus mode running → computer sleeps → wakes → app is blank. No data loss, clicking restores it.

**Root causes (compounding):**
1. `contain: layout style` on `.task-list` — browser skipped repainting isolated layers
2. `.focusing` class stuck on `#main-app` after wake — recedes all non-focused elements to 7% opacity
3. Async timing gap — `renderManual()` (from Dropbox sync on wake) destroys `.focused` element; `_focusReanchor` re-attaches moments later. During that gap: `.focusing` on, nothing `.focused` → blank
4. GPU compositor layers not ready after long sleep — synchronous repaint too early

**Fixes:**
- **v2.12.57:** Force repaint on `visibilitychange`, `window.focus`, `pageshow`
- **v2.12.66:** Removed `contain: layout style`. Repaint targets `#main-app`
- **v2.16.20:** Added `.focusing` cleanup to `visibilitychange` (immediate check)
- **v2.16.21:** Added 350ms deferred `_clearStaleFocusing()` — catches async DOM rebuild gap
- **v2.17.1:** Multi-pass repaint (immediate + rAF + rAF + 500ms) — covers GPU warmup after hours of sleep

**Note:** Observer-based detection considered and rejected — observers report geometry, not pixel paint state. GPU compositor failure is invisible to JS.

**Recurrence (v2.17.24):** Blank UI on return when focus timer completed in background (desktop PWA). `completeFor()` ran while tab hidden → added `.complete` to `#focusFill` → started `timerCompletePulse` (infinite CSS animation, `will-change: transform`). GPU compositor promoted this layer while hidden; on restore, WebKit kept stale layer at wrong Z-position masking tasks. **Fix:** Toggle `animationPlayState` on restore (paused → rAF → '') to force layer destroy/recreate. `_clearStaleFocusing` extended to 1000ms; `_forceRepaint` extra pass at 1500ms.

---

## BUG-003: Red dot on network loss

**Status:** ✅ Verified fixed (v2.12.58 + v2.12.61 + v2.12.67 + v2.13.4 + v2.14.1)

**Symptom:** WiFi drops → red dot appears, causing false alarm.

**Root cause:** `_logSyncError` had no network error filter — "Failed to fetch" triggered red dot on every WiFi drop. `unhandledrejection` had no filter either.

**Fix:** `_logSyncError` detects network errors (Failed to fetch, NetworkError, Load failed, CORS, ERR_INTERNET, Failed to update a ServiceWorker) → console only, no red dot. Same filter applied to `unhandledrejection`.

---

## BUG-002: Dropbox sync fails silently — stale data on return

**Status:** ✅ Verified fixed (v2.12.58–2.12.61)

**Symptom:** Return to app after a while — tasks are stale, no indication of sync failure.

**Root cause:** Silent `catch(e) {}` blocks, renamed function (`dropboxUpdateUI` → `renderConnections`), and network errors reaching the red dot. Multiple sync paths had no error visibility.

**Fix:** Removed silent catches, fixed renamed function at all call sites, added `_logSyncError` with network error filtering, added red dot indicator.

---

## BUG-001: Triage dismissed on one device, still shows on the other

**Status:** ✅ Verified fixed (v2.12.59–2.12.60)

**Symptom:** Dismiss triage on Device A → Device B still shows the bar.

**Root cause:** `triageDismissedToday` was a local boolean — not read from localStorage on wake. Other device's dismissal was in Dropbox backup but the local flag was never refreshed.

**Fix:** On `visibilitychange` and `window.focus`, re-read `triage_dismissed` from localStorage after sync settles (3s delay). `mergeRemoteData` applies remote dismissal. `_triageBarSilent` prevents bar showing during the grace window.
