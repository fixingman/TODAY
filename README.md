# ✦ TODAY

A daily task app built around one question: *what actually matters today?*

Most task apps have the same bug: they remember everything, and opening them feels like being told off. TODAY is a list that ends. One day, one screen. In the evening it asks — once, gently — what didn't happen: keep it, park it, or let it go. Tomorrow starts clean. The empty state is the reward, not the failure.

**[today-here.netlify.app](https://today-here.netlify.app)**

<p align="center">
  <a href="https://today-here.netlify.app/docs/media/today-promo.mp4"><img src="docs/media/today-story.gif" width="800" alt="TODAY in four beats: most task apps keep score, this one ends; a day's list checked off; letting go of what didn't happen; the empty list as the reward"></a>
  <br>
  <sub><a href="https://today-here.netlify.app/docs/media/today-promo.mp4">Watch the 32-second promo, with sound</a></sub>
</p>

---

## What it does

▶︎ **[How a day works](https://today-here.netlify.app/docs/media/today-onboarding.mp4)** — a 79-second walkthrough, from the morning poem to a clean tomorrow.

**The day**
- Add tasks for today, check them off, drag to reorder — desktop and mobile
- **Evening triage** — review what didn't happen: keep, move to soon, or let go; the review appears once in the evening when unfinished work remains
- **Zones** — SOON holds deferred tasks, PAST holds the finished and the let-go. Parked tasks quietly age away if you never reach for them; anything you bring back from PAST is treated as important *because you rescued it*
- **Morning nudge** — one AI line about what carried over, quoting your tasks verbatim. Read it, dismiss it, done
- **Focus mode** — tap any task for a 25-minute timer with Picture-in-Picture; sessions count toward the task
- **Habits** — daily checks with a 21-day strip and a strength score. Streaks are acknowledgment, never pressure

**The companion (optional AI — Gemini free tier or Claude)**
- **Inline task help** — after a task is added, a quiet helper can suggest a useful next action; outcomes feed back into which kinds of help are offered
- **About digest** — the day's line, a weekly reflection on Sundays, and a "Noticed" block that surfaces what TODAY has learned (peak hour, streak proximity, recurring themes) — only when something changes, never as filler
- **Meeting mode** — record an in-room meeting (desktop or iPhone), get action items extracted in the meeting's own language, with your items pre-selected
- **Dreams** — tell the mic a dream, whenever it comes back to you: you get a short reading, and the dream is kept as a dated file in your own Dropbox (see [DreamBank files](#dreambank-files))
- **Morning snapshots** — off unless you switch it on in Memory: keeps your list and the morning note for 30 days, on that device and in your own Dropbox under `/Morning Snapshots/`, to test future notes against real days
- **Exploration and Memory** — return to a question and talk it through with relevant TODAY context. Open the living note, inspect sources and correct tentative readings in focused views; earlier notes and small experiments are optional. One living Markdown document stays in your Dropbox; [how it works](docs/exploration-integration.md)
- The AI observes, it never coaches: "usually", never "should"

**The frame**
- **Daily poem** — 157 reviewed, human-written, worldwide-public-domain selections rotating by day and season; greets you on the day's first open
- **72 seasons and 24 solar terms** — a picture, a poem and a short note for each of Japan's 72 micro-seasons, about every five days; the 24 Chinese solar terms get a day of their own ([picture sources](docs/season-pictures.md))
- Pull in cards from a Trello board (read-only) so work tasks aren't re-typed
- **Gmail enrichment** — person-based and topic-based follow-ups find the matching thread; focus mode surfaces the snippet and offers a draft reply
- Idle companions — small creatures that wander the screen when you step away
- Sync across devices via **your own Dropbox** — no account, no server-side data
- Installs as a desktop or mobile app (PWA), works offline after first load

---

## What it deliberately doesn't do

- No due dates — urgency lives in your head, not the app
- No priorities, projects, or labels — a flat list forces honest reckoning
- No history to audit — PAST fades out on its own schedule
- No notifications by default — you come to it, it doesn't chase you
- No gamification — no points, no guilt mechanics
- No cloud account — your data stays in your browser and your Dropbox

---

## Stack

No framework, no build step, no bundler. Vanilla JS + CSS.

- `index.html` — the HTML/CSS shell and startup composition; ordered classic-script modules in `/assets/` own component behavior
- `sw.js` — service worker: offline support, background updates
- `manifest.json` — PWA installation
- Seven Netlify Functions cover Dropbox/Gmail OAuth, AI, meeting/voice extraction, and task enrichment; one Edge Function injects poem sharing metadata
- Fonts self-hosted (Syne + DM Mono)
- `scripts/` — development tools, non-live regression suites and design checks; [the CI policy](scripts/ci-policy.mjs) defines the test inventory used locally and in GitHub Actions

---

## Install as an app

TODAY is a PWA — it installs directly from the browser, no App Store or developer licence needed.

**macOS:** open in Safari → File → Add to Dock (Safari 17+ / macOS Sonoma+), or open in Chrome/Brave/Edge and click the install icon (⊕) in the address bar.

**iOS:** open in Safari → Share → Add to Home Screen.

**Android:** open in Chrome → menu → Add to Home Screen.

---

## Deploy your own

### 1. Fork and connect to Netlify

Fork this repo, then create a new Netlify site from it.

```
Build command:   use the command in netlify.toml
Publish dir:     .
Functions dir:   netlify/functions
```

Netlify’s configured command prepares a deployment-specific script policy from its public `URL`, `DEPLOY_PRIME_URL` and `DEPLOY_URL` values. External page scripts are limited to those origins’ `/assets/` paths, blocking the current injected hosting badge script. Local static development remains unchanged; there is no application bundle step. Custom deployment aliases must be represented by those deployment URLs.

### 2. Set up a Dropbox app

Dropbox sync is optional but recommended for multi-device use.

1. Go to [dropbox.com/developers/apps](https://www.dropbox.com/developers/apps)
2. Create a new app — **Scoped access**, **Full Dropbox** or **App folder**
3. Under **OAuth 2**, set the redirect URI to your Netlify URL: `https://your-site.netlify.app/`
4. Note your **App key** and **App secret**

In Netlify → Site settings → Environment variables, add:

```
DROPBOX_APP_KEY       = your app key
DROPBOX_CLIENT_SECRET = your app secret
```

Redeploy after adding the env vars.

When you open the app, go to **✧ Connections** in the top bar and enter your App key to connect Dropbox.

### 3. Connect Trello (optional)

Trello pulls in cards from a board and list of your choice. Read-only.

1. Get your Trello API key at [trello.com/power-ups/admin](https://trello.com/power-ups/admin)
2. Open `index.html` and replace the `TRELLO_API_KEY` constant with your own key
3. In the app, open **✧ Connections** and follow the Trello connect flow

### 4. Connect Gmail (optional)

Gmail enrichment finds email threads that match your tasks and surfaces them in focus mode.

1. Go to [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials
2. Enable the **Gmail API** for your project
3. Create an OAuth 2.0 Client ID — type **Web application**
4. Add your Netlify URL as an Authorized redirect URI: `https://your-site.netlify.app/`
5. Add your Netlify URL (no trailing slash) as an Authorized JavaScript origin

In Netlify → Site settings → Environment variables, add:

```
GMAIL_CLIENT_ID     = your OAuth client ID
GMAIL_CLIENT_SECRET = your OAuth client secret
```

Redeploy, then open **✧ Connections** in the app and click Connect under Gmail.

### 5. Enable the AI companion (optional)

1. Get an API key:
   - **Gemini (free tier):** [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
   - **Claude:** [console.anthropic.com/keys](https://console.anthropic.com/keys) (paid)
2. In the app, open **✧ Connections** → AI Assistant
3. Select your provider, paste your key, and click Connect

Your key is stored locally in your browser and sent only through your own Netlify function — never to any third party. Meeting mode and voice notes need a Gemini key (audio transcription).

---

## How the sync works

Each device stores state in `localStorage`. Dropbox holds a single JSON backup file (`/today-backup.json`). On startup and every 7 seconds the app does a cheap metadata check — a full sync only happens if the file actually changed.

Concurrent edits are handled with union merge: tasks and habits added on two devices offline both survive. Deletes, check/uncheck operations, and zone moves carry timestamps so the most recent intent wins; purged tasks leave tombstones so stale devices can't resurrect them. Backup schema version `5.5`. Exploration uses its own revision-protected Markdown file outside this task backup.

### DreamBank files

A dream told to the mic is written to `/Dreams/` in your Dropbox (dev deploys use `/Dreams-<host>/`), one Markdown file per dream, named `YYYY-MM-DD_<id>.md` after the **day you told it** (files from before v2.93.8 may carry the night it happened, or `undated_`). The format is plain enough for Obsidian or any editor:

```
---
id: "dream_mg3k2x9a1b"
night: "2026-09-29"            # the day it was told
recorded_at: "2026-09-29T05:12:00.000Z"
lang: "tr"
images: ["büyükannemin mutfağı", "su olan zemin"]
people: ["büyükannem"]
role: "suyun üstünde yürüyor"
---

## Retelling
<Gemini's first-person retelling — faithful, not a verbatim transcript>

## Reading
<the short reading>
```

Files written before v2.93.8 may also end with a `## My thought` section.

TODAY itself keeps only a small synced summary per dream (date, images, role, people — never the retelling). Under Memory → Kept apart → Dreams → manage, **read** fetches a saved dream from Dropbox when you ask for it; any older `My thought` note is read-only. That on-demand copy is not added to TODAY's backup or kept after Memory closes. You can also delete a dream there. "Clear all memory" clears the summaries; it never deletes your dream files.

---

## Development

No build step. Open `index.html` in a browser — or better, deploy a preview branch to Netlify since absolute paths (`/fonts/`, `/.netlify/functions/`) don't resolve from `file:///`.

Start with [Rules](memory/Rules.md) and the task-specific file guide. Work in your own workspace or worktree; [Housekeeping](memory/Housekeeping.md) describes setup, verification and publication.

Development tooling requires Node.js 22.12 or newer. Use the Node version pinned in [the test workflow](.github/workflows/test.yml) for reproducible checks. The workspace launcher selects that already-installed version without changing global settings.

Prepare dependencies and run a quick check:

```sh
bash scripts/dev.sh setup
bash scripts/dev.sh fresh
```

Fresh checks reuse the cached, lockfile-matched test browser. If it has not been installed, run `node scripts/install-ci-browser.mjs` with the pinned Node version once. CI installs the same browser; direct browser-suite runs default to the installed Google Chrome on macOS unless `CHROME_PATH` is set.

Run an affected suite with its invariants in an isolated snapshot:

```sh
bash scripts/dev.sh fresh --suites reflection-episode-test
```

Use `npm run test:plan --prefix scripts` to inspect wider affected coverage. `npm test --prefix scripts` runs the full non-live inventory and fails on retries/flakes; use the scope appropriate to the change. [The CI contract](docs/ci-release-evidence.md) owns hosted evidence and master-release requirements.

For publication, add a [change note](memory/changes/README.md), commit the work when authorized, then use `release:cut` and `release:publish` using the shared [publication procedure](memory/Housekeeping.md#publish-according-to-the-request). The cut generates release metadata and changelog entries; application changes receive a version bump, while documentation and developer-tool changes keep the app version. Publish to `dev`; master publication requires explicit authorization.

### Reflection experiment

The [commitment-episode experiment](docs/reflection-episode-experiment.md) is a local developer tool for investigating whether returning to and resolving tasks supports useful feeling reflections. It reads an existing backup outside the repository and reports aggregate evidence and limitations. It makes no AI calls and changes no app state. The guide documents the command, screening rules and review requirements; passing its checks does not establish a useful insight. Keep personal backups and results outside source control.

---

## Licence

MIT
