# Connections Panel

> Documents the UX and technical flows for connecting Trello, Dropbox, and AI. The panel is `#configPanel`, shown only in the sidebar: from the plug in Memory's header (`connections` sidebar panel) or as a view inside Explore. `placePanel` / `releasePanel` in `connections.js` move the one live node there and back; a manual Trello load that fails opens it too. Rendered through the frozen `Today.use('connections')` component API; `assets/connections.js` owns its state, actions, and markup helpers.

---

## Layout Logic

The panel uses two layouts depending on connection state:

**Both disconnected** → side-by-side card grid (`.connections-grid`). Two equal cards, each with Connect button.

**At least one connected** → stacked rows (`.connection-row` or `.connection-expanded`). Each service is a compact row with status + actions. Trello expands when connected but board not yet selected.

`renderConnections()` is called by:
- Panel open event
- `dropboxBackup()` and `dropboxRestore()` on completion
- Sync tick (every 7s) — but returns immediately if panel is closed (performance guard)
- Token expiry detection

### One-time privacy reassurance (v2.64.11)

On the first panel open per device, a fully disconnected installation shows one quiet line immediately below the title:

> Private by design: no account, no analytics. You own your data and choose every connection.

The gate checks Trello token/config credentials, Dropbox access/refresh/expired state, and both AI provider key slots. If any exists, the first-open opportunity is silently consumed without showing the line. PWA installation and meeting-name state do not count as external connections.

`today_connections_privacy_seen=1` is written at the start of that first panel visit and remains local-only: it is not part of the Dropbox payload or merge. The line stays for that one open visit, hides on panel close or a successful in-panel AI connection, and never returns on that device. It has no CTA, dismiss control, network call, or independent animation.

### Install app row (v2.64.5–v2.64.7, module v2.64.26)

PWA installation is contextual platform help, not a data connection. Android Chromium uses the deferred native `beforeinstallprompt`; iOS/macOS Safari show their native menu instruction in place; iOS non-Safari and Firefox offer a copy-link route. Installed/standalone mode suppresses promotion. The instruction button keeps the row's computed height unchanged when its text is revealed. Runtime ownership lives in `assets/platform.js`; no install state enters Dropbox backup or sync.

---

## Trello

### API Key

`TRELLO_API_KEY` is a constant in `assets/trello.js`. If you fork and self-host, replace it with your own key from [trello.com/power-ups/admin](https://trello.com/power-ups/admin). The key is public — it identifies the app, not the user.

### Auth Flow (OAuth implicit grant)

```
trelloAuth()
  → opens trello.com/1/authorize in a popup
      key=TRELLO_API_KEY
      response_type=token
      scope=read
      expiration=never
      return_url=today-here.netlify.app/
  → popup returns to this origin with #token=XXX
  → trelloAuth() polls until the popup is same-origin
      extracts token from the popup hash
      stores localStorage('trello_token')
      closes the popup and calls loadTrelloBoards()
```

### Board Selection Flow

After auth, `loadTrelloBoards()` fetches the user's open boards and populates `#boardSelect`. On selection (`onBoardChange()`), `loadTrelloLists()` fetches lists for that board and populates `#listSelect`. User picks a list (defaults to "due today only"). `saveAndLoad()` saves config to `trello_config` in localStorage and calls `loadTrello()`.

**Trello config in localStorage:**
```json
{
  "apiKey": "TRELLO_API_KEY",
  "apiToken": "user's OAuth token",
  "boardId": "abc123",
  "todayList": "Today"
}
```

### Connected State

Shows: `Board Name → List Name` | Refresh + Forget buttons.

**Refresh** → calls `loadTrello()` (same as 7s tick but immediate).
**Forget** → `clearTrello()`: removes `trello_token`, `trello_config`, and `today_trello_cache` from localStorage. Clears `trelloTasks = []`, calls `renderTrello()`. Historical focus/aging maps remain governed by their own daily/pruning paths.

### Disconnect Recovery

Manual load failures reopen Connections and map common 401/404/405/429 responses to actionable status. Background-sync failures do not interrupt the user; non-network failures are logged to the diagnostic red dot. Cached cards remain readable during a transient network failure.

Temporary network, rate-limit and server failures retain the configured connection star,
including when no cards are cached. Only 401/404 failures or explicit Forget switch to
lightning. The star describes the saved connection, not proof of a successful recent sync
(BUG-125, v2.98.5). Existing expiry attention and offline banner stay separate.

### Automated coverage (v2.71.17)

`scripts/trello-test.mjs` uses mocked Trello responses to cover board/list selection and escaping, OAuth headers without token-bearing URLs, list/due/completion-grace filtering, synced order, checklist/tag/link/done rendering, cache and first-seen state, manual/background failures, post-Dropbox reconciliation, disconnect cleanup, popup failure, and module/precache wiring.

---

## Dropbox

### App Key

`DROPBOX_APP_KEY` is a constant in `index.html` (line 3035). Used to identify the app in the OAuth flow. If self-hosting, replace with your own from [dropbox.com/developers/apps](https://www.dropbox.com/developers/apps).

Token exchange happens via Netlify function (`/.netlify/functions/dropbox-token`). The function holds the App Secret. The client only ever sees the access token and refresh token.

### Auth Flow (OAuth PKCE)

```
dropboxAuth()
  → generates PKCE code_verifier + code_challenge
  → stores code_verifier in sessionStorage
  → redirects to dropbox.com/oauth2/authorize
      response_type=code
      code_challenge=...
      redirect_uri=today-here.netlify.app/
  → on return, URL has ?code=XXX
  → _checkDropboxOAuthReturn()
      sends code + code_verifier to /.netlify/functions/dropbox-token
      receives { access_token, refresh_token, expires_in }
      stores both in localStorage
      if local data is empty (fresh install): probes Dropbox for existing backup → calls dropboxRestore(false) if found
      if local data exists (reconnect): calls dropboxAutoSave() — sync ticker will merge (v2.18.16)
```

### Token Lifecycle

- Access token: expires in ~4 hours. Stored as `dropbox_token`.
- Refresh token: long-lived. Stored as `dropbox_refresh_token`.
- `_dropboxEnsureToken()` checks expiry before each API call. If expired, calls `/.netlify/functions/dropbox-refresh` with the refresh token. On success, updates `dropbox_token`. On failure, sets `dropbox_token_expired = '1'`.

### Connected State

Shows: `Saved Xm ago` (most recent of last backup write or sync read) | Save + Restore + Forget buttons.

**Save** → `dropboxBackup()`: serialises full app state to JSON, uploads to `/today-backup.json`.
**Restore** → `dropboxRestore()`: downloads the backup and **overwrites** local tasks, done ids and check/delete maps (manual restore is a full replace; only the background sync path, `fromSync`, union-merges via `mergeRemoteData()`). Local-only work not yet backed up is lost — see `Sync.md`.
**Forget** → `dropboxDisconnect()`: removes all `dropbox_*` keys from localStorage. Does NOT delete the remote backup file.

### ChatGPT row

In the AI Assistant section, under the providers; shown only while Dropbox is connected. Its switch: on shares the open list and accepts "add" notes, off removes the
list. The row says what it does, because it shares tasks outside TODAY. Contract: `Sync.md` § Assistant folder.

### Expired State

If `dropbox_token_expired = '1'`, shows "Session expired" in danger color with Reconnect button. `dropboxAuth()` flow repeats.

### Sync Behaviour

See `architecture/Sync.md` for the full sync loop. The panel shows last activity time from `last_successful_backup` and `last_sync_read` localStorage keys.

---

## Google Calendar — 10b foundation (v2.94.0)

Separate Connect / Reconnect / Retry / Forget row, using the existing connection tokens and spacing. This does not enable an agenda, meeting reminder or automatic recording. Granola is independent.

**Connected status (v2.94.1):** `Google Calendar` / `Connected`. The primary-calendar API detail and read-only permission are not repeated in the healthy status; consent and permissions remain read-only. Disconnected setup still explains `Read-only meeting context`; expired and unavailable states retain their actionable messages. Browser coverage pins the healthy row at mobile and desktop widths.

- `assets/calendar.js` is dynamically imported on Connect or after load when Calendar credentials exist; no additional eager startup script. The popup is opened inside the original click gesture before import or network awaits.
- Consent requests only `https://www.googleapis.com/auth/calendar.events.readonly`, with PKCE and random in-memory state. The callback checks origin, popup source and state. New consent must return its own refresh token; it never inherits another account's saved token. Verifier/state stay in memory; callback codes are relayed by the existing popup and are not stored or logged. Tokens travel in request bodies/headers, never event-read URLs. A separate `calendar-token` function uses a complete Calendar client pair if configured, otherwise the complete Gmail client pair; no Gmail token/scope changes. Missing scope is rejected.
- Tokens stay device-local under `calendar_access_token`, `calendar_refresh_token`, `calendar_token_expiry`, `calendar_token_expired`. Forget removes only these, clears transient context, stops polling and fences late token/read replies. No new Dropbox fields.
- Reads call Google's primary-calendar events endpoint directly with bearer headers, local-midnight bounds, `singleEvents=true`, minimal fields, 100 results/page and a five-page ceiling. An incomplete/failed snapshot is withheld. Token refresh and event reads are single-flight; 401 refreshes once, invalid_grant/unauthorized_client marks expired. Other failures show Retry, not a sign-in retry loop.
- Only regular timed, non-declined/non-cancelled/non-transparent events become transient `{start, end, joinUrl}` context. Video URLs must be HTTPS without embedded credentials. Titles, descriptions, event IDs and participant names are neither requested nor stored. Timed events are not yet classified as meetings.
- Five-minute foreground refresh with a minute lifecycle check; hide/offline clears events, wake/online refetches, stale/day-old context is inaccessible. Raw event timing/details are never sent to AI or added to appMemory/localStorage/backup. No event list is rendered. v2.96.0 exposes `timingSnapshot()` as a detached, on-device timing/provenance projection and `connections.calendarForNudge()` as access to the existing lazy reader. A qualified same-task derived relationship may support the ordinary daily writer; its final spoken line follows the existing private cache/memory/sync path. No new scope, Calendar history, title import or Gmail change. Contract: `AI.md` → Calendar → daily writer.
- The deployed `connect-src` policy allows only Google's `/calendar/v3/` path for the new Calendar reads. The phone-width browser contract serves the actual Netlify CSP and intercepts real requests (including CORS preflight), rather than replacing `fetch`; local header-free checks alone cannot verify this boundary.

**Cloud setup verified (2026-10-10):** The owner enabled Calendar API and saved only `calendar.events.readonly` in the existing Google project. Its Today OAuth client matches the deployed Gmail client; both dev/production HTTPS origins and root callback URLs are registered. No credentials, existing Gmail grants, audience or publishing settings changed. The owner still grants actual Calendar consent separately on each device. Google's Testing-mode refresh token expiry applies where the app is in Testing. Check Connect, day read, Reconnect, Forget, and unchanged Gmail access before the meeting-start UI slice; Cloud configuration is not live-account verification.

**Tests:** `calendar-test` uses synthetic Calendar/token responses to cover consent/PKCE, least-field GET, recurrence/pagination bounds, filtering/URL safety, DST/day freshness, hide/offline, single-flight, expiry and late Forget races. Real-account correctness and OAuth/PWA behavior remain manual verification.

**Foundation verification (2026-10-10):** 43-check gate passed without failures/flakes; Calendar, Connections/smoke/SW and five-run performance passed unchanged budgets and 38 eager scripts. Dev CI passed; v2.94.0 deployed to dev and production with public configuration, CSP and cache contracts checked. Real consent and account behavior remain separate verification.

---

## AI provider configuration

The Connections panel at `#configPanel` configures AI alongside Trello, Gmail, and Dropbox. AI
credentials feed contextual features such as inline task help, focus questions, nudges,
reflections, enrichment, and meeting extraction. The unreachable legacy sheet was removed in
v2.83.1; configuring a provider does not reveal a general chat surface.

### Provider Selection

Two providers: **Gemini** (Gemini 3.5 Flash-Lite, free) and **Claude** (paid; model in `architecture/AI.md` → Providers). User selects via toggle buttons (`setAIProvider('gemini'|'claude')`).

**UI state per provider:**

| Provider | Status line | Key link |
|---|---|---|
| Gemini | "Free tier — no credit card needed" | "Get free key →" → aistudio.google.com/apikey |
| Claude | "Paid API" | "Get key →" → platform.claude.com/login |

### Key Entry Flow

```
User selects provider → pastes API key into input
→ saveAIKey()
    validates key not empty
    shows "Testing…" in button
    makes test call to /.netlify/functions/ai-assist
    on success: stores key in localStorage('today_ai_key_' + provider)
               stores provider in localStorage('today_ai_provider')
               updates button label + panel state
    on fail: shows error message, clears input
```

**Key storage:**
- `today_ai_key_gemini` / `today_ai_key_claude` — one raw API key per provider. Sent only through the Netlify proxy, which forwards it to the selected provider's API (Google or Anthropic) and nowhere else. A legacy single `today_ai_key` is migrated to the current provider's slot on load.
- `today_ai_provider` — `'gemini'` or `'claude'`

### Connected State

Shows provider badge (Gemini/Claude) with key partially masked. Forget (`clearAIKey(provider)`) removes only that provider's key; if it was the selected provider, selection switches to the other provider when it has a key, otherwise `today_ai_provider` is removed.

Provider state also controls the focus-companion affordance and background/inline AI calls. It
does not reveal a standalone assistant panel.

### Your Name (meeting mode, v2.22.0 + v2.31.0 inline capture)

**Connections panel:** Below the AI key rows, a "Your first name…" input (`#meetingNameInput`, `saveMeetingName()` on change) persists the name between meetings. Used as the attribution anchor in the meeting-extract prompt ("which action items are the owner's").

**Inline capture (v2.31.0):** On the first mic tap ever (no name set), `#meetingNamePrompt` appears above the add bar — a focused name input that starts the meeting on submit, skips if empty, or dismisses on Escape. Captures identity at point of need rather than requiring Connections setup upfront.

**Storage:** `user_names` (JSON array of known first names, allows multiple) + `user_names_at` (ISO timestamp). LWW-merged via timestamp on Dropbox sync — a newer write from any device wins. In the Dropbox payload.

### Meeting Mode Privacy Stance (v2.22.0, deliberate)

- **Nothing persisted, except four numbers.** Audio chunks, extracted items, and the rolling context live only in the module-level `_mtg` variable and are nulled in `_meetingTeardown()`. Accepted items become ordinary manual tasks — indistinguishable from typed ones. **Deliberate exception (v2.37.4):** `appMemory.meetingAttribution` keeps four cumulative integer counters (items shown as mine and kept, items shown as others' and reclaimed) so attribution accuracy can be checked over time — no item text, no owner names, no transcript. This is the one meeting-related thing that survives `_meetingTeardown()`.
- **No transcript, ever.** `meeting-extract.js` instructs Gemini to transcribe internally and return only `{actionItems, updatedContext}`; the transcript is never in the HTTP response, never rendered, never stored.
- **Dream exception (v2.92.0; kept since v2.93.0 — DreamBank).** When a segment is someone recounting a dream, Gemini also returns `dream` (a faithful first-person retelling, max 150 words, not a verbatim transcript), and `lang` (no night is asked since v2.93.8 — the phone dates a dream by the day it was told). Since v2.93.0 the dream is **kept on purpose**: `assets/dreambank.js` writes it to a local queue (`today-dream-queue`) from the first chunk that carries it, sends it to `ai-assist` twice (the reading, and a JSON extraction of images/people/role), and uploads it as `/Dreams{env}/{day}_{id}.md` to the user's own Dropbox. After Dropbox acknowledges the final version the local copy keeps only `{id, night}`. The synced backup carries only `appMemory.dreams.index` — date, grounded images, role, people — never the retelling. Since v2.93.10, Memory → Dreams → manage → read downloads only that selected file on demand (including an older saved note); the raw body stays transient and is cleared when Memory closes, not added to backup or localStorage. The user can delete each dream there; delete removes the Dropbox file too. The meeting's action items, transcript, and rolling context remain ephemeral exactly as above; a dream is the only thing a capture keeps before the user accepts.
- **No voice ID, ever.** Attribution comes from `today_user_name` + conversational content + the user's review tap. Storing a voice fingerprint was explicitly rejected — it would be the most privacy-hostile artifact the feature could create.
- **Audio leaves the device only as in-flight chunks** to the user's own Netlify function → Gemini, using the user's own key. Same trust model as every other AI call in the app.

### Quick Voice Capture Privacy (v2.90.18)

- Shift+Space uses Web Speech only when the browser explicitly reports the active language as available on-device and the recognition instance has `processLocally = true`. The legacy browser-cloud default is never invoked.
- When local recognition is unavailable, one short, self-contained audio blob goes to the existing Netlify `/transcribe` function → Gemini using the user's configured Gemini key. The blob lives only through that request; it is neither chunked nor persisted. The returned transcript is committed as an ordinary manual task and is not stored separately.
- Before that fallback can send, a local in-memory activity meter rejects silence and room noise without a network request. A quick-capture-only no-speech instruction guards environments where Web Audio metering is unavailable. Its marker is converted to empty text; mobile Voice Note does not opt into this contract.
- Without either verified local recognition or a Gemini connection, no microphone opens. The pill explains that Gemini is needed.

---

## First-Run / Onboarding

There is no onboarding flow. The connections panel is the first-run experience. On the first open:

1. App renders with empty task list
2. Header shows ✦ icon (Connections) and ℹ icon (About)
3. Connections panel shows the two-card grid (both disconnected)
4. User can start adding tasks immediately — no connection required
5. Connections are additive: Dropbox for sync, Trello for card import, AI for companion

**Recommended sequence** (not enforced):
1. Add a few tasks to see the app
2. Connect Dropbox to keep data safe and sync across devices
3. Connect Trello if you use it
4. Connect AI if you want the companion

Nothing blocks task entry. The app is fully functional without any connection.

---

## localStorage Keys

Every connection key — what sets it, what clears it, and whether it syncs — is listed once in **`architecture/Data.md` → localStorage Keys → Integrations / AI / Meeting**. Tokens and AI keys are device-local and never enter the Dropbox backup; `trello_config` (with its `apiToken` stripped) and the meeting names do (see `Sync.md`).

## Gmail feedback lifecycle (v2.104.0 dev)

Gmail’s existing read-only connection/grant owns its local context and optional next-result feedback. No new OAuth scope/account query is added. Gmail Forget/reconnect clears its caches and both feedback subdomains. Normal access-token renewal preserves support; changing the refresh grant fences it. AI Forget removes only Gmail wording guidance, while full Memory clear removes Gmail wording and thread rejection and fences pending work. No prior emails/drafts or feedback metadata enter backup. Details: AI.md → Gmail next-result feedback.
