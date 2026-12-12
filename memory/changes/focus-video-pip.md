---
bump: minor
title: "Replace Document PiP with canvas-stream Video PiP in Focus mode"
about: The Focus PiP overlay now uses the Video Picture-in-Picture API, removing the browser toolbar and enabling a much smaller floating window.
---
Document Picture-in-Picture always renders a browser toolbar (URL bar + close button) and enforces a minimum size of around 200 px. The Video PiP API floats a `<video>` element with no toolbar and no enforced minimum.

**Implementation** — `initPiP()` in `assets/focus.js` now creates a hidden off-screen `<canvas>` and streams it into a hidden `<video>` via `canvas.captureStream(10)`. When the tab is hidden and a task is active, `video.requestPictureInPicture()` opens the overlay. The canvas draws the task name, elapsed timer, and progress bar every 500 ms while PiP is open. MediaSession `play`/`pause` handlers wire to the focus toggle, giving the native PiP control row pause/resume behaviour. `_pipSync` and `_pipClose` are preserved as before.

**Tradeoffs** — The "Open" and "Rest" buttons from the Document PiP panel are gone; the native Video PiP ↩ button returns to the tab, and MediaSession play/pause replaces the custom pause CTA.

**Test** — `scripts/focus-test.mjs` test 12 updated: Document PiP mock (intercepting `documentPictureInPicture.requestWindow`) replaced with Video PiP mock (intercepting `document.createElement('video')`, mocking `play()` and `requestPictureInPicture`, stubbing `navigator.mediaSession.setActionHandler`). Verifies: PiP opens on tab hide, MediaSession play/pause are registered, `_pipSync` doesn't throw, `_pipClose` exits and clears handlers.
