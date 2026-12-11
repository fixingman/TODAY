---
bump: minor
title: A desktop card offers restart once a new version has downloaded
about: On desktop, when a new version of TODAY has downloaded and this is your only TODAY window, a quiet card under the morning note says so. Click it for restart or later.
---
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
