# TODAY — Test Matrix

> Test cases for releases. Run critical tests before every deploy.

**CI efficiency complete (October 30, v2.106.0 dev/master):** routine dev work uses affected-suite selection with full fallbacks. Exact-SHA full Linux dev proof passed 61 suites, zero failures/flakes and all five performance runs; master verified reuse in 15 seconds, skipping duplicate suites/benchmark and dependency/browser setup while running cheap invariants and the final dependency check. Missing/incompatible proof restores the full gate; master-targeting PRs remain full. Local work stays targeted; after pushing, share the link/status and end the turn. [Accepted proof and operating contract](../docs/ci-release-evidence.md); [phase-2 shadow checkpoints](../docs/ci-shadow-checkpoints.md). Deployed/installed BUG-135 remains open. Hosting RUM BUG-138 is verified closed October 30 after the owner disabled the setting and both origins stopped injecting the script.

---

**Independent bug verification (October 30):** BUG-136/134/131/128/127 are verified and archived using eight passing targeted suites, stable published runtime inputs and deployed-source/offline checks. Both public origins cache all72 shell resources and load the app/helper offline. This verifies the reported technical defects, not live Gmail/Trello relevance, installed morning delivery or pool/writing usefulness. Master41042013402 still fails pool-wording clearing/reflection display under BUG-137 (59 passed, one flaky, one failed); no full release gate is claimed. Evidence: `.context/independent-bug-review/`.

**BUG-139 accepted-reading contract (v2.106.2 dev candidate):** the real-startup shared-word before-control fails on the original code. `nudge-test` checks cached prose after one shared word, a full task mention and an unrelated completion without regeneration. `nudge-delivery-test` checks desktop/touch completion and sync, About voting, no replacement request, noon retaining About while hiding the strip, and the next local day withholding yesterday’s cache. Writer bytes are compared with the before-control. Existing delivery and dismissal tests remain. All eight affected suites, design lint and CI invariants pass on Node24.14.0 / Chrome152.0.7977.75 with unchanged inputs. The delivery suite has56 desktop/touch cases. Results: `.context/nudge-retention-fix/verification.json` and `checks/`; the original shared-word failure and controlled feedback-animation fixture failures are retained. Local checks do not approve publication or the broader #15A writing verdict.

## Deployed task-enrichment contract (engineering, November 23)

**Callable context (November 26):** task-enrich-test mounts an existing cached phone card in real Focus, verifies its named tel action, intercepts native Enter activation without dialing, asserts no new lookup, preserves its HTTPS source, and removes the call action on hide. Negative cases cover hours/dates, local-only numbers, optional trunk notation, overlong numbers, script text and body-cap truncation. Desktop/320px captures, the 24px target and axe are checked. The added cached-action case fails on the original implementation; this is UI/fixture proof, not a live dialer or source-accuracy verdict.

`npm run test:enrichment:live --prefix scripts` explicitly makes one fixed public lookup through the deployed dev handler, after checking its app version against the checkout. [Runbook and limits](../docs/enrichment-live-check.md). A valid card or explicit `card:null` passes; unexpected HTTP errors (including502), malformed JSON/cards, oversized responses and timeouts fail. Missing credentials or a version mismatch blocks with exit2 and never counts as a pass. No automatic retries, recurring schedule or default CI provider calls. Reports retain only safe status/version/timing and allowlisted reason codes, with no keys, response prose or personal task/Trello context.

`task-enrich-test` validates the probe offline using fictional fetches, including opt-in/target restrictions, preflight preventing a lookup, one POST only, success/no-result, generic502, provider status, credential rejection, malformed/oversized bodies, network failure, stalled response/body and private-error redaction. This runs in normal CI; the real paid probe is explicitly excluded in `ci-policy.mjs`. Neither check proves retrieval quality, personal Gmail/Trello relevance or the original user's502 cause.

## Viewport reload and phone composer prerequisites (engineering, November 9)

`browser-fixture-test` holds an actual startup yield after Habits registers but before init caches DOM. The original direct panel entry must fail on the uncached reference; `openSidebar` must wait for the successful interactive mark plus finished boot, including a mobile/touch emulation reload, within its original total10-second budget. `exploration-test` waits for media/layout frames before typing into the phone composer, verifies the old desktop field was replaced and that native Enter reaches the current field/submit handler, then retains all held-response and keyboard-refocus assertions. Failure diagnostics include composer value/readOnly and native Enter metadata. Preserve failed run42594905333 and its diagnostic retries; a retry pass never supplies release approval.

## Background startup observation (engineering, November 15)

`dropbox-test`, `assistant-test`, `exploration-test`, `sidebar-test` and `about-test` use `waitForAppReady`: the successful interactive seal and finished boot must precede model access or panel mounting. Startup/model checks poll on a 50ms timer within the existing total deadline; they must not depend on animation frames in a background tab. The sidebar mount check shares its existing 10-second budget with startup. Font, layout, motion and trusted-input checks retain their own prerequisites.

`browser-fixture-test` holds a real MessageChannel boot yield, verifies incomplete boot still times out, disables the driver's frame observer, then releases real startup. The original frame-polled observer must time out while all five suites' startup prerequisites complete through timer polling. A missing owner condition after a successful seal must still time out with labelled boot/visibility/error diagnostics. Existing Dropbox paused-frame control, Explore native phone Enter/media-replacement controls, Sidebar paint checks and About successful-boot requirement remain. Historical startup failures and already-shipped fixes are distinct from new hosted acceptance; no retry, timeout increase or runtime change is a repair.

## Pages keep drawing (engineering, December 22)

Chrome stops drawing a page it takes to be out of view. The page still runs, but puppeteer clicks, animations and frame-polled waits never finish. Browser suites open Chrome with `launchBrowser` (`test-browser.mjs`): every page gets focus emulation, a failed click or wait appends the page's frame count and visibility, and a call Chrome never answers fails after 45 seconds. `performance-test`, `performance-harness-test` and `console-probe-test` launch directly so their conditions stay unchanged. Suites that test hidden behaviour fake `document.hidden` in the page, so they are unaffected.

`browser-fixture-test` minimises a page: with emulation a click and an animation finish; without it the failure must say `"frames":0`. It also requires every other suite to use the shared launcher.

Hosted run 51178032248 failed the same `focus-test` startup wait with this in place, and the page was drawing (30 frames, visible, focused). Stopped drawing is therefore not the cause of that failure. Boot had ended without the interactive mark, which is what one script failing to load looks like; failing each script in turn reproduced that state for most of them. Which file, and why, was not recorded: startup catches its own errors, and the wait only listened from when it began. Each page now keeps its last failed files, error responses and errors from the moment it opens, and a failed wait prints them as `page trouble`. `browser-fixture-test` aborts one script and requires its name in the failure. 211 clean page openings did not reproduce the hosted failure, and stopping the service worker mid-load gave a different one (navigation hangs).

## A cut-off startup file (December 22)

The recording caught the `focus-test` startup failure locally: `/assets/util.js: net::ERR_ABORTED` 47ms after the page opened. A standalone probe hit the same state twice: 1 of 394 openings through the service worker and 0 of 387 bypassing it, then 1 of 294 more through it. In both, the worker had been created about 30 seconds earlier. Later probes (about 1,700 openings, roughly 38 passes through that age) did not hit it, so the age is a lead, not a cause; why Chrome aborts these files is unknown. Hosted run 51178032248 shows the same end state but did not record a file.

`index.html` now reloads once when a startup script fails, before any step has run (`today_boot_retry` in session storage, at most once a minute, listener removed at DOMContentLoaded). `startup-test` proves: a file cut off for the whole first load recovers with one reload, a file that stays missing reloads once and stops, a healthy start and a missing late file never reload. The natural abort was not seen again after the fix, so recovery is proven with an injected `ERR_ABORTED` only. Chrome often requests a file early and asks again if that fails; blocking a single request therefore does not break startup.

## Clicks wait for a moving target (engineering, December 22)

Puppeteer reads where a button is, then presses there. When a side panel closes, the header slides back, so a click on the next header button could land beside it or on its neighbour, and the panel never opened. Reopening Explore right after closing it, at 8x CPU slowdown, missed 4 of 208 plain clicks (one opened Habits instead) and 0 of 166 with the wait. This matches the `platform-test` side panel failure in hosted run 51158824571 and a local `connections-test` timeout; the hosted log did not record where the click landed. `page.click` and `page.tap` from `launchBrowser` now wait until the target holds still for three frames, at most about a second. `browser-fixture-test` proves it with a sliding button that a plain click misses. Clicks on element handles and raw mouse presses do not wait.

## Background startup observation, remaining suites (engineering, December 21)

Hosted run 50865736859 timed out in `focus-test` startup and passed on its diagnostic retry. The wait was frame-polled, the same exposure the November 15 change removed from five suites. The startup waits after `goto`/`reload` in `focus-test`, `focus-wording-test`, `habit-tasks-test`, `platform-test`, `netlify-security-test`, `visual-test`, `task-enrich-test`, `smoke-test`, `service-worker-test`, `reflection-feedback-test`, `insights-test`, `habits-test`, `gmail-test` and `connections-test` now use `waitForAppReady`. Each call keeps its suite's total deadline: explicit timeouts unchanged, the implicit 30-second Puppeteer default written out. Each suite's own condition is passed as `ready`; `waitForAppReady` accepts `args` for conditions that need a task id. These waits now also require finished boot and the interactive mark. That covers the add-bar and export-only waits too, and it is what they were always meant to check. `netlify-security-test` already polled on a timer; it moves only for the shared diagnostics. Converted beyond the first count: the `gmail-test` peer and capture pages, and the two `habit-tasks-test` reload waits. Font, layout, motion, trusted-input and idle stylesheet (`styles.ready`) waits are unchanged, and so is the offline `contentQuery` assertion in `service-worker-test`.

`browser-fixture-test` adds each converted suite's condition to its held-boot block with the frame observer suspended. The original frame-polled wait must still time out while all nineteen suites' conditions become ready through timer polling. The held-boot proof page emulates desktop hover/pointer predicates as the Focus suites do, because Focus registers only on hover hardware. Without them, the Linux run 50888883545 could never satisfy the Focus conditions.

`focus-wording-test` `ask` waits for the actual task or habit row before reading it. Run 49011147092 read a habit row that `toggleHabits()` had not rendered yet (`Cannot read properties of null (reading 'classList')`).

`platform-test`'s theme-witness sidebar loop (open until `entering` clears, close until hidden) polls on a 50ms timer within its unchanged 30-second default deadline. It timed out once under a 14-suite parallel local run, and its pass condition is unchanged. The animation must still really finish; only the observer stops depending on frames.

`splash-test`, `startup-test` and `performance-test` still use frame-polled boot waits and carry the same background-tab exposure. They are left unchanged on purpose, because they measure startup and frames themselves. Retries, timeout increases and app/runtime changes are not repairs.

## Publishing orchestration (engineering candidate, November 9)

`release-publish-test` uses disposable Git repositories and simulated remote/CI commands only. Cover dev-only and explicit master, full-trailer guard, exact-SHA proof ordering, completed-run resume, one 60-second watcher per branch, bounded registration, normal pushes, trusted single fetch/push origins, clean/staged/untracked state, merge state, local failure/handled timeout, wrong workflow/repository/branch/SHA, failed CI, bad proof and source/dev/master races. Refusal must preserve concurrent work and never perform an unauthorised master push. Actual CLI help, CI invocation refusal and publisher-lock lifetime are exercised without remote writes. `ci-tooling-test` retains the complete sharding/evidence controls with a five-worker maximum; small synthetic inventories still use fewer workers.

## Parallel CI integrity (local engineering change)

`ci-tooling-test` checks balanced, complete partitions and rejects missing/duplicate suites, altered plans, changed inputs/environments, mismatched candidates/run attempts, failures, retries and timeouts. Its disposable36-check repository runs the actual planning, shard execution, artifact-directory transport and merge CLIs, preserving all original first-attempt logs; a wrong-attempt artifact fails. `release-evidence-test` passes a reconstructed full report through the unchanged exact-SHA/five-run verifier and still rejects selected-only release approval. Workflow lint and final dependency checks cover job wiring. Hosted speed and activation remain unverified until publication; [contract](../docs/ci-release-evidence.md#parallel-execution-november-8).

**Release-proof artifact recovery:** `release-evidence-test` injects offline command failures and a virtual monotonic clock. Require transient retrieval recovery of the same artifact, at most three attempts total and the shared30-second budget including1/2-second backoff; permanent HTTP/auth/missing/rate-limit and unknown errors get no retry. Recovered bytes still pass the real archive/digest verifier. Corrupt archives, invalid/failed/flaky proof and all existing provenance/SHA/policy checks remain refusals outside acquisition. A normal success makes one request without delay; warning text cannot include response content or signed download URLs. No live API calls, real sleeps or test-result retries are involved.

## Desktop habit history — local v3.8.9

`habits-test` mounts the actual sidebar at 1440/1024/736/601px with long names, 90-day, 8-day, legacy and undated fictional histories. Assert title-aligned dots, 10px vertical spacing, 8px trailing strength separation, full available width, extended fading, honest short-history counts and edit-input containment. Resize after switching away/back to catch observing a node before lazy mount. Preserve strength calculation, order, check/uncheck persistence, focus integration and 3am rollover; completion also updates the accessible summary. At 390/320px retain the original 21-day strip with 7 visible dots. Captures are owned by `.context/ci-test-results/habits-layout/`; local proof is separate from installed desktop acceptance.

## CI fixture prerequisites — v3.7.11

Reflection feedback waits for the successful interactive mark and completed bootstrap before mounting Memory. Explore's phone Send uses the same explicit-input-focus keyboard helper as its other turns; the subsequent readonly/focus/keyboard-dismissal assertions stay intact. The service-worker fixture observes the installed waiting version through CDP from an out-of-scope blank page and waits for that exact version to activate after the last app client closes, before navigating a new controlled app client. Keep the15-second activation bound, complete-cache checks, natural waiting phase, no forced takeover and offline/failed-install/session-preservation coverage. Controlled timing/focus failures and final receipts: `.context/latest-ci-repair/`.

## Focus header motion beside Explore — local v3.5.1

`scripts/focus-test.mjs` samples the actual header/logo/navigation rectangles every animation frame for550ms across both Focus entry and exit, with Explore closed and docked at736/1024/1440px. Add42-task scrolled cases with/without Explore and trigger sampling from the actual click/Escape. Entry geometry may drift at most1px. On deep exit the restored document scroll can move offscreen chrome farther out of view; it cannot reveal the hidden logo/navigation, and the scroll offset must match the locked position. Retain normal-motion timing, loaded fonts, actual lock/blur and sidebar lifetime. Traces are in `ci-test-results/focus-header/`. Checking only settled filter/opacity or only static sidebar containment cannot catch this sticky-to-fixed reflow. Existing BUG-098 scroll/padding, touch guard, timer/session and Focus Ask checks remain.

## Docked Explore with task controls — local v3.5.1

`scripts/exploration-test.mjs` uses actual task deletion while Explore is open at601/736/1024/1440px. Assert Undo/reasons centre on Today, fit before the sidebar edge, every visible action is inside the toast and hit-testable, keyboard Undo restores the task, Explore remains open and its draft survives. Check the actual evening Review callout in the same column. Captures: `ci-test-results/explore-dock/undo-*.png`. `scripts/task-actions-test.mjs` retains closed-sidebar deletion/restoration and checks normal viewport centring. Static sidebar scenes and isolated deletion are insufficient for this interaction; fixed body controls need their own geometry assertions. Existing phone/full-screen and motion/keyboard/axe coverage remains.

## Explore requested-step failure recovery — local v3.5.1

`scripts/ai-assist-unit-test.mjs` exercises real handler completion metadata for both providers, including parseable-but-capped JSON, the exact Explore-only2048-token allowance (v3.7.11), unchanged thinking/model and other caller behavior. `scripts/exploration-test.mjs` exercises the native requested-step action with cutoff, invalid evidence, missing bounds, unreadable text, authentication, rate limit and late-after25-second results. Every failed explicit tap must make exactly one request, keep the same canonical note/step bytes, restore the action and show a reason-specific status. Back/reopen must clear an earlier terminal status without another call or journal write, while returning during a held request retains Thinking without a duplicate call. Existing success, source/permission/revision/deletion and keyboard/axe/320px coverage remains. Fictional transport proves recovery, not real writing quality or the reported session’s cause.

## Pre-Release Checklist (REQUIRED)

### Live console diagnostics

Agent-run probes in a live TODAY window must use the dev-only preparation tool:

```sh
node scripts/prepare-console-probe.mjs .context/probe-input.js .context/probe-prepared.js source-check
```

Input is one expression (usually an async IIFE); the command validates syntax without executing it and writes a new private output file. Paste only that output. The wrapper awaits completion and catches diagnostic failures as labelled `completed`/`stopped` console statuses, without patching the app or printing unknown error content. Every nested request must be awaited; detached promises remain the probe author's responsibility. Capture live functions as explicit arguments before defining copies. Version/source guards remain mandatory for prepared comparisons; if they stop the probe, rebuild against the new source before proceeding. Do not reuse old unwrapped snippets from Console history. Existing consent/privacy boundaries still apply.

`node scripts/console-probe-test.mjs` uses an isolated browser with the real error monitor: both reported guard failures, a deferred failure and unknown rejection settle without a red dot; a successful probe runs once; genuine unhandled errors with the same message strings still light the dot. It is included in `test-all.mjs`. This is development tooling only, with no runtime integration. Publishing follows the repository patch/cache-version discipline.

### Release checks

Automated baseline: `node scripts/test-all.mjs` runs the design lint followed by all registered local
test suites, including the content-free error-monitor unit test, Calendar foundation contract test, experimental Calendar nudge policy unit test, six-scene visual regression coverage, the DreamBank
queue/day/grounding/file-format unit test (`dreambank-unit-test`) and the `meeting-extract` handler unit
test. `dropbox-test` and `meeting-test` also cover on-demand retrieval of a pruned dream on a second device: the selected file must reopen without entering synced/local storage, preserve older saved notes, and show retryable offline/missing-file states. The live `scripts/ai-test.mjs`, `scripts/dream-live-test.mjs` and `scripts/task-enrich-live-test.mjs`, and five-run
`scripts/performance-test.mjs` are explicit exclusions: the live probes require approved credentials and real
provider calls; the performance check runs for explicit releases, master validation, performance-sensitive changes and nightly deployment checks. `ai-test` uses fixed historical synthetic prompts and tests provider transport/response shape, not current production prompt fidelity, daily thinking or usefulness. `dream-live-test` (macOS: `say` +
ffmpeg) speaks scripted clips — English and Turkish dreams, a dream plus a real commitment, a
plain one-sentence dream (BUG-110), dreams told late ("the night before last", "dün gece", "years
ago" — still recognised as dreams), plain planning, figurative "bad dream" talk — through the real `meeting-extract` and
`ai-assist` handlers and checks detection, task separation, language (`lang`),
grounded images, and reading tone. `--say="…"` prints Gemini's raw answer for any one phrase.
Run it after any change to the dream or meeting prompts:
`GEMINI_API_KEY=… ANTHROPIC_API_KEY=… node scripts/dream-live-test.mjs`. Reading
*quality* is measured separately by `scripts/dream-reading-eval.mjs` (not a `*-test`, so outside
the gate): 12 retellings in similar-theme pairs, each reading scored by a Claude judge through the
same `ai-assist` handler — swap accuracy (can the judge tell the reading's dream from its twin;
~50% means interchangeable readings), specificity 1–5, usefulness 1–5, and quoted generic phrases.
`--versus=<prompt>` runs a head-to-head against another prompt; `--extract` checks the DreamBank
extraction prompt (≥3 grounded images per dream, dropped images printed, drop rate per language).
Position is alternated so judge bias cancels. `--prompt=file` scores a candidate against the
current prompt; `--runs=N` and `--out=file` for comparisons. Compare prompts only on equal runs. The runner verifies the test
inventory and the explicitly registered non-test check before execution. A check that passes
only on its diagnostic retry is reported as flaky and fails the gate; each attempt is capped at
120 seconds. Every attempt retains its full stdout/stderr and exit/signal in `.context/ci-test-results/`; failure summaries include the complete error and both failed attempts, rather than only the tail of a stack. Push/PR CI uploads these logs, the benchmark JSON and any diagnostic traces for 30 days, including when earlier steps fail. `ci-tooling-test` exercises clean, flaky and failed runs against synthetic suites and payload limits without Chrome; it also regenerates launch images in a dependency-free fixture and compares decoded dimensions/pixels, and stubs the live-provider smoke to ensure full `content` is checked before a truncated `message`. `splash-test` reads its coda ceiling from the existing `cold.splashDismissed` performance budget (23s), avoiding a separate obsolete 20s cap. Two-device nudge fixtures await initial sync and response state, and fake retry timers honor cancellation; meeting/voice rollover, retry, recording, PiP and cleanup use observable state instead of short sleeps. Both use 150ms simulated latency. The smoke browser uses a DevTools pipe so startup does not depend on discovering a WebSocket URL in process output; startup/app failures still fail. Tooling requires Node >=22.12 and Puppeteer 25. The last dual-runtime assurance
pass was clean on Node 22.23.2 and 24.14.0; current measured performance evidence is in
`Performance-audit.md`. GitHub Actions selects affected suites for routine dev pushes/dev-targeting PRs, with full fallbacks. Master pushes verify exact-SHA dev proof and run cheap invariants, falling back to the full gate when proof is unavailable; master-targeting PRs and explicit releases run every suite plus all five performance runs; performance-sensitive routine changes also run the benchmark. A scheduled workflow measures the deployed dev
URL and retains its JSON for 30 days. Run
`memory/validate-files.sh` separately; it remains outside `test-all.mjs`.

### Performance evidence gate

- `npm run performance --prefix scripts` runs five cold/warm mobile-like load pairs and five
  desktop interaction passes, then checks worst-run timing and deterministic payload budgets.
- `npm run performance:write --prefix scripts` refreshes `performance-baseline.json` and the
  generated block in `Performance-audit.md`; use it for a deliberate evidence refresh or budget
  calibration, not mechanically for every app-version bump.
- The push/PR gate uses `--no-audit-check`: it still measures all five runs and enforces every
  payload and timing budget, but a dated audit snapshot does not fail each intervening release.
  Refresh the tracked audit deliberately when reviewing performance, not as a prerequisite for
  every app-version bump.
- `--payload-only` checks deterministic byte/font/script ceilings without launching Chrome; CI runs it before browser suites, and the full performance gate still repeats those checks.
- Original runs retain bounded long-animation-frame script/layout attribution (first 128 frames per page), explicit browser support and source URLs without query/fragment values. These accompany the measured cold/warm/input evidence; a faster later replay cannot replace them. No observer is installed in normal app sessions.
- Reflection feedback merges cover unready outcome versions, actual Dropbox merge/manual Restore, ready withdrawal and deletion before readiness. Eight writing controls cover all four relationships in both directions with explicit day/evening framing; legacy valid text and stable claim suppression remain supported.
- Reflection freshness fixtures wait for actual reading/request states, with an intentionally delayed first cryptographic digest; consent, deletion, source and overlap assertions stay unchanged.
- Diagnostic reads drain pending PerformanceObserver records and allow at most 250ms for native attribution covering the already settled input interval; delayed delivery stays outside the measured duration. A queued-callback regression holds records past the first frame while preserving the original blocking failure.
- Diagnostic reads drain pending PerformanceObserver records before snapshotting. A real-browser regression queues callback delivery and still requires the original blocking attribution and unchanged timing failure; observer scheduling cannot turn that into a missing diagnostic.
- Add/focus response timing starts at actual keydown/pointerdown and ends on the next frame after the expected state appears. Window capture runs before document audio warmup, so its synchronous cost stays in the measurement. Automation wait is separate. `performance-harness-test` deliberately blocks startup/pointerdown and delays automation to verify attribution, unchanged ceilings and unsupported-API fallback using fictional browser fixtures.
- `--trace-on-failure DIR` keeps the original verdict and, only after a budget failure, launches a fresh Chrome process for a separate cold/warm-load/focus replay. It saves DevTools traces without screenshots and separate replay metrics. Tracing never changes the original five-run evidence or its worst-run budgets; replay need not reproduce an intermittent stall.
- Nightly checks out `dev`, requires the deployed version to match, and warms Chrome on a blank
  page before cold navigation. It still clears cache and origin storage for every measured run;
  long-task timings are retained in the JSON when a worst-run outlier needs diagnosis.
- Cold/warm evidence includes TTFB, FCP, LCP, CLS, total blocking time, long tasks, load timing,
  TODAY's four lifecycle marks, transferred/encoded/decoded bytes, and service-worker control.
  Interaction evidence measures task addition and entry into focus. Benchmark JSON also records Chrome/Node versions, platform and architecture so runner updates can be compared.
- The 1.8s FCP, 2.5s LCP, and 0.1 CLS targets remain visible separately from calibrated
  regression ceilings. The splash-dismiss ceiling covers the corpus's longest intentional
  poem reading hold and line-by-line exit; compare interactive timing separately. A current
  target miss cannot disappear behind a generous regression budget.

### Visual regression gate

- `npm run visual --prefix scripts` compares six canonical states with tracked PNG baselines:
  morning, populated tasks, focus, triage, Memory, and the 320px mobile layout.
- The suite disables motion, freezes the complete local clock to 2026-09-14, waits for fonts,
  and takes two captures per scene. Each capture must match its baseline and repeat 2 must also
  match repeat 1, tolerating only anti-aliasing noise plus 200 changed pixels. Missing baselines,
  clock drift, viewport drift, larger visual differences, or uncaught page errors fail the test.
- `exploration-test` also creates a fictional saved conversation and linked experiment, closes Explore, and rerenders the daily list at390/320/1024px. It asserts native task-row and desktop focus-mode controls without overflow. It also checks the accepted nudge has no permanent CTA, contextual Explore beside nudge/About feedback fits phone widths, the exact clicked reading opens unselected, and opening neither votes, calls AI nor writes the journal; screenshots support visual review. This persisted-state case is distinct from the six static screenshot baselines.
- The triage scene waits until its sheet entrance and content reveal finish, then captures the
  full review. `triage-test.mjs` also checks token-based header-to-card alignment at 1200px and 390px.
- `platform-test.mjs` checks the mobile header's solid background/no-backdrop CSS contract alongside
  the three icon controls' custom appearance. Chromium cannot validate the iPhone PWA's compositor,
  so the real-device halo check remains in `Bugs.md`.
- `npm run visual:update --prefix scripts` deliberately replaces the baselines after a reviewed
  design change; it is never run by CI.

Run these **before every GitHub push**:

| # | Test | Steps | Pass |
|---|------|-------|------|
| 1 | App loads | Open fresh tab, splash dismisses | ⬜ |
| 2 | Add task | Type + Enter | ⬜ |
| 3 | Check/uncheck | Click checkbox | ⬜ |
| 4 | Delete task | Click × | ⬜ |
| 5 | Dropbox sync | Connect, verify backup | ⬜ |
| 6 | Cross-device | Add on A, appears on B | ⬜ |
| 7 | Triage flow | After 8pm, process tasks | ⬜ |
| 8 | Focus mode | Click task, timer starts | ⬜ |
| 9 | No console errors | Check dev tools | ⬜ |

---

## Quick Smoke Test (30 seconds)

Mental checklist after **any code change** — verify before moving on:

- [ ] **Add task** — Enter key adds task, appears at top
- [ ] **Check task** — Sound plays immediately (no delay)
- [ ] **Sync triggers** — Status shows "synced" (if Dropbox connected)
- [ ] **No console errors** — Red dot doesn't appear
- [ ] **Visual intact** — No broken layout, correct colors

If testing **focus mode** changes:
- [ ] Run `node scripts/focus-test.mjs` first — it covers the lifecycle automatically
- [ ] Run `node scripts/accessibility-test.mjs` — with the evening triage bar present and spoken morning-nudge reactions open, Review and “landed / not really” must recede and leave keyboard/assistive-technology navigation during focus, then return on exit
      (cold-start restore, escape leaves no session, switch keeps the timer anchored,
      rapid A→B→A, render during a live session). The checks below are the ones it
      cannot reach.
- [ ] Timer counts down
- [ ] PiP opens on tab leave, closes on return
- [ ] Pause/resume works
- [ ] Complete a session, dismiss, re-click the task → fresh 25:00, not a frozen 00:00
      (BUG-027 — needs `taskStates` internals, not automatable)
- [ ] Complete a session, then start a different task → no `.complete` styling bleeds
      into the new session's bar (BUG-022/028 — same reason)

If testing **task or habit reorder** changes:
- [ ] Run `node scripts/drag-test.mjs` first — it covers desktop and touch ordering,
      keyboard ordering, persistence and sync timestamps, guards, long-press
      cancellation, token-driven FLIP/ghost settle, reduced motion, and cleanup.

If testing **task actions** (add, copy, complete, delete, undo, or stats/favicon):
- [ ] Run `node scripts/task-actions-test.mjs` first — it covers direct mutations,
      delegated row controls, long desktop Delete → Edit scrolling and leading-text saves,
      focus interception, feedback, accessibility state, and favicon refresh.

If testing **live counters or charts**:
- [ ] Keep the view open, run the real action, and assert the resulting values in every
      visible summary and chart. For synced or dated counters, also check stale replay
      and rollover so the live total and historical rows agree.
- [ ] Run `node scripts/about-test.mjs` for About. It covers completed Focus, checking
      and unchecking, remote updates, stale replay, and the reset and history at midnight.

If testing **new task reorder and delayed AI tips**:
- [ ] Run `node scripts/assistant-test.mjs` and `node scripts/dropbox-test.mjs` — actual Add/desktop drag/touch long-press must retain the new task’s position through an older snapshot, whether the tip arrives before or after sync (BUG-133). Check remote reorder recency, remote additions, deletions and zone-move controls too.

If testing **zone** changes:
- [ ] Triage bar appears 8pm–midnight
- [ ] Zone moves trigger sync
- [ ] Other device receives changes

If testing **triage review keyboard entry**:
- [ ] Run `node scripts/accessibility-test.mjs` — the dialog opens on its static title; Enter does not apply Keep all, Tab reaches the first action, Shift+Tab stays inside the visible action loop, and Escape returns to Review.

If testing **new-day nudge sync**:
- [ ] Run `node scripts/dropbox-test.mjs` — yesterday’s dated or undated dismissal must not suppress today’s nudge; a current-day dismissal must still sync, and uploads must include its source-local date.

---

## Design Review Gate: The Wallpaper Test

> Full principle: `design/Philosophy.md`. Not a per-deploy checkbox — that would itself become wallpaper. Triggered by the change type, not the release.

**When a change adds or modifies a recurring surface** (message, badge, panel, animation, stat, AI feature):

| Gate | Question | When |
|------|----------|------|
| W1 | Does it deliver value **every time** it appears — info the screen doesn't show, an action worth taking now, or a genuinely fresh feeling? | Before shipping |
| W2 | Which escape does it use — appear rarely (gated on signal), different each time (fresh context), or should it not exist? | Before shipping |
| W3 | Day-14 follow-up: is it still delivering, or has the user stopped reading/tapping/opening it? Behavioral symptoms (untapped chips, unopened panels) are the measurable signal. | ~2 weeks after ship |

A surface that fails W3 gets iterated or removed — removal is a valid outcome (`#weekNarrative`, v2.17.66).

**Tooling:** `/design-review` (`.claude/commands/design-review.md`) runs this gate (W1/W2, plus voice/token/component/motion/psychology consistency) against a diff or named surface — call it for anything landing here. It's judgment-based, not a script; `scripts/design-lint.mjs` covers the mechanical half (tokens, vocabulary, emoji selectors) and should be run first so the design review isn't spent re-deriving what a linter already caught.

---

## Full Test Matrix

### Shared Poem Permalink

- [ ] `/poem.html?date=2026-08-12` returns HTTP 200 and renders the dated poem.
- [ ] Initial response HTML contains non-placeholder `og:title`, `og:description`, `twitter:title`, and `twitter:description` values.
- [ ] Missing or malformed poem corpus falls through to the static page instead of returning an edge-function 500.

### 1. Manual Tasks (18 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 1.1 | Add task | Appears at top |
| 1.2 | Edit task | Text updated |
| 1.3 | Delete task | Removed + undo available |
| 1.4 | Reorder (drag) | Order preserved |
| 1.5 | Check task | Done state, strikethrough |
| 1.6 | Uncheck task | Restored |
| 1.7 | XSS: `<script>` | Escaped, no execution |
| 1.8 | Empty input | Rejected |
| 1.9 | Long text (500+) | Wraps |
| 1.10 | Delete last task → empty list | Day's poem appears (not static "A clean slate" — v2.26.0) |
| 1.11 | Check all tasks done | ✦ star above day's poem (not static "✦ All done" text — v2.26.0) |
| 1.12 | Shift+D (desktop, outside text fields) | Finished tasks move to Past; top bar count unchanged; nothing deleted; ignored during Focus |
| 1.13 | Rapid check/uncheck | No glitch |
| 1.14 | 100 tasks | All render |
| 1.15 | Add `work: task` while pointer is over the arriving row | Full two-pass arrival shimmer completes; hover does not replace it or flash midway |
| 1.16 | Hover tagged row after arrival settles | One forward pass uses the same muted/lime gradient, then returns to normal muted text |
| 1.17 | Type and save plain, skin-tone, flag, and joined emoji | Each grapheme remains visible as one shaped glyph in the input mirror and is stored/rendered without replacement characters |
| 1.18 | Reorder a task while its inline AI helper is visible, then rebuild the list | The same single helper remains directly below its owning task after upward/downward pointer or Option+Arrow moves and after render replacement |

### 2. Zones (17 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 2.1 | Triage: Keep | Stays in TODAY |
| 2.2 | Triage: Soon | Moves to SOON |
| 2.3 | Triage: Let go | Moves to PAST |
| 2.4 | Pull from SOON | Returns to TODAY |
| 2.5 | PAST purge (done 7d) | Auto-removed |
| 2.6 | PAST purge (letgo 30d) | Auto-removed |
| 2.7 | Morning nudge (no review) | Shows carried-over count |
| 2.7a | Morning nudge (with review) | Shows "Yesterday: X done, Ym focused" |
| 2.7b | Morning nudge after noon | Hidden, review cleared; dated AI line remains available in About until midnight |
| 2.7f | **SYNC: new day after yesterday’s nudge dismissal** | Prior-day or undated remote flag cannot become today’s dismissal; same-day dated flag still applies |
| 2.7c | Morning nudge AI delivery (v2.93.22) | Waits up to 5s for AI; fallback on delay/failure. Late/recovered AI saves for About; an untouched fallback may crossfade once within 20s (v2.97.5), otherwise a later natural check may upgrade it; dismissal remains final |
| 2.7n | Real startup and strip/About handoff | `nudge-delivery-test` (default gate): 56 desktop/touch-emulated cases run actual init/post-sync readiness without calling nudge/render/wake helpers. Controlled response/body/deadline ordering covers fast AI, late body, shortening, dismissal and noon; closing About upgrades an undismissed fallback (asserted). v2.97.7 adds ordinary readings without contrast keywords, legacy recap recovery with quota/noon/grounding/dismissal/cache safeguards, and natural midnight wake/restart. Accepted-reading cases (BUG-139) cover shared-word/literal/unrelated completion, local/synced completion, About vote survival, noon and the next local date; normal strip/About agreement remains checked with About open, after closing and after returning. Mocked AI, fictional data. |
| 2.7d | Morning nudge AI — no key / offline | Rule-based line stays, no error, no loading state |
| 2.7e | Morning nudge dismissed while AI fetching | Stays dismissed — AI response does not resurrect it |
| 2.7g | Morning nudge transient recovery (v2.93.23) | `nudge-test` covers network/timeout/408/429/5xx, no parallel requests, scheduled 30s/2m background retries and three attempts per device/day across reopening; noon/offline/rollover stop timers. Fallback dismissal permits About recovery, never strip resurrection; accepted-AI dismissal prevents regeneration even with a stale/missing cache |
| 2.7m | Nudge length recovery (v2.95.4) | `nudge-test` covers one same-reading correction, failed/unsafe correction, original unsafe prose, legacy terminal recovery, unchanged provider/thinking route, strict 30-word limit, cache/About, fallback dismissal, no mid-read swap and epoch rollover before/during repair. No live private response is a fixture. |
| 2.7h | Morning nudge diagnostics / rejected prose | Read-only `Today.use('nudge').generationAudit()` distinguishes unreadable/empty/length/grounding/recap rejection from request failures; no private wording/keys/errors/reasons, no automatic retries for rejected prose |
| 2.7i | Morning nudge request spans midnight | Old replies cannot cache/speak for either day or unlock the new request; new-day attempt budget starts fresh and accepted new-day line reaches About |
| 2.7j | Daily Claude reasoning (v2.93.23) | `ai-assist-unit-test` pins adaptive thinking + 2048-token ceiling only for the exact daily marker, text-only extraction and capped-reply 502; other Claude callers and Gemini unchanged. `nudge-test` checks the marker on pool/task/retry requests and existing slow-delivery/timeout behaviour. Live provider latency/quality remains a manual check. |
| 2.7k | Two-device daily recovery (v2.93.23) | Isolated browser stores use the real Dropbox serializer and merge: failed request → count fallback → synced dismissal → timed recovery → live About on both devices. A competing late local reply cannot replace the synced line/vote; repeated merge leaves one voted record. Dismissal/recovery queue existing autosave; no new sync fields |
| 2.7l | Calendar daily support (v2.96.0 release) | `calendar-nudge-policy-unit-test`: 20 groups + 100-schedule oracle; shared pure evidence/constraints and minimal writer projection, known-overreach checks. Earlier strict decision/renderer stays dev-only. `nudge-test`: 17 synthetic runtime cases for qualified support, byte-identical omission on empty/unrelated/stale/incomplete/disconnected/slow reads, edit/completion/removal, Forget/account change/hide/midnight, rejected/empty replies, ordinary recovery, About/votes/privacy. `calendar-test`: detached timing-only snapshot + lifecycle fencing. SW test: offline lazy import. No live AI quality/semantic guarantee or title matching; observe actual usefulness after deployment. |
| 2.8 | **SYNC: A→SOON, B has in TODAY** | B gets SOON (newer timestamp) |
| 2.9 | **SYNC: A pulls back, B has in SOON** | A's pull wins (newer) |
| 2.10 | **SYNC: Both move to zones** | Most recent zoneChangedAt wins |
| 2.11 | **SYNC: Delete + zone conflict** | Deleted task excluded from zones |
| 2.12 | **SYNC: Missing zoneChangedAt** | Graceful fallback (no crash) |
| 2.13 | **SYNC: Schema v5.0 vs v5.1** | Backward compatible |
| 2.14 | **SYNC: Race condition triage** | Last zoneChangedAt wins |
| 2.14a | **SYNC: all-Keep triage completion** | Stores today's dismissal and immediately queues retrying autosave |
| 2.14b | **SYNC: stale blank triage dismissal** | Local same-day completion survives and marks merge changed so Dropbox is healed |
| 2.14c | **SYNC: first open after phone triage** | Yesterday's desktop visit plus today's remote dismissal survives cold-start cleanup, keeps the prompt hidden, and remains in the next Dropbox upload; yesterday's dismissal still clears |
| 2.16 | Triage summary (5+ done) | Shows "Solid day" + stats |
| 2.17 | Triage summary (0 done) | Shows "All sorted" |
| 2.18 | Triage summary saves review | `today_day_review` in localStorage |

### 3. Habits (12 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 3.1 | Add habit | Appears in list |
| 3.2 | Complete today | Dot filled |
| 3.3 | Delete habit | Removed |
| 3.4 | Rename habit | Name updated |
| 3.5 | Reorder habits | Order preserved |
| 3.6 | **SYNC: Both add habits** | Union merge |
| 3.7 | **SYNC: Both complete same day** | Deduped |
| 3.8 | **SYNC: A deletes, B completes** | Habit deleted |
| 3.9 | Focus on habit | Session tracked |
| 3.10 | **SYNC: A unchecks, B has checked (BUG-026)** | Stays unchecked — LWW timestamp wins |
| 3.11 | **Habit 3am rollover** — check habit at 1am | Counts for yesterday's date, not today's |
| 3.12 | **Habit 3am rollover** — open at 3:01am | Habit strip shows today fresh, yesterday's check preserved as past dot |

### 4. Done/Check State (7 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 4.1 | A checks 10:00, B unchecks 10:05 | Unchecked (newer) |
| 4.2 | A unchecks 10:00, B checks 10:05 | Checked (newer) |
| 4.3 | No timestamp history | Union fallback |
| 4.4 | Trello card checked | Syncs via done_ids |
| 4.5 | Manual task checked | Persists across sync |
| 4.6 | **SYNC: Check/uncheck rapid toggle** | Final state correct |
| 4.7 | **BUG-055: Second-device first-open** — tasks checked on device A today, device B opens for first time | Done tasks stay in TODAY, not moved to PAST (fix v2.30.1 — `today_checked_ids` timestamps distinguish today vs yesterday) |

### 5. Stats & Memory (19 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 5.1 | Focus minutes — two devices | Max wins only for the same date. Adopting today’s remote value/date must preserve a dated local past-day counter even when today’s number is smaller or equal. |
| 5.2 | Focus minutes — after midnight reset | Yesterday’s remote counter never enters today, but its valid dated minutes survive in history even without a banked row. |
| 5.3 | Focus minutes — manual Restore button | Replace today’s counter only under the date guard, stamp value/date together, and bank valid local/remote past-day minutes into history before overwriting live state. |
| 5.4 | Streak | Max wins; `stat_streak_date` guards against double-increment on multi-device (BUG-020) |
| 5.5 | Tasks done today | Max wins |
| 5.6 | Memory totalTasksCompleted | Max wins |
| 5.7 | Memory patterns | Merged |
| 5.8 | Memory moments | Union |
| 5.9 | AI name | Preserved |
| 5.10 | SOON phantom — complete/delete task in SOON, sync next day | Task does NOT reappear in SOON |
| 5.11 | Daily history — midnight snapshot | `today_daily_history` gains a new entry after midnight; capped at 30 entries |
| 5.12 | About weekly grid | "This week" section shows 7-day grid with bar heights matching task counts |
| 5.13 | Sunday earned reflection | On Sunday, a qualifying evidence-backed candidate is AI-written and cached; a flat week leaves the sentence hidden |
| 5.14 | Daily-history sync receives local, duplicate-date, and remote-only `tasksAdded` values | 0–30 preserved; values above 30 normalize to 0 before storage; other per-day fields still merge normally |
| 5.15 | Memory completion rate has five valid days plus one restored day with `tasksAdded: 31` | Invalid day is excluded; rate and evidence totals use only the five plausible days |
| 5.16 | Inline suggestion generation finishes while its task is off-screen, then the list re-renders and the task enters view | No row/offer/exposure before entry; pending delivery re-anchors by task ID; entry mounts and measures it; replacement/removal cancels; reason outcomes still learn and sync |
| 5.17 | Manual task has more completed pomodoros on one device; sync an older copy, including a concurrent Today/Soon/Past move (BUG-124) | Higher count/newest activity survive independently of the winning zone; incoming higher progress updates storage and badge; stale remote is healed; converged copies stay quiet. Full/partial focus queues backup without another edit. Cold-start triage dismissal also has a controlled stale animation-frame reveal check. The same-day focus fixture starts at fixed local noon; a 23:50 control reproduces its former accidental rollover, while `day-lifecycle-test` covers midnight focus history. `dropbox-test` and `focus-test` automate fictional coverage; installed two-device acceptance remains open. |
| 5.18 | Post-add split has a transient request/body failure, or capture happens offline/just before hiding (BUG-129) | Actual Add/proxy/fake-upstream and reconnect/foreground tests (post-add fixture responses/counts exclude unrelated writers sharing the proxy): latest unchanged task can recover within two minutes, twelve-second deadline, one retry after five seconds. Edit/delete/check/move/key/new capture/expiry fences; permanent/invalid/abstained/suppressed output stays terminal; failures never become ignored votes. Installed delivery acceptance remains open. |
| 5.19 | Post-add index-only split, malformed/legacy replies, or task changes after offer (15F / BUG-131) | Real Add/proxy/mobile keyboard: two/three complete English action clauses become exact source-authored tasks with tag/case/spacing/punctuation intact. Reject missing/duplicate/reordered/out-of-range indices, mixed invented text, legacy paraphrases, single-task/implied-workflow/object controls. Recheck offer/source/undone Today owner at Apply; edit/check/move cannot lose data or create a false miss. Recovery/frequency/outcomes stay unchanged. |

### 6. Trello (9 tests)

Run `node scripts/trello-test.mjs` for mocked-API coverage of board/list selection,
OAuth headers, card filtering, render/cache state, errors, reconciliation, and disconnect.

| # | Scenario | Expected |
|---|----------|----------|
| 6.1 | Trello connect | Cards load |
| 6.2 | Trello disconnect | Cards cleared |
| 6.3 | Trello in triage (keep) | Card visible |
| 6.4 | Trello in triage (letgo) | Card hidden locally |
| 6.5 | Trello config syncs | boardId/listId synced |
| 6.6 | Trello popup blocked | Error shown |
| 6.7 | Trello checklist badge | Card with checklist shows "N/M ✓" in meta row |
| 6.8 | Trello focus — complete, dismiss, re-click | Fresh 25:00 starts on first click (BUG-027) |
| 6.9 | Saved Trello connection receives network, 429 or 5xx failure without cached cards (BUG-125) | Star remains; background failure keeps Connections closed. 401/404 or Forget still show lightning. `trello-test` automates manual/background failures; installed reconnect behavior remains open. |

### 7. Focus Mode (14 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 7.1 | Start focus | Timer runs |
| 7.2 | Pause (click outside) | Timer pauses |
| 7.3 | Tab away, return | Wall-clock correct |
| 7.4 | PiP sync | Both displays match |
| 7.5 | Session complete | Chime + count increment |
| 7.6 | PWA cold open | Splash appears immediately — no white flash before it |
| 7.7 | PiP: timer completes while minimized | PiP shows 00:00, bar full, button switches Breathe→Again |
| 7.8 | Completion — bar state | Bar fills and immediately starts pulsing "again?" (no static pause, BUG-028) |
| 7.9 | Window return with completed bar | Bar pulses on return with no flash (BUG-028b) |
| 7.10 | Focus companion with AI configured | Enter desktop Focus; Ask stays hidden during one quiet preparation and on abstention/failure. A useful ready suggestion earns a gentle cue (static under reduced motion); tap reveals it without a call. Dismiss hides it for the visit; restore/pause/re-anchor do not generate. No history-based highlight or new surface |
| 7.10a | Habit focus companion (v2.97.0 local implementation) | `focus-test`: explicit Ask sends only the selected active habit name; no automatic request, history/Memory/other-task context or forced cue/25-minute framing. Correct accessible question/Ask labels; timer untouched; accepted prose uses existing private spoken history. Separate habit prompt stays unchanged |
| 7.10b | Pending habit question changes/fails | `focus-test`: dismiss/exit/switch, rename/archive/delete/check, 3am day change, AI Forget, DOM replacement and delayed response body withhold display/history; old rejection cannot clear a newer answer. Timeout/malformed/empty/non-question/overlong/network/HTTP replies reset; retry, content-first/legacy message and touch/no-key boundaries. Synthetic safety coverage is not live AI quality |
| 7.10c | Task focus help (v2.97.10) | `focus-test`: only JSON-quoted focused task; history and unrelated task/person/inference context excluded. Explicit question/action/wait acknowledgement delivery, accessible dismissal, strict format rejection without recording, current-only retry status, timeout/retry, rename/exit fencing and a paused timer remain correct. Synthetic checks do not certify usefulness or a destructive-action semantic guard. |
| 7.10d | Exact-answer Focus feedback (v2.101.0) | `focus-test`: unchanged answer row before/after keyboard expansion/voting; one landed/not-landed row, Undo/revision/clear, positive/missed/neutral next-explicit-Ask pickup, cap three, no storage/call/pause, task/habit/owner separation, neutral answer dismissal restoring counter/progress, edit/delete/real sync deletion/day/key/exit/completion/restart fences and late responses. Actual controls/axe, hidden states, 24px targets, 320px reflow and confined long-answer scrolling. v2.101.1 additionally reproduces desktop-fit → narrow scrolling → wide static text with the same rating, native pause activation and actual lazy request readiness. v2.101.2 adds a clipped-text compatibility control where native button scrollWidth equals clientWidth; the same reply and rating survive, scrolling starts when narrow and stops when widened. Failed marquee waits report geometry/motion/state. Installed VoiceOver and real-writing usefulness remain separate. |
| 7.10e | First-input audio preparation (v2.101.1) | `sound-test`: a deliberately slow constructor reproduces the cold first-Focus stall before the fix; context preparation precedes trusted input and plays/resumes nothing. Real input remains under the original 300ms gate; gesture resumes the existing context; all five tone schedules, closed-context recreation and refused/unsupported fallbacks remain. Real Chrome policy verifies suspended-before-input → running-after-input; installed iOS/background playback still needs device verification. |
| 7.11 | _onWake rapid double-fire | Alt-tab away and back quickly multiple times — no repaint glitches |
| 7.12 | Start focus among rows at different distances | Nearby rows recede before farther rows; the full delay wave spans exactly `--dur-fast` and the selected row stays stable |
| 7.13 | Start focus with reduced motion | Focus state applies without per-row wave delays |
| 7.14 | Focus with mocked Document PiP, then hide the page | PiP opens once; mirrors task/time and accessible controls; Open, pause/resume, complete/Again, restart, and Rest remain synchronized with the main session and clean up storage |

### 8. Network Edge Cases (7 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 8.1 | Offline add, reconnect | Task syncs |
| 8.2 | Token expired | Re-auth prompt |
| 8.3 | Failed backup | Retry on tab focus |
| 8.4 | Rapid sync (both devices) | No data loss |
| 8.5 | Slow network (30s) | "Saving..." shown |
| 8.6 | **localStorage quota exceeded** | Red dot shown with clear message (fixed v2.17.70) |
| 8.7 | **localStorage disabled** | App loads, no persist |

### 9. Destructive Operations (3 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 9.2 | Disconnect Dropbox | B keeps last sync |
| 9.3 | Clear localStorage | B maintains data |
| 9.4 | AI delete_task | Tracked in deleted_ids |

### 10. Meeting Mode (8 tests)

`meeting-test` uses the shared `waitForAppReady` observer: completed boot and the owning meeting API/button must settle within the existing15-second deadline without relying on animation frames. The WebM capability case holds a real startup yield and suspends animation-frame callbacks, then restores frame polling after readiness. Existing capability/media assertions remain intact. Preserve run44186586652's startup timeout/retry evidence; the original log has no boot/visibility state, so its exact hosted cause is not retrospectively established. Future readiness failures include the shared helper's startup diagnostics.

| # | Scenario | Expected |
|---|----------|----------|
| 10.1 | First mic tap — no name set | `#meetingNamePrompt` appears above add bar; meeting does not start yet |
| 10.2 | Name prompt — submit a name | Name saved, Connections chip updated, meeting starts, prompt hides |
| 10.3 | Name prompt — submit empty | Meeting starts without a name (user chose to proceed) |
| 10.4 | Name prompt — Escape | Prompt dismisses, no meeting starts |
| 10.5 | Meeting start → stop | Pill appears with elapsed time and red recording dot; stopping shows review panel |
| 10.6 | Review panel — items listed | "From your call" title; items in chronological order with owner hint labels |
| 10.7 | Review panel — auto-select | Items where `mine: true` start pre-selected; others start unticked; tapping toggles |
| 10.8 | Accept selected items | Selected items added to task list; sync fires; review panel closes |

### 11. Poem & sharing (8 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 11.1 | Splash — first open of the day, including a restart within 30 minutes of a pre-midnight open | New local date bypasses yesterday’s cooldown; after typewriter, day’s poem fades in below the date and holds 5–8s after its fade; tap skips. The next restart on the same date keeps the cooldown. Automated desktop/touch coverage pins 23:55 → 00:02 in Istanbul. |
| 11.2 | Splash — second open same day | Poem coda skipped; splash dismisses normally |
| 11.3 | Empty task list | Day's poem displayed (clean-slate echo — not static text) |
| 11.4 | All tasks done | ✦ star above day's poem (done echo) |
| 11.5 | Share today's poem where native sharing is available | Native share receives the poem, author, and canonical dated URL; visible and announced feedback begins immediately |
| 11.6 | Share today's poem without native sharing | Clipboard receives the same text and URL; the control reports copied state without stale feedback |
| 11.7 | Run smoke guard against `assets/poems.js` | Exactly 135 reviewed entries; every entry has text/author/source, a valid season, and 2–11 nonblank lines; approved selections including Dickinson's four-line 'Forever is composed of Nows', Gilder's six-line closing stanza, the ordinary-time round, Cotter's Rain Water pairing, and audited season tags are pinned; final-cut passages remain absent |
| 11.8 | Open About on a solar-term date in Northern and Southern Hemisphere time zones | Noticed keeps the same transition-day cadence but rotates the term and observation by half a year (for example, June 21 is Summer Solstice in the north and Winter Solstice in the south) |

### 12. PAST Revive (3 tests)

| # | Scenario | Expected |
|---|----------|----------|
| 12.1 | Aged or let-go task in PAST — hover | ↩ soon button appears on the row |
| 12.2 | Click ↩ soon | Task moves to SOON with same ID; `zoneChangedAt` refreshed; `revived` counter increments |
| 12.3 | Done task in PAST — hover | No ↩ soon button (done stays — PAST is acknowledgment) |

### 12A. Task enrichment ownership and exact-card control (v2.99.0 local)

| # | Scenario | Expected |
|---|---|---|
| 12A.1 | Current task text/source board/query policy differs from a cached web/Trello card, or owner is removed | Stale entry/arrow/view and hide influence are removed; old-policy caches refresh only at a next eligible use |
| 12A.2 | Hold response body while task is renamed/deleted, board/key changes or another cache is adopted | No stale cache/indicator/view write; replacement request remains independently owned after old completion |
| 12A.3 | Keyboard Enter/Space on not useful, Undo and later show context | Exact card hides/restores without a call; source link/shortcut/arrow withheld while hidden; focus transfers to replacement control; native Space does not toggle the timer. Interleaved list/storage refresh retains the same Undo node/focus/label; state:hidden works without a redundant timestamp; real move APIs preserve hiding across their intermediate saves |
| 12A.4 | Close/switch Focus while context is pending | Valid task-level cache may finish; the old focus view cannot reopen/repaint or change another owner’s shortcut |
| 12A.5 | Reopen hidden card, expire it or exceed retention limits | Hidden state persists across visits and unchanged Today/Soon/Past moves/return; true owner deletion clears it, while per-card show context clears only the hide. Max 30 days, 60 entries / 200,000 UTF-8 bytes; previous-client success-only renderer also withholds state:hidden |
| 12A.6 | Network/provider/exhausted/malformed server result versus explicit no-result | Failure is retryable 502; only a valid explicit no-result caches. Client abort is bounded at 26s without automatic retry |
| 12A.6b | Provider HTTP/request/response/card/output/tool/deadline failure diagnosis | Actual handler emits categorical reasons without private exception/response text or extra calls. Client logs only allowlisted reasons and numeric statuses, ignores arbitrary error data, fences a held error body after rename and keeps failures uncached. Unknown/non-JSON proxy errors still report status. |
| 12A.7 | Populated existing component at 320px, max-length unbroken headline/body, reduced motion and keyboard focus | Actions/text wrap without horizontal overflow; named native targets and visible focus; no new animation or panel. Desktop-only Focus eligibility stays unchanged |

Automated owner: `scripts/task-enrich-test.mjs`; `scripts/gmail-test.mjs` separately covers local BUG-128 ownership: held classification/list/thread/draft bodies, edits/deletion/moves/checks/key/grant/cache adoption, actual Escape, real sync, cross-tab sign-in changes, access refresh versus Forget, 26s deadlines and Copy without regeneration. Manual installed-account/VoiceOver and W3 usefulness checks remain distinct from browser fixtures.

### 13. About — Sunday Layer and Monday Silence

| # | Scenario | Expected |
|---|----------|----------|
| 13.1 | Open About on Sunday with a qualifying pattern (AI key set) | Code selects one candidate; prompt contains its evidence/meaning only; grounded AI line cached in `week_reflection_<date>` with current `week_policy_<date>` |
| 13.2 | Open About on Monday, including with an old `monday_intention_<date>` cache | `#sundayBlock` stays hidden; the week grid and Today's cached nudge remain available, and no Monday AI call fires |
| 13.3 | Open About on Sunday — no AI key / offline | Sunday block hidden; no generic counter-summary fallback and no false negative-cache stamp |
| 13.4 | Open About Tuesday–Saturday | No Sunday reflection block shown |
| 13.5 | Flat week, identity/causal response, or old unmarked cache | Flat week abstains; overclaim rejected; old copy removed and cannot restore from Dropbox without current policy |
| 13.6 | Sunday fallback eligibility/feedback | Existing gate enforces weekly cooldown, extra week after a miss and permanent retirement; stale unvoted policy may replace, explicit old votes remain authoritative; audit reports the actual fallback/rejection |
| 13.7 | Sunday seven-date evidence and prose | Today plus six preceding dates across DST; strict majority before a more/most claim, all three actions before mixed wording, two-way ties abstain; actual semantic guard rejects unrelated/wrong-direction prose |
| 13.8 | Held Sunday responses and two browser stores | Source/vote/clear/day/key/adopted-cache/readiness changes fence late success/error; irrelevant Focus/reordered source rows stay valid. Real merge carries retirement; only current-policy cache is adopted. No initial generation before readiness |

---

## Test Summary

The numbered scenarios below are the manual acceptance catalogue, not a hand-maintained test
count. The executable inventory is authoritative: `test-all.mjs` runs the registered checks and
fails if a new `*-test.mjs` suite is omitted. This avoids the old summary drifting whenever a
later section or automated suite was added.

---

## Edge Cases: Time & Timezone (partly automated)

| # | Scenario | Risk | Mitigation |
|---|----------|------|------------|
| T1 | **Timezone change (travel)** | Date string changes mid-day → unexpected cleanup | `stat_last_visit` is local-only, but date shift could trigger `applyNewDayCleanup()` |
| T2 | **DST spring forward** (2am→3am) | Habit grace must still roll at local 3am | Automated in `timezone-test.mjs` |
| T3 | **DST fall back** (2am→1am) | Repeated 1am hour must not roll habits twice | Automated in `timezone-test.mjs` |
| T4 | **Multi-timezone sync** | Device A/B have different "today" | `stat_last_visit` not synced — each device manages own day |
| T5 | **Manual restore after travel** | `toDateString()` uses device timezone | Equivalent to `_getAppDay()` post-v2.12.74 — no separate bug |

### Testing Instructions

**T1 — Timezone change:**
1. Open app, add tasks, check some done
2. Change system timezone forward/back several hours
3. Reload app
4. Verify: done tasks NOT cleared, streak intact

**T3 — DST fall back simulation:**
1. Open app at "1:30am" (simulated)
2. Change clock back to 12:30am
3. Wait for sync tick (7s)
4. Verify: cleanup doesn't run twice

---

---

## 14. Post-Triage Reflections (v2.65.7)

### Consent lifecycle

| # | Scenario | Expected |
|---|----------|----------|
| 14.1 | Triage complete, no policy, cooldown permits | `#triageReflection` shows intro copy + Remember / Not for me |
| 14.2 | Triage complete, no policy, cooldown not elapsed | `#triageReflection` empty |
| 14.3 | Tap "Remember" | Policy saved `remember`, intro replaced by six-word buttons, timer reset to 8s |
| 14.4 | Tap "Not for me" | Policy saved `not_for_me`, `#triageReflection` cleared, timer reset to 3s |
| 14.5 | Triage complete, policy = `remember`, no today response | Question shown, timer 6s |
| 14.6 | Triage complete, policy = `remember`, today response exists | `#triageReflection` empty |
| 14.7 | Triage complete, policy = `not_for_me` | `#triageReflection` empty |

### Timer paths

| # | Scenario | Expected |
|---|----------|----------|
| 14.8 | Intro visible (10s), user hovers `#triageComplete` | Timer pauses |
| 14.8a | Mobile completion: hold non-button panel area past original deadline, then release/cancel | Timer and progress stay paused while held; release outside/cancel resumes remaining time. Native Undo/reflection buttons act normally. `triage-test` covers native touch, cancellation, reset while held and desktop hover; physical iPhone/PWA pass remains owed. |
| 14.9 | User taps "Remember" | Timer resets to 8s |
| 14.10 | User selects feeling | Timer resets to 3s |
| 14.11 | User taps "Not for me" | Timer resets to 3s |

### Response validation

| # | Scenario | Expected |
|---|----------|----------|
| 14.12 | Tap "present" | Entry `{date: today, feeling: 'present', updatedAt: ISO}` saved |
| 14.13 | Tap second feeling same day | Entry replaced (not appended) |
| 14.14 | 31 reflections across 31 days | Oldest entry pruned; list stays at 30 |
| 14.15 | Invalid `feeling` value passed to `reflectionSelect` | Silently ignored, no write |
| 14.15a | Select a feeling with motion enabled | Other words recede; the selected whole word acknowledges the tap and settles into the confirmation using `--dur-fast/base/mid`, `--ease-out`, and `--ease-spring` |
| 14.15b | Select a feeling with reduced motion | Entry still saves; confirmation replaces the question immediately and no flight clone is created |

### Memory panel & deletion

| # | Scenario | Expected |
|---|----------|----------|
| 14.16 | Open Memory panel, policy = `remember`, 3 entries | HOW DAYS FELT hidden; no count, subtitle or inferred message |
| 14.17 | Dominant feeling but no qualifying commitment comparison | HOW DAYS FELT hidden; no AI request |
| 14.17b | Policy = `remember`, given at any time | Evenings are kept for a year; Memory asks nothing more. Any other policy: 30 days |
| 14.17c | A gap that shuffled feelings match more than 5% of the time | HOW DAYS FELT hidden; no AI request |
| 14.17d | Weekend, finished-tasks or focus-time comparison qualifies | Shown like the others; "many" and "more" are against the person's own median |
| 14.17e | A finding was shown on an earlier day | The next qualifying one is shown, or the block hides. It returns after 4 new evenings on each side |
| 14.18 | AI configured + qualifying commitment relationship | Panel sends only the selected aggregate; one complete relationship sentence replaces `reflecting…` |
| 14.19 | AI returns over 40 words, no terminal punctuation, multiple feelings, causal language, or swaps the supplied contexts | Output withheld; opted-in block hides; no clipped or ungrounded prose shown |
| 14.19a | Change supporting outcomes or sync a different feeling while Memory is open | Old sentence disappears immediately; regenerate from current aggregate only |
| 14.19b | Withdraw supporting records, consent or roll past a supporting date | Old result invalidated; no relationship = hidden opted-in block |
| 14.19c | Deliver older request after newer request, deletion or re-consent | Old reply neither restores deleted insight nor overwrites/clears newer loading/result |
| 14.19d | Reopen with unchanged evidence; reorder storage or add unrelated outcomes | Valid wording stays; no manufactured variation or repeated request |
| 14.19e | Open Dreams, then manage by keyboard at 320px | One recurrence line with distinct-dream counts and spoken count labels; long labels wrap, manage retains focus, read/delete remain reachable; no hide controls or reappearance explanation |
| 14.19f | Load legacy dismissed recurrences and duplicate index rows | Legacy dismissals do not hide recurrence; count each distinct dream ID once (v2.95.5); compatibility map remains available for sync |
| 14.19g | Vote “not really” on ordinary nudge and typed category observations | Ordinary feedback persists separately; two category misses still retire it; no RETIRED section |
| 14.19h | Run `node scripts/reflection-feedback-test.mjs`; view then vote by keyboard | Viewing alone saves no derived reading; first vote explains storage, saves immediately, retains valid text, offers Undo on a miss; no general-memory/model history leakage |
| 14.19i | Reopen a missed feeling claim or roll to tomorrow without new support | Withheld; collapsed footer review/clear stays reachable. At least one new reflected evening in each group and existing qualification are required for reappearance |
| 14.19j | Revise/clear on another device, replay old backup, clear history during a held reply | Latest null wins, no old vote resurrection; source/consent/deletion generations fence late replies; first-sync readiness precedes generation |
| 14.19k | Open reaction/footer at 320px and with screen reader | Wrapping, native disclosure, named reaction groups, pressed state, visible focus and reachable clear above the fixed input; axe covered, real VoiceOver still required before release |
| 14.19l | Run `node scripts/feedback-policy-unit-test.mjs` and `node scripts/nudge-feedback-test.mjs` | Bounded same-surface recent examples, reasons excluded, sparse history neutral; recent landed/missed context uses the unchanged writer instruction; no extra AI call. Natural startup proves next-day votes, synced revision/clear and retained accepted lines; missing/hanging helper loads and failed projections preserve ordinary delivery |
| 14.19m | Run `node scripts/reflection-episode-test.mjs` | Offline [commitment-episode experiment](../docs/reflection-episode-experiment.md): fictional linkage/order/unknown-ending cases, duplicate/shared dates, ordinary-day disagreement, leave-one-date-out rejection, consent/clear/expiry, non-mutating input and CLI privacy. No private fixtures, AI call or runtime integration; passing screens does not establish usefulness |

| 14.20 | Policy = `not_for_me` in panel | "Remember reflections" button shown |
| 14.21 | Tap "Remember reflections" | Policy = `remember`, Memory block re-renders |

### Dropbox sync invariants

**BUG-130 transport/revision regression (`scripts/dropbox-test.mjs`):** metadata succeeds but content fails with 503/network/invalid JSON → unchanged read timestamp and retry the same revision next tick; upload followed by another device’s write → download its completion; manual restore with valid/missing/malformed metadata and cold start → seed only consumed content revisions. Two independent stores use actual task check/uncheck, queued backup and wake/poll to converge against a fictional shared Dropbox. Installed network/background timing remains a separate acceptance check.

| # | Scenario | Expected |
|---|----------|----------|
| 14.22 | Remote has newer `reflection_policy.updatedAt` | Remote policy adopted |
| 14.23 | Local has newer `reflection_policy.updatedAt` | Local policy kept |
| 14.24 | Both have same `updatedAt` | Remote wins |
| 14.25 | Remote has a response for a date local doesn't | Entry merged in |
| 14.26 | Both have a response for same date; remote newer | Remote entry wins |
| 14.27 | Remote `reflections_cleared_at` newer | Watermark adopted; entries ≤ watermark discarded |
| 14.28 | Backup payload | Source fields plus separate `reflection_feedback` / `reflection_feedback_cleared_at`; intro cooldown absent. Missing old-client feedback fields do not clear local votes; full clear/withdrawal does |

### Relationship thresholds

| # | Scenario | Expected |
|---|----------|----------|
| 14.29 | Fewer than 4 reflected evenings on either comparison side | Count only |
| 14.30 | Two groups of 4+, but feeling-rate gap <30 pp | Count only |
| 14.31 | Gap ≥30 pp, but named feeling appears fewer than 3 times on stronger side | Count only |
| 14.32 | Obligation and chosen completion groups qualify; mixed evenings also exist | Mixed evenings excluded; one strongest supported candidate at most |

### AI reflection privacy

| # | Scenario | Expected |
|---|----------|----------|
| 14.33 | Qualified relationship auto-reflects | Network request contains `reflected_evenings_count` plus one aggregate `relationship`; no task text, raw dates, identifiers, full distribution, or alternate candidates |
| 14.34 | Result returned | Session-only; `_reflectResult` set; not written to localStorage |
| 14.35 | Page reload after AI reflection | No `_reflectResult` in fresh session |

### Static wiring

| # | Scenario | Expected |
|---|----------|----------|
| 14.36 | `reflections.js` file exists | node --check passes |
| 14.37 | `sw.js` precache | `'/assets/reflections.js'` present |
| 14.38 | `CACHE_VERSION` | Matches current `APP_VERSION` (smoke-test gate) |
| 14.39 | `index.html` script order | `reflections.js` after `dropbox.js`, before `triage.js` |
| 14.40 | `#triageReflection` DOM | Present between `#triageSummary` and `#triageUndoBtn` |

---

## 15. Accessibility (v2.68.0)

### Automated gate

| # | Scenario | Expected |
|---|---|---|
| 15.1 | Run `node scripts/accessibility-test.mjs` | axe-core reports no violations in representative main, disclosure, focus, triage, meeting-review, mobile, and poem states |
| 15.2 | Inspect reachable controls | Every control has a name and native/state semantics; closed UI is absent from tab order and accessibility tree |
| 15.3 | Open/close triage and meeting review | Initial focus enters, Tab/Shift+Tab stay contained, background is inert, Escape closes, invoking focus returns |
| 15.4 | Focus a manual/Trello/habit row; press Option+Up/Down | Item persists in the new order, retains focus, and announces position; first/last boundaries announce without moving |
| 15.5 | 320px viewport and zoom-capable metadata | No document-level horizontal overflow; viewport contains no zoom-disabling directives |
| 15.6 | Computed targets/tokens | Representative controls are at least 24×24px; muted text and interactive borders meet the documented contrast thresholds |
| 15.7 | Open Memory panel | “clear all memory” and “Connections →” retain 4px padding and at least 24px height |
| 15.8 | Copy a focused task, then leave/re-enter focus before 1.8s | Label resets immediately to `copy`; `.copied` does not leak into the next focus session |
| 15.9 | Complete a task | Row returns to exactly 25% opacity while completion button keeps its accessible name and pressed state |

### Manual keyboard and screen-reader gate

Safari 26.6 WebDriver baseline (2026-09-04): 14 checks passed for startup, semantic state, main/poem axe scans, complex emoji, focus isolation/Escape, disclosures, sharing support, and overflow at Safari's 336px minimum content width. This supplements rather than closes the keyboard, VoiceOver, sleep/wake, and installed-PWA items below.

Mobile Safari 26.3 on an iPhone 17e simulator (2026-09-04): 10 targeted checks passed for touch/non-hover media state, mobile card aging, enrichment-indicator taps, complex emoji shaping/persistence, repeated Past → Soon revive responsiveness, and post-triage “Undo sorting”. The owner accepted this reproduction-equivalent run to verify BUG-094/093/092/087/083. Simulator evidence does not replace the remaining VoiceOver, physical-PWA wake/background, AutoFill, live-account, or OS-handoff checks.

- [ ] macOS Safari keyboard-only: skip link; add, complete, delete, undo; disclosures; focus; triage; meeting selection/review; Option+Arrow reorder.
- [ ] macOS Chrome keyboard-only: repeat the same flow and confirm focus indication/restoration.
- [ ] VoiceOver in Safari and Chrome: names, headings/lists, pressed/expanded/busy/progress state, live announcements, dialog containment, and poem sharing.
- [ ] iPhone installed PWA with VoiceOver: task/habit actions, disclosures, triage, meeting/Voice Note, zoom, orientation, and narrow reflow.
- [ ] iPhone installed PWA add field: from halfway down a long task list, open the keyboard, type, dismiss it, and confirm the list returns to the same place; repeat after deliberately scrolling while typing (that new position should be kept).
- [ ] 200% browser zoom and 320 CSS-pixel reflow: no clipped actions, lost content, or horizontal document scrolling.
- [ ] Real focus and meeting PiP: keyboard controls, names/state, timer/progress output, focus reveal, and reduced-motion behavior.

### Known exception

Completed task rows intentionally use 25% opacity, so WCAG 2.2 criteria 1.4.3 and 1.4.11 remain unmet for that state. Pointer reorder remains drag-only, so criterion 2.5.7 also remains unmet. Do not record the product as fully WCAG-conformant. See `Accessibility-audit.md`.

---

## 16. Component contracts and deterministic cores (v2.82.5)

| # | Scenario | Expected |
|---|---|---|
| 16.1 | Run `node scripts/component-contract-test.mjs` | `runtime.js` loads first, is precached, and every declared `data-today-*` action has exactly one registered owner with no unused registrations |
| 16.2 | Scan static and generated runtime markup | No inline event-handler attributes are present |
| 16.3 | Audit top-level compatibility assignments | No duplicate owner outside the explicit transitional allowlist; total assignments remain within the ceiling enforced by `component-contract-test.mjs` |
| 16.4 | Run `node scripts/sync-merge-unit-test.mjs` | Daily history and suggestion outcomes merge deterministically without DOM, storage, or Dropbox access |
| 16.5 | Run `node scripts/suggestion-policy-unit-test.mjs` | Reason classification, performance context, exploration, and underperformance decisions are deterministic |
| 16.6 | Run `node scripts/noticed-model-unit-test.mjs` | Solar-term hemisphere mapping, milestone thresholds, and time formatting are deterministic |
| 16.7 | Run `node scripts/focus-session-unit-test.mjs` | Session creation, wall-clock restore, elapsed time, and serialization are deterministic |
| 16.8 | Run `node scripts/token-parity-test.mjs` | Canvas constants and focus/meeting PiP colors derive from canonical computed tokens; poem/offline literals stay in parity |
| 16.9 | Run `node scripts/assistant-test.mjs` | Reachable post-add suggestions work; retired AI sheet code, state, CSS, backdrop, and markup remain absent |
| 16.10 | Run `node scripts/dropbox-test.mjs` cadence case | Unchanged seven-second sync performs no Trello render; a day boundary and wake each reconcile once |

*Component-contract cases above were recorded at v2.83.1; newer cases follow below.*

## 17. Observation pool, memory record, mailto builder (v2.80.x–v2.82.x)

| # | Scenario | Expected |
|---|---|---|
| 17.1 | Run `node scripts/observation-pool-test.mjs` | Pure, no browser. Candidate kinds fire on seeded outcomes and stay silent below threshold; backfilled rows never produce `focus-vs-obligation`; unknown obligation is never counted as chosen; eligibility restricts the morning to today-hook kinds; novelty gate drops a kind inside its cross-surface cooldown and any age claim; explain returns a reason |
| 17.2 | Run `node scripts/memory-panel-test.mjs` | KNOWN puts focus-backed returning tasks first; zero focus is not called unstarted. Waiting Soon records collapse on each visit; expand/less preserves focus, and dismissing a record retains its task. The 30-day tally appears only in WHAT TODAY HAS SEEN; DREAMS remains last after re-render. SAID stays absent; full-clear wipes companion slots, tombstones hypotheses and sets the watermark |
| 17.3 | Run `node scripts/mailto-test.mjs` | Pure, no browser. `_mailtoDraftHref`: literal `@`, exact production form, 1900 cap with a body that decodes and is a prefix of the original, grapheme-safe trimming on emoji and ZWJ sequences, lone surrogates dropped not thrown, null inputs, the 20-grapheme floor from both sides |
| 17.4 | `dropbox-test` merge cases (11b, 11c) | `taskOutcomes` / `spokenLines` / `obligationHistory` union, dedup, prune; clear watermark drops pre-clear rows in both directions and accepts same-day rows; hypothesis tombstones honoured |

---

## 18. Platform lifecycle (v2.90.16)

| # | Scenario | Expected |
|---|----------|----------|
| 18.1 | Run `node scripts/service-worker-test.mjs` | Real worker controls a fresh page, caches every declared shell resource, purges a legacy cache, activates an updated worker, and serves both the app shell and branded navigation fallback without network access |
| 18.2 | Run `node scripts/timezone-test.mjs` | Pinned Los Angeles, Kiritimati, and Kathmandu processes use local dates; spring-forward, both fall-back 1am hours, date-line, and fractional-offset cases preserve the local 3am habit boundary |

---

## 19. Quick voice capture (v2.90.18)

| # | Scenario | Expected |
|---|----------|----------|
| 19.1 | Run `node scripts/voice-capture-test.mjs` | Shift+Space prefers explicitly on-device continuous recognition; otherwise one ephemeral blob uses the configured Gemini transcription route. Releasing Shift or Space ends capture, input focus and repeats stay inert, media and metering are stopped, audible speech adds exactly one task, silence makes no request and shows “Nothing heard,” the endpoint converts its no-speech marker to empty text, and a failure adds no task while remaining visible. |
| 19.2 | Manual reduced-motion check | A successful add changes the listening dot into an accent check before the pill disappears; empty, unavailable, and failure paths never show success. With reduced motion, the state remains clear without a transition. |

**15B optional wording loop (local v2.100.0):** actual browser coverage includes first-use choice, no immediate rewrite, Undo, guidance on a new eligible evening, clear while pending, late guided-answer rejection, the next unguided answer, real sync/stale-backup clear, both concern types, private history canaries, keyboard/axe and 320px. Pure tests cover field-independent LWW/null and old-client absence, source readiness/withdrawal, natural expiry and ordinary-vote isolation. Offline SW coverage imports the lazy helper. Live writer quality remains separately unmeasured.

**v2.101.0 combined release checks:** `focus-test` covers exact-answer feedback, next explicit Ask, Undo/revision/clear, no persistent writes, owner/source/day/key/session/completion fences, keyboard/320px/axe and answer layout. `memory-panel-test` covers keyboard reveal and native dismissal of quiet row actions; `gmail-test` checks distinct draft/thread actions and the no-address Copy fallback. The enrichment revisit fixture activates the focused native button after Undo and asserts the hidden write before closing, avoiding a pointer coordinate race during resize.

**15C reason-majority correction (v2.101.1 / BUG-134):** `observation-pool-test` covers ties in both input orders, strict majority/minimum-count boundaries, three-way plurality, incomplete reasons for all four supported insights, competing candidates and retained retirement/cooldown behavior. `about-test` checks actual Sunday selection/audit, fallback retirement, scoped writer input, private-record exclusion and one existing request. Original pre-fix failures and published-baseline controls are retained under `.context/15c-reason-majority/`; fictional cases do not establish real-use usefulness.

**15E next-use loop (v2.103.0):** task-enrich-test exercises the actual optional controls and ordinary next-task lookup, fixed-enum-only projection/no supporting prose, revision/per-task toggle/clear all/eligible Undo, cache non-regeneration, source/expiry/deletion/board/policy withdrawal, two-concern cap, incoming memory-clear/stale-cache replay, late headers/bodies, one requested alternative per visit, no-result/error/identical-source preservation, exit/clear cancellation, actual server conditional prompts/tools/canonical source exclusion and Trello Open normalization. Native keyboard, retained topic focus, settled axe, 24px targets, 320px reflow and unclipped choices after viewport resize remain covered. Existing mail/Ask/arrival/zone/legacy-hide controls stay active. `node scripts/enrichment-writing-check.mjs` is a no-network dry run; `--live` requires an explicitly supplied development ANTHROPIC_API_KEY, uses four controlled fictional source cases × original/concern, and caps all provider work at sixteen requests / three minutes. It uses the actual handler/model without routing changes, controls retrieval to isolate writing, and retains originals/blinded pairs. The October 27 live run used eight calls/eight outputs; quality verdict iterate. These are not telemetry, a product ritual, source-relevance proof or real-use acceptance.

**15E release evidence (October 28):** Isolated v2.103.0 candidate: 53 suites passed with zero flaky/failed tests; payload passed (1203.7 KiB decoded / 342.1 KiB Brotli / 38 eager scripts). The five-run performance gate failed: cold blocking 492 ms against 200 ms, alongside cold/warm load overruns. A separate one-run published v2.101.5 control also fails startup blocking (301 ms), with original attribution to unchanged sound initialization; it does not clear the candidate or explain every failure. The owner requested dev/master publication after this failed gate was reported; BUG-135 remains open and the failed evidence is retained. Pending parallel Focus source/tests/CSS are excluded; all 149 candidate runtime/test fingerprints stayed unchanged. The service-worker suite imports the actual optional enrichment helper offline; this protects BUG-136 after the missing file is published. No installed-device, VoiceOver or broad writing-quality acceptance is inferred.

**15G reliability (v2.103.2):** sound-test reproduces a 340 ms synchronous default-output initialization and verifies startup/input limits, held output, intact tone envelopes/overlap, expired/latest-only cues, closed-context fences, rejected/unsupported options and real native gesture/default routing. service-worker-test proves missing-file and network-failed updates retain the prior worker/cache and remove partial caches, then verifies healthy replacement and offline modules/fallback. Calendar integration uses a fixed UTC-noon clock, enrichment creates its own screenshot directory and Focus checks actual relative width while retaining marquee/reply/rating assertions. Deployed .context/15g-reliability/deployed-offline-results.json records both origins’ complete 69-resource shells and offline helper import; it is not installed-device or personal-account acceptance. 53 functional suites passed with zero flaky/failed results; all five performance runs pass unchanged budgets (worst cold blocking59ms/200, coldFCP6748ms/7000, warmFCP124ms/500, focus35.9ms/300; medianfocus33ms). Payload1201.1KiB decoded/341.0KiB Brotli/38scripts. The About-history-only copy correction has identical version/executable behavior and passes subsequent syntax/smoke/design/payload checks. Original failures and causal negative controls are retained. Published as a2357665; both v2.103.2 hosted runs passed 52 suites and exposed the overflow-fixture assumption followed up in v2.103.4.

**15G triage fixture:** a delayed-collapse control reproduces premature bar sampling. Wait for actual overlay closure before the original handoff assertions; retain mid-morph visibility, no-replay, bar/focus and reduced-motion controls. The initial 52-pass/one-flake gate remains retained; final gate passes53 suites with zero flaky/failed results.

**15G Focus fixture isolation:** an overlapping unrelated writer reproduces the original three-second ledger timeout before the scoped mock and passes after. The unrelated request is forwarded, not suppressed; the Focus reply is still validated/displayed. Full-suite timing/assertions remain unchanged; bounded failure diagnostics exclude credentials/content. Both initial52-pass/one-flake gates remain diagnostic evidence.


**15G overflow fixture (BUG-137):** verify desktop fit/no motion, narrow scrolling and widening using a valid 14-word answer long enough for Linux’s narrow answer area. Preserve 320px, exact text/reaction, native-overflow reporting and deadlines.

**15G final local release evidence (v2.103.4):** isolated 53-suite gate passes with zero flaky/failed results; all 29 proportional-font Focus groups pass. All five v2.103.4 performance runs pass unchanged budgets: worst cold blocking 67 ms / 200 ms, cold FCP 6712 ms / 7000 ms, warm FCP 124 ms / 500 ms and Focus 38 ms / 300 ms. Payload is 1201.1 KiB decoded / 341.0 KiB Brotli with 38 eager scripts. Only the version key/cache literal changed after the full gate; equivalence and subsequent smoke/lint/payload checks are retained. Hosted and deployed results belong to the exact published release.

**15G input fixture (v2.103.5):** no portable launch-flag assumption. JS and test-page CSSOM resolve the same hover/pointer capabilities while keeping production selectors/declarations and width/motion conditions. Assert CSS input sentinels and unchanged declarations; the critical 320px case deliberately uses native no-hover hardware, preserves it on resize, and checks desktop fit, narrow scrolling, widening, keyboard/rating/layout and native overflow-reporting. Before-control fails; all 29 groups pass after. Both v2.103.4 hosted failures remain evidence. External BUG-138 was verified closed October 30 after the owner disabled RUM and both deployed origins stopped injecting it; local-source lint alone could not certify that setting.

**15G final input-model release evidence:** The frozen v2.103.5 candidate passes all 53 functional suites with zero flaky/failed results and all five performance runs with unchanged limits; payload passes at 1201.1 KiB decoded / 340.9 KiB Brotli / 38 eager scripts. All 149 runtime/test fingerprints stay unchanged across the gates. Original failures and no-hover before/after controls remain retained. Exact-commit hosted confirmation and installed acceptance are separate. No post-gate runtime, test, version or About-copy mutation. The external hosting-setting action for BUG-138 was later completed and deployed removal verified October 30.

**15E Gmail next-result loop (v2.104.0 dev):** existing 42 Gmail checks plus 37 actual-component feedback groups cover same-query exclusion, no request on votes, empty/error/identical replacement, exact writer/owner/source/draft identities, next-visit/device-local pickup, combined concerns, legacy task-only scope, withdrawn cross-task support, Focus shortcut/answer isolation, one-per-visit limits, revision/toggle/Undo/clear, original expiry/caps, source edits, held headers/list/draft bodies, Memory/AI/Gmail Forget, access refresh, incoming clear, cross-tab focus and native320px/24px/axe controls. The actual backup payload is unchanged before/after a vote, including schema/size and absence of email/draft identities. Service-worker checks import the actual lazy Gmail controls offline. Keep standalone-component mounts distinct from real Focus UI/exit checks. Combined local release checks pass: 54 suites, zero flaky/failed results, all five performance runs and unchanged payload budgets (1200.7 KiB decoded / 340.8 KiB Brotli / 38 eager scripts). Original fixture/audit failures are retained in `.context/15e-gmail/`. Fictional fixtures use no real account or provider calls; prose-quality claims need actual outputs and usefulness remains a release+14day verdict.

**Gmail alternative feedback (November 26):** the existing actual-component empty/error lookup cases assert visible status text, the accessible status role, the one-request-attempt-per-visit limit and restoration without another lookup. The empty path also checks 320px wrapping, axe and desktop/narrow captures. A held request asserts the pending label/busy state, then restoration and late completion without a spurious status. The enhanced empty case fails against the original implementation because no visible status element exists. Fixtures remain fictional; the report does not establish the user's live mailbox failure cause.

**Gmail alternative action completion (November 29):** completed empty/error lookups leave no try-other-email control; retain the status and recovery action, selected source and one-attempt-per-visit bound. Restoring and hiding the original cannot revive the spent action or trigger a request. After a successful alternative, rejecting it also cannot offer a second lookup in the same visit. The existing held-request case retains looking… disabled and aria-busy while pending. Keep the existing narrow/desktop/axe and recovery assertions.

## Pool/Sunday wording feedback — v2.105.0

`scripts/pool-wording-test.mjs` exercises actual optional controls, both qualified writer paths and Dropbox schema 5.5 payload/merge with fictional data/providers only. Covers baseline equality/no optional load, fixed concern pickup/surface isolation, whole-vote neutrality, revision/toggle/Undo/clear, exact-reading withdrawal/stale clicks, old backup replay, full Memory/AI Forget, independent sync clocks, malformed/oversized metadata and 30-day/timezone support. Held headers/bodies cover edits, source deletion/expiry, consent/key/date/outcome/retirement/cache/readiness/clear changes; unrelated other-surface wording does not invalidate a valid result. Refused storage cannot acknowledge an unsaved choice. Native keyboard/focus, Escape, axe, 24px targets, 320px reflow, timed mobile-strip dismissal and bounded missing/slow helper fallback are included. `sync-merge-unit-test` covers deterministic merges/caps; `service-worker-test` imports the actual helper offline. Default gate registers the new suite.

W1: optional fixed concerns can address a concrete expression problem on the next otherwise eligible reading, with no invented taste/claim. W2: existing signal-gated sentence and hidden reaction disclosure; no automatic call, mandatory vote or new surface. W3 remains release+14days in Backlog Watching. Manual VoiceOver, installed phone/desktop behavior and normal-use writing usefulness remain separate; mocked providers do not establish prose improvement. A live comparison, if an approved workspace key is supplied, uses the existing handler/model and at most 16 calls / three minutes, retaining original/blind arms. Automatic critic remains off.

**v2.105.1 fixture correction:** decode percent-encoded font paths and explicitly load/check DM Mono 300/400/500 before any pool assertions. The old server with that font check fails; the fixed 52 groups pass with the actual typeface. Earlier fallback-font screenshots/results stay diagnostic, not real-font visual proof.

**Focus fixture alignment (v2.105.5):** the actual clear-vote control replaces the removed Undo expectation; direct revision, clearing only the current rating, neutral history, unchanged requests, keyboard focus and 320px alignment remain asserted. Focused Copy’s deliberately dim resting treatment is the documented product exception in `Accessibility-audit.md`; axe checks its highlighted state and all other contrast rules remain enabled.

**October 29 implementation:** v2.106.0 checks: focus-wording-test exercises actual controls and explicit writer requests across exit/reload, task/habit isolation, revision with auto-close and re-tap clear (v2.106.11; no clear-all), source/edit/deletion/expiry/AI/Memory withdrawal, cross-tab clear, late headers/body, metadata/caps and actual backup exclusion, with native keyboard/real-font 320 px/axe review. startup-test proves coalesced injected work fails the unchanged 200 ms blocking limit while ordered yielded work passes, with actual module order/readiness/late load hooks and first rendering preserved. release-evidence-test rejects wrong SHA/policy/workflow/repository/attempt/source, incomplete/flaky/failed inventory, invalid performance/profile/budgets, expired artifacts and unsafe refs without changing branches. Full gates remain required for release/bootstrap; BUG-135 requires deployed confirmation.

**Final local evidence (v2.106.0):** Combined local baseline: 61 suites passed, zero flaky/failed results (441.6s). Final responsive-only lazy Focus helper follow-up: 7 affected checks passed, zero flaky/failed (81.1s), including the new open-disclosure resize assertion. Actual before control clips 192px of content into 140px; panel-size observation restores the complete row after wrapping. Final axe/native-label/reflow review passes at 1200px and 320px. Five performance runs passed before that lazy-only follow-up: worst cold TBT 62ms /200ms, cold FCP 6728ms /7000ms, warm FCP 136ms /500ms and Focus 35.6ms /300ms; payload1202.1KiB decoded /340.2KiB Brotli /38 eager scripts. The follow-up changes no eager or benchmark-executed path; exact-commit hosted release proof and deployed BUG-135 verification remain required. All final follow-up inputs stay unchanged. Evidence: .context/15gd/.

**Publication integration:** dev/master advanced to v2.105.6 (9888bf51). This release retains its existing CI implementation and rollback switch; the parallel unpublished ci-release/release.yml alternative is excluded. The final 61-suite inventory combines its 59 suites with startup and Focus wording. Fresh integrated validation is required; the earlier baseline/follow-up results remain historical.

**v2.106.0 publication evidence:** Final dev-candidate validation: 61 integrated functional suites pass with zero flakes/failures (502.3s). The original Chrome156 five-run benchmark fails cold TBT381ms/200ms, FCP7044ms/7000ms and interactive7007.3ms/7000ms. One separately retained configured Chrome for Testing152 comparison also fails: cold TBT511ms/200ms, FCP7148ms/7000ms, interactive7155.5ms/7000ms, warm FCP/LCP1348ms/500ms and interactive1293.3ms/500ms. Payload passes at1202.0KiB decoded /340.1KiB Brotli /38 scripts. All179 runtime/test/workflow inputs stay unchanged through both measurements. Neither failure is replaced by a passing reroll, a raised budget or an environment-cause claim. Dev publication is for the clean pinned Linux CI gate; master promotion remains blocked pending accepted evidence for this exact candidate. BUG-135 remains open. Full logs/JSON are retained in .context/15gd/publication/.

**Final upstream reconciliation:** origin/dev advanced to d32ee2d1 (v2.105.7) before this publication. Preserve its activated workflow and added CLI refusal tests. Product runtime is unchanged from the 61-suite/benchmark snapshot after strict metadata normalization; only the About history, workflow and two CI test files differ. Validate those paths with affected checks. This new commit still needs its own full hosted proof; no master promotion is authorized by local results.

**Final publication checkpoint:** Final reconciliation with d32ee2d1 preserves the separately published v2.105.7 guarded reuse activation. Eight affected checks pass (zero flakes/failures, 17.4s). The only source differences from the 61-suite/benchmark snapshot are strict About metadata, the upstream workflow and its two CI test files; normalized product runtime equality is verified. Both failed local benchmarks remain open under BUG-135. This new dev SHA needs its own complete hosted proof before any authorized identical-SHA master promotion.

### Explore dock regression (v3.4.2)

`exploration-test` checks logo/header/list containment at736/1024/1440px, pointer-controlled dimming and exclusive composers with draft retention, click/Escape persistence, one Sources navigation item, and no inline chat toolbars. A held Dropbox write proves the submitted observation appears before acknowledgement while AI waits; thinking dots animate with WAAPI and stay still under reduced motion. Fictional phone/desktop captures are retained under `.context/ci-test-results/explore-dock/`. Save conflicts, retry, source withdrawal, amendments and account fences retain their existing tests. Installed PWA feel remains a separate acceptance check.

The Exploration suite explicitly models desktop mouse hardware in JS/CSS, matching the Focus fixture. It asserts Focus is installed, keeps native width/motion predicates and verifies CSS declarations survive mapping unchanged; Linux no-hover defaults must not disable the tested desktop path.

### Explore continuity — local v3.5.0

`exploration-test` covers one provider call and one accepted reply/summary record, cumulative-summary pickup, counterexample/correction fixtures, no generation on return, source metadata versus actual evidence/expiry/clear, conservative legacy refs, amendment withdrawal/re-inclusion, kept/declined steps across ordinary replies/reopen, natural request/revision, shared deadline/late bodies and future-schema downgrade refusal. Existing CAS/lost-ack/raw-save/Forget/private-store and four-width axe checks stay. `ci-tooling-test` includes the original false-green timeout control and requires failure even if SIGTERM is handled with exit0 (BUG-148). `scripts/exploration-writing-check.mjs` is opt-in: at most6 fictional provider calls/3min through the existing handler and512-token output ceiling, approved workspace credential only; default dry-run is transport coverage, not prose evidence. No TODAY-console/keychain workaround. Full hosted/performance release proof and real-use writing verdicts remain distinct.

**Desktop window overlay / Explore surfaces (v3.5.2):** platform coverage preserves ordinary-tab CSS fallback and installed-promotion suppression, and emulates only the native overlay CSS media/geometry for left/right controls, compact windows, geometry becoming zero and Focus lock. It checks drag bounds, control clearance, continuous soft conversation/question/footer and no footer separator. Exploration checks the real composer’s darker input/elevated border while preserving daily-capture type/geometry, accessible speaker words/brand typography and the grouped question. Headless geometry does not prove installed native buttons, window dragging, browser opt-in state or manifest-update delivery; verify those in the installed desktop PWA after publication.

**Focus header haze (BUG-151, v3.5.3):** native entry freezes actual CSS transitions at0/60/120/150/180ms. Assert clear text through dimming, receded opacity before blur, intermediate blur and final6px. Retain frame geometry, long-list and Explore coverage. Shipped reference-filter control fails; artifacts `.context/focus-haze/`.

**Saved conversation inspection (v3.5.4 regression):** the actual Explore fixture removes a declared live task dependency after a saved reply, then explicitly opens historical conversation inspection. Assert exact retained reply visibility, labelled read-only history, no current-reading marker/composer, no journal write/provider call, unchanged canonical Markdown and no prior hypothesis from unsupported content. Earlier’s landing has no transcript, and leaving inspection does not opt saved history into current understanding. Cover navigation and320/390/736/1024px axe/containment; existing withdrawal, account, Forget and late-response checks remain. A failing before-control and fictional captures are retained under `.context/explore-return-investigation/`.

**Focus input boundary (CI repair, app v3.5.5):** capture baseline geometry in native click/keydown capture, before Focus handles the event; retain pre-input geometry separately. Keep the1px/550ms frame checks and deep-list no-reveal cases. On exit, verify the chosen task returns to its original viewport anchor adjusted by the intentional timer nudge, within the existing2px limit, with document unlocked and timer hidden. A legitimate anchor correction may change the raw window scroll offset. Controls must reject broken pinning and missing anchor correction; results live in Changelog and `.context/explore-ci-repair/`.

**Explore reply focus (v3.5.8):** retain the existing desktop assertions that Enter keeps the reply field focused while pending and on completion. Add a390px phone Send with a held fictional response: no focus call may target the readonly field, and completing the response must not restore keyboard focus after dismissal. Explicit writable-field focus remains allowed. A control permitting all readonly refocus must fail the phone assertion; keep source/acknowledgement and account guards unchanged. This tests browser focus events, not physical software-keyboard paint.

**Native window strip geometry (CI completion, app v3.5.8):** use the published pane-below-strip contract. Check exact native-strip offset and remaining viewport bounds for left/right controls, compact/narrow desktop windows and zero-height overlay; ordinary-tab fallback stays at zero. Retain drag bounds, control/Focus-header clearance, continuous soft pane/footer and no separator; add theme-matching strip and transparent drag-region checks. A deliberate pane-at-zero control must fail. Captures model native geometry and do not prove browser-owned paint.

**Continuous overlay surface (v3.6.1 correction):** supersede the dark-strip expectation above. Require pane top0 and full viewport bounds while header/Focus/close controls clear native height. Native theme must match the soft pane only during overlay mode, remain through the close animation, and restore on closed/overlay-off states. Test left/right controls, compact/narrow windows and overlay off/on; retain transparent drag bounds and ordinary-tab fallback. The shipped strip must fail this test. These DOM checks cannot establish Chromium-owned icon paint; inspect an installed PWA separately.

**Focus offscreen paint (v3.6.1):** retain1px/550ms geometry and2px task-anchor checks. With42 tasks partly departed chrome and120 tasks wholly departed chrome, with/without Explore, assert already-offscreen logo/control groups cannot participate visibly in a header blur; a fully departed header must create no blur layer. Check every sampled entry/exit frame, restore ordinary paint on exit, and ensure an older animation completion cannot expose a rapidly reopened session. Preserve short-list dim-before-blur coverage. The original runtime must fail the guard; headless state/geometry and a screencast do not establish installed GPU rendering.


**Shared sidebar completion (v3.7.1, BUG-153):** `sidebar-test` exercises all real panels at1280/736/390/320px with correct CSS MIME types and loaded fonts. Assert desktop-hidden/mobile-visible navigation, native close hit targets, containment, named modal state, focus trapping/restoration, input release and close/reopen generation fencing. Existing panel suites mount their actual view before observing it; Explore checks single mounted-panel ownership and draft preservation across switches. Retain source/privacy/late-response assertions, habit Focus reachability and cold-load cancellation. Only the reviewed Memory visual baseline changes for its new sidebar placement; pixel thresholds and every other baseline remain. Hosted full functional plus five-run performance evidence is required for this exact candidate.

**Desktop header/sidebar continuity (v3.7.3):** Platform scrolls 120 fictional tasks in desktop standalone, ordinary-tab and mobile layouts, and scrolls contrasting content under emulated WCO title geometry with the sidebar open/closed. Assert opaque sampled pixels, retained native control clearance, full-header stickiness only in desktop installed mode and normal fallback behavior. Shared-sidebar checks observe root classes throughout cold/warm panel changes, repeated Explore toggle, retained frame identity, initial outside-pointer stability and all-four-panel Focus dimming under hover with/without reduced motion. Explore checks retain actual chat/task caret focus and composer ownership when the pointer crosses; an explicit click still moves ownership. Keep unchanged timeouts, screenshot baselines and budgets. Broken shipped runtime/isolated missing-backdrop controls must be rejected; installed native-control paint remains manual acceptance.

**Mobile sidebar paint (v3.7.3):** sample viewport screenshots at the bottom edge for all four real panels at320/390px, with full and shortened visual viewport heights. Preserve composer fitting and assert opaque `--surface` pixels through the layout viewport bottom. Pixel tests use the viewport screenshot buffer: a document-relative screenshot clip above the scroll offset cannot test visible title-bar paint. A missing native-title backing must fail despite correct sticky geometry; allow at most one8-bit channel level for compositing the existing dim scrim.

**Task-list daily vote completion (v3.7.4):** actual desktop/touch startup and native voting must dismiss the strip for landed and not really, keep the accepted cache and verdict without another AI request, and remain dismissed after a same-day reload/tick. Optional reason submission still works from About after dismissal. Closing controls are inert and focus returns to the task list. Preserve the old not-really failure and existing bounds; the prior test requiring indefinite strip persistence is superseded by the owner’s new completion requirement.

**Nudge feedback across surfaces (November 29 correction):** supersedes the v3.7.4 immediate dismissal after a task-list miss above. `nudge-feedback-test` checks actual desktop/touch startup: landed dismisses immediately; not really saves immediately and keeps exactly the four existing optional reason buttons visible. Choosing a reason or tapping the reading again dismisses the strip; the latter keeps the miss without a reason. Current-day Today votes in About also dismiss the strip while retaining About focus and its optional reason flow. Other surfaces, dates and an absent vote do not dismiss today. Retain accepted cache, zero replacement requests, inert closing controls and same-day reload/tick dismissal. Also reload while the task-list miss reasons are still open, before a reason or dismissal: the vote and cache survive, no reason or dismissal is invented, and startup makes no replacement request. Reopening restores the selected miss and four usable reasons without another vote; both choosing a reason and tap-to-close still work on desktop and touch. `nudge-test` preserves latest merged-record controls; `pool-wording-test` covers independent wording and tap-to-close at320px. Historical failures and superseded local receipts remain preserved; these fictional browser checks do not establish installed-device acceptance.

**Quiet PWA updates (v3.7.5, BUG-156):** real service-worker integration checks zero forced takeover messages/navigations on update install, fresh controlled-window startup, visibility checks and manual refresh; preserves unsent drafts/controller/old cache while open. A second window delays activation until the last controlled client closes. Legacy takeover messages are ignored; natural activation then purges the old cache. Retain full/partial-install, offline shell/lazy modules and branded fallback checks. Before-control fails on the old immediate-takeover message.

**Native title color (v3.7.6):** the existing WCO geometry profiles require theme-color to match Today’s background with a pane open and throughout closing/overlay off/on, while the soft sidebar keeps its own distinct surface. The original sidebar-dependent override must fail controlsMatchToday. Keep scrolling-pixel, full-header stickiness, drag bounds, control/header clearance and fallback assertions; browser-owned paint remains an installed check.

**Native origin-label regression (v3.7.6):** observe content-attribute mutations on the real theme-color meta element while actual header buttons open/close all four panels twice. Require zero changes and unchanged document/meta identity, not just a matching final color. The old theme hook must fail with repeated base/surface changes. Headless tests establish removal of the app-controlled trigger, not actual browser-chrome rendering.

**Earlier/navigation clarity (v3.7.7):** actual native component checks compact landing with valid and withdrawn support, deliberate keyboard opening of saved history, unchanged canonical record/provider/write counts, historical labels and absent composer/current marker. Verify no in-content conversation CTA, preserved nested-parent return/focus, left/right tab grouping and tab order, plus containment/axe/captures at320/390/736/1024/1440px. The old expanded landing fails the before-control.

**Peer-panel task capture (v3.7.7, BUG-157):** native header clicks at1280/736px open Habits/About/Memory, followed by a direct move to Today without visiting the sidebar first. Require restored visible, non-inert, hit-testable input and actual typing. Hover must preserve active capture and habit-name drafts; explicit pane/task selection retains them. Keep the existing Explore crossing/composer and phone modal regressions. The old runtime fails at direct Habits return; mounted-panel checks alone had missed the opener geometry.

## Embedded Connections geometry — v3.8.1

`connections-test` opens the actual Explore/Connections flow with fictional connected services, both AI keys, a long board/list label, disconnected key-entry and offline states. Check one visible title, standard rightmost44px Hide plus matching link target, normal return location, non-overflowing controls at320/390/736/1024/1440px, no stretched blank service rows, mobile16px inputs, and axe. Check header navigation with a saved document, live-node identity/unsent form preservation during actual context redraw and viewport change, exploration draft/opener restoration on return and restoration/hiding on close. Capture under `ci-test-results/connections-sidebar/`; no external account or AI request. Original runtime fails the standard Hide-inset assertion. Existing standalone connection/auth/privacy/provider tests remain. A controlled cold-return trace shows the old fixture typing into a hidden/inert composer; wait for actual visibility, editable state and removal of inert after pane selection, inside the existing deadline. Original failure and passing control are retained in `.context/connections-ui/`.


**Phone shell geometry/backing (v3.8.2, BUG-154):** use the pinned browser's native safe-area env override (top62/bottom34) with native touch/coarse-pointer hardware at402×812, based on the owner's874px screen readout. Assert zero header offset within the shell, existing74px padded header, one visible Sections row in DOM/visual order below it, scroll content below navigation, and matching html/body/panel surfaces. Cover all four panels, cold native Explore selection, Connections/back redraws, mocked500px keyboard viewport with20px pan and812px recovery, native closing/background/theme restoration, scrolled entry/return and desktop isolation. Preserve the actual physical186px screenshot band separately: Chromium layout checks cannot prove iOS draws that region. Keep a failing original-header control and independently reject missing document backing. Full-screen installed phone verification across keyboard/rotation remains required.

### Habits inline phone layout — v3.8.10

`habits-test.mjs` covers the real mounted component: nine single-line habits in a640px desktop viewport; header plus/pencil/checkmark labels and44px targets; countdown fitting at320/360/390px; desktop strength above the final ring, available-day limits, fades and3am; phone title/dots/trailing-strength alignment at320/390/480/481/600px, seven/up-to21-day strip, compact row height and nonoverlapping checkbox targets; phone normal-flow placement, no duplicate list/input, editing/adding and breakpoint draft retention. `sidebar-test.mjs` preserves full-screen safe-area/backing/keyboard checks for About, Memory and Explore and checks that mobile Habits leaves the page usable, does not trap Tab or lock scroll, and yields cleanly to those panels. Assert the Habits up-chevron only on phones, keeping the other phone down-chevrons and desktop right-chevrons. Accessibility, platform, Focus and component checks cover adjacent contracts. Installed iPhone scrolling/keyboard/feel still needs product acceptance; Chromium geometry is not a claim of physical WebKit paint.

**Explore Sources clarity (local v3.8.11):** `exploration-test` seeds eighteen long fictional notes and forty-five task records. Verify the three-row overview remains compact, six newest-first note previews, full original text via native keyboard disclosure, six/twelve-row pagination, search beyond the initial window, retained search caret, active parent tab and return focus. Check Sources overview, expanded notes and picker for containment and axe violations at320/390/736/1024px; retain390/1024px captures under `.context/ci-test-results/explore-sources/`. Navigation/search must make zero AI calls/document writes. Existing actual support withdrawal, re-inclusion, exact last-reading references, pinning and late-response rejection remain asserted through the new paths.

**Installed-shell startup (local v3.8.11):** `service-worker-test` retains install/partial-install/offline/API/update-last-window coverage, adds a real network-first worker control that stalls on a held origin despite a complete cache, and verifies native warm navigation/alias/runtime succeeds with all public origin responses held. Require exact-version cache lookup, network fallback on a shell miss without adopting another cache or overwriting the installed version, uncached API/POST responses, and no stored query values. Fresh tabs/refreshes retain the active shell while an update waits; the first session after every window closes receives its complete replacement. `performance-harness-test` requires an activated controller AND complete version cache before warm navigation, records preparation separately, and retains original numeric navigation phases without URLs. A controlling worker with a missing shell stays pending until its last required entry is present. Existing cold/input failure controls and all limits remain.

**Assistant fixture boundaries (v3.8.11):** `assistant-test` uses owned contexts for ordinary scenarios, preserves an explicit shared-context negative control, and waits for successful boot plus its API within the unchanged15-second bound. The overlapping-page storage check must fail isolation under the old shared scope and pass under the new owned default. Keep all source-index, retry-deadline, late reply, owner-fence, phone keyboard, real proxy, ordering and error assertions. On startup timeout preserve boot/interactive/error state for attribution; do not accept a diagnostic retry as a release pass.

**Cold-response delivery diagnostics (engineering, v3.8.11 unchanged):** `performance-harness-test` serves a real HTML response with1100ms delay and fictional cache/request/server-timing headers. The original first-byte metric must exceed the unchanged1000ms ceiling, original network receive/send phases must reflect that wait, metadata must come from the measured response, and query values/Set-Cookie must be absent. Capture cache/SW provenance separately so a cached response’s historical delivery headers are not mistaken for a fresh CDN request. No extra network call, benchmark retry or new timing policy.

**Sources hierarchy (local v3.8.12):** `exploration-test` keeps the dense18-note/45-record fixture and existing consent/withdrawal/late-response/AI-free browsing checks. Assert one primary Next reply row, Reference grouping, wording-before-provenance, date-based note metadata without repeated Your words, native1.5-stroke back/disclosure SVGs,44px source actions, pressed-state scope, grouped browse/count controls and initially closed selection/privacy explanations. Capture next-reply context in addition to overview/notes/picker at320/390/736/1024px with axe and containment checks; source chevron transitions must be absent under reduced motion.

The Sources privacy return opens its labelled ancestor disclosure and restores the visible opening CTA. Native Tab/Enter must activate the first source disclosure with the shared accent focus ring; reduced-motion summaries and chevrons have transition-property:none, while normal app-wide duration overrides remain untouched. Retain collapsed-note captures in addition to expanded long-note fixtures.

**Sources subpage coverage (local v3.8.12):** capture populated Last reply, expanded Next reply and the existing saved-note inspector at all four widths. Seed a supported fictional reading with25 recorded references: Last reply must show12,24,25 source previews on request, preserve exact references, stay read-only and cause zero model calls/private document writes. Check Selected records versus Used in this reply headings, visible/total pagination and matching empty-state structure. Short saved sources expose no fake expansion or selection control; long saved text remains fully inspectable. Expanded short next-reply context must not repeat its source text.

**Dropbox fixture readiness (November9):** `dropbox-test.mjs` holds an actual startup MessageChannel yield and suspends animation-frame delivery. The existing model-ready predicate must survive the nudge registration gap and settle without paint, within the unchanged15-second deadline. Failure diagnostics include boot seal, memory readiness, visibility and page errors. Real two-device upload/download/revision/check/uncheck assertions remain intact. The old missing-component and frame-polling controls are retained under `.context/ci-63ead175/`.

**Hosting promotion baseline:** `netlify-security-test` runs the actual TOML ignore command in a disposable Git repository. A pending app update followed by a metadata-only tip must build relative to the last built SHA; already-built app plus docs skips. Missing/equal/invalid refs build, and function changes rebuild. Preserve the failing original parent-only control.

**Hosting script policy:** `netlify-security-test.mjs` validates deployment URL expansion and unchanged existing policy directives, then serves the actual app with the generated CSP and an injected HUD-shaped script. A permissive control must execute and draw the badge; the restricted case must produce a script-element violation with zero HUD HTTP requests/execution while boot, task capture, lazy panels, poem headers and offline PWA reload remain usable. Hosting settings are verified against served headers after publication; this does not claim protection from arbitrary future host-controlled HTML changes.


## Habit daily-task progression — local November 17

- `habit-task-policy-unit-test`: same-name/setup source binding; legacy/unknown/current/future days; effective uncheck corrections; sparse baseline and familiar return; practice/stretch spacing; last-known miss or changed stretch suppression; no stretch text as consolidation baseline; config/rename withdrawal; local-calendar/DST iteration; source metadata through clean/merge.
- `habit-tasks-test`: real fresh request projection without raw dates/IDs/other-habit history; sparse baseline and current-source metadata; delayed setup/name/archive/disable/habit-day/completion/history-uncheck/key/detachment changes cannot overwrite the fallback or trigger retries; malformed/nontext/overlong output and the actual12-second abort callback retain the fallback; existing check bridge, varied-set/editor, archive/undo and lazy-load wiring.
- Fictional Claude review and three fixed paired prompt samples are retained under `.context/habit-progression-evidence-20261117/`. The configured CLI transport is not the deployed provider handler; samples test signal pickup and restraint, not production latency or efficacy. Preserve all samples. W1: useful depth without extra workload; W2: existing suggestion flow and setup; W3: after14 days of actual deployment/exposure. No automatic telemetry or new required rating.


## Mobile panel opening position — November 17

**Mobile Habits opening scroll regression:** `platform-test` starts from a long fictional task list and a full-screen adapter with a nonzero reading position: the adapter must retain that position on phone and desktop. Real mobile Habits button actions require viewport/content at zero and the actual inline host; actual About/Memory actions retain their full-screen modality. A closed Habits opening cannot run a stale reset. `sidebar-test` requires Habits opening at zero with unlocked scrolling, then proves later reading and close preserve the current position. `exploration-test` reopens an overflowing real mobile conversation and requires its original follow position rather than a forced top reset, before existing mobile reply/keyboard coverage. These assertions supersede v3.11.3's broader reset after the owner's clarification. Physical iOS acceptance remains separate.

## Desktop standalone header rendering — November 17

`platform-test` now also launches a separate Chromium `--app` window in a disposable Puppeteer profile. It asserts the actual renderer predicates: standalone true, WCO/browser false, desktop hover/fine true. Neither JavaScript matchMedia nor the app stylesheet is rewritten for this fixture. No PWA installation, user profile access or OS shortcut is needed.

**Desktop error-dot pointer target (November 29):** the same actual standalone renderer measures the error button’s border-box and nonzero painted interior. Require at least 24×24px and real mouse clicks on the center and both transparent edges to open the fictional log and close/clear it. The v3.13.0 border-only repair fails at 12×12px with zero painted content under the global border-box reset. This is pointer/renderer proof, not acceptance of an installed repaired candidate.

A real task click/Escape exercises the desktop Focus cycle before the paint checks. At1280px and736px, with the actual About sidebar open and closed, a long fictional list scrolls contrasting backdrops underneath the pinned header. Assertions check visibility, glass background, backdrop blur, scroll geometry and changed viewport pixels. Screenshots/JSON stay in `.context/ci-test-results/desktop-pwa-header/`. The exact removed standalone override must eliminate transmission; a second opaque-underlay control must eliminate it while computed header glass remains correct. Removing the controls restores transmission. This proves the pixel assertion catches failures a CSS-property-only test misses. Use viewport captures after scrolling; document-coordinate y=0 clips would sample the wrong area.

The emulated WCO geometry/native-title checks remain separate; ordinary browser/mobile regressions remain in their existing cases. This renderer test covers Chromium's real standalone CSS state and paint, not OS installation, native frame composition or Safari Add to Dock. Native installed appearance remains a device acceptance check. Missing standalone/desktop predicates fail the fixture rather than silently skip it.

**Integrated WCO title-area follow-up:** the owning geometry fixture now requires the sidebar to reach the top edge with internal control clearance and desktop glass on the content header. Include Mac controls at both ends, right controls, compact/narrow desktop windows, overlay off/restored and actual Focus entry/Escape/sidebar close. The synthetic desktop WCO fixture explicitly supplies hover/fine-pointer predicates before startup, including on Linux headless hosts, and asserts them before Focus; its geometry/input emulation is not native-window proof. Viewport pixels require the soft pane in the free title area and base-coloured paint only in occupied control areas. The old sidebar-gap and missing-native-blend controls must fail those pixels, then recover on removal. Preserve exact opaque title-area scroll protection; below it, bound header transmission by the existing glass alpha and require backdrop blur. Existing cold/warm real sidebar actions must still make zero native theme-colour mutations. Each fictional page clears its disposable profile's local storage before startup so the new real Focus action cannot seed later keyboard fixtures. Captures live in `.context/ci-test-results/window-strip/`; these geometry fixtures do not render Chromium-owned controls and must not be reported as native-frame proof.

**Blend edges and actual panels:** horizontal and vertical viewport-pixel scans require the expected pane/base endpoints, intermediate colours and bounded adjacent-pixel changes. Deliberately clipping the downward fade or replacing the sideways fade with an abrupt edge must fail, then recover after removal. At the Mac both-ended geometry, mount the actual About, Habits, Memory and Explore panels on first/repeated opens, wait for lazy readiness and finite transitions, and check full-height continuity, native-control clearance, both blend scans and actual close-button input. Retain screenshots for every panel/pass and broken control in `window-strip/`. These are synthetic WCO renderer checks; the separate standalone app-window fixture still requires real renderer predicates.

### Installed desktop PWA title-area check

Required for visual acceptance of titlebar/header/overlay changes; automated CI remains separate. Use fictional content in an isolated installed app where possible. Keep captures free of personal task text, credentials and account data.

- Record candidate SHA/version, installed origin, Chrome/macOS versions, window dimensions and whether native overlay mode is active. Verify the loaded version; a waiting service worker or production installation cannot stand in for the dev candidate.
- Cold launch in a normal resizable window with all panels closed. After the ordinary launch-origin indicator settles, check for a separate dark strip or mismatched native control rectangle; confirm window dragging and native close/minimize/resize controls remain usable.
- Open, switch, close and reopen About, Habits, Memory and Explore. Check continuity to the top edge, smooth control-area blending, safe header buttons and no action-triggered hostname reappearance. Repeat at wide and compact desktop widths.
- Scroll a long fictional list with panels open and closed: no readable task text may enter the native title area; the content header stays pinned and retains glass. Inspect both control-side and bottom blend boundaries for abrupt lines.
- Enter/exit Focus with a panel open and closed. Check stable geometry, intended dimming, usable input and restored scroll. Toggle the native titlebar overlay off/on and resize; verify both overlay and standalone fallback appearances without fullscreen.
- Record pass/fail and before/after native-window captures in the release evidence. A failure remains an open device defect. An unavailable candidate or active live session is **pending**, not a pass; do not reload, quit or alter that session merely to run this check.

**November 17 observation:** the available installed TODAY window uses the production origin and has an active paused Focus session. No candidate-version/native-paint acceptance was established and no live session was changed. Dev v3.11.2 still needs this installed checklist; passing headless checks do not clear it.

## Sunday weekly fallback after a missed sentence — local November 22

`observation-pool-test` covers seven-day eligibility after a missed weekly sentence or retained single-miss verdict, six-day/same-day suppression, two-miss and persisted-retirement rejection, and unchanged extra-week penalties for the other outcome kinds. `about-test` seeds fresh qualified weekly outcomes and each single-miss source, then exercises the mounted Sunday block, existing writer, dated cache and spoken-line record: one fictional request, no previous sentence in its prompt, retained earlier feedback, cache reuse and no second same-day selection. Before the repair the new policy checks and component eligibility assertion must fail. Existing source/readiness/clear/day/response fences and abstention checks remain.

W1: a rejected sentence does not make a later fresh week inaccessible. W2: existing evidence-gated Sunday surface and writer, with no retry loop, new data, added controls or revival of retired topics. W3: actual release +14 days in Backlog; live delivery and prose usefulness remain separate from fictional tests.

## Focus history with an existing daily row — local November 23

`day-lifecycle-test` seeds an existing zero-minute outgoing-day row and90 unbanked local focus minutes. Cleanup must merge before resetting, keep one dated row and show1h30m in the actual About week grid. A richer120-minute stored row must survive a90-minute local snapshot without addition; retain tasks/habits and corrected `tasksAddedFixed` values. An existing row plus BUG-063’s45-minute midnight snapshot must bank45 while retaining today’s90-minute counter. Repeating cleanup is idempotent. The existing sync-merge and Dropbox suites cover the shared per-field merge and both storage paths. A Friday November20/Saturday November21 case uses two isolated browser contexts and the actual `mergeRemoteData`/cleanup/About paths: the second device banks0, the working device pulls that row before banking90, both converge to90, and a stale0 replay cannot erase it or create a duplicate/next-day carryover. Both grids must show Friday1h30m. The same new test fails against unchanged old runtime specifically at `retained:false`, then passes with the repair. It runs in the existing CI-owned day-lifecycle suite. Preserve both original failing controls; do not reconstruct account data from estimated hours.

## Focus sync integrity — local November 28

BUG-176 stays reopened. `day-lifecycle-test` adds smaller/equal/larger incoming today counters against an unbanked local yesterday counter (25/90/120 versus90), on automatic merge and explicit Restore. A valid past remote counter contributes to its own history date, never today; missing/partial history, richer rows, repeated merge and invalid/current/future dates and values are checked. The original midnight snapshot and partial-row regressions remain.

Two isolated browser stores share fictional Dropbox transport. A persisted focus session completes through actual restoration and queues a real backup upload. Cover an unbanked Friday November27 upload received on Saturday November28, and the writer banking Friday before upload. Both stores reload, retain a single25-minute Friday row, show25m in About and preserve a zero Saturday total; cumulative session count stays1. Replay a Saturday backup with a zero Friday row through the actual polling handler (receiver-first) and online-reconnect handler (writer-first): the existing save queue must repair shared history automatically, survive another reload and then queue no save on a converged pull. No explicit backup is used to manufacture replay recovery. Existing Dropbox tests cover failed-download revision retry and wake/poll for tasks; this does not claim every network/OS/date schedule or independent offline sum is verified.

For future data-loss fixes, keep the narrow red reproduction and exercise recording→queued upload→incoming merge→cleanup→render→reload/replay for the affected state, in both device orders. Passing only an intermediate merge is not a complete lifecycle check. Local synthetic evidence is separate from installed symptom/cause and recovery.
