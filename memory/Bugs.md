# Bugs

> Full history for verified bugs → [Bugs archive](archive/Bugs-archive.md)

## Status key

| Status | Meaning |
|---|---|
| ✅ Verified | Fixed and checked |
| 🔧 Local | Fix implemented locally; not pushed |
| 🔍 Open | Still being investigated |
| ↪ Merged | Tracked under the bug shown in the Reference column |
| ⚠️ Stale | Old, unverified report that needs a fresh reproduction |
| 🚫 Rejected | Platform limitation or deliberately not being fixed |

## Status Summary

Current publication/CI evidence is maintained once in the [release contract](../docs/ci-release-evidence.md#recorded-full-release-proof). Historical local and failed-run receipts below remain history; they do not supersede that result. Installed/account/usefulness verdicts remain separate. BUG-174–179 received accepted automated verification on November 26, 2026; BUG-176 reopened on November 28 after the focus-history symptom recurred, then re-verified and archived on December 12. BUG-181/183/184/186 archived December 11. BUG-158/176/185 were verified by the owner and archived on December 12. BUG-180/182/187–195 and BUG-091/105/117/145 were verified by their regression tests and archived on December 21 (BUG-188 by code check). The waiting-to-be-checked status was retired the same day: a shipped fix is ✅ Verified by its test.

> Descriptions state the symptom; status and release/reference have separate columns. Local versions are unreleased candidates.

| # | Status | Description | Reference |
|---|---|---|---|
| 203 | ✅ Verified | Closing the morning note dropped landed / not really / explore 16px below the card while they were still fading. | v3.29.1 |
| 202 | ✅ Verified | A tap could miss after typing a name in Connections | v3.28.3 |
| 201 | ✅ Verified | A tap, a dismissal or noon during the 0.3 s fade to a late morning line did not stop the swap, so the line changed under the finger. The conditions are now checked again after the fade. | v3.27.3 |
| 200 | ✅ Verified | Rarely, Chrome cuts off one of the app's own files while TODAY opens (`net::ERR_ABORTED`, only seen through the service worker). Startup then stopped and the page stayed unusable until a manual reload. The page now reloads itself once. Verified with an injected abort in `startup-test`; why Chrome aborts the file is unknown. | v3.27.1 |
| 199 | ✅ Verified | With no insight to show but an earlier vote on file, Memory drew the section title over an empty section. | v3.26.5 |
| 198 | ✅ Verified | When the checks rejected what a voice wrote, its card quietly showed the app's own fixed sentence, so two voices could be word for word the same. | v3.26.4 |
| 197 | ✅ Verified | Landed / missed on the Compare voices cards saved a vote without its note and never lit up. | v3.26.2 |
| 196 | ✅ Verified | Landed / not really on a morning or Sunday line drawn before midnight looked for a line dated the new day, found none, and silently did nothing. | v3.26.1 |
| 166 | 🚫 Rejected | After an overnight resume from the background, the morning shows no splash poem until the app fully restarts. | — |
| 107 | 🚫 Rejected | iPhone header buttons have a raised halo. | — |

---

*BUG-001–106, 108–165 and 167–195 → `archive/Bugs-archive.md` (summary rows + detail). Below: open, rejected, and merge pointers only.*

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

## BUG-166 — No splash poem after an overnight resume

**Status:** 🚫 Rejected by the owner, 2026-11-14. The day's poem is in About and the empty-list echo, and the splash shows it on the day's first full restart; that is enough.

**Report (November 14):** Found while investigating BUG-164. If the phone keeps TODAY in memory overnight, coming back after midnight runs the new-day rollover but not the splash, so the poem coda waits until the app is next started from scratch.

---

## BUG-107 — Raised halo on mobile PWA header buttons

**Status:** 🚫 Rejected by the owner, 2026-09-27. The observed top-edge blur is not being pursued as an app bug.

**Symptom:** On the owner's iPhone screenshot, the three controls beside the TODAY logo show a soft raised edge/shadow absent from the intended flat design.

**First hypothesis failed (v2.92.2):** The custom `.btn-icon` background and border had no authored shadow, but the controls retained native `appearance: auto`. Explicitly disabling native appearance and box shadow passed the CSS contract test, yet the owner still saw the halo on the physical iPhone PWA at v2.92.2. Native button chrome was not the whole cause.

**Second hypothesis failed (v2.92.3):** Mobile width uses a solid `--bg` header with no backdrop filter, leaving desktop glass and header geometry unchanged. The owner's direct iPhone PWA screenshot at v2.92.3 still shows essentially the same halo. The backdrop-filter layer was not the whole cause.

**Current evidence (2026-09-27):** The iPhone screenshot softens the logo and three button borders over several physical pixels, while the bottom input border remains sharp. A local Chromium standalone app at a 393px mobile viewport and 3× device scale renders the same header sharply. After a USB connection, Safari exposed `dev--today-here.netlify.app` under the iPhone's Home Screen Web Apps. The owner confirmed TODAY opens from its own Home Screen icon (added via Arc Search); [WebKit documents](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) that Home Screen web apps run separately from the browser that added them. The live page reported standalone mode, DPR 3, 393px viewport, scale 1, and no active filter, transform, backdrop filter, shadow, or reduced opacity on the header, buttons, logo, or ancestors. The header had an inline `opacity 300ms` transition, no running animation, and its own 393×180px WebKit layer. Disabling that transition, changing the header from sticky to static, and rounding its fractional 169.09375px height to 170px each left the halo unchanged. A source audit found no authored normal-state overlay above the header.

**Controlled physical-device probe:** Clones of the exact logo and icon-button markup rendered sharply at ~177px and ~350px below the viewport top, while the original at ~75px stayed blurred. A clone in a separate fixed overlay placed at the *original's exact screen coordinates* also blurred. This reverses the initial header-layer inference: the effect follows the top-screen location, not this header's CSS or artwork. A temporary opaque 11px fixed top strip did not remove it. All probes were removed (or cleared by page reload), and the normal page was verified restored. Apple [documents automatic scroll-edge blur](https://developer.apple.com/documentation/SwiftUI/ScrollEdgeEffectStyle) and [status-bar edge treatments](https://developer.apple.com/design/human-interface-guidelines/status-bars); an iOS 27 Home Screen PWA top-edge effect is the leading explanation, but WebKit's exact mechanism is unconfirmed. Do not ship another speculative header CSS change. Any workaround must first be demonstrated on the physical device without disrupting safe-area layout or focus/modals, then tested after a fresh launch and scrolling.

---
