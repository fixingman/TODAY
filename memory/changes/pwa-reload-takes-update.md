---
bump: patch
title: Reloading the only open TODAY window picks up a downloaded update
about: When a new version has downloaded, reloading your only open TODAY window now switches to it. With more windows open, nothing changes until they close.
---
Since BUG-156 (v3.7.5) a downloaded update waited for every TODAY window to close, so
Cmd+R in the desktop PWA kept serving the old version (Can, 2026-12-10). The service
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
