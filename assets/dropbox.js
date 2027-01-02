// TODAY — Dropbox auth, backup/restore, live sync cluster, and state helpers.
// Inert until index.html calls window._startDropbox() before init().
// _appReady stays as an inline global — assets/splash.js writes it as a bare identifier.
(function() {
  'use strict';
  let started = false;
  window._startDropbox = function() {
    if (started) return;
    started = true;
    // One file per environment — dev and prod never share data
    const _env         = window.location.hostname === 'today-here.netlify.app' ? '' : '-' + window.location.hostname.split('--')[0];
    const DROPBOX_FILE = `/today-backup${_env}.json`;

    let dropboxSaveTimer  = null;
    // Persisted to localStorage so offline mutations survive page reload
    // Updated on every local mutation — not just successful Dropbox writes
    const _getLastLocalChange  = () => localStorage.getItem('last_local_change') || null;
    const _setLastLocalChange  = ()  => localStorage.setItem('last_local_change', new Date().toISOString());

    // Deleted IDs: {id, at} — explicit delete tracking for union merge
    const _getTrelloFocus = () => safeJSON('today_trello_focus', {});
    const _setTrelloFocus = (map) => {
      localStorage.setItem('today_trello_focus', JSON.stringify(map));
      localStorage.setItem('today_trello_focus_date', _getAppDay());
    };
    // Lifetime session totals per Trello card — persists across days, never date-wiped.
    // The daily focus map (_getTrelloFocus) handles the activity/un-dim signal (BUG-043/064);
    // this total map is the display count and AI context source.
    const _getTrelloFocusTotal = () => safeJSON('today_trello_focus_total', {});
    const _setTrelloFocusTotal = (map) => localStorage.setItem('today_trello_focus_total', JSON.stringify(map));

    // Trello first-seen: {trello_<id>: firstSeenMs}. Age basis so a card ages from when it entered
    // YOUR list, not its Trello creation date (BUG-049). Persists across days (NOT daily-reset like
    // focus) and syncs via MIN-merge (earliest sighting wins). Fallback "now" = treat unseen as fresh.
    const _getTrelloFirstSeen = () => safeJSON('today_trello_firstseen', {});
    const _setTrelloFirstSeen = (map) => localStorage.setItem('today_trello_firstseen', JSON.stringify(map));
    // Trello last-active {trello_<id>: ms}: focus activity un-ages a card (BUG-064). MAX-merged,
    // kept apart from MIN-merged first-seen so activity isn't reverted.
    const _getTrelloLastActive = () => safeJSON('today_trello_lastactive', {});
    const _setTrelloLastActive = (map) => localStorage.setItem('today_trello_lastactive', JSON.stringify(map));
    const _markTrelloActive = (id) => {
      const m = _getTrelloLastActive();
      m[id] = Date.now();
      _setTrelloLastActive(m);
    };

    // Age basis mirrors the manual path (`task.lastActive || created`): activity first,
    // else when the card entered your list, else treat as fresh.
    const _trelloAgeBasis = (id) =>
      _getTrelloLastActive()[id] || _getTrelloFirstSeen()[id] || Date.now();

    const _getDeletedIds = () => safeJSON('today_deleted_ids', []);
    const _addDeletedId  = (id) => {
      // Safety: Don't mark as deleted if task exists in SOON or PAST zones
      if (soonTasks.some(t => t.id === id) || pastTasks.some(t => t.id === id)) {
        console.warn('[TODAY] Blocked deletion of task in zone:', id);
        return;
      }
      const existing = _getDeletedIds().filter(d => d.id !== id);
      existing.push({ id, at: new Date().toISOString() });
      localStorage.setItem('today_deleted_ids', JSON.stringify(existing));
    };

    // Clean up deleted_ids that incorrectly contain zone task IDs
    const _cleanupDeletedIds = () => {
      const zoneIds = new Set([
        ...soonTasks.map(t => t.id),
        ...pastTasks.map(t => t.id)
      ]);
      const deleted = _getDeletedIds();
      // 180-day TTL — long enough that any realistically-offline device syncs first
      // (BUG-054: the old 30-day TTL let stale devices resurrect deleted tasks).
      // Entries ride every backup payload, so they can't persist forever.
      const cutoff = Date.now() - (180 * 24 * 60 * 60 * 1000);

      // Remove entries that: (1) match zone tasks, OR (2) are older than 180 days
      let cleaned = deleted.filter(d => {
        if (zoneIds.has(d.id)) return false; // in a zone — shouldn't be in deleted
        if (d.at && new Date(d.at).getTime() < cutoff) return false; // too old
        return true;
      });

      // Backstop against pathological growth: keep only the newest 2000 tombstones
      if (cleaned.length > 2000) {
        cleaned = cleaned.sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, 2000);
      }

      if (cleaned.length !== deleted.length) {
        console.log('[TODAY] Cleaned', deleted.length - cleaned.length, 'stale deleted_ids');
        localStorage.setItem('today_deleted_ids', JSON.stringify(cleaned));
      }
    };

    // Purge habit_events older than 30 days — called from applyNewDayCleanup
    function _cleanupHabitEvents() {
      const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      let changed = false;
      Object.keys(habitEvents).forEach(key => {
        if (habitEvents[key].at < cutoff) { delete habitEvents[key]; changed = true; }
      });
      if (changed) localStorage.setItem('today_habit_events', JSON.stringify(habitEvents));
    }

    // Unchecked IDs: {id, at} — explicit uncheck tracking
    const _getUncheckedIds = () => safeJSON('today_unchecked_ids', []);
    const _addUncheckedId  = (id) => {
      const existing = _getUncheckedIds().filter(u => u.id !== id);
      existing.push({ id, at: new Date().toISOString() });
      localStorage.setItem('today_unchecked_ids', JSON.stringify(existing));
    };
    const _removeUncheckedId = (id) => {
      localStorage.setItem('today_unchecked_ids', JSON.stringify(_getUncheckedIds().filter(u => u.id !== id)));
    };

    // Checked IDs: {id, at} — check timestamps so uncheck can be compared
    const _getCheckedIds = () => safeJSON('today_checked_ids', []);
    const _addCheckedId  = (id, at = new Date().toISOString()) => {
      const existing = _getCheckedIds().filter(c => c.id !== id);
      existing.push({ id, at });
      localStorage.setItem('today_checked_ids', JSON.stringify(existing));
    };
    const _removeCheckedId = (id) => {
      localStorage.setItem('today_checked_ids', JSON.stringify(_getCheckedIds().filter(c => c.id !== id)));
    };

    // Done-today count, derived from today_checked_ids (one winning check per task,
    // timestamp-merged), so cross-device check/uncheck can't inflate it. Retired the old counter
    // v2.18.21.
    const _doneTodayCount = (dayISO) => {
      const day = dayISO || _localISO();
      const unchecked = new Map(_getUncheckedIds().map(u => [u.id, u.at]));
      return _getCheckedIds().filter(c => {
        if (!c.at || _localISO(new Date(c.at)) !== day) return false;
        const uAt = unchecked.get(c.id); // map value IS the uncheck timestamp string
        return !uAt || c.at > uAt; // check is the most-recent op (ISO strings compare correctly)
      }).length;
    };

    // UI helpers
    function getDropboxAppKey() {
      if (DROPBOX_APP_KEY) return DROPBOX_APP_KEY;
      const saved = localStorage.getItem('dropbox_app_key') || '';
      const input = document.getElementById('dropboxAppKey');
      return (input && input.value.trim()) || saved;
    }

    function dropboxShowMsg(msg, type) {
      showStatus(msg, type);
    }

    // PKCE helpers
    function _generateVerifier() {
      const arr = new Uint8Array(48);
      crypto.getRandomValues(arr);
      return btoa(String.fromCharCode(...arr)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
    }
    async function _generateChallenge(verifier) {
      const data   = new TextEncoder().encode(verifier);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
    }

    async function dropboxAuth() {
      const appKey = (getDropboxAppKey() || '').trim();
      if (!appKey) { dropboxShowMsg('Enter your App Key first.', 'error'); return; }

      // Open popup synchronously first — iOS Safari blocks window.open after any await
      const popup = window.open('about:blank', 'dropbox_auth', 'width=600,height=700,left=200,top=100');

      const verifier    = _generateVerifier();
      const challenge   = await _generateChallenge(verifier);
      const redirectUri = window.location.origin + '/';
      const _stateArr   = new Uint8Array(16);
      crypto.getRandomValues(_stateArr);
      const state       = Array.from(_stateArr, b => b.toString(16).padStart(2, '0')).join('');

      sessionStorage.setItem('dbx_verifier',     verifier);
      sessionStorage.setItem('dbx_redirect_uri', redirectUri);
      sessionStorage.setItem('dbx_state',        state);

      const authUrl = 'https://www.dropbox.com/oauth2/authorize'
        + '?client_id='            + encodeURIComponent(appKey)
        + '&response_type=code'
        + '&token_access_type=offline'
        + '&code_challenge='       + encodeURIComponent(challenge)
        + '&code_challenge_method=S256'
        + '&redirect_uri='         + encodeURIComponent(redirectUri)
        + '&state='                + encodeURIComponent(state);

      // Now redirect the already-open popup to the auth URL
      if (popup) { popup.location.href = authUrl; }
      else { dropboxShowMsg('Popup blocked — please allow popups for this site.', 'error'); return; }

      const poll = setInterval(async function() {
        try {
          if (!popup || popup.closed) { clearInterval(poll); return; }
          const search = popup.location.search || '';
          if (search.includes('code=')) {
            clearInterval(poll);
            const params      = new URLSearchParams(search);
            const code        = params.get('code');
            const returnState = params.get('state');
            const err         = params.get('error_description') || params.get('error');
            popup.close();
            if (err)   { dropboxShowMsg('Dropbox error: ' + err, 'error'); return; }
            if (!code) { dropboxShowMsg('No code received — check App Key and redirect URI.', 'error'); return; }
            if (returnState !== sessionStorage.getItem('dbx_state')) {
              dropboxShowMsg('State mismatch — possible CSRF. Try again.', 'error'); return;
            }
            await _dropboxExchangeCode(code);
          } else if (search.includes('error=')) {
            clearInterval(poll);
            popup.close();
            const params = new URLSearchParams(search);
            dropboxShowMsg('Dropbox error: ' + (params.get('error_description') || params.get('error') || 'Unknown'), 'error');
          }
        } catch(e) { /* cross-origin — still on dropbox.com, keep polling */ }
      }, 500);
    }

    async function _dropboxExchangeCode(code) {
      const verifier    = sessionStorage.getItem('dbx_verifier');
      const redirectUri = sessionStorage.getItem('dbx_redirect_uri');
      sessionStorage.removeItem('dbx_verifier');
      sessionStorage.removeItem('dbx_redirect_uri');
      sessionStorage.removeItem('dbx_state');

      dropboxShowMsg('Connecting…', 'success');
      try {
        const res  = await fetch('/.netlify/functions/dropbox-token', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ code, code_verifier: verifier, redirect_uri: redirectUri }),
        });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch(e) {
          dropboxShowMsg('Connection failed: ' + (text || res.status), 'error'); return;
        }
        if (!res.ok) { dropboxShowMsg('Connection failed: ' + (data.error || res.status), 'error'); return; }

        localStorage.setItem('dropbox_token',         data.access_token);
        localStorage.setItem('dropbox_refresh_token', data.refresh_token);
        localStorage.setItem('dropbox_token_expiry',  String(Date.now() + (data.expires_in - 60) * 1000));
        localStorage.removeItem('dropbox_token_expired');
        _setLastLocalChange();
        Today.use('connections').renderConnections();
        showStatus('Dropbox connected', 'success');
        // Fresh install: no local data — try to restore from existing Dropbox backup first.
        // Reconnect with local data: save current state (sync ticker will merge differences).
        const _hasLocalData = manualTasks.length > 0 || habitsList.length > 0 || soonTasks.length > 0 || pastTasks.length > 0;
        if (_hasLocalData) {
          dropboxAutoSave();
        } else {
          try {
            const _probe = await fetch('https://api.dropboxapi.com/2/files/get_metadata', {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${localStorage.getItem('dropbox_token')}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ path: DROPBOX_FILE }),
            });
            if (_probe.ok) {
              await dropboxRestore(false);
            } else {
              dropboxAutoSave();
            }
          } catch(_e) {
            dropboxAutoSave();
          }
        }
      } catch(e) {
        showStatus('Connection failed: ' + (e.message || 'unknown'), 'error');
      }
    }

    // Silently refreshes access token if expired — called before every API request
    async function _dropboxEnsureToken() {
      const expiry       = parseInt(localStorage.getItem('dropbox_token_expiry') || '0');
      const refreshToken = localStorage.getItem('dropbox_refresh_token');
      if (!refreshToken) return; // legacy token — no refresh possible
      if (Date.now() < expiry)  return; // still valid

      // Retry once on failure — Netlify cold starts can cause first fetch to timeout (BUG-003)
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch('/.netlify/functions/dropbox-refresh', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ refresh_token: refreshToken }),
          });
          // Netlify's platform can return a plain-text error page; read text first so a non-JSON
          // body takes the retry path with a readable error.
          const raw = await res.text();
          let data;
          try { data = JSON.parse(raw); }
          catch (e) { throw new Error(`HTTP ${res.status} — ${raw.slice(0, 60) || res.statusText || 'non-JSON response'}`); }
          if (!res.ok) {
            // Clean rejection from Dropbox itself (e.g. revoked/invalid refresh token) —
            // retrying won't fix an auth failure, mark expired immediately, no retry.
            localStorage.setItem('dropbox_token_expired', '1');
            Today.use('connections').renderConnections();
            return;
          }
          localStorage.setItem('dropbox_token',        data.access_token);
          localStorage.setItem('dropbox_token_expiry', String(Date.now() + (data.expires_in - 60) * 1000));
          localStorage.removeItem('dropbox_token_expired');
          Today.use('connections').renderConnections();
          return; // success — exit loop
        } catch(e) {
          _logSyncError('Dropbox', 'Token refresh attempt ' + (attempt + 1) + ': ' + e.message);
          if (attempt === 0) await new Promise(r => setTimeout(r, 2000)); // wait 2s before retry
        }
      }
      // Both attempts failed (transient/non-JSON failures only — a clean auth rejection
      // above already returned) — mark expired so Connections reflects reality instead
      // of silently retrying sync against a token that's actually dead.
      localStorage.setItem('dropbox_token_expired', '1');
      Today.use('connections').renderConnections();
    }

    // Auto-save (debounced, called after every user action that changes state)
    let _pendingBackup  = false; // Track if there's an unsaved change
    let _backupAttempt  = 0;     // Retry counter for exponential backoff

    function _scheduleBackup(delay) {
      clearTimeout(dropboxSaveTimer);
      dropboxSaveTimer = setTimeout(async () => {
        const token = localStorage.getItem('dropbox_token');
        if (!token) return; // token revoked — give up silently, ticker will re-auth on next change
        const success = await dropboxBackup(true);
        if (success) {
          _pendingBackup = false;
          _backupAttempt = 0;
        } else {
          // Backup failed — retry with exponential backoff so _pendingBackup
          // doesn't stay true forever and block sync pulls indefinitely.
          // Delays: 2s, 5s, 15s, 30s, 30s, 30s... (cap at 30s, retry forever)
          _backupAttempt++;
          const delays = [2000, 5000, 15000, 30000];
          const nextDelay = delays[Math.min(_backupAttempt - 1, delays.length - 1)];
          _scheduleBackup(nextDelay);
        }
      }, delay);
    }

    function dropboxAutoSave(delay) {
      const token = localStorage.getItem('dropbox_token');
      if (!token) return;
      _pendingBackup = true;
      _backupAttempt = 0; // Reset — new user change, start fresh
      const wait = Number.isFinite(delay) ? Math.max(0, delay) : 800;
      _scheduleBackup(wait);
    }

    // Retry pending backup when tab becomes visible
    let _lastWakeTime = 0; // debounce guard for _onWake double-fire (visibilitychange + window.focus)

    // _onWake — unified wake sequence
    // Called by the Dropbox sync module's visibilitychange handler (which has the
    // right closure variables for sync). Handles repaint, focus cleanup, and triage.
    // Do NOT add a second visibilitychange listener here — let the sync module call this.
    window._onWake = function() {
      if (!_appReady) return; // Skip during initial page load — window.focus fires on PWA open
      // Debounce: visibilitychange and window.focus both fire on desktop PWA restore within ~50ms
      // of each other. Without this, _onWake runs twice — doubling all repaint passes and timers.
      // 200ms covers the same-event-cluster case; a genuine rapid wake-sleep-wake still passes
      // through after >200ms. (discovered during _onWake redundancy audit)
      const _now = Date.now();
      if (_now - _lastWakeTime < 200) return;
      _lastWakeTime = _now;
      // Force repaint after PWA sleep/wake: now, next rAF, +500ms (BUG-004). Loops are WAAPI so
      // toggles are safe (BUG-028); only .config-panel's one-shot slide-up is suppressed (BUG-023).
      function _forceRepaint() {
        if (window._focusJustExited) return; // focus just exited — scroll is settling, don't cement it
        if (document.visibilityState === 'hidden') return; // re-slept before this pass fired
        const appEl = document.getElementById('main-app');
        if (!appEl) return;
        // Save scroll positions of all scrollable children before display:none
        // which resets scroll to 0. Restore after display:''.
        const scrollEls = appEl.querySelectorAll('[id$="List"], #main-app');
        const scrollPositions = Array.from(scrollEls).map(el => ({ el, top: el.scrollTop }));
        const appScroll = window.scrollY;
        appEl.style.display = 'none';
        void appEl.offsetHeight;
        appEl.style.display = '';
        appEl.querySelectorAll('.config-panel.open').forEach(el => { el.style.animation = 'none'; });
        scrollPositions.forEach(({ el, top }) => { el.scrollTop = top; });
        window.scrollTo(0, appScroll);
      }
      // Re-anchor focused task and correct its viewport position after repaint.
      // BUG-071: blank screen also occurs when PWA returns from background (not only after
      // long sleep). Re-anchoring ensures .focused re-attaches after sync re-renders the DOM.
      // Viewport correction handles body.position:fixed scroll drift on wake.
      function _wakeFocusCheck() {
        if (!window._focusUIActive) return;
        if (typeof window._focusReanchor === 'function') window._focusReanchor();
        const focused = document.querySelector('#main-app .task.focused');
        if (!focused) return;
        const rect = focused.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.top >= -8 && rect.bottom <= vh + 8) return; // already in view
        // During focus mode body is position:fixed — adjust body.top to re-center the task.
        const savedScrollY = parseInt(document.body.dataset.scrollY || '0');
        const drift = rect.top - (vh / 2 - focused.offsetHeight / 2);
        const newScrollY = Math.max(0, savedScrollY + drift);
        document.body.style.top = `-${newScrollY}px`;
        document.body.dataset.scrollY = String(newScrollY);
      }
      _forceRepaint(); _wakeFocusCheck();
      requestAnimationFrame(() => {
        _forceRepaint(); _wakeFocusCheck();
        requestAnimationFrame(() => { _forceRepaint(); _wakeFocusCheck(); });
      });
      // Extra passes for slow GPU wakeup after long sleep (BUG-004/056/071).
      // Mac GPU re-init can take >5s after hours of sleep; extended to 12s.
      // Also covers PWA-backgrounded returns where GPU compositor layers go stale.
      [500, 1500, 3000, 5000, 8000, 12000].forEach(ms =>
        setTimeout(() => { _forceRepaint(); _wakeFocusCheck(); }, ms)
      );

      // Clear single-play animation classes that may be mid-flight at sleep time.
      // Removing the class cancels cleanly; the animation will re-play on next trigger.
      const _wakeEl = document.getElementById('main-app');
      if (_wakeEl) {
        _wakeEl.querySelectorAll('.just-checked').forEach(el => el.classList.remove('just-checked'));
        _wakeEl.querySelectorAll('.milestone-pulse').forEach(el => el.classList.remove('milestone-pulse'));
        _wakeEl.querySelectorAll('.dot-ripple').forEach(el => el.classList.remove('dot-ripple'));
        const _emptyFading = _wakeEl.querySelector('#manualEmpty.fading-in');
        if (_emptyFading) _emptyFading.classList.remove('fading-in');
      }

      // Clear stale .focusing now, at 350ms (re-render gap before _focusReanchor, BUG-004) and at
      // 1000ms (late sync renders).
      function _clearStaleFocusing() {
        // If focus mode is still active, _focusReanchor may not have re-attached .focused yet
        // (sync can trigger renderManual between our checks). Don't remove .focusing prematurely.
        if (window._focusUIActive) return;
        const appEl = document.getElementById('main-app');
        if (appEl && appEl.classList.contains('focusing') && !appEl.querySelector('.focused')) {
          appEl.classList.remove('focusing');
          console.log('[TODAY] Cleared stale .focusing class on wake');
        }
      }
      _clearStaleFocusing();
      setTimeout(_clearStaleFocusing, 350);
      setTimeout(_clearStaleFocusing, 1000);

      // Check morning nudge — only called in init() normally, so returning users
      // after overnight don't see it without this. Nudge has its own hour < 12 guard.
      if (typeof checkDayNudge === 'function') checkDayNudge();

      // Cold-start memory abstraction — once per day if triage hasn't already triggered it.
      if (typeof _localISO === 'function' && appMemory?.memory?._lastAbstractDate !== _localISO()) {
        Today.use('memory').abstract();
      }

      // Triage silent window — prevents ticker showing bar before sync settles. (BUG-001)
      Today.use('triage').setBarSilent(true);
      setTimeout(() => {
        Today.use('triage').setBarSilent(false);
        triageDismissedToday = localStorage.getItem('triage_dismissed') === _getAppDay();
        Today.use('triage').checkTriageBar();
      }, 3000);

      // Retry pending backup — route through _scheduleBackup to share timer. (BUG-002)
      if (_pendingBackup) {
        const token = localStorage.getItem('dropbox_token');
        if (token) _scheduleBackup(1000);
      }

      // Re-apply offline state — navigator.onLine may have changed while sleeping.
      Today.use('connections')._applyOfflinePanel();
    };

    // PWA standalone may not always fire visibilitychange on window restore —
    // window focus is a reliable fallback for forced repaint (BUG-004) and sync (BUG-002)
    window.addEventListener('focus', () => {
      // PWA may not always fire visibilitychange on window restore — this is a fallback.
      // Trigger sync if available
      if (window._dbxResetRev) window._dbxResetRev();
      if (window._setWakeSyncSilent) window._setWakeSyncSilent(true);
      if (window._dbxSyncNow) window._dbxSyncNow();
      setTimeout(() => { if (window._setWakeSyncSilent) window._setWakeSyncSilent(false); }, 3000);
      // Unified wake handler — repaint, focus cleanup, triage, pending backup
      if (window._onWake) window._onWake();
    });

    // Per-day dismissable surfaces (sync registry)
    // Per-day dismissable surfaces: one row drives both the backup field and the merge
    // (BUG-051/053). Payload carries '1' plus the source local day so yesterday's dismissal can't
    // hide today's line. Triage dismissal is a separate model. Sync.md → Dismiss sync.
    const _DISMISS_SYNC = [
      { field: 'day_nudge_dismissed', prefix: 'day_nudge_dismissed_', el: 'dayNudge' }, // v2.19.0 unified nudge
      // The pre-2.19.0 aliases (trello_/morning_nudge_dismissed) were removed 2026-11-29:
      // every device is on v3; old backups that still carry them are ignored.
      { field: 'sunday_nudge_seen', prefix: 'sunday_nudge_seen_', el: '' },                 // BUG-073 Fix 8
    ];

    // Build the AI-surfaces fragment of the Dropbox backup payload. Driven by
    // _AI_SURFACES so adding a new synced surface here requires only one registry
    // entry — the payload field appears automatically.
    function _aiSyncPayload() {
      const today = _localISO();
      const out = {};
      for (const s of _AI_SURFACES) {
        if (!s.syncField) continue;
        out[s.syncField] = _aiSurfaceGet(s.key);
        if (s.syncDateField) out[s.syncDateField] = today;
      }
      return out;
    }

    // File I/O
    // One upload primitive for the backup and DreamBank files (v2.93.0). Plain I/O:
    // backup-only effects (last_successful_backup, rev baseline, session-expired UI)
    // stay in dropboxBackup, so a dream upload never looks like a backup.
    function _dbxPut(token, path, body) {
      return fetch('https://content.dropboxapi.com/2/files/upload', {
        method: 'POST',
        headers: {
          'Authorization':    `Bearer ${token}`,
          'Content-Type':     'application/octet-stream',
          'Dropbox-API-Arg':  JSON.stringify({ path, mode: 'overwrite', autorename: false, mute: true }),
        },
        body,
      });
    }

    // DreamBank I/O — resolves { ok, notFound }; downloads also return text.
    // Never throws. A 401 marks the token expired, as the silent backup does;
    // pending uploads remain queued and reads show the reconnect state.
    const DREAMS_DIR = `/Dreams${_env}`;
    async function _dbxDreamCall(send, readText = false, readRevision = false) {
      try {
        await _dropboxEnsureToken();
        const token = localStorage.getItem('dropbox_token');
        if (!token) return { ok: false, notFound: false };
        const res = await send(token);
        if (res.status === 401) {
          localStorage.setItem('dropbox_token_expired', '1');
          Today.use('connections').renderConnections();
          return { ok: false, notFound: false };
        }
        if (res.ok) {
          if (!readText) {
            if (!readRevision) return { ok: true, notFound: false };
            let rev = null;
            try { rev = (await res.json())?.rev || null; } catch (_) {}
            return { ok: true, notFound: false, rev };
          }
          let rev = null;
          try { rev = JSON.parse(res.headers?.get('Dropbox-API-Result') || 'null')?.rev || null; } catch (_) {}
          return { ok: true, notFound: false, text: await res.text(), rev };
        }
        const text = res.status === 409 ? await res.text().catch(() => '') : '';
        return { ok: false, notFound: /not_found/.test(text), conflict: res.status === 409 };
      } catch (_) {
        return { ok: false, notFound: false };
      }
    }
    const _dbxRpc = (endpoint, args) => token => fetch('https://api.dropboxapi.com/2/files/' + endpoint, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    const _dbxDreamUpload = (path, text) => _dbxDreamCall(token => _dbxPut(token, path, text));
    // New files must not replace an existing dream, even after a lost response.
    const _dbxDreamCreate = (path, text) => _dbxDreamCall(token => fetch('https://content.dropboxapi.com/2/files/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': JSON.stringify({ path, mode: 'add', autorename: false, strict_conflict: true, mute: true }) },
      body: text,
    }), false, true);
    // Updating a saved reading must not overwrite edits made after the download.
    const _dbxDreamUpdate = (path, text, rev) => rev ? _dbxDreamCall(token => fetch('https://content.dropboxapi.com/2/files/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': JSON.stringify({ path, mode: { '.tag': 'update', update: rev }, autorename: false, strict_conflict: true, mute: true }) },
      body: text,
    }), false, true) : Promise.resolve({ ok: false, notFound: false });
    const _dbxDreamMove = (from, to) => _dbxDreamCall(_dbxRpc('move_v2', { from_path: from, to_path: to, autorename: false }));
    const _dbxDreamDelete = path => _dbxDreamCall(_dbxRpc('delete_v2', { path }));
    // Dropbox defaults to path-based history; no restore capability is requested here.
    const _dbxDreamRevisions = path => _dbxDreamCall(_dbxRpc('list_revisions', { path, limit:10 }), true);
    const _dbxDreamDownload = path => _dbxDreamCall(token => fetch('https://content.dropboxapi.com/2/files/download', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Dropbox-API-Arg': JSON.stringify({ path }) },
    }), true);


    // Backup
    async function dropboxBackup(silent) {
      await _dropboxEnsureToken();
      const token = localStorage.getItem('dropbox_token');
      if (!token) { if (!silent) dropboxShowMsg('Not connected. Click Connect Dropbox first.', 'error'); return false; }
      if (!silent) dropboxShowMsg('Saving backup…', 'success');

      const now = new Date().toISOString();
      const backupDay = _localISO();
      const data = {
        version:      '5.5', // 5.5: + reflection_policy, reflections, reflections_cleared_at
        saved_at:     now,
        manual_tasks:      safeJSON('today_manual', []),
        done_ids:          safeJSON('today_done',   []),
        deleted_ids:       _getDeletedIds(),
        unchecked_ids:     _getUncheckedIds(),
        checked_ids:       _getCheckedIds(),
        manual_order_at:   localStorage.getItem('today_manual_order_at') || '', // recency for manual reorder merge (drag jump-back)
        trello_config:     (function() { const tc = safeJSON('trello_config', {}); delete tc.apiToken; return tc; }()),
        // Trello order — synced so drag order persists across devices
        trello_order:      safeJSON('today_trello_order', []),
        trello_order_at:   localStorage.getItem('today_trello_order_at') || '', // recency for merge (BUG-042)
        today_trello_focus:       safeJSON('today_trello_focus', {}),
        today_trello_focus_date:  localStorage.getItem('today_trello_focus_date') || '',
        today_trello_focus_total: safeJSON('today_trello_focus_total', {}), // MAX-merge, no date guard
        today_trello_firstseen:  safeJSON('today_trello_firstseen', {}), // MIN-merge, no date guard (BUG-049)
        today_trello_lastactive: safeJSON('today_trello_lastactive', {}), // MAX-merge, no date guard (BUG-064)
        // Zones — SOON and PAST (v5.0)
        soon_tasks:        safeJSON('today_soon', []),
        past_tasks:        safeJSON('today_past', []),
        // Stats — synced cross-device (flow rate is calculated live, not stored)
        stat_focus_mins_today:  localStorage.getItem('stat_focus_mins_today')  || '0',
        stat_focus_mins_date:   localStorage.getItem('stat_focus_mins_date')  || '',
        stat_streak:            localStorage.getItem('stat_streak')            || '1',
        stat_streak_date:       localStorage.getItem('stat_streak_date')       || '',
        // Done-today count is no longer a stored stat — it derives from checked_ids (above),
        // which already syncs. Retired stat_tasks_done_today / _date here v2.18.21.
        // Habits — persisted cross-device
        habits:               safeJSON('today_habits',            []),
        habit_completions:    safeJSON('today_habit_completions', {}),
        habit_events:         habitEvents,
        habit_tasks_v1:        Today.has('habit-tasks') ? Today.use('habit-tasks').read() : {},
        deleted_habit_ids:    safeJSON('today_deleted_habit_ids', []),
        // Memory — AI's learned patterns and moments
        memory:               Today.use('sync-merge').normalizeObservationChoices(
          Today.use('sync-merge').normalizePoolWording(safeJSON('today_memory', null))),
        // Triage history — AI learns from past decisions
        triage_history:       safeJSON('today_triage_history', []),
        // Triage dismissed — synced so triage doesn't re-prompt on other devices
        triage_dismissed:        localStorage.getItem('triage_dismissed') || '',
        // Per-day nudge dismiss flags (BUG-051/053) — fields driven by _DISMISS_SYNC,
        // the same registry that applies them in mergeRemoteData. The source-local
        // date is required so an old snapshot cannot dismiss a new day's surface.
        per_day_dismiss_date: backupDay,
        ...Object.fromEntries(_DISMISS_SYNC.map(d => [d.field, localStorage.getItem(d.prefix + backupDay) || ''])),
        // Day review + AI nudge — sync so morning nudge shows consistently across devices.
        // Fill-if-empty on merge: first device to compute wins for the day.
        day_review:   safeJSON('today_day_review', null),
        nudge_voice:  Today.use('connections')._nudgeVoiceBackup(),
        assistant_list: safeJSON('today_assistant_list', null) || undefined,
        // AI-generated text fields — driven by _AI_SURFACES (util.js). Remote-always-wins
        // so one device's generated line becomes the canonical text everywhere (BUG-057).
        // week_reflection_policy is a meta/validation field, not AI-generated — stays manual.
        ..._aiSyncPayload(),
        week_reflection_policy: localStorage.getItem('week_policy_' + _localISO()) || '',
        // Daily history — per-day snapshots the week grid reads for past days (v5.3, BUG-036).
        // Union-merged by date on restore so the week view matches across devices.
        daily_history:        safeJSON('today_daily_history', []),
        // User's name(s) — meeting mode attribution. Primary name in user_name for compat; full list in user_names.
        user_name:            Today.use('meeting')._getUserNames()[0] || '',
        user_names:           Today.use('meeting')._getUserNames(),
        user_names_at:        localStorage.getItem('user_names_at') || '',
        // stat_last_visit intentionally excluded — it's local device state, meaningless on another device
        // Reflections — opt-in evening feelings; today_reflection_intro_seen_at intentionally excluded (local-only)
        ...Today.use('reflections')._reflectionBackupFields(),
        // Task enrichment cache — synced so enrichment done on one device is free on others.
        // MAX by fetchedAt per entry; _getCache() validates text/boardId/TTL on read.
        task_enrichments: Object.fromEntries(
          Object.keys(localStorage)
            .filter(k => k.startsWith('agent_enrichment_'))
            .map(k => [k.slice('agent_enrichment_'.length), safeJSON(k, null)])
            .filter(([, v]) => v !== null)
        ),
      };

      try {
        const res = await _dbxPut(token, DROPBOX_FILE, JSON.stringify(data));

        if (res.status === 401) {
          if (silent) {
            // Mark token as expired so UI reflects reality
            localStorage.setItem('dropbox_token_expired', '1');
            Today.use('connections').renderConnections();
            return false;
          }
          localStorage.removeItem('dropbox_token');
          localStorage.removeItem('dropbox_token_expired');
          Today.use('connections').renderConnections();
          dropboxShowMsg('Session expired — please reconnect.', 'error'); Today.use('connections').renderConnections();
          return false;
        }
        if (!res.ok) throw new Error(`Dropbox ${res.status}`);

        // Record when we last wrote so background sync can reject older remote files
        localStorage.setItem('last_local_change', now);
        localStorage.setItem('last_successful_backup', now);
        localStorage.removeItem('dropbox_token_expired');
        if (window._dbxSetRev) {
          // Only our upload's revision is known; a later metadata read may see another device's write.
          try {
            const meta = await res.json();
            window._dbxSetRev(meta?.rev || null);
          } catch(e) { window._dbxSetRev(null); }
        }

        const label = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        if (!silent) dropboxShowMsg(`Backup saved at ${label} ✓`, 'success');
        return true;

      } catch(e) {
        console.log('[Dropbox] Backup failed:', e.message);
        if (!silent) dropboxShowMsg('Backup failed: ' + (e.message || 'unknown error'), 'error');
        return false;
      }
    }

    // Merge-anomaly log — silent console breadcrumb, NOT an error
    // Fires when union merge had to discard one device's intent (a true concurrent
    // change to the same task since the last sync read). The merge itself succeeded,
    // so this never touches the red dot — it's a debug-only trace of how often the
    // theoretical "unhandled 1%" of conflicts actually happens. Console-only.
    function _logMergeAnomaly(kind, id, detail) {
      console.warn('[merge-anomaly] ' + kind + ' on ' + id, detail);
    }

    // Daily history union merge (BUG-036) — the week grid reads per-day snapshots from
    // today_daily_history, which used to be local-only, so each device snapshotted its own
    // days at midnight and the week view diverged across devices. Union by date; on duplicate
    // dates merge per-field with Math.max so neither device's data is silently discarded.
    // Cap 30 days.
    function _mergeDailyHistory(localArr, remoteArr, remoteStats) {
      let history = Array.isArray(remoteArr) ? remoteArr : [];
      // A suspended device has not necessarily banked its dated live counter.
      // Keep that evidence in its own day's history before today's date guard
      // ignores it. Max-merge makes repeated sync/Restore idempotent.
      const stamp = remoteStats?.stat_focus_mins_date;
      const date = typeof stamp === 'string' && stamp ? new Date(stamp) : null;
      const rawMinutes = remoteStats?.stat_focus_mins_today;
      const minutes = typeof rawMinutes === 'string' || typeof rawMinutes === 'number' ? Number(rawMinutes) : NaN;
      if (date && Number.isFinite(date.getTime()) && date.toDateString() === stamp
          && _localISO(date) < _localISO() && Number.isSafeInteger(minutes) && minutes > 0) {
        history = [...history, {date: _localISO(date), focusMins: minutes}];
      }
      return Today.use('sync-merge').mergeDailyHistory(
        localArr,
        history,
        _sanitizeDailyTasksAdded,
      );
    }

    // Core merge logic — operates on a remote data object, no timestamp guard
    // Called by dropboxRestore(fromSync=true) AND by the offline-reconnect path.
    // Returns true if any state changed (so caller knows whether to push back to Dropbox).
    // appMemory merge helper — called by both auto-sync and manual restore
    // Merges a remote appMemory snapshot into the local appMemory in-place,
    // then persists via _saveMemory(). All strategies are idempotent and safe
    // to run on every 7-second sync tick.
    function _mergeAppMemory(remote) {
      if (!remote || typeof remote !== 'object') return;
      if (typeof appMemory === 'undefined' || !appMemory) return;

      // Clear watermark (BUG-096): max-wins; dated unions drop pre-clear rows on both sides,

      const _lc = typeof appMemory.clearedAt === 'string' ? appMemory.clearedAt : '';
      const _rc = typeof remote.clearedAt === 'string' ? remote.clearedAt : '';
      const _clearedAt  = _lc > _rc ? _lc : _rc;
      const _clearedDay = _clearedAt.slice(0, 10);
      const _afterClear = e => !_clearedDay || !e || !e.date || String(e.date).slice(0, 10) >= _clearedDay;
      if (_clearedAt && _clearedAt !== _lc) {
        // Remote cleared after us: apply it locally before any union.
        appMemory.clearedAt = _clearedAt;
        for (const k of ['taskOutcomes', 'spokenLines', 'obligationHistory', 'moments', 'recentCompletedTasks', 'recentConversations', 'rejectedHypotheses']) {
          if (Array.isArray(appMemory[k])) appMemory[k] = appMemory[k].filter(_afterClear);
        }
        if (appMemory.kindVerdicts && typeof appMemory.kindVerdicts === 'object') {
          for (const k of Object.keys(appMemory.kindVerdicts)) {
            if (!_afterClear({ date: appMemory.kindVerdicts[k] && appMemory.kindVerdicts[k].updated })) delete appMemory.kindVerdicts[k];
          }
        }
        // 12d Phase B: revoke set has no per-entry dates — wipe it on clear adoption
        // so pre-clear dismissals don't survive. The remote also cleared its copy.
        appMemory.revokedKnownItems = {};
      }
      const _tomb = new Set([
        ...(Array.isArray(appMemory.clearedHypothesisIds) ? appMemory.clearedHypothesisIds : []),
        ...(Array.isArray(remote.clearedHypothesisIds)    ? remote.clearedHypothesisIds    : []),
      ]);
      if (_tomb.size) {
        appMemory.clearedHypothesisIds = [..._tomb].slice(-300);
        if (appMemory.memory) {
          for (const t of ['semantic', 'episodic', 'procedural']) {
            if (Array.isArray(appMemory.memory[t])) appMemory.memory[t] = appMemory.memory[t].filter(i => !i || !_tomb.has(i.id));
          }
        }
      }

      if (remote.aiName) appMemory.aiName = remote.aiName;

      for (const [h, count] of Object.entries(remote.patterns?.completionsByHour || {})) {
        appMemory.patterns.completionsByHour[h] = Math.max(appMemory.patterns.completionsByHour[h] || 0, count);
      }

      if (!appMemory.patterns.completionHourDays || typeof appMemory.patterns.completionHourDays !== 'object') appMemory.patterns.completionHourDays = {};
      // Pre-clear days drop on both sides, like the other dated unions.
      for (const day of Object.keys(appMemory.patterns.completionHourDays)) {
        if (!_afterClear({ date: day })) delete appMemory.patterns.completionHourDays[day];
      }
      for (const [day, hours] of Object.entries(remote.patterns?.completionHourDays || {})) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !hours || typeof hours !== 'object' || !_afterClear({ date: day })) continue;
        const local = appMemory.patterns.completionHourDays[day] || (appMemory.patterns.completionHourDays[day] = {});
        for (const [h, c] of Object.entries(hours)) local[h] = Math.max(local[h] || 0, parseInt(c) || 0);
      }
      if (typeof _memoryDerivePeakHour === 'function') _memoryDerivePeakHour();

      // Max of lifetime counters
      appMemory.patterns.focusMinutesTotal = Math.max(appMemory.patterns.focusMinutesTotal, remote.patterns?.focusMinutesTotal || 0);
      appMemory.patterns.bestStreak        = Math.max(appMemory.patterns.bestStreak,        remote.patterns?.bestStreak        || 0);
      appMemory.totalTasksCompleted = Math.max(appMemory.totalTasksCompleted, remote.totalTasksCompleted || 0);
      appMemory.totalDaysActive     = Math.max(appMemory.totalDaysActive,     remote.totalDaysActive     || 0);

      if (remote.firstSeen && (!appMemory.firstSeen || remote.firstSeen < appMemory.firstSeen)) {
        appMemory.firstSeen = remote.firstSeen;
      }
      if (remote.meetingAttribution) {
        const ma = appMemory.meetingAttribution, rma = remote.meetingAttribution;
        ma.mineShown      = Math.max(ma.mineShown,      rma.mineShown      || 0);
        ma.mineKept       = Math.max(ma.mineKept,       rma.mineKept       || 0);
        ma.othersShown    = Math.max(ma.othersShown,    rma.othersShown    || 0);
        ma.othersSelected = Math.max(ma.othersSelected, rma.othersSelected || 0);
      }
      // Union of moments (dedupe by type+date)
      const existingKeys = new Set(appMemory.moments.map(m => m.type + m.date));
      for (const moment of (remote.moments || [])) {
          if (!_afterClear(moment)) continue;
        if (!existingKeys.has(moment.type + moment.date)) appMemory.moments.push(moment);
      }
      appMemory.moments = appMemory.moments.slice(-20);
      // Merge suggestion cooldowns (remote wins if more recent)
      for (const [id, date] of Object.entries(remote.suggestionCooldowns || {})) {
        if (!appMemory.suggestionCooldowns[id] || date > appMemory.suggestionCooldowns[id]) {
          appMemory.suggestionCooldowns[id] = date;
        }
      }
      // Merge suggestion history (union by taskId+suggested+action)
      const existingHistoryKeys = new Set((appMemory.suggestionHistory || []).map(h => h.taskId + h.suggested + h.action));
      for (const entry of (remote.suggestionHistory || [])) {
        if (!existingHistoryKeys.has(entry.taskId + entry.suggested + entry.action)) {
          appMemory.suggestionHistory.unshift(entry);
        }
      }
      if (appMemory.suggestionHistory.length > 50) appMemory.suggestionHistory = appMemory.suggestionHistory.slice(0, 50);


      // erase later evidence (applied → helped/reversed) with a stale snapshot.
      if (Array.isArray(remote.suggestionOutcomes)) {
        appMemory.suggestionOutcomes = Today.use('sync-merge').mergeSuggestionOutcomes(
          appMemory.suggestionOutcomes,
          remote.suggestionOutcomes,
        );
      }

      if (Array.isArray(remote.mailMatches) || appMemory.mailMatches?.length)
        appMemory.mailMatches = Today.use('sync-merge').mergeMailMatches(appMemory.mailMatches, remote.mailMatches, _clearedAt);

      appMemory.nudgeCompare = Today.use('sync-merge').mergeCompareVotes(appMemory.nudgeCompare, remote.nudgeCompare, _clearedAt);

      if (Array.isArray(remote.recentCompletedTasks)) {
        const cutoff = new Date(Date.now() - 30 * 864e5);
        const existingRCT = new Set((appMemory.recentCompletedTasks || []).map(e => e.text + e.date));
        for (const entry of remote.recentCompletedTasks) {
          if (!_afterClear(entry)) continue;
          if (!existingRCT.has(entry.text + entry.date) && new Date(entry.date) > cutoff) {
            appMemory.recentCompletedTasks.push(entry);
          }
        }
        appMemory.recentCompletedTasks.sort((a, b) => a.date < b.date ? -1 : 1);
      }

      if (remote.noticedDates && typeof remote.noticedDates === 'object') {
        if (!appMemory.noticedDates) appMemory.noticedDates = {};
        for (const key of Object.keys(remote.noticedDates)) {
          const rDate = remote.noticedDates[key], lDate = appMemory.noticedDates[key];
          if (!lDate || rDate < lDate) appMemory.noticedDates[key] = rDate;
        }
      }
      // BUG-073 pattern fields — additive counters (max) and union collections
      if (remote.patterns) {
        appMemory.patterns.triageUndos   = Math.max(appMemory.patterns.triageUndos   || 0, remote.patterns.triageUndos   || 0);
        appMemory.patterns.soonPulls     = Math.max(appMemory.patterns.soonPulls     || 0, remote.patterns.soonPulls     || 0);
        appMemory.patterns.dayStartCount = Math.max(appMemory.patterns.dayStartCount || 0, remote.patterns.dayStartCount || 0);
        if (remote.patterns.dayStartDate) {
          if (!appMemory.patterns.dayStartDate || remote.patterns.dayStartDate < appMemory.patterns.dayStartDate) {
            appMemory.patterns.dayStartDate = remote.patterns.dayStartDate;
          }
        }
        if (remote.patterns.dayShapeState) appMemory.patterns.dayShapeState = remote.patterns.dayShapeState;
        for (const [k, rv] of Object.entries(remote.patterns.letgoReasons || {})) {
          const lv = appMemory.patterns.letgoReasons[k];
          const lnorm = (!lv || typeof lv === 'number') ? { days: { _legacy: lv || 0 } } : { days: { ...(lv.days || {}) } };
          const rdays = (rv && typeof rv === 'object' && rv.days) ? rv.days : { _legacy: typeof rv === 'number' ? rv : 0 };
          for (const [day, cnt] of Object.entries(rdays)) lnorm.days[day] = Math.max(lnorm.days[day] || 0, cnt);
          appMemory.patterns.letgoReasons[k] = lnorm;
        }
        for (const [k, rv] of Object.entries(remote.patterns.reviveReasons || {})) {
          const lv = appMemory.patterns.reviveReasons[k];
          const lnorm = (!lv || typeof lv === 'number') ? { days: { _legacy: lv || 0 } } : { days: { ...(lv.days || {}) } };
          const rdays = (rv && typeof rv === 'object' && rv.days) ? rv.days : { _legacy: typeof rv === 'number' ? rv : 0 };
          for (const [day, cnt] of Object.entries(rdays)) lnorm.days[day] = Math.max(lnorm.days[day] || 0, cnt);
          appMemory.patterns.reviveReasons[k] = lnorm;
        }
        const _localLate  = appMemory.patterns.lateAdditions || [];
        const _remoteLate = remote.patterns.lateAdditions    || [];

        { const _lMap = new Map();
          for (const _e of [..._localLate, ..._remoteLate]) {
            const _n = typeof _e === 'number' ? { h: _e, date: '' } : _e;
            const _k = _n.date + ':' + _n.h;
            if (!_lMap.has(_k)) _lMap.set(_k, _n);
          }
          appMemory.patterns.lateAdditions = [..._lMap.values()]
            .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0)
            .slice(-50);
        }
        const mergedSamples = [...(appMemory.patterns.taskLifespanSamples || []), ...(remote.patterns.taskLifespanSamples || [])];
        appMemory.patterns.taskLifespanSamples = mergedSamples.slice(-20);
      }
      // recentConversations — union by date+message prefix, cap at 5
      if (Array.isArray(remote.recentConversations)) {
        if (!appMemory.recentConversations) appMemory.recentConversations = [];
        const seenConv = new Set(appMemory.recentConversations.map(c => c.date + '|' + (c.message || '').slice(0, 20)));
        for (const c of remote.recentConversations) {
          if (!_afterClear(c)) continue;
          const key = c.date + '|' + (c.message || '').slice(0, 20);
          if (!seenConv.has(key)) { appMemory.recentConversations.push(c); seenConv.add(key); }
        }
        appMemory.recentConversations.sort((a, b) => b.date > a.date ? 1 : -1);
        appMemory.recentConversations = appMemory.recentConversations.slice(0, 5);
      }
      const _poolMerge=Today.use('sync-merge');
      const _wordClear=[appMemory.poolWordingClearedAt,remote.poolWordingClearedAt]
        .filter(at => _poolMerge.poolWordingTime(at)).sort().at(-1);
      if (_wordClear) appMemory.poolWordingClearedAt=_wordClear;
      const _poolClear=[_clearedAt,_wordClear].filter(at => _poolMerge.poolWordingTime(at)).sort().at(-1) || '';


      // nudge would happily repeat what device B said this morning.
      if (Array.isArray(remote.spokenLines)) {
        if (!Array.isArray(appMemory.spokenLines)) appMemory.spokenLines = [];
        const seenSpoken = new Map(appMemory.spokenLines.map((l, i) => [l.date + '|' + l.surface, i]));
        for (const l of remote.spokenLines) {
          if (!_afterClear(l)) continue;
          if (!l || !l.date || !l.surface) continue;
          const key = l.date + '|' + l.surface;
          if (!seenSpoken.has(key)) { seenSpoken.set(key, appMemory.spokenLines.push(l) - 1); continue; }

          // including a cleared one (reactedAt is stamped on clear too). Legacy
          // date-only stamps sort before any same-day timestamp.
          const i = seenSpoken.get(key);
          const mine = appMemory.spokenLines[i];
          const remoteStamp=String(l.reactedAt || ''), localStamp=String(mine.reactedAt || '');
          let base=remoteStamp > localStamp ? l : mine;
          const observationChoice = _poolMerge.mergeObservationChoice(base,mine,l);
          // Keep the existing clock for all readings. For the same tagged reading
          // only, an equal-time explicit clear also beats an older-format vote.
          if (observationChoice && l.text === mine.text && l.kind === mine.kind &&
              remoteStamp === localStamp && _poolMerge.poolWordingTime(remoteStamp) &&
              !!l.reaction !== !!mine.reaction) base = l.reaction ? mine : l;
          const wording=_poolMerge.mergePoolWording(base,mine,l,_poolClear);
          appMemory.spokenLines[i]={...base};
          // The day's first opening on any device (nudge.js): the earliest wins.
          const opened = [mine.openedMin, l.openedMin].filter(Number.isInteger);
          if (opened.length) appMemory.spokenLines[i].openedMin = Math.min(...opened);
          if (wording) appMemory.spokenLines[i].wording=wording;else delete appMemory.spokenLines[i].wording;
          if (observationChoice) appMemory.spokenLines[i].observationChoice = observationChoice;
          else delete appMemory.spokenLines[i].observationChoice;

        }
        appMemory.spokenLines.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
        appMemory.spokenLines = _poolMerge.keepYear(appMemory.spokenLines, 2000);
      }
      _poolMerge.normalizePoolWording(appMemory);
      _poolMerge.normalizeObservationChoices(appMemory);
      document.dispatchEvent(new Event('today:pool-wording-change'));

      // wins, so a "bring back" on one device is not undone by the other's stale
      // retirement. Entries updated before the clear watermark are dropped.
      if (remote.kindVerdicts && typeof remote.kindVerdicts === 'object') {
        if (!appMemory.kindVerdicts || typeof appMemory.kindVerdicts !== 'object') appMemory.kindVerdicts = {};
        for (const [kind, rv] of Object.entries(remote.kindVerdicts)) {
          if (!rv || typeof rv !== 'object') continue;
          if (!_afterClear({ date: rv.updated })) continue;
          const mine = appMemory.kindVerdicts[kind];
          if (!mine || String(rv.updated || '') > String(mine.updated || '')) appMemory.kindVerdicts[kind] = rv;
        }
      }



      if (Array.isArray(remote.taskOutcomes)) {
        if (!Array.isArray(appMemory.taskOutcomes)) appMemory.taskOutcomes = [];
        const seenOutcome = new Set(
          appMemory.taskOutcomes.map(e => e.id + '|' + e.outcome + '|' + e.date)
        );
        for (const e of remote.taskOutcomes) {
          if (!_afterClear(e)) continue;
          if (!e || !e.date || !e.outcome) continue;
          const key = e.id + '|' + e.outcome + '|' + e.date;
          if (!seenOutcome.has(key)) { appMemory.taskOutcomes.push(e); seenOutcome.add(key); }
        }
        appMemory.taskOutcomes = _poolMerge.keepYear(appMemory.taskOutcomes
          .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), 4000);
      }



      if (Array.isArray(remote.obligationHistory)) {
        if (!Array.isArray(appMemory.obligationHistory)) appMemory.obligationHistory = [];
        const oblIndex = new Map(
          appMemory.obligationHistory.map(e => [e.date + '|' + (e.text || '').slice(0, 40), e])
        );
        for (const e of remote.obligationHistory) {
          if (!_afterClear(e)) continue;
          if (!e || !e.date) continue;
          const key = e.date + '|' + (e.text || '').slice(0, 40);
          const local = oblIndex.get(key);
          if (!local) { appMemory.obligationHistory.push(e); oblIndex.set(key, e); }
          else { if (e.done) local.done = true; if (e.letgo) local.letgo = true; }
        }
        const _oblFloor = new Date(); _oblFloor.setDate(_oblFloor.getDate() - 90);
        appMemory.obligationHistory = appMemory.obligationHistory
          .filter(e => new Date(e.date) >= _oblFloor)
          .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      }
      // 12d Phase B: revokedKnownItems — union (revocations never shrink across devices;
      // wipe on clear-watermark adoption above handles resets)
      if (remote.revokedKnownItems && typeof remote.revokedKnownItems === 'object') {
        if (!appMemory.revokedKnownItems) appMemory.revokedKnownItems = {};
        for (const [k, v] of Object.entries(remote.revokedKnownItems)) {
          if (!appMemory.revokedKnownItems[k]) appMemory.revokedKnownItems[k] = v;
        }
      }
      // BUG-073 AI inferences — union by id, dedup by full normalized text across all slots
      if (remote.memory && appMemory.memory) {
        const _normText = s => (s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
        const existingNormAll = new Set(
          ['semantic', 'episodic', 'procedural'].flatMap(t =>
            (appMemory.memory[t] || []).map(i => _normText(i.text))
          )
        );
        for (const type of ['semantic', 'episodic', 'procedural']) {
          if (!Array.isArray(remote.memory[type])) continue;
          if (!Array.isArray(appMemory.memory[type])) appMemory.memory[type] = [];
          const existingIds = new Set(appMemory.memory[type].map(i => i.id));
          for (const item of remote.memory[type]) {
            if (!item || !item.id) continue;
            if (existingIds.has(item.id)) {

              const local = appMemory.memory[type].find(i => i.id === item.id);
              if (local && Array.isArray(item.seenWeeks)) {
                local.seenWeeks = [...new Set([...(local.seenWeeks || []), ...item.seenWeeks])].sort().slice(-8);
                if (item.lastSeen && (!local.lastSeen || item.lastSeen > local.lastSeen)) local.lastSeen = item.lastSeen;
                if (item.status === 'confirmed') local.status = 'confirmed';
              }
              continue;
            }
            if (_tomb.has(item.id)) continue;
            if (existingNormAll.has(_normText(item.text))) continue;
            appMemory.memory[type].push({ ...item, isNew: false });
            existingIds.add(item.id);
            existingNormAll.add(_normText(item.text));
          }
        }
        // "not me" rejections — union by text, respecting the clear watermark.
        if (Array.isArray(remote.rejectedHypotheses)) {
          if (!Array.isArray(appMemory.rejectedHypotheses)) appMemory.rejectedHypotheses = [];
          const seenRej = new Set(appMemory.rejectedHypotheses.map(r => _normText(r && r.text)));
          for (const r of remote.rejectedHypotheses) {
            if (!r || !r.text || !_afterClear(r) || seenRej.has(_normText(r.text))) continue;
            appMemory.rejectedHypotheses.push(r);
            seenRej.add(_normText(r.text));
          }
          appMemory.rejectedHypotheses = appMemory.rejectedHypotheses.slice(-60);
        }

        const remoteAbstractDate = remote.memory._lastAbstractDate;
        if (remoteAbstractDate && (!appMemory.memory._lastAbstractDate || remoteAbstractDate > appMemory.memory._lastAbstractDate)) {
          appMemory.memory._lastAbstractDate = remoteAbstractDate;
        }
      }
      // DreamBank index — per-dream summaries (images, role, people; never retellings).
      // The clear watermark compares full timestamps against recordedAt, so a dream told
      // after a clear survives even when the dream itself is dated earlier.
      if ((remote.dreams && Array.isArray(remote.dreams.index)) || (appMemory.dreams && Array.isArray(appMemory.dreams.index))) {
        const _sm = Today.use('sync-merge');
        appMemory.dreams = {
          index: _sm.mergeDreamIndex(appMemory.dreams && appMemory.dreams.index, remote.dreams && remote.dreams.index, _clearedAt),
          dismissed: _sm.mergeDreamDismissed(appMemory.dreams && appMemory.dreams.dismissed, remote.dreams && remote.dreams.dismissed, _clearedAt),
        };
      }
      _saveMemory();
    }

    // The assistant switch: newest wins on every device. True = this device holds the newer one.
    function _mergeAssistantList(remote) {
      const local = safeJSON('today_assistant_list', null);
      if (typeof remote?.on !== 'boolean' || !Number.isSafeInteger(remote.at) || remote.at < 0) return !!local;
      if (local && local.at >= remote.at) return local.at > remote.at;
      localStorage.setItem('today_assistant_list', JSON.stringify({ on: remote.on, at: remote.at }));
      document.getElementById('assistantSwitch')?.setAttribute('aria-checked', String(remote.on));
      return false;
    }

    function mergeRemoteData(data) {
      let _changed = Today.use('connections')._mergeNudgeVoice(data.nudge_voice);
      if (_mergeAssistantList(data.assistant_list)) _changed = true;
      const remoteTasks     = Array.isArray(data.manual_tasks)  ? data.manual_tasks  : [];
      const remoteDone      = Array.isArray(data.done_ids)      ? data.done_ids      : [];
      const remoteDeleted   = Array.isArray(data.deleted_ids)   ? data.deleted_ids   : [];
      const remoteUnchecked = Array.isArray(data.unchecked_ids) ? data.unchecked_ids : [];
      const remoteChecked   = Array.isArray(data.checked_ids)   ? data.checked_ids   : [];

      const remoteDeletedMap   = new Map(remoteDeleted.map(d   => [d.id, d.at]));
      const remoteUncheckedMap = new Map(remoteUnchecked.map(u => [u.id, u.at]));
      const remoteCheckedMap   = new Map(remoteChecked.map(c   => [c.id, c.at]));

      const localDeleted      = _getDeletedIds();
      const localUnchecked    = _getUncheckedIds();
      const localChecked      = _getCheckedIds();
      const localDeletedMap   = new Map(localDeleted.map(d   => [d.id, d.at]));
      const localUncheckedMap = new Map(localUnchecked.map(u => [u.id, u.at]));
      const localCheckedMap   = new Map(localChecked.map(c   => [c.id, c.at]));

      // Union of all operation logs from both devices
      const mergedDeletedMap   = new Map([...localDeletedMap,   ...remoteDeletedMap]);
      const mergedUncheckedMap = new Map([...localUncheckedMap, ...remoteUncheckedMap]);
      // Max-per-key: remote-spread-last gives remote the initial win; then upgrade any
      // entry where local's timestamp was actually newer. Prevents wrong-LWW from
      // overwriting a more-recent local toggle with a stale remote timestamp.
      for (const [id, localAt] of localUncheckedMap) {
        if ((remoteUncheckedMap.get(id) ?? '') < localAt) mergedUncheckedMap.set(id, localAt);
      }
      const mergedCheckedMap   = new Map([...localCheckedMap,   ...remoteCheckedMap]);
      for (const [id, localAt] of localCheckedMap) {
        if ((remoteCheckedMap.get(id) ?? '') < localAt) mergedCheckedMap.set(id, localAt);
      }

      // Zones: get remote SOON/PAST for zone-aware task merging
      const remoteSoon = Array.isArray(data.soon_tasks) ? data.soon_tasks : [];
      const remotePast = Array.isArray(data.past_tasks) ? data.past_tasks : [];
      const progressCopies = [...manualTasks, ...soonTasks, ...pastTasks, ...remoteTasks, ...remoteSoon, ...remotePast];
      if (Today.use('sync-merge').keepNewestNames(progressCopies)) _changed = true;
      const mergeProgress = Today.use('sync-merge').mergeTaskProgress;
      const taskProgress = new Map();
      for (const task of progressCopies) taskProgress.set(task.id, mergeProgress(task, taskProgress.get(task.id)));
      const keepProgress = task => mergeProgress(task, taskProgress.get(task.id));

      // Task list: union membership; newer reorder chooses the sequence.
      const localIds = new Set(manualTasks.map(t => t.id));
      const remoteIds = new Set(remoteTasks.map(t => t.id));

      // Build maps of zone tasks with their timestamps for conflict resolution
      const remoteZoneMap = new Map(); // id -> {zone, zoneChangedAt}
      remoteSoon.forEach(t => remoteZoneMap.set(t.id, { zone: 'soon', at: t.zoneChangedAt || '' }));
      remotePast.forEach(t => remoteZoneMap.set(t.id, { zone: 'past', at: t.zoneChangedAt || '' }));

      const localZoneMap = new Map();
      soonTasks.forEach(t => localZoneMap.set(t.id, { zone: 'soon', at: t.zoneChangedAt || '' }));
      pastTasks.forEach(t => localZoneMap.set(t.id, { zone: 'past', at: t.zoneChangedAt || '' }));

      // Retain local additions unless a newer remote zone move supersedes them.
      const localOnly = manualTasks.filter(t => {
        if (remoteIds.has(t.id)) return false; // exists in remote manualTasks
        const remoteZone = remoteZoneMap.get(t.id);
        if (!remoteZone) return true; // not in any remote zone, keep it
        const localAt = t.zoneChangedAt || '';
        return localAt > remoteZone.at; // local pull-back is more recent
      });

      // Build task map for latest data (remote text/fields win on conflict)
      const taskDataMap = new Map();
      manualTasks.forEach(t => taskDataMap.set(t.id, t));
      remoteTasks.forEach(t => {
        const local = taskDataMap.get(t.id);
        const merged = { ...local, ...t };
        taskDataMap.set(t.id, merged);
      });

      // Newer local reorder wins; equal stamps retain remote order.
      const _localOrderAt  = localStorage.getItem('today_manual_order_at') || '';
      const _remoteOrderAt = data.manual_order_at || '';
      const _localWinsOrder = _localOrderAt && _localOrderAt > _remoteOrderAt;
      const _orderBasis = _localWinsOrder
        ? [...manualTasks.filter(t => remoteIds.has(t.id) || localOnly.includes(t)),
           ...remoteTasks.filter(t => !localIds.has(t.id))]
        : [...remoteTasks, ...localOnly];

      // Preserve unsynced positions (BUG-133); newer local zone moves still win.
      const orderedTasks = _orderBasis.map(t => taskDataMap.get(t.id))
        .filter(t => {
          const localZone = localZoneMap.get(t.id);
          if (!localZone) return true; // not in any local zone, keep it
          // Task is in local zone — compare timestamps
          const taskAt = t.zoneChangedAt || '';
          return taskAt > localZone.at; // task was returned to TODAY more recently
        });

      // Filter out deleted tasks
      const mergedTasks = orderedTasks.filter(t => {
        const deletedAt = mergedDeletedMap.get(t.id);
        if (!deletedAt) return true;
        // A pull-back to TODAY newer than the tombstone wins — protects a task pulled
        // from PAST on one device racing another device's purge tombstone (BUG-054)
        if (t.zoneChangedAt && t.zoneChangedAt > deletedAt) return true;
        const taskCreatedAt = t.id.startsWith('manual_')
          ? new Date(parseInt(t.id.replace('manual_', ''))).toISOString()
          : null;
        return taskCreatedAt && taskCreatedAt > deletedAt;
      }).map(keepProgress);

      // Done state: most-recent-operation wins per task ID
      const allEverTouched = new Set([
        ...doneIds, ...remoteDone,
        ...mergedUncheckedMap.keys(), ...mergedCheckedMap.keys(),
      ]);

      const mergedDoneIds = new Set();
      allEverTouched.forEach(id => {
        const checkedAt   = mergedCheckedMap.get(id)   || null;
        const uncheckedAt = mergedUncheckedMap.get(id) || null;

        if (!checkedAt && !uncheckedAt) {
          // No timestamp history — union fallback
          if (doneIds.has(id) || remoteDone.includes(id)) mergedDoneIds.add(id);
        } else if (checkedAt && !uncheckedAt) {
          mergedDoneIds.add(id);
        } else if (!checkedAt && uncheckedAt) {
          // Unchecked, no recorded check — leave unchecked
        } else {
          // Both exist — most recent wins
          if (checkedAt > uncheckedAt) mergedDoneIds.add(id);
        }
      });

      // Merge-anomaly detection — both devices changed the same task
      // A real conflict = local AND remote each carry an op on the same task that is
      // (a) newer than the last sync read and (b) not just the other side's echo
      // (pushed ops come back with identical timestamps — those are excluded).
      // Text edits aren't detectable (no per-edit timestamp) — done state + zones only.
      const _anomalySince = localStorage.getItem('last_sync_read') || '';
      if (_anomalySince) {
        allEverTouched.forEach(id => {
          const lc = localCheckedMap.get(id),   rc = remoteCheckedMap.get(id);
          const lu = localUncheckedMap.get(id), ru = remoteUncheckedMap.get(id);
          const localNew  = (lc && lc > _anomalySince && lc !== rc) || (lu && lu > _anomalySince && lu !== ru);
          const remoteNew = (rc && rc > _anomalySince && rc !== lc) || (ru && ru > _anomalySince && ru !== lu);
          if (localNew && remoteNew) _logMergeAnomaly('done-state', id, { lc, rc, lu, ru });
        });
        localZoneMap.forEach((lz, id) => {
          const rz = remoteZoneMap.get(id);
          if (rz && lz.zone !== rz.zone && lz.at && rz.at && lz.at !== rz.at && lz.at > _anomalySince && rz.at > _anomalySince) {
            _logMergeAnomaly('zone', id, { local: lz.zone + ' @ ' + lz.at, remote: rz.zone + ' @ ' + rz.at });
          }
        });
      }

      // Habits: union merge with remote order preserved
      const remoteHabits      = Array.isArray(data.habits)            ? data.habits            : [];
      const remoteHabitComps  = (data.habit_completions && typeof data.habit_completions === 'object') ? data.habit_completions : {};
      const remoteDeletedHabitIds = new Set(Array.isArray(data.deleted_habit_ids) ? data.deleted_habit_ids : []);
      const localDeletedHabitIds  = new Set(safeJSON('today_deleted_habit_ids', []));
      const mergedDeletedHabitIds = new Set([...localDeletedHabitIds, ...remoteDeletedHabitIds]);

      // Build habit map — remote data wins on conflict (like tasks)
      const remoteHabitIds = new Set(remoteHabits.map(h => h.id));
      const localOnlyHabits = habitsList.filter(h => !remoteHabitIds.has(h.id));

      const habitMap = new Map();
      habitsList.forEach(h => habitMap.set(h.id, h));
      remoteHabits.forEach(h => habitMap.set(h.id, { ...habitMap.get(h.id), ...h }));

      // Preserve remote order, then append local-only habits
      habitsList = [...remoteHabits.map(h => habitMap.get(h.id)), ...localOnlyHabits]
        .filter(h => !mergedDeletedHabitIds.has(h.id));

      // Merge habit events: LWW per "habitId::YYYY-MM-DD" key.
      // Prevents a 7s background sync from re-checking a habit the user just unchecked. (BUG-026)
      const remoteHabitEvents = (data.habit_events && typeof data.habit_events === 'object') ? data.habit_events : {};
      const mergedHabitEvents = { ...habitEvents };
      Object.keys(remoteHabitEvents).forEach(key => {
        const remote = remoteHabitEvents[key];
        const local  = habitEvents[key];
        if (!local || remote.at > local.at) mergedHabitEvents[key] = remote;
      });
      habitEvents = mergedHabitEvents;
      localStorage.setItem('today_habit_events', JSON.stringify(habitEvents));

      // Union of completions, then filter by merged events — uncheck events veto dates from the union.
      // Dates with no event (pre-fix data) pass through unchanged for backward compatibility.
      const allHabitIds = new Set([...Object.keys(habitCompletions), ...Object.keys(remoteHabitComps)]);
      allHabitIds.forEach(id => {
        const local  = new Set(habitCompletions[id]  || []);
        const remote = new Set(remoteHabitComps[id]  || []);
        const union  = [...new Set([...local, ...remote])];
        habitCompletions[id] = union.filter(date => {
          const ev = mergedHabitEvents[id + '::' + date];
          return !ev || ev.type === 'check';
        });
      });

      localStorage.setItem('today_habits',            JSON.stringify(habitsList));
      localStorage.setItem('today_habit_completions', JSON.stringify(habitCompletions));
      localStorage.setItem('today_deleted_habit_ids', JSON.stringify([...mergedDeletedHabitIds].slice(-200)));

      if (Today.use('sidebar').isOpen('habits')) Today.use('habits').renderHabits();

      // Trello order: newer reorder wins
      // Trello order: adopt remote only if it reordered more recently, or to bootstrap an empty
      // device; untimestamped remote never wins (BUG-042).
      const remoteTrelloOrder   = Array.isArray(data.trello_order) ? data.trello_order : [];
      const remoteTrelloOrderAt = data.trello_order_at || '';
      const localTrelloOrderAt  = localStorage.getItem('today_trello_order_at') || '';
      const localTrelloOrder    = safeJSON('today_trello_order', []);
      const _adoptTrelloOrder = remoteTrelloOrder.length > 0 &&
        (localTrelloOrder.length === 0 || remoteTrelloOrderAt > localTrelloOrderAt);
      if (_adoptTrelloOrder) {
        localStorage.setItem('today_trello_order', JSON.stringify(remoteTrelloOrder));
        if (remoteTrelloOrderAt) localStorage.setItem('today_trello_order_at', remoteTrelloOrderAt);
        // Re-apply order to current trelloTasks if loaded
        if (trelloTasks.length > 0) {
          const orderMap = new Map(remoteTrelloOrder.map((id, i) => [id, i]));
          trelloTasks.sort((a, b) => {
            const aIdx = orderMap.has(a.id) ? orderMap.get(a.id) : Infinity;
            const bIdx = orderMap.has(b.id) ? orderMap.get(b.id) : Infinity;
            return aIdx - bIdx;
          });
          renderTrello();
        }
      }

      // Zones: SOON and PAST (v5.0)
      // Union merge by task ID — most recent zoneChangedAt wins for conflicts
      // (remoteSoon and remotePast already declared above for zone-aware task filtering)
      // IMPORTANT: Exclude tasks that were deleted on either device
      // IMPORTANT: Exclude tasks that were pulled back to TODAY (exist in mergedTasks with newer timestamp)

      // Build map of merged manual tasks for zone exclusion checks
      const mergedTasksMap = new Map(mergedTasks.map(t => [t.id, t]));

      // Merge SOON: union by id, newest zoneChangedAt wins; skip deleted, pulled-back and PAST
      // tasks unless a newer revive timestamp proves the move (phantom-task guard, v2.27.0).
      // Both devices' Past entries must fence older Soon copies.
      const localPastAt = new Map(pastTasks.map(t => [t.id, t.zoneChangedAt || '']));
      const remotePastAt = new Map();
      for (const t of remotePast) {
        if (t.zoneChangedAt > (remotePastAt.get(t.id) || '')) remotePastAt.set(t.id, t.zoneChangedAt);
      }
      const _stillPast = (t) => {
        const localAt = localPastAt.get(t.id);
        const remoteAt = remotePastAt.get(t.id);
        // Local Past keeps ties; incoming Past must prove a newer move.
        return (localAt !== undefined && (!t.zoneChangedAt || t.zoneChangedAt <= localAt))
          || !!(remoteAt && (!t.zoneChangedAt || t.zoneChangedAt < remoteAt));
      };
      const soonMap = new Map();
      soonTasks.forEach(t => {
        if (!mergedDeletedMap.has(t.id) && !_stillPast(t)) soonMap.set(t.id, t);
      });
      remoteSoon.forEach(t => {
        if (mergedDeletedMap.has(t.id)) return; // Skip deleted tasks
        if (_stillPast(t)) return; // In local PAST and not a provably-newer revive
        // Skip if task was pulled back to TODAY more recently
        const inToday = mergedTasksMap.get(t.id);
        if (inToday && inToday.zoneChangedAt && (!t.zoneChangedAt || inToday.zoneChangedAt > t.zoneChangedAt)) return;
        const existing = soonMap.get(t.id);
        if (!existing || (t.zoneChangedAt && (!existing.zoneChangedAt || t.zoneChangedAt > existing.zoneChangedAt))) {
          soonMap.set(t.id, t);
        }
      });
      // Also remove any SOON tasks that are now in TODAY with newer timestamp
      for (const [id, task] of soonMap) {
        const inToday = mergedTasksMap.get(id);
        if (inToday && inToday.zoneChangedAt && (!task.zoneChangedAt || inToday.zoneChangedAt > task.zoneChangedAt)) {
          soonMap.delete(id);
        }
      }
      soonTasks = [...soonMap.values()].map(keepProgress);
      localStorage.setItem('today_soon', JSON.stringify(soonTasks));

      // Merge PAST: union by ID, most recent zoneChangedAt wins, exclude deleted and pulled-back
      const pastMap = new Map();
      pastTasks.forEach(t => {
        if (!mergedDeletedMap.has(t.id)) pastMap.set(t.id, t);
      });
      remotePast.forEach(t => {
        if (mergedDeletedMap.has(t.id)) return; // Skip deleted tasks
        // Skip if task is in TODAY or SOON with a newer (or untracked) zone-change
        const inToday = mergedTasksMap.get(t.id);
        if (inToday) {
          const todayAt = inToday.zoneChangedAt || '';
          const pastAt  = t.zoneChangedAt       || '';
          if (!pastAt || (todayAt && todayAt >= pastAt)) return;
        }
        const inSoon = soonMap.get(t.id);
        if (inSoon) {
          const soonAt = inSoon.zoneChangedAt || '';
          const pastAt = t.zoneChangedAt      || '';
          if (!pastAt || (soonAt && soonAt >= pastAt)) return;
        }
        const existing = pastMap.get(t.id);
        if (!existing || (t.zoneChangedAt && (!existing.zoneChangedAt || t.zoneChangedAt > existing.zoneChangedAt))) {
          pastMap.set(t.id, t);
        }
      });
      // Also remove any PAST tasks that are now in TODAY or SOON.
      // Guard: TODAY/SOON wins when (a) past has no zone timestamp (never explicitly moved there),
      // (b) only TODAY has a zone timestamp, or (c) TODAY's timestamp is newer.
      // Old guard required inToday.zoneChangedAt — tasks with no pull-back timestamp (normal
      // today tasks, old data) would be double-counted in both today and past. (BUG-086)
      for (const [id, task] of pastMap) {
        const inToday = mergedTasksMap.get(id);
        if (inToday) {
          const todayAt = inToday.zoneChangedAt || '';
          const pastAt  = task.zoneChangedAt    || '';
          if (!pastAt || (todayAt && todayAt >= pastAt)) { pastMap.delete(id); continue; }
        }
        const inSoon = soonMap.get(id);
        if (inSoon) {
          const soonAt = inSoon.zoneChangedAt || '';
          const pastAt = task.zoneChangedAt   || '';
          if (!pastAt || (soonAt && soonAt >= pastAt)) { pastMap.delete(id); }
        }
      }
      // Sort by zoneChangedAt descending, then apply age-based purge
      // so items expired locally don't get resurrected from remote on every sync
      pastTasks = [...pastMap.values()].map(keepProgress)
        .sort((a, b) => (b.zoneChangedAt || '').localeCompare(a.zoneChangedAt || ''));
      // Tombstone purged items via mergedDeletedMap — NOT a direct localStorage write,
      // which the merged-log persist below would clobber (BUG-054). The map write also
      // puts them in the next backup payload via _getDeletedIds().
      _purgePast().forEach(p => {
        if (!mergedDeletedMap.has(p.id)) mergedDeletedMap.set(p.id, p.at);
      });
      // _purgePast() calls _savePast() internally when items are removed;
      // save unconditionally here to cover the no-purge path
      localStorage.setItem('today_past', JSON.stringify(pastTasks));

      // Refresh badges when progress arrived; heal a stale remote snapshot when local won.
      const survivingTasks = new Map([...mergedTasks, ...soonTasks, ...pastTasks].map(t => [t.id, t]));
      if (progressCopies.some(task => {
        const kept = survivingTasks.get(task.id);
        return kept && ['focusSessions', 'lastActive'].some(field => (Number(kept[field]) || 0) !== (Number(task[field]) || 0));
      })) _changed = true;

      // Re-render zones if visible
      if (typeof renderSoon === 'function') renderSoon();
      if (typeof renderPast === 'function') renderPast();

      // Persist merged operation logs
      localStorage.setItem('today_deleted_ids',   JSON.stringify([...mergedDeletedMap.entries()].map(([id,at]) => ({id,at}))));
      localStorage.setItem('today_unchecked_ids', JSON.stringify([...mergedUncheckedMap.entries()].map(([id,at]) => ({id,at}))));
      localStorage.setItem('today_checked_ids',   JSON.stringify([...mergedCheckedMap.entries()].map(([id,at]) => ({id,at}))));

      // DOM updates
      const mergedTaskIds = new Set(mergedTasks.map(t => t.id));

      manualTasks.forEach(t => {
        if (!mergedTaskIds.has(t.id)) {
          const el = document.querySelector(`.task[data-taskid="${CSS.escape(t.id)}"]`);
          if (el) _rowExit(el);
        }
      });

      const brandNew = mergedTasks.filter(t => !localIds.has(t.id));
      if (brandNew.length > 0) {
        const listEl = $.manualList;
        const empty  = $.manualEmpty;
        brandNew.forEach(t => {
          const tmp = document.createElement('div');
          tmp.innerHTML = Today.use('connections').taskHTML(t, 'manual');
          const row = tmp.firstElementChild;
          listEl.appendChild(row);
          _rowEnter(row);
        });
        if (empty) empty.style.display = 'none';
      }

      const prevTaskIds = new Set(manualTasks.map(t => t.id));
      const nextTaskIds = new Set(mergedTasks.map(t => t.id));
      if (prevTaskIds.size !== nextTaskIds.size || [...nextTaskIds].some(id => !prevTaskIds.has(id))) _changed = true;

      // Also check if ORDER changed (same IDs but different sequence)
      if (!_changed && manualTasks.length === mergedTasks.length) {
        for (let i = 0; i < manualTasks.length; i++) {
          if (manualTasks[i].id !== mergedTasks[i].id) {
            _changed = true;
            break;
          }
        }
      }

      // A task in PAST is "done" for today only if it was checked today (evening triage).
      // Earlier days' done ids have no check history left after a device rolls over, so the
      // union fallback above would let a not-yet-rolled-over device restore them (BUG-171).
      // This mirrors applyNewDayCleanup, which removes those ids when it graduates the tasks.
      const _mergeDay = _localISO(), _todayTasks = new Set(mergedTasks.map(t => t.id));
      for (const t of pastTasks) {
        const at = mergedCheckedMap.get(t.id);
        if (mergedDoneIds.has(t.id) && !_todayTasks.has(t.id) && !(at && _localISO(new Date(at)) === _mergeDay)) mergedDoneIds.delete(t.id);
      }

      const prevDone = JSON.stringify([...doneIds].sort());
      const nextDone = JSON.stringify([...mergedDoneIds].sort());
      if (prevDone !== nextDone) _changed = true;

      manualTasks = mergedTasks;
      _saveManual();
      // Adopt remote reorder stamp when remote order won, so the next merge compares
      // against it rather than re-winning off a stale local stamp (mirrors Trello, BUG-042).
      if (!_localWinsOrder && _remoteOrderAt) localStorage.setItem('today_manual_order_at', _remoteOrderAt);

      doneIds = mergedDoneIds;
      _saveDone();

      // Stats: take max of each counter (both devices may have added focus time)
      // Flow rate is calculated live from visible tasks, not stored
      const localFocusMins  = parseInt(localStorage.getItem('stat_focus_mins_today')  || '0');
      const localFocusDate = localStorage.getItem('stat_focus_mins_date') || '';
      const localStreak     = parseInt(localStorage.getItem('stat_streak')            || '1');
      const localStreakDate  = localStorage.getItem('stat_streak_date') || '';

      const remoteFocusMins = parseInt(data.stat_focus_mins_today  || '0');
      const remoteStreak    = parseInt(data.stat_streak            || '1');
      const remoteStreakDate = data.stat_streak_date || '';

      // Max wins — but ONLY merge focus mins if the remote data is from today.
      // Without this guard, yesterday's backed-up total (e.g. 45min) would restore
      // after midnight when local resets to 0 but remote still holds the old value.
      const remoteFocusDate = data.stat_focus_mins_date || '';
      const remoteFocusMinsToday = remoteFocusDate === _getAppDay() ? remoteFocusMins : 0;

      // Compare only same-day values. Yesterday's larger (or equal) local
      // counter must not hide a smaller total actually earned today remotely.
      const adoptingToday = remoteFocusDate === _getAppDay() && localFocusDate !== _getAppDay();
      const mergedFocusMins = adoptingToday
        ? remoteFocusMinsToday
        : Math.max(localFocusMins, remoteFocusMinsToday);
      if (localFocusDate === _getAppDay() && localFocusMins > remoteFocusMinsToday) _changed = true;
      const mergedStreakDate = remoteStreakDate > localStreakDate ? remoteStreakDate : localStreakDate;
      // Streak count: only adopt remote's count when remote's date is at least as recent
      // as local's. If remote is older (stale device), its count may reflect a streak the
      // current device already correctly reset via applyNewDayCleanup() — the ticker path
      // runs cleanup BEFORE sync, so Math.max would re-inflate the reset value every tick.
      // Same-day (remoteDate === localDate) takes Math.max, which is correct (BUG-020 guard).
      const mergedStreak = remoteStreakDate >= localStreakDate
        ? Math.max(localStreak, remoteStreak)
        : localStreak;
      // Done count is NOT merged here — it derives from checked_ids, which merge by timestamp
      // union below. Math.max on a monotonic counter was what inflated it (retired v2.18.21).

      if (mergedFocusMins !== localFocusMins || adoptingToday) {
        // Value/date adoption is one operation, even when the number is equal.
        // Bank the previous dated counter before replacing either field.
        if (localFocusDate && localFocusDate !== _getAppDay() && localFocusMins > 0) {
          localStorage.setItem('today_daily_history', JSON.stringify(_mergeDailyHistory(
            safeJSON('today_daily_history', []), [],
            {stat_focus_mins_date:localFocusDate,stat_focus_mins_today:localFocusMins},
          )));
        }
        localStorage.setItem('stat_focus_mins_today', String(mergedFocusMins));
        localStorage.setItem('stat_focus_mins_date', _getAppDay());
        _changed = true;
      }
      if (mergedStreak !== localStreak || mergedStreakDate !== localStreakDate) {
        localStorage.setItem('stat_streak', String(mergedStreak));
        localStorage.setItem('stat_streak_date', mergedStreakDate);
        _changed = true;
      }

      // Triage history: union merge by timestamp
      if (data.triage_history && Array.isArray(data.triage_history)) {
        const localHistory = safeJSON('today_triage_history', []);
        const localTs = new Set(localHistory.map(h => h.ts));
        const remoteNew = data.triage_history.filter(h => h.ts && !localTs.has(h.ts));
        if (remoteNew.length > 0) {
          const merged = [...localHistory, ...remoteNew]
            .sort((a, b) => new Date(b.ts) - new Date(a.ts))
            .slice(0, 50);
          localStorage.setItem('today_triage_history', JSON.stringify(merged));
        }
      }

      // Daily history: union merge by date (week grid cross-device, BUG-036)
      if (Array.isArray(data.daily_history) || data.stat_focus_mins_date) {
        const localDaily  = safeJSON('today_daily_history', []);
        const mergedDaily = _mergeDailyHistory(localDaily, data.daily_history, data);
        // A stale upload can lower the shared backup without changing this
        // device's richer local row. Repair that backup too, through the normal
        // queued save; otherwise the next fresh device still receives zero.
        const incomingFocus = new Map(_mergeDailyHistory([], data.daily_history, data)
          .map(row => [row.date, row.focusMins || 0]));
        if (mergedDaily.some(row => (row.focusMins || 0) > (incomingFocus.get(row.date) || 0))) _changed = true;
        if (JSON.stringify(mergedDaily) !== JSON.stringify(localDaily)) {
          localStorage.setItem('today_daily_history', JSON.stringify(mergedDaily));
          _changed = true;
        }
      }

      // Trello focus map: union merge so un-dimmed cards propagate across devices
      // Date-guarded — avoids yesterday's focus restoring after the other device's day-cleanup
      const _remoteFocusMapDate = data.today_trello_focus_date || '';
      if (_remoteFocusMapDate === _getAppDay() && data.today_trello_focus && typeof data.today_trello_focus === 'object') {
        const _localFocusMap = safeJSON('today_trello_focus', {});
        const _mergedFocusMap = { ..._localFocusMap };
        let _focusMapChanged = false;
        for (const [_fid, _fv] of Object.entries(data.today_trello_focus)) {
          if (!_mergedFocusMap[_fid] || _fv > _mergedFocusMap[_fid]) { _mergedFocusMap[_fid] = _fv; _focusMapChanged = true; }
        }
        if (_focusMapChanged) { _setTrelloFocus(_mergedFocusMap); renderTrello(); _changed = true; }
      }

      // Trello first-seen map: union merge, MIN timestamp wins (BUG-049)
      // A card's true first-seen is the EARLIEST any device saw it. No date guard — first-seen
      // persists across days by design (that's how the card ages).
      if (data.today_trello_firstseen && typeof data.today_trello_firstseen === 'object') {
        const _localFS = safeJSON('today_trello_firstseen', {});
        const _mergedFS = { ..._localFS };
        let _fsChg = false;
        for (const [_id, _ts] of Object.entries(data.today_trello_firstseen)) {
          if (!_mergedFS[_id] || _ts < _mergedFS[_id]) { _mergedFS[_id] = _ts; _fsChg = true; }
        }
        if (_fsChg) { _setTrelloFirstSeen(_mergedFS); renderTrello(); _changed = true; }
      }

      // Trello last-active: MAX-merge (BUG-064)
      // Mirror image of first-seen above: the newest activity on ANY device un-ages the card,
      // so a focus session on the phone doesn't get undone by the laptop's older value.
      if (data.today_trello_lastactive && typeof data.today_trello_lastactive === 'object') {
        const _localLA = _getTrelloLastActive();
        const _mergedLA = { ..._localLA };
        let _laChg = false;
        for (const [_id, _ts] of Object.entries(data.today_trello_lastactive)) {
          if (!_mergedLA[_id] || _ts > _mergedLA[_id]) { _mergedLA[_id] = _ts; _laChg = true; }
        }
        if (_laChg) { _setTrelloLastActive(_mergedLA); renderTrello(); _changed = true; }
      }

      // Trello focus total: MAX-merge, no date guard
      // Lifetime session counts persist across days — highest count on any device wins.
      if (data.today_trello_focus_total && typeof data.today_trello_focus_total === 'object') {
        const _localFT = _getTrelloFocusTotal();
        const _mergedFT = { ..._localFT };
        let _ftChg = false;
        for (const [_id, _cnt] of Object.entries(data.today_trello_focus_total)) {
          if (!_mergedFT[_id] || _cnt > _mergedFT[_id]) { _mergedFT[_id] = _cnt; _ftChg = true; }
        }
        if (_ftChg) { _setTrelloFocusTotal(_mergedFT); renderTrello(); _changed = true; }
      }

      // Triage dismissed: sync across devices
      // If remote shows triage was dismissed today (or more recently), apply it locally
      const remoteDismissed = data.triage_dismissed || '';
      const localDismissed = localStorage.getItem('triage_dismissed') || '';
      const today = _getAppDay();
      if (remoteDismissed === today && localDismissed !== today) {
        localStorage.setItem('triage_dismissed', remoteDismissed);
        triageDismissedToday = true;
        _changed = true;
        // Hide triage bar AND overlay if showing
        const triageBar = document.getElementById('triageBar');
        const triageOverlay = document.getElementById('triageOverlay');
        if (triageBar) { triageBar.classList.remove('visible'); triageBar.classList.add('hidden'); }
        if (triageOverlay) triageOverlay.classList.add('hidden');
      } else if (localDismissed === today && remoteDismissed !== today) {
        // A stale device can overwrite the single Dropbox snapshot without today's
        // dismissal. Keep the local completion and report a merge change so the
        // normal retrying autosave path heals the remote copy.
        _changed = true;
      }

      // User names: last-write-wins via user_names_at timestamp
      // Remote wins if its timestamp is strictly newer; fallback fill-if-empty for
      // old backups that predate the timestamp field (user_names_at = '').
      const _remoteNamesAt = data.user_names_at || '';
      const _localNamesAt  = localStorage.getItem('user_names_at') || '';
      const _incomingNames = Array.isArray(data.user_names) && data.user_names.length
        ? data.user_names
        : (data.user_name ? [data.user_name] : []);
      if ((_remoteNamesAt && _remoteNamesAt > _localNamesAt) ||
          (!_remoteNamesAt && !localStorage.getItem('today_user_names'))) {
        if (_incomingNames.length) {
          localStorage.setItem('today_user_names', JSON.stringify(_incomingNames));
          localStorage.setItem('today_user_name', _incomingNames[0]);
          if (_remoteNamesAt) localStorage.setItem('user_names_at', _remoteNamesAt);
        }
      }

      // Per-day nudge dismissals: sync across devices (BUG-051/053)
      // Driven by _DISMISS_SYNC — the same registry that puts these fields in the
      // backup payload, so payload and merge can't drift apart per surface again.
      const _todayISO = _localISO();
      // Legacy backups have no source day. Ignore their flags rather than turning
      // a prior-day dismissal into today's; an updated device will write a dated
      // snapshot on its next backup.
      if (data.per_day_dismiss_date === _todayISO) {
        _DISMISS_SYNC.forEach(d => {
          if ((data[d.field] || '') === '1' && !localStorage.getItem(d.prefix + _todayISO)) {
            localStorage.setItem(d.prefix + _todayISO, '1');
            if ($[d.el]) $[d.el].classList.remove('visible', 'show');
          }
        });
      }

      // Trello config: fill-if-empty so a new device picks up existing Trello setup
      if (!localStorage.getItem('trello_config') && data.trello_config && typeof data.trello_config === 'object' && Object.keys(data.trello_config).length) {
        localStorage.setItem('trello_config', JSON.stringify(data.trello_config));
      }

      // Full appMemory merge: patterns, inferences, moments, keywords
      _mergeAppMemory(data.memory);

      // Day review + AI nudge
      // day_review: fill-if-empty (local is the authoritative current-session record)
      if (data.day_review && !localStorage.getItem('today_day_review')) {
        localStorage.setItem('today_day_review', JSON.stringify(data.day_review));
      }
      // day_nudge_ai: remote always wins — first device to open the app generates
      // the line and pushes it; all other devices should show the same sentence.
      // Fill-if-empty caused each device to independently generate and keep its own
      // AI line, making the nudge differ across PWA instances on the same day.
      const _aiNudgeKey = 'day_nudge_ai_' + _todayISO;
      // day_nudge_ai_date guards against cross-day contamination: without it, Day D's
      // text gets written to Day D+1's cache key on sync and re-uploaded, perpetuating
      // indefinitely. Old Dropbox files (no date field) get undefined ≠ _todayISO → skip.
      if (data.day_nudge_ai && data.day_nudge_ai_date === _todayISO) {
        localStorage.setItem(_aiNudgeKey, data.day_nudge_ai);
        if (typeof checkDayNudge === 'function') checkDayNudge();
        // About's Today block shows this line — refresh live if the panel is open
        if (Today.use('sidebar').isOpen('about')) Today.use('about').renderInfoStats();
      }
      // Sunday reflection / Monday intention: remote always wins, same reasoning as
      // day_nudge_ai — one device's generated text becomes the day's text everywhere
      // (BUG-057: About's This week / New week block differed between devices).
      let _weekBlockSynced = false;
      const _expectedWeekPolicy = window._weekReflectionPolicy || '';
      if (_expectedWeekPolicy && data.week_reflection_policy === _expectedWeekPolicy) {
        const _weekPolicyKey = 'week_policy_' + _todayISO;
        if (localStorage.getItem(_weekPolicyKey) !== _expectedWeekPolicy) {
          localStorage.setItem(_weekPolicyKey, _expectedWeekPolicy);
          _pruneLS('week_policy_', _weekPolicyKey);
          _weekBlockSynced = true;
        }
        if (data.week_reflection && data.week_reflection !== localStorage.getItem('week_reflection_' + _todayISO)) {
          localStorage.setItem('week_reflection_' + _todayISO, data.week_reflection);
          _pruneLS('week_reflection_', 'week_reflection_' + _todayISO);
          _weekBlockSynced = true;
        }
      }
      if (data.monday_intention && data.monday_intention !== _aiSurfaceGet('monday_intention')) {
        _aiSurfaceSet('monday_intention', data.monday_intention);
        _weekBlockSynced = true;
      }
      // Week theme for Noticed (v2.39.0) — same remote-always-wins reasoning, keyed
      // per calendar week via _aiWeekKey (see backup-payload comment; key differs from
      // week_reflection/monday_intention's per-day key). _aiSurfaceSet handles prune.
      if (data.week_theme_ai && data.week_theme_ai !== _aiSurfaceGet('week_theme_ai')) {
        _aiSurfaceSet('week_theme_ai', data.week_theme_ai);
        _weekBlockSynced = true;
      }
      if (_weekBlockSynced && Today.use('sidebar').isOpen('about')) Today.use('about').renderInfoStats();

      // Full re-render if tasks were added or removed — surgical patch is not enough
      if (_changed) {
        Today.use('connections').renderManual();
      } else {
        // Only done state changed — patch in place, no DOM rebuild needed
        document.querySelectorAll('.task[data-taskid]').forEach(el => {
          el.classList.toggle('done', doneIds.has(el.dataset.taskid));
        });
      }

      // Re-filter Trello tasks — done+overdue cards checked BEFORE today should disappear.
      // Cards checked TODAY should persist until end of day (same grace as due-today cards).
      // loadTrello may have run before Dropbox sync completed, so it used stale doneIds.
      if (trelloTasks.length > 0) {
        const today = new Date(); today.setHours(0,0,0,0);
        const checkedIds = safeJSON('today_checked_ids', []);
        const prevLen = trelloTasks.length;
        trelloTasks = trelloTasks.filter(t => {
          if (!doneIds.has(t.id)) return true; // Not done — keep
          if (!t.due) return true; // No due date — keep
          const d = new Date(t.due); d.setHours(0,0,0,0);
          if (d.getTime() >= today.getTime()) return true; // Due today or future — keep
          // Overdue + done — keep only if checked today
          const entry = checkedIds.find(e => e.id === t.id);
          if (entry && entry.at) {
            const checkedDate = new Date(entry.at); checkedDate.setHours(0,0,0,0);
            if (checkedDate.getTime() === today.getTime()) return true; // Checked today — keep until EOD
          }
          return false; // Checked before today — evict
        });
        if (trelloTasks.length !== prevLen) renderTrello();
      }
      if (Today.use('reflections')._reflectionMergeRemote(data)) _changed = true;

      updateStats();
      if (Today.has('habit-tasks') && Today.use('habit-tasks').merge(data.habit_tasks_v1)) _changed = true;

      // Enrichment cache — MAX by fetchedAt; existing local entry wins if it's newer
      if (data.task_enrichments && typeof data.task_enrichments === 'object') {
        let _enrichChanged = false;
        for (const [id, entry] of Object.entries(data.task_enrichments)) {
          if (!entry || typeof entry.fetchedAt !== 'number') continue;
          const key = 'agent_enrichment_' + id;
          const local = safeJSON(key, null);
          if (!local || entry.fetchedAt > local.fetchedAt) {
            localStorage.setItem(key, JSON.stringify(entry));
            _enrichChanged = true;
          }
        }
        if (_enrichChanged && window._agentRestoreAllIndicators) window._agentRestoreAllIndicators();
      }

      return _changed;
    }

    // Restore
    async function dropboxRestore(fromSync) {
      await _dropboxEnsureToken();
      const token = localStorage.getItem('dropbox_token');
      if (!token) { if (!fromSync) dropboxShowMsg('Not connected. Click Connect Dropbox first.', 'error'); return; }
      if (!fromSync) dropboxShowMsg('Fetching backup…', 'success');

      try {
        const res = await fetch('https://content.dropboxapi.com/2/files/download', {
          method: 'POST',
          headers: {
            'Authorization':   `Bearer ${token}`,
            'Dropbox-API-Arg': JSON.stringify({ path: DROPBOX_FILE }),
          },
        });

        if (res.status === 401) {
          localStorage.setItem('dropbox_token_expired', '1');
          Today.use('connections').renderConnections();
          if (!fromSync) {
            localStorage.removeItem('dropbox_token');
            localStorage.removeItem('dropbox_token_expired');
            Today.use('connections').renderConnections();
            dropboxShowMsg('Session expired — please reconnect.', 'error'); Today.use('connections').renderConnections();
          }
          return;
        }
        if (res.status === 409) {
          if (!fromSync) dropboxShowMsg('No backup found. Make a backup first.', 'error');
          return;
        }
        if (!res.ok) throw new Error(`Dropbox ${res.status}`);

        const data = await res.json();
        let downloadedRev = null;
        try { downloadedRev = JSON.parse(res.headers.get('Dropbox-API-Result') || 'null')?.rev || null; }
        catch (_) { /* No revision is safer than acknowledging an unread snapshot. */ }

        if (fromSync) {
          // No timestamp guard here — mergeRemoteData() handles conflicts correctly
          // regardless of file age. The old guard (reject if remote older than local)
          // was correct under last-write-wins but breaks union merge: it would cause
          // device B to never see tasks device A added before B's last edit.
          // Rev change in syncDropbox() already ensures we only run when something changed.

          // Union merge via shared mergeRemoteData() — handles tasks, deletes, check/uncheck
          // Only push back if the merge actually changed local state — avoids rev churn
          // where every device rewrites the file every 7s even when nothing changed.
          const changed = mergeRemoteData(data);
          if (changed) dropboxAutoSave();
          // Re-check Trello cards against the now-merged doneIds (BUG-060, extended):
          // a task completed only inside TODAY (never archived on the real Trello
          // board) never changes the board's dateLastActivity, so syncTrello() never
          // re-fetches to pick up the completion — this periodic Dropbox merge is the
          // only thing that ever learns about it, and nothing else in the 7s tick
          // re-filters trelloTasks against the corrected doneIds without this call.
          if (typeof _reconcileTrelloAfterMerge === 'function') _reconcileTrelloAfterMerge();

        } else {
          // Manual restore — full overwrite, exactly what the user expects
          Today.use('connections')._mergeNudgeVoice(data.nudge_voice);
          _mergeAssistantList(data.assistant_list);
          manualTasks = Array.isArray(data.manual_tasks) ? data.manual_tasks : [];
          doneIds     = new Set(Array.isArray(data.done_ids) ? data.done_ids : []);
          localStorage.setItem('today_manual',        JSON.stringify(manualTasks));
          // Take remote's reorder stamp wholesale too, so a later sync merge doesn't
          // treat this restored order as stale and re-sort it (mirrors trello_order_at below).
          if (data.manual_order_at) localStorage.setItem('today_manual_order_at', data.manual_order_at);
          _saveDone();
          localStorage.setItem('today_deleted_ids',   JSON.stringify(Array.isArray(data.deleted_ids)   ? data.deleted_ids   : []));
          localStorage.setItem('today_unchecked_ids', JSON.stringify(Array.isArray(data.unchecked_ids) ? data.unchecked_ids : []));
          localStorage.setItem('today_checked_ids',   JSON.stringify(Array.isArray(data.checked_ids)   ? data.checked_ids   : []));
          // Manual restore doesn't go through mergeRemoteData() — doneIds/checked_ids
          // above are a wholesale overwrite instead — but trelloTasks (already in
          // memory from before the restore) is never touched by this branch either
          // way, so it needs the same post-merge reconcile (BUG-060, extended).
          if (typeof _reconcileTrelloAfterMerge === 'function') _reconcileTrelloAfterMerge();
          if (data.trello_config)         localStorage.setItem('trello_config',         JSON.stringify(data.trello_config));
          // Trello order — full restore takes remote wholesale, including its reorder stamp (BUG-042)
          if (Array.isArray(data.trello_order)) {
            localStorage.setItem('today_trello_order', JSON.stringify(data.trello_order));
            if (data.trello_order_at) localStorage.setItem('today_trello_order_at', data.trello_order_at);
          }
          // Trello focus map — date-guarded (daily reset), restores which cards were worked today
          const _restoreFocusMapDate = data.today_trello_focus_date || '';
          if (_restoreFocusMapDate === _getAppDay() && data.today_trello_focus && typeof data.today_trello_focus === 'object') {
            localStorage.setItem('today_trello_focus', JSON.stringify(data.today_trello_focus));
            localStorage.setItem('today_trello_focus_date', _restoreFocusMapDate);
          } else {
            localStorage.removeItem('today_trello_focus');
            localStorage.removeItem('today_trello_focus_date');
          }
          // Trello first-seen map — take remote wholesale (no date guard; persists across days).
          // The next sync tick MIN-merges any local-only entries (BUG-049).
          if (data.today_trello_firstseen && typeof data.today_trello_firstseen === 'object') {
            localStorage.setItem('today_trello_firstseen', JSON.stringify(data.today_trello_firstseen));
          }
          // Same treatment for last-active; next sync tick MAX-merges local-only entries (BUG-064).
          if (data.today_trello_lastactive && typeof data.today_trello_lastactive === 'object') {
            localStorage.setItem('today_trello_lastactive', JSON.stringify(data.today_trello_lastactive));
          }
          // Lifetime Trello focus totals — take remote wholesale; next sync tick MAX-merges local-only.
          if (data.today_trello_focus_total && typeof data.today_trello_focus_total === 'object') {
            localStorage.setItem('today_trello_focus_total', JSON.stringify(data.today_trello_focus_total));
          }
          // Stats (flow_rate is calculated live from visible tasks, not stored)
          // Explicit Restore may replace today's counter, but must first bank
          // a past-day local counter and keep an adopted value/date together.
          const beforeRestoreHistory = safeJSON('today_daily_history', []);
          const bankedRestoreHistory = _mergeDailyHistory(beforeRestoreHistory, [], {
            stat_focus_mins_date:localStorage.getItem('stat_focus_mins_date') || '',
            stat_focus_mins_today:localStorage.getItem('stat_focus_mins_today') || '0',
          });
          if (JSON.stringify(bankedRestoreHistory) !== JSON.stringify(beforeRestoreHistory)) {
            localStorage.setItem('today_daily_history', JSON.stringify(bankedRestoreHistory));
          }
          // Date guard: only restore focus mins if the backup is from today,
          // same as mergeRemoteData — prevents yesterday's total restoring after midnight
          const _restoreFocusDate = data.stat_focus_mins_date || '';
          if (data.stat_focus_mins_today && _restoreFocusDate === _getAppDay()) {
            localStorage.setItem('stat_focus_mins_today', data.stat_focus_mins_today);
            localStorage.setItem('stat_focus_mins_date', _getAppDay());
          } else if (_restoreFocusDate !== _getAppDay()) {
            localStorage.setItem('stat_focus_mins_today', '0');
            localStorage.setItem('stat_focus_mins_date', _getAppDay());
          }
          if (data.stat_streak)            localStorage.setItem('stat_streak',            data.stat_streak);
          if (data.stat_streak_date)       localStorage.setItem('stat_streak_date',       data.stat_streak_date);
          // Done-today count derives from checked_ids (restored above) — nothing to restore here.
          // Habits
          if (Array.isArray(data.habits)) {
            habitsList       = data.habits;
            habitCompletions = (data.habit_completions && typeof data.habit_completions === 'object') ? data.habit_completions : {};
            habitEvents      = (data.habit_events      && typeof data.habit_events      === 'object') ? data.habit_events      : {};
            localStorage.setItem('today_habits',            JSON.stringify(habitsList));
            localStorage.setItem('today_habit_completions', JSON.stringify(habitCompletions));
            localStorage.setItem('today_habit_events',      JSON.stringify(habitEvents));
            localStorage.setItem('today_deleted_habit_ids', JSON.stringify(Array.isArray(data.deleted_habit_ids) ? data.deleted_habit_ids : []));
            if (Today.use('sidebar').isOpen('habits')) Today.use('habits').renderHabits();
          }
          // Restore zones — SOON and PAST (v5.0)
          if (Array.isArray(data.soon_tasks)) {
            soonTasks = data.soon_tasks;
            localStorage.setItem('today_soon', JSON.stringify(soonTasks));
            if (typeof renderSoon === 'function') renderSoon();
          }
          if (Array.isArray(data.past_tasks)) {
            pastTasks = data.past_tasks;
            localStorage.setItem('today_past', JSON.stringify(pastTasks));
            if (typeof renderPast === 'function') renderPast();
          }
          // Restore triage history
          if (Array.isArray(data.triage_history)) {
            const localHistory = safeJSON('today_triage_history', []);
            const localTs = new Set(localHistory.map(h => h.ts));
            const remoteNew = data.triage_history.filter(h => h.ts && !localTs.has(h.ts));
            if (remoteNew.length > 0) {
              const merged = [...localHistory, ...remoteNew]
                .sort((a, b) => new Date(b.ts) - new Date(a.ts))
                .slice(0, 50);
              localStorage.setItem('today_triage_history', JSON.stringify(merged));
            }
          }
          // Restore daily history (union by date — week grid cross-device, BUG-036)
          if (Array.isArray(data.daily_history) || data.stat_focus_mins_date) {
            const localDaily  = safeJSON('today_daily_history', []);
            const mergedDaily = _mergeDailyHistory(localDaily, data.daily_history, data);
            localStorage.setItem('today_daily_history', JSON.stringify(mergedDaily));
          }
          // Restore memory (merge with local) — delegates to _mergeAppMemory() which
          // is also called on every auto-sync tick. appMemory.noticed is intentionally
          // NOT merged (local-only gate; see v2.36.3 / BUG-058 comments in insights.js).
          _mergeAppMemory(data.memory);
          // stat_last_visit intentionally NOT restored — it's local device state.
          // Restoring it would cause applyNewDayCleanup() to re-run and delete today's tasks.
          Today.use('reflections')._reflectionMergeRemote(data);
          Today.use('connections').renderManual();
          renderTrello();
          updateStats();
          // The stamp below makes this device skip its new-day cleanup, which is also
          // where morning_nudge_count (local-only) gets set — so the nudge only ever
          // appeared on the first device to open in the morning. If this restore is the
          // device's first open of the day, do that one piece of bookkeeping here,
          // from the restored (freshest) state.
          if (localStorage.getItem('stat_last_visit') !== _getAppDay()) {
            const carried = manualTasks.filter(t => !doneIds.has(t.id)).length;
            if (carried > 0) localStorage.setItem('morning_nudge_count', carried);
            else localStorage.removeItem('morning_nudge_count');
          }
          // Prevent checkNewDay() from running new-day cleanup on the next tick
          // and filtering done tasks out of the state we just restored.
          localStorage.setItem('stat_last_visit', _getAppDay());
          if (Today.has('habit-tasks')) { Today.use('habit-tasks').merge(data.habit_tasks_v1); Today.use('habit-tasks').setReady(); }
          if (typeof checkDayNudge === 'function') checkDayNudge();
          // Re-check Sunday/habit badges too — same "init() ran before sync landed"
          // gap as the nudge: both read Dropbox-synced state (today_daily_history,
          // habitsList/habitCompletions) that's empty on a fresh device until now.
          if (typeof checkSundayNudge === 'function') checkSundayNudge();
          if (typeof checkHabitNudge === 'function') checkHabitNudge();
          // Enrichment cache — MAX by fetchedAt; existing local entry wins if it's newer
          if (data.task_enrichments && typeof data.task_enrichments === 'object') {
            for (const [id, entry] of Object.entries(data.task_enrichments)) {
              if (!entry || typeof entry.fetchedAt !== 'number') continue;
              const key = 'agent_enrichment_' + id;
              const local = safeJSON(key, null);
              if (!local || entry.fetchedAt > local.fetchedAt) localStorage.setItem(key, JSON.stringify(entry));
            }
            if (window._agentRestoreAllIndicators) window._agentRestoreAllIndicators();
          }
          if (window._dbxSetRev) window._dbxSetRev(downloadedRev);
          dropboxShowMsg('Restore complete ✓', 'success');
        }
        return { rev:downloadedRev };

      } catch(e) {
        _logSyncError('Dropbox', 'Restore: ' + e.message);
        if (!fromSync) dropboxShowMsg('Restore failed: ' + (e.message || 'unknown error'), 'error');
      }
    }

    // Live sync
    // Visibility-based polling: re-syncs when tab regains focus or every 7s while
    // active. Background tabs are completely silent — no network, no battery drain.
      let   ticker         = null;
      let   lastDropboxRev = null;
      let   _wakeSyncSilent = false; // suppress red dot for transient wake failures
      window._isWakeSyncSilent = () => _wakeSyncSilent;
      window._setWakeSyncSilent = (v) => { _wakeSyncSilent = v; };
      let   lastTrelloDate = null;

      // Trello: cheap activity check first, full fetch only if board changed
      async function syncTrello() {
        if (!navigator.onLine) return; // don't attempt fetches when offline
        const cfg = _syncCfg; // use cached config — avoids localStorage read every 7s tick
        if (!cfg || !cfg.apiKey || !cfg.apiToken || !cfg.boardId) return;
        try {
          const res = await fetch(
            `https://api.trello.com/1/boards/${cfg.boardId}?fields=dateLastActivity&key=${cfg.apiKey}&token=${cfg.apiToken}`
          );
          if (!res.ok) return;
          const board = await res.json();
          const date  = board.dateLastActivity;
          if (!date || date === lastTrelloDate) return;
          lastTrelloDate = date;
          loadTrello(true);
        } catch(e) { _logSyncError('Trello', 'Sync: ' + e.message); }
      }

      // Dropbox: cheap rev check, only restore if file changed on another device
      async function syncDropbox() {
        if (!navigator.onLine) return;
        if (!_syncToken) return;
        // If there's a pending local backup, skip the pull — our local state is newer
        // than remote, and pulling would overwrite the unsaved drag/edit. The pending
        // backup will upload within 800ms and the next tick can sync normally.
        // (Fixes drag jump-back race on mobile PWA)
        if (_pendingBackup) return;
        try {
          await _dropboxEnsureToken();
          const token = localStorage.getItem('dropbox_token');
          if (!token) return;
          const res = await fetch('https://api.dropboxapi.com/2/files/get_metadata', {
            method:  'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: DROPBOX_FILE }),
          });
          if (!res.ok) return;
          const meta = await res.json();
          const rev  = meta.rev;
          if (!rev || rev === lastDropboxRev) return;
          const restored = await dropboxRestore(true);
          if (!restored) return;
          lastDropboxRev = restored.rev || rev;
          localStorage.setItem('last_sync_read', new Date().toISOString());
        } catch(e) { _logSyncError('Dropbox', 'Sync: ' + e.message); }
      }

      // A revision baseline must come from content actually uploaded or applied.
      window._dbxSetRev = function(rev) { lastDropboxRev = rev; };

      // Day boundary cleanup — uses midnight boundary (aligned with habits as of v2.12.74)
      function checkNewDay() {
        // Compute app day fresh each tick — a cached value set at module load would be
        // stale if the app stays open past midnight without a reload.
        const today = _getAppDay();
        if (localStorage.getItem('stat_last_visit') === today) return;
        // New-day settle (v2.83.0): snapshot the rows before the cleanup so graduating
        // ones can fade and collapse first, and age-bucket changes can ease after the
        // re-render instead of snapping. Helpers live in day-lifecycle.js.
        const _snap = (typeof window._newDaySnapshot === 'function') ? window._newDaySnapshot() : null;
        applyNewDayCleanup();
        // The header date is written once at init; a tab open across midnight would keep
        // yesterday's until a reload (BUG-097). Crossfade it to the new day here.
        if (typeof window._dateTagRefresh === 'function') window._dateTagRefresh(true);
        // An About panel left open across midnight keeps yesterday's poem otherwise.
        Today.use('about').renderDailyPoem();
        const _renderDay = () => {
          Today.use('connections').renderManual();
          if (_snap && typeof window._newDaySettle === 'function') window._newDaySettle(_snap);
        };
        if (_snap && typeof window._newDayCollapse === 'function') window._newDayCollapse(_snap, _renderDay);
        else _renderDay();
        // Trello age is a day-scale signal. Reconcile once at the actual day
        // boundary; network/state changes render through their owning paths.
        renderTrello();
        loadTrello(true);
        updateStats();
        // Refresh the nudge across midnight: a tab left open would keep yesterday's line because
        // _nudgeRendered blocks re-render, so reset it here.
        if (typeof window._nudgeOnNewDay === 'function') window._nudgeOnNewDay();
        if (typeof checkDayNudge === 'function') checkDayNudge();
      }

      // Cached values read once per sync cycle — avoids repeated localStorage access
      let _syncCfg   = null;
      let _syncToken = null;
      function _refreshSyncCache() {
        _syncCfg   = getSavedConfig();
        _syncToken = localStorage.getItem('dropbox_token');
      }

      function syncAll() {
        _refreshSyncCache();
        checkNewDay();
        syncTrello();
        syncDropbox().then(() => assistantTick()).catch(e => console.warn('[assistant]', e?.message));
        // DreamBank rides the sync tick (eng review D3): no listeners of its own, and
        // an empty queue costs one read. try/catch: tests may boot without the module.
        try { Today.use('dreambank').flush(); } catch (_) {}
      }

      // The person's assistant (assistant-inbox.js): loaded only while it is on, or to clean up after.
      async function assistantTick(now) {
        if (!safeJSON('today_assistant_list', null)?.on && !localStorage.getItem('today_assistant_sent')) return;
        const settled = () => navigator.onLine && !!lastDropboxRev && !_pendingBackup;
        if (!now && !settled()) return;
        await import('./assistant-inbox.js');
        await Today.use('assistant-inbox').tick(settled, now);
      }
      window._assistantTick = assistantTick;

      function startTicker() {
        if (ticker) return;
        ticker = setInterval(syncAll, INTERVAL_MS);
      }
      function stopTicker() {
        clearInterval(ticker);
        ticker = null;
      }

      // Expose sync controls for cross-scope access (window.focus handler, etc.)
      window._dbxSyncNow = () => syncAll();
      window._dbxResetRev = () => { lastDropboxRev = null; };

      let wakeTimer = null;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          clearTimeout(wakeTimer);
          // Check day boundary immediately — if app was suspended past midnight,
          // habits and tasks should roll over right away, not wait 9s for first tick. (v2.12.74)
          checkNewDay();
          // Reset rev baseline so syncDropbox does a full pull on return —
          // Dropbox CDN may lag, so rev could appear unchanged even when
          // another device wrote new data. (BUG-002 Path B)
          lastDropboxRev = null;
          _refreshSyncCache();
          // Sync on wake — but silently. After sleep, network may not be ready yet.
          // No red dot for transient wake failures. (BUG-003)
          _wakeSyncSilent = true;
          syncDropbox();
          syncTrello();
          renderTrello(); // reconcile day-scale age buckets immediately on wake
          setTimeout(() => { _wakeSyncSilent = false; }, 3000);
          // Unified wake handler — repaint, focus cleanup, triage, pending backup
          if (window._onWake) window._onWake();
          // Live meeting: verify the recorder survived suspension (iOS kills it on
          // screen lock). Direct call, not via _onWake — that path is debounced and
          // _appReady-gated; this check must run on every return to visible.
          Today.use('meeting')._meetingHealthCheck();
          // Start ticker
          wakeTimer = setTimeout(() => { startTicker(); }, 2000);
        } else {
          clearTimeout(wakeTimer);
          stopTicker();
          // Mark when a live meeting went hidden — if iOS kills the mic during
          // suspension, the honest note reports time kept up to this moment.
          if (typeof _mtg !== 'undefined' && _mtg && _mtg.live) _mtg.hiddenAt = Date.now();
        }
      });

      // On reconnect: push any offline mutations first, then refresh Trello, then resume sync
      window.addEventListener('online', async () => {
        const token       = localStorage.getItem('dropbox_token');
        const lastChange  = _getLastLocalChange();
        const lastBackup  = localStorage.getItem('last_successful_backup');

        // If local mutations happened after the last successful backup:
        // pull remote first, merge with local offline edits, then push merged result.
        // This preserves check/uncheck timestamps from the other device.
        if (token && lastChange && (!lastBackup || lastChange > lastBackup)) {
          try {
            const r = await fetch('https://content.dropboxapi.com/2/files/download', {
              method: 'POST',
              headers: {
                'Authorization':   `Bearer ${token}`,
                'Dropbox-API-Arg': JSON.stringify({ path: DROPBOX_FILE }),
              },
            });
            if (r.ok) {
              const remoteData = await r.json();
              mergeRemoteData(remoteData); // renderManual called inside if tasks changed
            }
          } catch(e) { /* push local as-is if fetch fails */ }
          await dropboxBackup(true);
          Today.use('connections').renderManual(); // always re-render after reconnect merge — DOM may be stale
          updateStats();
        } else if (token && Today.has('habit-tasks')) {
          // Give a suggestion from another device a chance to arrive before
          // retrying AI for the fallback shown while this device was offline.
          _refreshSyncCache();
          await syncDropbox();
        }
        if (token && Today.has('habit-tasks')) {
          void Today.use('habit-tasks').reconcile().catch(error => console.error('Habit daily tasks:', error));
        }

        // Refresh Trello so cached tasks get replaced with fresh data
        // fromSync=true: reconnect is a background event — transient errors must not open the config panel
        const cfg = getSavedConfig();
        if (cfg.apiToken && cfg.boardId) loadTrello(true);

        // Resume sync ticker (2s delay to let backup settle)
        clearTimeout(wakeTimer);
        wakeTimer = setTimeout(() => { syncAll(); startTicker(); }, 2000);
      });

      // On disconnect: stop ticker cleanly — navigator.onLine guards inside syncTrello/syncDropbox
      // already protect against stray fetches, but stopping is cleaner
      window.addEventListener('offline', () => {
        clearTimeout(wakeTimer);
        stopTicker();
        Today.use('connections')._applyOfflinePanel();
      });

      window.addEventListener('online', () => {
        Today.use('connections')._applyOfflinePanel();
      }, { capture: true });

      // Seed baselines before starting ticker so first tick has something to compare.
      // Was gated on window.load — but load waits for every subresource (icons, OG
      // image, all splash launch-screens), while the splash animation itself only
      // waits on fonts. That gap meant sync started later than it needed to, eating
      // into overlap with splash time instead of running fully in its shadow. Fires
      // right after init() instead — init() is synchronous, so this still can't run
      // before init() finishes; only the "wait for window.load" gate is removed.
      {
        // Defer heavy sync work to avoid blocking first interaction
        // Use setTimeout(0) to yield to the event loop after initial paint
        Today.ready('boot', async () => {
          // Sync bookkeeping that doesn't change what's on screen (rev seed + push-back
          // of local-only changes) is deferred until AFTER the splash gate fires — it
          // was adding 1–2 awaited round-trips (3 when the merged push ran) to every
          // splash, felt as a slow "explosion". Only the pull+merge gates the splash.
          let deferredSyncBookkeeping = null;
          try {
            const cfg = getSavedConfig();
            if (cfg.apiKey && cfg.apiToken && cfg.boardId) {
              const r = await fetch(`https://api.trello.com/1/boards/${cfg.boardId}?fields=dateLastActivity&key=${cfg.apiKey}`, {
                headers: { Authorization: `OAuth oauth_consumer_key="${cfg.apiKey}", oauth_token="${cfg.apiToken}"` }
              }).catch(() => null);
              if (r && r.ok) { const b = await r.json(); if (b) lastTrelloDate = b.dateLastActivity; }
            }
            const token = localStorage.getItem('dropbox_token');
            if (token) {
              // Always pull remote and merge on load — ensures fresh data after refresh
              // mergeRemoteData handles conflicts: union for tasks, most-recent-wins for done state
              try {
                await _dropboxEnsureToken();
                const freshToken = localStorage.getItem('dropbox_token');
                if (freshToken) {
                  const r = await fetch('https://content.dropboxapi.com/2/files/download', {
                    method: 'POST',
                    headers: {
                      'Authorization': `Bearer ${freshToken}`,
                      'Dropbox-API-Arg': JSON.stringify({ path: DROPBOX_FILE }),
                    },
                  });
                  if (r.ok) {
                    const remoteData = await r.json();
                    const changed = mergeRemoteData(remoteData);
                    // Re-check Trello cards against the now-merged doneIds — loadTrello()
                    // in init() ran before this restore landed, so on a fresh device an
                    // old completed-but-never-archived card can still be showing as active.
                    if (typeof _reconcileTrelloAfterMerge === 'function') _reconcileTrelloAfterMerge();
                    // Track when we last successfully pulled
                    localStorage.setItem('last_sync_read', new Date().toISOString());
                    deferredSyncBookkeeping = async () => {
                      try {
                        let rev = null;
                        try { rev = JSON.parse(r.headers.get('Dropbox-API-Result') || 'null')?.rev || null; }
                        catch (_) { /* Missing metadata leaves the next poll eligible. */ }
                        if (window._dbxSetRev) window._dbxSetRev(rev);
                        // If local had changes that weren't in remote, push merged result
                        // (dropboxBackup uses its own upload response's revision)
                        if (changed) await dropboxBackup(true);
                      } catch(e) { _logSyncError('Dropbox', 'Rev seed: ' + e.message); }
                    };
                  }
                }
              } catch(e) { _logSyncError('Dropbox', 'Initial pull: ' + e.message); }
            }
          } catch(e) { _logSyncError('Sync', 'Startup: ' + e.message); }

          // New-day cleanup runs here — AFTER Dropbox restore — so we always clean
          // the freshest data. Running it in init() before the restore caused done
          // tasks to reappear because the Dropbox pull overwrote the cleaned state.
          applyNewDayCleanup();
          if (Today.has('habit-tasks')) Today.use('habit-tasks').setReady();
          Today.use('connections').renderManual();
          updateStats();

          // Re-check triage now that sync and cleanup are done — init() ran too early
          // when doneIds might not have been merged yet, causing done tasks to appear
          Today.use('triage').checkTriageBar();
          // Re-check nudge — applyNewDayCleanup() sets morning_nudge_count but init()'s
          // checkDayNudge() ran before cleanup (count may have been missing/stale).
          // Mirrors what the Dropbox restore path already does at line 8700.
          // Mark the observation memory ready only now: Trello and other cold-start
          // callers may finish earlier, but generation must see the merged spokenLines.
          if (typeof checkDayNudge === 'function'
           && typeof checkDayNudge._setMemoryReady === 'function') checkDayNudge._setMemoryReady();
          if (typeof checkDayNudge === 'function') checkDayNudge();
          // Same fix, same reason, for the Sunday/habit badges — both read
          // Dropbox-synced state (today_daily_history, habitsList/habitCompletions)
          // that init()'s early call couldn't have seen yet on a fresh device.
          if (typeof checkSundayNudge === 'function') checkSundayNudge();
          if (typeof checkHabitNudge === 'function') checkHabitNudge();

          // Signal gate — what's on screen is correct, splash can dismiss if animation
          // also done. Bookkeeping and ticker start continue below, off the gate.
          window._onAppLoadDone && window._onAppLoadDone();

          if (deferredSyncBookkeeping) await deferredSyncBookkeeping();
          // Only start ticker after baselines are seeded — an unseeded rev would make
          // the first tick do a redundant full restore of data we just merged
          startTicker();
        }, 0);
      }

    window._setLastLocalChange = _setLastLocalChange;
    window._getTrelloFocus = _getTrelloFocus;
    window._setTrelloFocus = _setTrelloFocus;
    window._getTrelloFocusTotal = _getTrelloFocusTotal;
    window._setTrelloFocusTotal = _setTrelloFocusTotal;
    window._getTrelloFirstSeen = _getTrelloFirstSeen;
    window._setTrelloFirstSeen = _setTrelloFirstSeen;
    window._getTrelloLastActive = _getTrelloLastActive;
    window._setTrelloLastActive = _setTrelloLastActive;
    window._markTrelloActive = _markTrelloActive;
    window._trelloAgeBasis = _trelloAgeBasis;
    window._getDeletedIds = _getDeletedIds;
    window._addDeletedId = _addDeletedId;
    window._cleanupDeletedIds = _cleanupDeletedIds;
    window._cleanupHabitEvents = _cleanupHabitEvents;
    window._getUncheckedIds = _getUncheckedIds;
    window._addUncheckedId = _addUncheckedId;
    window._removeUncheckedId = _removeUncheckedId;
    window._getCheckedIds = _getCheckedIds;
    window._addCheckedId = _addCheckedId;
    window._removeCheckedId = _removeCheckedId;
    window._doneTodayCount = _doneTodayCount;
    window.dropboxAutoSave = dropboxAutoSave;
    if (window.Today) Today.define('dropbox-files', {
      explorationPath: `/Life Exploration${_env}/living.md`, ensureToken: _dropboxEnsureToken,
      dreamsDir: DREAMS_DIR, snapshotsDir: `/Morning Snapshots${_env}`, upload: _dbxDreamUpload, create: _dbxDreamCreate, update: _dbxDreamUpdate, move: _dbxDreamMove,
      remove: _dbxDreamDelete, download: _dbxDreamDownload, revisions: _dbxDreamRevisions,
      assistantDir: `/Assistant${_env}`, list: path => _dbxDreamCall(_dbxRpc('list_folder', { path }), true),
      makeFolder: path => _dbxDreamCall(_dbxRpc('create_folder_v2', { path, autorename: false })),
    });

    window.dropboxBackup = dropboxBackup;
    window.dropboxRestore = dropboxRestore;
    window.dropboxAuth = dropboxAuth;
    window.mergeRemoteData = mergeRemoteData;
  };
})();
