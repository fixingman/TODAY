# Accessibility Audit — v2.68.0

> Target: WCAG 2.2 Level AA for reachable user flows. This is an engineering audit, not a certification or a claim of full conformance.

## Scope

Reviewed surfaces: the main PWA at desktop and mobile widths, task and habit lists, Soon/Past sections, Connections, About, Memory, focus mode, triage, meeting capture/review, Voice Note, focus and meeting Picture-in-Picture, and the shared poem page. The unreachable legacy AI sheet was removed in v2.83.1; it is no longer an excluded surface or hidden-tree concern.

The implementation follows the [Astryx `VisuallyHidden` guide](https://astryx.atmeta.com/components/VisuallyHidden): screen-reader-only content remains in the document flow with clipping rather than `display:none`, while content that is actually closed uses `hidden`, `aria-hidden`, and/or `inert` as appropriate. Visually-hidden content is limited to labels, supplementary instructions, and block-level live regions—not interactive controls.

## Findings and remediations

| Area | Finding | Remediation in v2.68.0 |
|---|---|---|
| Names and semantics | Icon-only controls, custom completion controls, and meeting selections had incomplete names/state. | Added native buttons, explicit labels, headings, lists, and `aria-pressed`, `aria-expanded`, `aria-busy`, progress, and status semantics. |
| Keyboard operation | Rows and pointer reordering were not keyboard-operable. | Rows are focusable. Enter starts focus, Space toggles completion, and Option+Up/Down reorders manual tasks, Trello tasks, and habits through their existing persistence paths. Moves and boundaries are announced. |
| Navigation | There was no skip navigation or reliable semantic section structure. | Added a skip link, main landmark target, section headings, and list/listitem structure. |
| Dialogs and disclosures | Triage and meeting review did not contain/restore focus; header panels did not consistently expose state. | Added shared disclosure synchronization, modal focus containment/restoration, temporary background `inert`, Escape handling, and a nonmodal meeting-name prompt. Evening review now initially focuses its static title rather than the bulk Keep all action; Tab/Shift+Tab enter the visible action loop (v2.90.49). |
| Hidden UI | Closed panels, toasts, backdrops, and parked timers could remain discoverable. | Closed UI is hidden from both tab order and accessibility tree. Receded focus-mode content, including the evening triage bar (v2.90.46) and morning-nudge reactions (v2.90.47), becomes inert while the active row and timer remain available; the controls return on exit. The unreachable legacy AI sheet was removed entirely in v2.83.1. |
| Status and async feedback | Several visual-only updates were silent to assistive technology. | Added polite and urgent visually-hidden live regions for task, focus, recording, reorder, share, and async-result updates. Pointer drag does not announce intermediate movement. |
| Forms and history | Some inputs and habit history lacked explicit labels or a usable summary. | Added programmatic form labels and accessible habit-history summaries. |
| Focus and targets | Focus indication and small icon targets were inconsistent. | Added visible `:focus-visible` treatment and a 24×24 CSS-pixel minimum for interactive controls. PiP hover controls also reveal on `:focus-within`. |
| Contrast | Muted text, subtle control borders, opacity-based done states, and poem footer text could fall below intended contrast. | Main-surface muted/control tokens are `#80808d`/`#636370`; elevated panels retain `#858594`/`#6b6b78`. Memory footer controls retain their 4px padding and 24px minimum height. Completed task rows deliberately return to 25% opacity as the exception below. |
| Zoom and reflow | Viewport metadata blocked zoom and narrow layouts could overflow horizontally. | Removed zoom restrictions, added 320 CSS-pixel reflow protections, and kept horizontal clipping on the document root rather than `.app`. |
| Motion | Some repeating or reveal motion did not consistently respect reduced-motion settings. | Disabled relevant focus/PiP animation under `prefers-reduced-motion: reduce`. |
| Poem page | Heading/content structure, sharing status, focus indication, targets, and footer contrast were incomplete. | Added article/heading/blockquote/cite semantics, accessible share feedback, stronger contrast, visible focus, and adequate targets. |
| Picture-in-Picture | Focus and meeting PiP controls lacked complete names/state/progress output. | Added named keyboard controls, pressed/state semantics, meaningful timer/progress output, focus reveal, and reduced-motion handling. |

## Accepted exceptions

### WCAG 2.2 criteria 1.4.3 and 1.4.11 — completed tasks and habits

Completed task rows use 25% opacity to reduce visual noise once work is finished. The owner also requested the same 25% opacity for completed habit names and checkboxes on November 15; habit history dots and percentages retain their normal contrast. Their text and completion control therefore do not retain the contrast required by criteria 1.4.3 and 1.4.11. This is an explicit product exception; accessible names, pressed state, keyboard operation, and the underlying task content remain available to assistive technology.

### WCAG 2.2 criterion 2.5.7 — dragging movements

Pointer reordering still requires a dragging movement. No visible move buttons, click-to-move control, or long-press alternative has been added. Therefore WCAG 2.2 criterion 2.5.7, Dragging Movements, remains unmet and is an explicitly accepted product exception.

Keyboard users have an alternative through Option+Up/Down, but that does not satisfy the criterion's required single-pointer alternative. The product must not be described as fully WCAG-conformant while these exceptions remain.

### Dim Focus Copy (the owner, October 28, 2026)

The owner explicitly requested restoration of the historical focused Copy appearance: inherited muted text at 45% opacity, highlighted to full-opacity primary text on hover. This intentionally falls below criterion 1.4.3 at rest. Its accessible name, keyboard operation and copied acknowledgement remain. The focused-state axe audit covers the highlighted Copy state and keeps all other contrast checks enabled. This exception does not apply to the Ask rating buttons, whose voted states retain readable white/muted text.

## Automated verification

`node scripts/accessibility-test.mjs` uses axe-core with Puppeteer and checks representative desktop/mobile states, all reachable header disclosures, focus mode, triage, meeting review, and the poem page. It also asserts accessible names/state, dialog focus containment/restoration, skip navigation, hidden UI exclusion, keyboard reorder persistence and boundary announcements, zoom-capable viewport metadata, contrast tokens, 24px targets, and 320px reflow. Contrast audits wait for finite entrance motion to settle; the focus check forces an evening triage bar and opens a spoken morning nudge's reactions regardless of clock, then verifies both leave and return to keyboard navigation.

On 2026-09-04, a Safari 26.6 WebDriver pass added browser-engine coverage for startup, names/roles/states, main and poem axe scans, complex emoji entry and persistence, focus isolation/Escape, all header disclosures, poem semantics/sharing, and narrow-layout overflow. It found that the documented skip link was absent and the Chromium suite did not assert it; both implementation and assertion were restored in v2.82.3. Safari's window chrome limited this run to 336 CSS pixels, so the exact 320px case remains covered by Chromium and the manual device gate below.

Automated checks supplement manual testing; they cannot establish conformance on their own.

## Manual verification still required

Before release, complete and record these passes:

- macOS Safari and Chrome: keyboard-only add, complete, delete, undo, focus, collapse, meeting selection, dialogs, and Option+Arrow reorder.
- macOS VoiceOver in Safari and Chrome: task/habit actions, disclosures, focus mode, triage, meetings, poem sharing, announcements, and focus restoration.
- iPhone installed PWA with VoiceOver: tasks/habits, disclosures, triage, meetings/Voice Note, zoom, and 320px-equivalent reflow/orientation checks.
- Real focus and meeting Picture-in-Picture windows: keyboard operation, control names/states, timer/progress output, focus visibility, and reduced motion.
- Browser zoom at 200% and narrow reflow at 320 CSS pixels with no lost content or document-level horizontal scrolling.

Record failures as follow-up work rather than changing this document to claim certification.
