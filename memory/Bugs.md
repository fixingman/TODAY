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

Current publication/CI evidence is maintained once in the [release contract](../docs/ci-release-evidence.md#recorded-full-release-proof). Historical local and failed-run receipts below remain history; they do not supersede that result. Installed/account/usefulness verdicts remain separate. BUG-174–179 received accepted automated verification on November 26, 2026; BUG-176 reopened on November 28 after the focus-history symptom recurred, then re-verified and archived on December 12. BUG-181/183/184/186 archived December 11. BUG-158/176/185 were verified by the owner and archived on December 12. BUG-180/182/187–195 and BUG-091/105/117/145 were verified by their regression tests and archived on December 21 (BUG-188 by code check). The waiting-to-be-checked status was retired the same day: a shipped fix is ✅ Verified by its test. Since December 24 `release:cut` files verified bugs straight into the archive, so this list holds only bugs that still need something, plus rejected ones.

> Descriptions state the symptom; status and release/reference have separate columns. Local versions are unreleased candidates.

| # | Status | Description | Reference |
|---|---|---|---|
| 215 | 🔧 Local | The installed app's outside-link rule also caught message:, mailto: and tel: links and sent them through the browser. | v3.39.0 |
| 166 | 🚫 Rejected | After an overnight resume from the background, the morning shows no splash poem until the app fully restarts. | — |
| 107 | 🚫 Rejected | iPhone header buttons have a raised halo. | — |

---

*BUG-001–106, 108–165 and 167–203 → `archive/Bugs-archive.md` (summary rows + detail). Below: open, rejected, and merge pointers only.*

---

## BUG-215 — Open in Mail opens the browser before Mail in the installed app

**Report (2026-12-28):** Open in Mail opened Chrome first, then Mail.

**Cause:** `platform.js` listens for link clicks first in the installed app and passed every link of another origin to `window.open(_blank)`. A `message:` link has no web origin, so it matched, and the browser then handed it to Mail. BUG-089 fixed the same symptom for the draft button, which is not a link and never met this rule. The earlier tests ran in a browser tab, where the rule is off.

**Fix:** only http(s) links go to the browser. The regression test runs the page as an installed app and failed before the fix. Whether the installed app on a real Mac now opens Mail with no window in between needs one real click.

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
