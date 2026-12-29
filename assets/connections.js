// TODAY — Config panel, privacy gate, AI provider config, connections rendering, and task HTML.
// Inert until index.html calls window._startConnections() before init().
(function() {
  'use strict';
  let started = false;
  window._startConnections = function() {
    if (started) return;
    started = true;
    // Two state vars live here: not wholesale-replaced by the Dropbox sync/merge layer.
    const _CONNECTIONS_PRIVACY_SEEN_KEY = 'today_connections_privacy_seen';
    let _connectionsPrivacyVisible = false;
    let _calendarModule = null;
    let _calendarLoaded = false;

    function _loadCalendar() {
      if (!_calendarModule) _calendarModule = import('./calendar.js').then(() => {
        const api = Today.use('calendar');
        _calendarLoaded = true;
        return api;
      }).catch(error => { _calendarModule = null; throw error; });
      return _calendarModule;
    }
    function _calendarAuth() {
      // Keep popup creation in the click gesture, before the lazy import/network await.
      const popup = window.open('about:blank', 'calendar_auth', 'width=600,height=700');
      if (!popup) { showStatus('Allow popups to connect Google Calendar.', 'error'); return; }
      _loadCalendar().then(calendar => calendar.auth(popup)).catch(() => {
        popup.close(); showStatus('Can\'t open Calendar. Try again.', 'error');
      });
    }
    function _calendarForget() {
      _loadCalendar().then(calendar => calendar.forget()).catch(() => {
        showStatus('Can\'t forget Calendar right now. Try again.', 'error');
      });
    }
    function _calendarRowHTML() {
      const connected = !!localStorage.getItem('calendar_refresh_token');
      const state = _calendarLoaded ? Today.use('calendar').connectionState()
        : localStorage.getItem('calendar_token_expired') === '1' && connected ? 'expired'
        : connected ? 'connected' : 'disconnected';
      const status = state === 'expired' ? 'Sign-in expired'
        : state === 'unavailable' ? 'Can\'t read Calendar right now'
        : connected ? 'Connected' : 'Read-only meeting context';
      return `<div class="connection-row${connected && state === 'connected' ? ' connected' : ''}">
        <div class="connection-row-info">
          <span class="connection-row-title${connected && state === 'connected' ? ' connected' : ''}">Google Calendar</span>
          <span class="connection-row-status">${esc(status)}</span>
        </div>
        <div class="connection-row-actions">
          ${!connected || state === 'expired' ? `<button class="btn-sm primary" data-today-click="connections.calendar-auth">${connected ? 'Reconnect' : 'Connect'}</button>` : ''}
          ${state === 'unavailable' ? '<button class="btn-sm" data-today-click="connections.calendar-retry">Retry</button>' : ''}
          ${connected ? '<button class="btn-sm btn-forget" data-today-click="connections.calendar-forget">Forget</button>' : ''}
        </div>
      </div>`;
    }
    // Opt-in only; never add an eager script or delay startup for Calendar.
    Today.ready('load', () => {
      if (localStorage.getItem('calendar_refresh_token')) _loadCalendar().then(calendar => calendar.init()).catch(() => {});
    }, { once: true });
    // All other state (manualTasks, doneIds, soonTasks, pastTasks, trelloTasks, $)
    // is wholesale-replaced by mergeRemoteData — must stay as inline globals.

    // AI provider config
    // Local keys/default; shared helpers are exported below.
    const AI_BUILD_PROVIDER   = 'claude';   // ← set to 'gemini' in public forks
    const AI_DEFAULT_PROVIDER = 'gemini';   // ← open-source default, never changes

    function _aiGetProvider() { return localStorage.getItem('today_ai_provider') || AI_DEFAULT_PROVIDER; }
    function _aiGetKey(provider) {
      const p = provider || _aiGetProvider();
      return localStorage.getItem('today_ai_key_' + p) || '';
    }
    function _aiIsConfigured() { return !!_aiGetKey(); }

    // Migrate legacy key slot + seed default provider on first visit
    (function() {
      const legacyKey = localStorage.getItem('today_ai_key');
      if (legacyKey) {
        const p = localStorage.getItem('today_ai_provider') || AI_BUILD_PROVIDER;
        if (!localStorage.getItem('today_ai_key_' + p)) localStorage.setItem('today_ai_key_' + p, legacyKey);
        localStorage.removeItem('today_ai_key');
      }
      if (!localStorage.getItem('today_ai_provider')) localStorage.setItem('today_ai_provider', AI_BUILD_PROVIDER);
    })();

    function setTrelloIcon(connected) {
      const btn = document.getElementById('trelloBtn');
      if (!btn) return;
      btn.innerHTML = connected ? _AI_STAR : '⚡︎';
      const action = btn.getAttribute('aria-expanded') === 'true' ? 'Close' : 'Open';
      btn.setAttribute('aria-label', connected ? `${action} connections, Trello connected` : `${action} connections`);
    }

    function syncActiveButtons() {
      const sb = Today.use('sidebar');
      const habitsOpen = sb.isOpen('habits');
      const configOpen = $.configPanel.classList.contains('open');
      $.configPanel.hidden=!configOpen;$.configPanel.setAttribute('aria-hidden',String(!configOpen));
      const infoOpen   = sb.isOpen('about');
      const memoryOpen = sb.isOpen('memory');
      const exploreOpen = sb.isOpen('explore');
      document.getElementById('habitsBtn').classList.toggle('active', habitsOpen);
      document.getElementById('trelloBtn').classList.toggle('active', exploreOpen);
      document.getElementById('infoBtn').classList.toggle('active',   infoOpen);
      $.todayLogo?.classList.toggle('active', memoryOpen);

      if (window._a11ySetDisclosure) {
        _a11ySetDisclosure('habitsBtn', null, habitsOpen);
        _a11ySetDisclosure('trelloBtn', null, exploreOpen);
        _a11ySetDisclosure('infoBtn',   null, infoOpen);
        _a11ySetDisclosure('todayLogo', null, memoryOpen);
      }

    }


    function _connectionsHaveCredentials() {
      const trelloConfig = safeJSON('trello_config', {});
      return !!(
        localStorage.getItem('trello_token') ||
        trelloConfig.apiToken ||
        localStorage.getItem('dropbox_token') ||
        localStorage.getItem('dropbox_refresh_token') ||
        localStorage.getItem('dropbox_token_expired') === '1' ||
        localStorage.getItem('gmail_token_expired') === '1' ||
        localStorage.getItem('gmail_access_token') ||
        localStorage.getItem('calendar_token_expired') === '1' ||
        localStorage.getItem('calendar_refresh_token') ||
        _aiGetKey('gemini') ||
        _aiGetKey('claude')
      );
    }

    function _renderConnectionsPrivacy() {
      if (_connectionsPrivacyVisible && _connectionsHaveCredentials()) {
        _connectionsPrivacyVisible = false;
      }
      const note = document.getElementById('connectionsPrivacyNote');
      if (note) note.style.display = _connectionsPrivacyVisible ? 'block' : 'none';
    }

    function _beginConnectionsPrivacyVisit() {
      const isFirstVisit = localStorage.getItem(_CONNECTIONS_PRIVACY_SEEN_KEY) !== '1';
      if (isFirstVisit) localStorage.setItem(_CONNECTIONS_PRIVACY_SEEN_KEY, '1');
      _connectionsPrivacyVisible = isFirstVisit && !_connectionsHaveCredentials();
      _renderConnectionsPrivacy();
    }

    function _endConnectionsPrivacyVisit() {
      _connectionsPrivacyVisible = false;
      _renderConnectionsPrivacy();
    }

    // The panel's styles live in connections.css (CSS architecture T7) and warm at idle; the
    // sidebar waits for them, so the panel never opens unstyled.
    document.addEventListener('today:boot-ready', () => {
      const warm = () => Today.use('styles').load('connections').catch(() => {});
      if (window.requestIdleCallback) requestIdleCallback(warm); else setTimeout(warm, 0);
    }, { once: true });

    // One settings panel, shown in the sidebar on its own or as a view inside Explore. It is
    // moved there while open and goes home before that content is replaced.
    let _panelHome = null;
    const PLUG = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><path d="M7 3v4M13 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 7h10v2.5a5 5 0 0 1-10 0V7z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 14.5V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    const BACK = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false"><path d="M12 5l-5 5 5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function placePanel(mount) {
      const panel = $.configPanel;
      _panelHome = { parent: panel.parentNode, next: panel.nextSibling };
      mount.append(panel);
      panel.classList.add('open'); _a11ySetDisclosure(null, panel, true);
      _markConnectionsNudgeSeen();
      renderConnections(); _aiRenderConfig();
      Today.use('meeting').renderMeetingNames();
    }
    function releasePanel() {
      if (!_panelHome) return;
      const panel = $.configPanel;
      _panelHome.parent.insertBefore(panel, _panelHome.next);
      panel.classList.remove('open'); _a11ySetDisclosure(null, panel, false);
      _panelHome = null;
      _endConnectionsPrivacyVisit();
      document.querySelectorAll('#statusMsg, #dropboxMsg').forEach(el => { el.textContent = ''; el.className = 'status-msg'; });
    }
    Today.use('sidebar').register('connections', {
      label: 'Connections', styles: 'connections',
      mount(container, from) {
        container.innerHTML = '<div class="ex-sheet-head"><h2 class="config-title" id="connectionsSheetTitle" tabindex="-1">⚡\uFE0E Connections</h2><button type="button" class="ex-hide" data-sidebar-close aria-label="Hide Connections"></button></div><div class="ex-sheet-scroll connections-view">' +
          (from ? `<button type="button" class="memory-item-btn connections-back" data-today-click="connections.back" data-panel="${from.id}" data-focus="${from.focus}" aria-label="Back to ${from.label}">${BACK}${from.label}</button>` : '') +
          '</div><div class="ex-sheet-foot"></div>';
        Today.use('sidebar').setCloseIcon(container.querySelector('[data-sidebar-close]'));
        _beginConnectionsPrivacyVisit();
        placePanel(container.querySelector('.connections-view'));
        container.querySelector('h2').focus({ preventScroll: true });
      },
      unmount: releasePanel,
    });
    // `from` {id, label, focus}: the panel its back link returns to, as in Explore.
    function toggleConfig(from) {
      const sidebar = Today.use('sidebar');
      if (sidebar.isOpen('connections')) sidebar.close(true); else sidebar.open('connections', from);
    }

    // Renders Trello + Dropbox in a compact layout based on connection state

    function _applyOfflinePanel() {
      const offline = !navigator.onLine;
      const banner = document.getElementById('offlineBanner');
      if (banner) banner.classList.toggle('visible', offline);

      // Disable/enable all CTAs in the connections panel and AI section
      const panel = document.getElementById('configPanel');
      if (panel) {
        panel.querySelectorAll('button:not(#offlineBanner *):not([data-today-click="connections.calendar-forget"])').forEach(btn => {
          btn.disabled = offline;
          btn.style.opacity = offline ? 'var(--opacity-dim)' : '';
          btn.style.cursor  = offline ? 'not-allowed' : '';
        });
        const aiInput = panel.querySelector('#aiApiKey');
        if (aiInput) {
          aiInput.disabled = offline;
          aiInput.style.opacity = offline ? 'var(--opacity-dim)' : '';
        }
      }
    }

    // Button nudge (Components.md § Button Nudges): the ✦ Explore button breathes
    // while a connection needs the user — an expired Gmail or Dropbox sign-in — until the
    // panel is opened that day; it returns the next day if the sign-in is still expired.
    // The plug button in Explore and Memory carries the same nudge, so
    // the breathing ✦ leads somewhere that is also breathing.
    function _connectionsNeedAttention() {
      const expired = localStorage.getItem('gmail_token_expired') === '1'
        || localStorage.getItem('dropbox_token_expired') === '1'
        || localStorage.getItem('calendar_token_expired') === '1';
      return expired && !localStorage.getItem('connections_nudge_seen_' + _localISO());
    }
    function _syncConnectionsNudge() {
      const on = _connectionsNeedAttention();
      document.getElementById('trelloBtn')?.classList.toggle('btn-icon-attention', on);
      for (const plug of document.querySelectorAll('#exConnections, #memoryConnections')) {
        plug.classList.toggle('btn-icon-attention', on);
        plug.setAttribute('aria-label', on ? 'Connections, a sign-in needs you' : 'Connections');
        plug.title = plug.getAttribute('aria-label');
        _syncAttentionPulse(plug);
      }
    }
    function _markConnectionsNudgeSeen() {
      localStorage.setItem('connections_nudge_seen_' + _localISO(), '1');
      _syncConnectionsNudge();
    }

    function renderConnections() {
      _syncConnectionsNudge(); // runs even while the panel is closed — expiry is noticed in the background
      // Background sync need not rebuild the closed panel.
      const configPanel = $.configPanel || document.getElementById('configPanel');
      if (configPanel && !configPanel.classList.contains('open')) return;

      const container = document.getElementById('connectionsContainer');
      if (!container) return;

      _renderConnectionsPrivacy();

      const trelloToken = localStorage.getItem('trello_token');
      const trelloConfig = getSavedConfig();
      const trelloHasBoard = !!(trelloConfig.boardId);

      const dropboxToken = localStorage.getItem('dropbox_token');
      const dropboxExpired = localStorage.getItem('dropbox_token_expired') === '1';
      const dropboxConnected = dropboxToken && !dropboxExpired;
      // Under the AI providers, in its own box: redrawing it never clears a half-typed key.
      const access = document.getElementById('assistantAccess');
      if (access) access.innerHTML = dropboxConnected ? _assistantRowHTML() : '';
      import('./morning-snapshot.js').then(() => Today.use('morning-snapshot').renderRow()).catch(() => {});

      const lastBackup = localStorage.getItem('last_successful_backup');
      const lastSyncRead = localStorage.getItem('last_sync_read');
      let backupStatus = '';
      if (lastBackup || lastSyncRead) {
        // Show the most recent of read or write
        const lastActivity = lastSyncRead && lastBackup 
          ? (new Date(lastSyncRead) > new Date(lastBackup) ? lastSyncRead : lastBackup)
          : (lastSyncRead || lastBackup);
        const mins = Math.round((Date.now() - new Date(lastActivity).getTime()) / 60000);
        backupStatus = mins < 1 ? 'just now' : mins < 60 ? `${mins}m ago` : `${Math.round(mins/60)}h ago`;
      }
      const gmailConnected = !!(typeof _gmailIsConnected === 'function' && _gmailIsConnected());

      // Both disconnected: side-by-side cards
      if (!trelloToken && !dropboxConnected) {
        container.innerHTML = `
          <div class="connections-grid">
            <div class="connection-card">
              <div class="connection-card-header">
                <span class="connection-card-title">Trello</span>
              </div>
              <div class="connection-card-hint">Pull today's cards automatically</div>
              <button class="btn-primary" data-today-click="connections.trello-auth">Connect</button>
            </div>
            <div class="connection-card">
              <div class="connection-card-header">
                <span class="connection-card-title">Dropbox</span>
              </div>
              <div class="connection-card-hint">Sync tasks across devices</div>
              <button class="btn-primary" data-today-click="connections.dropbox-auth">Connect</button>
            </div>
          </div>
          ${_gmailRowHTML(gmailConnected)}
          ${_calendarRowHTML()}`;
        _applyOfflinePanel();
        return;
      }

      // At least one connected: stacked layout
      let html = '';

      // Trello section
      if (trelloToken && trelloHasBoard) {
        // Connected with board — compact row
        const boardName = _getTrelloBoardName() || 'Board';
        const listName = trelloConfig.todayList || 'Due today';
        html += `
          <div class="connection-row connected">
            <div class="connection-row-info">
              <span class="connection-row-title connected">Trello</span>
              <span class="connection-row-status">${esc(boardName)} → ${esc(listName)}</span>
            </div>
            <span class="conn-check" aria-hidden="true">✓</span>
            <div class="connection-row-actions">
              <button class="btn-sm" data-today-click="connections.trello-load">Refresh</button>
              <button class="btn-sm btn-forget" data-today-click="connections.trello-clear">Forget</button>
            </div>
          </div>`;
      } else if (trelloToken) {
        // Connected but needs board selection — expanded
        html += `
          <div class="connection-expanded" id="trelloExpanded">
            <div class="connection-expanded-header">
              <span class="connection-expanded-title">Trello</span>
              <span class="connection-expanded-status">● Connected</span>
            </div>
            <label class="visually-hidden" for="boardSelect">Trello board</label>
            <select id="boardSelect" data-today-change="connections.board-change">
              <option value="">— select a board —</option>
            </select>
            <div id="listFieldWrap" style="display:none">
              <label class="visually-hidden" for="listSelect">Trello list</label>
              <select id="listSelect">
                <option value="">— due today only —</option>
              </select>
            </div>
            <div class="connection-expanded-actions">
              <button class="btn-sm primary" id="loadTasksBtn" data-today-click="connections.trello-save-load">Get tasks</button>
              <button class="btn-sm ghost" data-today-click="connections.trello-clear">Forget</button>
            </div>
          </div>`;
      } else {
        // Disconnected — compact row with connect
        html += `
          <div class="connection-row">
            <div class="connection-row-info">
              <span class="connection-row-title">Trello</span>
              <span class="connection-row-status">Pull today's cards</span>
            </div>
            <div class="connection-row-actions">
              <button class="btn-sm primary" data-today-click="connections.trello-auth">Connect</button>
            </div>
          </div>`;
      }

      // Dropbox section
      if (dropboxConnected) {
        // Connected — compact row
        html += `
          <div class="connection-row connected">
            <div class="connection-row-info">
              <span class="connection-row-title connected">Dropbox</span>
              <span class="connection-row-status">${backupStatus ? 'Saved ' + backupStatus : ''}</span>
            </div>
            <span class="conn-check" aria-hidden="true">✓</span>
            <div class="connection-row-actions">
              <button class="btn-sm" data-today-click="connections.dropbox-restore">Restore</button>
              <button class="btn-sm btn-forget" data-today-click="connections.dropbox-disconnect">Forget</button>
            </div>
          </div>`;
      } else if (dropboxExpired) {
        // Expired — show reconnect
        html += `
          <div class="connection-row">
            <div class="connection-row-info">
              <span class="connection-row-title">Dropbox</span>
              <span class="connection-row-status error">Session expired</span>
            </div>
            <div class="connection-row-actions">
              <button class="btn-sm primary" data-today-click="connections.dropbox-auth">Reconnect</button>
            </div>
          </div>`;
      } else {
        // Disconnected — compact row
        html += `
          <div class="connection-row">
            <div class="connection-row-info">
              <span class="connection-row-title">Dropbox</span>
              <span class="connection-row-status">Backup & sync</span>
            </div>
            <div class="connection-row-actions">
              <button class="btn-sm primary" data-today-click="connections.dropbox-auth">Connect</button>
            </div>
          </div>`;
      }

      html += _gmailRowHTML(gmailConnected);
      html += _calendarRowHTML();
      container.innerHTML = html;

      // If Trello needs board loading, do it now
      if (trelloToken && !trelloHasBoard) {
        loadTrelloBoards();
      }

      _applyOfflinePanel();
      Today.use('meeting').renderMeetingNames();
    }


    function _gmailRowHTML(connected) {
      // BUG-115: Google refused the saved sign-in. Say it plainly and offer the way back.
      if (connected && localStorage.getItem('gmail_token_expired') === '1') {
        return `
          <div class="connection-row">
            <div class="connection-row-info">
              <span class="connection-row-title">Gmail</span>
              <span class="connection-row-status">Sign-in expired</span>
            </div>
            <div class="connection-row-actions">
              <button class="btn-sm primary" data-today-click="connections.gmail-auth">Reconnect</button>
              <button class="btn-sm btn-forget" data-today-click="connections.gmail-disconnect">Forget</button>
            </div>
          </div>`;
      }
      if (connected) {
        const lastSearchRaw = localStorage.getItem('gmail_last_search');
        const lastSearch = lastSearchRaw
          ? (function() {
              const mins = Math.round((Date.now() - parseInt(lastSearchRaw)) / 60000);
              return mins < 1 ? 'just now' : mins < 60 ? mins + 'm ago' : Math.round(mins/60) + 'h ago';
            })()
          : '';
        return `
          <div class="connection-row connected">
            <div class="connection-row-info">
              <span class="connection-row-title connected">Gmail</span>
              <span class="connection-row-status">${lastSearch ? 'Last searched ' + esc(lastSearch) : 'Connected'}</span>
            </div>
            <span class="conn-check" aria-hidden="true">✓</span>
            <div class="connection-row-actions">
              <button class="btn-sm btn-forget" data-today-click="connections.gmail-disconnect">Forget</button>
            </div>
          </div>`;
      }
      return `
        <div class="connection-row">
          <div class="connection-row-info">
            <span class="connection-row-title">Gmail</span>
            <span class="connection-row-status">Find email context for your tasks</span>
          </div>
          <div class="connection-row-actions">
            <button class="btn-sm primary" data-today-click="connections.gmail-auth">Connect</button>
          </div>
        </div>`;
    }

    // The person's own assistant reads a list file and leaves notes (assistant-inbox.js).
    function _assistantRowHTML() {
      const on = safeJSON('today_assistant_list', null)?.on === true;
      return `
        <div class="connection-row assistant-row">
          <div class="connection-row-info">
            <span class="connection-row-title" id="assistantLabel">ChatGPT</span>
            <span class="connection-row-status" id="assistantHint">Reads your list, adds tasks</span>
          </div>
          <div class="connection-row-actions">
            <button type="button" class="switch" role="switch" aria-checked="${on}" id="assistantSwitch" data-today-click="connections.assistant" aria-labelledby="assistantLabel" aria-describedby="assistantHint"></button>
          </div>
        </div>`;
    }
    function toggleAssistant(event, button) {
      const on = safeJSON('today_assistant_list', null)?.on !== true;
      localStorage.setItem('today_assistant_list', JSON.stringify({ on, at: Date.now() }));
      // Another device may have written the list: whoever turns it off removes it.
      if (!on) localStorage.setItem('today_assistant_sent', 'remove');
      dropboxAutoSave();
      button.setAttribute('aria-checked', String(on));
      if (!on) window._assistantTick?.(true).catch(() => {}); // take the list away now; sync retries
    }

    // Dropbox disconnect helper
    async function dropboxDisconnect() {
      if (localStorage.getItem('today_assistant_sent') || safeJSON('today_assistant_list', null)?.on) { // without a sign-in the list could not be removed
        const removed = import('./assistant-inbox.js').then(() => Today.use('assistant-inbox').removeList()).catch(() => {});
        await Promise.race([removed, new Promise(done => setTimeout(done, 3000))]); // never hold Forget back
      }
      // Off, not forgotten: connecting again must not bring an older "on" back.
      if (localStorage.getItem('today_assistant_list'))
        localStorage.setItem('today_assistant_list', JSON.stringify({ on: false, at: Date.now() }));
      localStorage.removeItem('dropbox_token');
      localStorage.removeItem('dropbox_refresh_token');
      localStorage.removeItem('dropbox_token_expiry');
      localStorage.removeItem('dropbox_token_expired');
      document.dispatchEvent(new Event('today:dropbox-disconnected'));
      renderConnections();
      showStatus('Dropbox disconnected.', 'success');
    }


    function _getDueStr(task) {
      if (!task.due) return '';
      const d   = new Date(task.due);
      const now = new Date();
      // Future date (after today) — hide the badge entirely
      if (d.toDateString() !== now.toDateString() && d > now) return '';
      // Overdue (past, not today) — show the date
      if (d < now && d.toDateString() !== now.toDateString())
        return d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
      // Due today — show the time
      return d.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' });
    }

    // Tag shimmer state is exclusive: an arrival shimmer must never be replaced
    // midway by the shorter hover/scroll shimmer. Both paths call this helper so
    // their classes and cleanup cannot overlap (BUG-075).
    function _playTagShimmer(tagEl, className, state) {
      if (!tagEl || tagEl.dataset.tagShimmer) return false;
      tagEl.dataset.tagShimmer = state;
      tagEl.classList.add(className);

      const cleanup = event => {
        if (event.target !== tagEl || event.animationName !== 'tagShimmer') return;
        tagEl.classList.remove(className);
        if (tagEl.dataset.tagShimmer === state) delete tagEl.dataset.tagShimmer;
        tagEl.removeEventListener('animationend', cleanup);
        tagEl.removeEventListener('animationcancel', cleanup);
      };
      tagEl.addEventListener('animationend', cleanup);
      tagEl.addEventListener('animationcancel', cleanup);
      return true;
    }

    function _queueTagArrivalShimmer(tagEl) {
      if (!tagEl || tagEl.dataset.tagShimmer) return;
      // Mark synchronously. A mouseenter delivered after the row is appended but
      // before IntersectionObserver runs must not steal the arrival animation.
      tagEl.dataset.tagShimmer = 'arrival-pending';
      const observer = new IntersectionObserver((entries, currentObserver) => {
        if (!entries[0].isIntersecting) return;
        currentObserver.disconnect();
        if (tagEl.dataset.tagShimmer !== 'arrival-pending') return;
        delete tagEl.dataset.tagShimmer;
        _playTagShimmer(tagEl, 'task-tag-shimmer', 'arrival');
      }, { threshold: 0.8 });
      observer.observe(tagEl);
    }

    function _playTagInteractionShimmer(tagEl) {
      return _playTagShimmer(tagEl, '_soon-shimmer', 'interaction');
    }

    function renderManual() {
      const list  = $.manualList || document.getElementById('manualList');
      const empty = $.manualEmpty || document.getElementById('manualEmpty');
      if (!list || !empty) return;

      const timerControl = list.contains(document.activeElement)
        && document.activeElement.closest('.focus-timer') ? document.activeElement : null;
      list.innerHTML = manualTasks.map(t => taskHTML(t, 'manual')).join('');
      list.querySelectorAll('.task.done').forEach(el => _applyDoneStyles(el, true));
      const countEl = $.manualCount || document.getElementById('manualCount');
      if (countEl) countEl.textContent = manualTasks.length;
      updateManualEmptyState();
      // Re-anchor focus timer if active — innerHTML destroyed the old task element
      if (window._focusReanchor) window._focusReanchor();
      // Attempt to restore a focus session that survived an iOS PWA reload
      if (window._tryRestoreFocusSession) window._tryRestoreFocusSession();
      _wireManualTagShimmer(list);
      if (window._gmailRestoreAllIndicators) _gmailRestoreAllIndicators();
      if (window._agentRestoreAllIndicators) _agentRestoreAllIndicators();
      Today.use('assistant')._aiReanchorSuggestion();
      if (timerControl) {
        const target = timerControl.isConnected ? timerControl
          : list.contains(document.activeElement) && document.activeElement.closest('.focus-timer') ? document.activeElement
          : list.querySelector('.focus-agent-feedback');
        target?.focus({ preventScroll:true });
      }
    }

    // Manual tags: hover/scroll shimmer, starting at 30% visibility.
    function _wireManualTagShimmer(container) {
      const _isTouch = !window.matchMedia('(hover: hover)').matches;
      const tasks = container.classList && container.classList.contains('task')
        ? [container]
        : [...container.querySelectorAll('.task:not(.done)')];
      tasks.forEach(taskEl => {
        const tagEl = taskEl.querySelector('.task-tag');
        if (!tagEl) return;
        const _shimmer = () => _playTagInteractionShimmer(tagEl);
        if (_isTouch) {
          const obs = new IntersectionObserver((entries, o) => {
            if (!entries[0].isIntersecting) return;
            o.disconnect();
            _shimmer();
          }, { threshold: 0.3 });
          obs.observe(tagEl);
        } else {
          taskEl.addEventListener('mouseenter', _shimmer);
        }
      });
    }

    function taskHTML(task, type) {
      const done   = doneIds.has(task.id);
      const tid    = task.id; // original id - safe alphanumeric, stored in data-taskid
      const dueStr = _getDueStr(task);

      // Calculate task age in days (manual + trello)
      let ageDays = 0;
      if (!done) {
        const created = type === 'trello'
          ? _trelloAgeBasis(task.id)   // first-seen in your list, not Trello creation date (BUG-049)
          : (task.lastActive || _getCreatedFromId(task.id));
        ageDays = Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24));
        // Trello lacks lastActive; today's focus count prevents dimming (BUG-043).
        if (type === 'trello' && (_getTrelloFocus()[task.id] || 0) > 0) ageDays = 0;
      }

      // Detect tag pattern: "tag: rest of text" at start
      // Tag must be 1-12 chars, lowercase/numbers only, followed by ": "
      const tagMatch = task.text.match(/^([a-z0-9]{1,12}):\s+(.+)$/i);

      const safeUrl = task.url && /^https?:\/\//i.test(task.url) ? task.url : '';
      const linkTitle = type === 'trello' ? 'Open in Trello' : 'Open link';
      // Trello links are system-generated URLs — just ↗. Manual links were pasted by user — link ↗.
      const linkLabel = type === 'trello' ? '↗︎' : 'link ↗︎';
      const linkHTML = safeUrl
        ? `<a href="${esc(safeUrl)}" target="_blank" rel="noopener" class="task-link" aria-label="${linkTitle}">${linkLabel}</a>`
        : '';

      // For manual tasks: if URL is still in task.text (new behavior), inject inline.
      // For legacy manual tasks and Trello: URL not in text, append at end.
      let taskTextHTML;
      const urlInText = safeUrl && task.text.includes(safeUrl);

      if (urlInText) {
        // Split text around the URL, escape each part, inject link inline
        const parts = task.text.split(safeUrl);
        const before = parts[0];
        const after = parts.slice(1).join(safeUrl); // handles edge case of URL appearing twice
        if (tagMatch) {
          const tag = tagMatch[1].toLowerCase();
          // Tag detection on the before portion
          const tagRest = before.replace(new RegExp('^' + tag + ':\\s+', 'i'), '');
          taskTextHTML = `<span class="task-tag">${esc(tag)}</span>${esc(tagRest)}${linkHTML}${esc(after)}`;
        } else {
          taskTextHTML = `${esc(before)}${linkHTML}${esc(after)}`;
        }
      } else {
        // Legacy / Trello: text has no inline URL — build text then append link
        if (tagMatch) {
          taskTextHTML = `<span class="task-tag">${esc(tagMatch[1].toLowerCase())}</span>${esc(tagMatch[2])}${linkHTML}`;
        } else {
          taskTextHTML = `${esc(task.text)}${linkHTML}`;
        }
      }

      if (task.from === 'assistant') taskTextHTML = taskTextHTML.replace(/[^\s<>]*$/, word =>
        `<span class="task-end">${word}<span class="ai-written" role="img" aria-label="Added by your assistant" title="Added by your assistant">${_AI_STAR}</span></span>`);
      // The AI wrote this daily task (not your own set line, not other words).
      const wrote = task.habitTask && safeJSON('today_habit_tasks_v1', {})?.occurrences?.[task.habitTask.habitId + '::' + task.habitTask.day];
      if (wrote?.text === task.text && /^(ai$|set_)/.test(wrote.actionId)) taskTextHTML = taskTextHTML.replace(/[^\s<>]*$/, word =>
        `<span class="task-end">${word}<span class="ai-written" role="img" aria-label="Written by AI" title="Written by AI">${_AI_STAR}</span></span>`);

      const checklistBadge = type === 'trello' && task.checklist
        ? `<span class="badge checklist">${task.checklist.done}/${task.checklist.total} ✓</span>`
        : '';
      const badges = type === 'trello' && (dueStr || checklistBadge)
        ? `${dueStr ? `<span class="badge due">due ${esc(dueStr)}</span>` : ''}${checklistBadge}`
        : '';

      const sessions = type === 'trello'
        ? (_getTrelloFocusTotal()[task.id] || 0)
        : (parseInt(task.focusSessions) || 0);
      const sessionBadge = sessions > 0
        ? `<span class="session-count has-sessions">${sessions} 🍅</span>`
        : `<span class="session-count"></span>`;

      const deleteBtn = type === 'manual'
        ? `<button type="button" class="task-delete" data-taskid="${tid}" aria-label="Remove ${esc(task.text)}">×</button>`
        : '';
      // Copy button — visible only in focus mode via CSS, present on all task types
      const copyBtn = `<button class="task-copy copy-cta" data-taskid="${tid}" title="Copy task text">copy</button>`;

      // Age bucket for CSS-based visual aging (undone manual + trello tasks)
      // Day 3-4: young, 5-6: mid, 7+: old. Day 0-2: no attribute (full opacity).
      let ageBucket = '';
      if (!done) {
        if (ageDays >= 7) ageBucket = 'old';
        else if (ageDays >= 5) ageBucket = 'mid';
        else if (ageDays >= 3) ageBucket = 'young';
      }
      const ageAttr = ageBucket ? ` data-age-bucket="${ageBucket}"` : '';

      return `
        <div class="task${done ? ' done' : ''}" role="listitem" tabindex="0" aria-describedby="reorderHelp"${ageAttr} data-taskid="${tid}">
          <button type="button" class="task-check" data-taskid="${tid}" aria-pressed="${done}" aria-label="${done ? 'Mark incomplete' : 'Mark complete'}: ${esc(task.text)}">
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true" focusable="false">
              <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="task-body">
            <div class="task-text">${taskTextHTML}<span class="task-tail">${badges ? `<span class="task-meta">${badges}</span>` : ''}${sessionBadge}</span></div>
          </div>
          ${deleteBtn}
          ${copyBtn}
        </div>`;
    }

    // Extract creation timestamp from manual task ID (format: manual_1234567890123)
    function _getCreatedFromId(id) {
      if (id?.startsWith('habit_task_')) {
        const task = [...manualTasks, ...soonTasks, ...pastTasks].find(t => t.id === id);
        return task?.createdAt || Date.now();
      }
      if (!id || !id.startsWith('manual_')) return Date.now();
      const ts = parseInt(id.replace('manual_', ''));
      return isNaN(ts) ? Date.now() : ts;
    }


    // Get age in days from a timestamp
    function _getAgeDays(timestamp) {
      if (!timestamp) return 0;
      return Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24));
    }

    // AI config panel

    const NUDGE_COMPARE_CACHE_KEY = 'today_nudge_compare_';
    let _nudgeCompareRunning = false;
    let _nudgeCompareShown = null;   // {date, results} on the cards; a vote belongs to these
    // Per day and per build: a reload into a new version keeps sessionStorage, and the
    // comparison is how a new build's voices get checked.
    const _nudgeCompareKey = () => NUDGE_COMPARE_CACHE_KEY + _localISO() + '_' + (typeof APP_VERSION === 'string' ? APP_VERSION : '');

    async function _runNudgeCompare() {
      if (_nudgeCompareRunning) return;
      _nudgeCompareRunning = true;
      const panel = document.getElementById('nudgeComparePanel');
      if (!panel) return;
      panel.removeAttribute('hidden');
      panel.innerHTML = '<div class="nudge-compare-loading">Loading…</div>';
      try {
        const cached = (() => {
          try {
            const raw = sessionStorage.getItem(_nudgeCompareKey());
            return raw ? JSON.parse(raw) : null;
          } catch(e) { return null; }
        })();
        // Only a full set of written cards is kept; a miss must be retried, not replayed.
        const results = cached || await Today.use('nudge').compareVoices();
        if (!cached && Object.values(results).every(r => r?.status === 'accepted')) {
          try { sessionStorage.setItem(_nudgeCompareKey(), JSON.stringify(results)); } catch(e) {}
        }
        _nudgeCompareShown = { date: _localISO(), results };
        _renderNudgeComparePanel(panel, _nudgeCompareShown);
      } catch(e) {
        panel.innerHTML = '<div class="nudge-compare-loading">Could not load — check AI connection.</div>';
      } finally {
        _nudgeCompareRunning = false;
      }
    }

    const compareReasons = {
      voice_off: 'Voice off', unclear_wording: 'Unclear wording', already_knew: 'Already knew',
      not_useful: 'Didn’t help', not_true: 'Not true',
    };
    function _renderNudgeComparePanel(panel, { date, results }) {
      const voices = [
        { key: 'quiet-friend', label: 'Buddie' },
        { key: 'butler',       label: 'Butler' },
        { key: 'wizard',       label: 'Wizard' },
      ];
      const existing = typeof appMemory !== 'undefined' ? (appMemory.nudgeCompare || []) : [];
      const cards = voices.map(({ key, label }) => {
        const r = results[key] || {};
        const text = r.status === 'accepted' ? (r.text || '') : '';
        const saved = existing.find(e => e.date === date && e.voice === key && e.text === text);
        const vote = saved?.reaction;
        const textCls = text ? 'nudge-compare-text' : 'nudge-compare-text is-empty';
        const textHtml = text ? _escHtml(text) : _nudgeCompareMiss(r.status);
        const landedCls = 'nudge-compare-vote' + (vote === 'landed' ? ' active' : '');
        const missedCls = 'nudge-compare-vote' + (vote === 'missed' ? ' active' : '');
        return '<div class="nudge-compare-card">' +
          '<div class="connection-card-header"><span class="nudge-compare-voice">' + label + '</span></div>' +
          '<div class="' + textCls + '">' + textHtml + '</div>' +
          (text ? '<div class="nudge-compare-votes">' +
            '<button class="' + landedCls + '" data-today-click="connections.nudge-compare-vote" data-voice="' + key + '" data-reaction="landed" aria-pressed="' + (vote === 'landed') + '">landed</button>' +
            '<button class="' + missedCls + '" data-today-click="connections.nudge-compare-vote" data-voice="' + key + '" data-reaction="missed" aria-pressed="' + (vote === 'missed') + '">missed</button>' +
          '</div>' : '') +
          (vote === 'missed' ? '<div class="nudge-compare-votes" role="group" aria-label="Optional reason for ' + label + '">' +
            Object.entries(compareReasons).map(([reason, copy]) =>
              '<button type="button" class="nudge-compare-reason" data-today-click="connections.nudge-compare-vote" data-voice="' +
              key + '" data-reason="' + reason + '" aria-pressed="' + (saved.reason === reason) + '">' + copy + '</button>').join('') + '</div>' : '') +
        '</div>';
      });
      panel.innerHTML = cards.join('');
    }

    // What a missing card says. Internal status names stay in the morning audit.
    function _nudgeCompareMiss(status) {
      if (status === 'request-timeout' || status === 'network-error' || status === 'http-error' || status === 'offline')
        return 'Took too long. Switch Compare off and on to try again.';
      if (status === 'not-configured') return 'Needs an AI connection.';
      if (status === 'quiet' || status === 'empty-response') return 'Nothing worth saying this morning.';
      return 'Could not write this one.';
    }

    function _escHtml(s) {
      return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    const NUDGE_VOICE_KEY = 'today_nudge_voice';
    const NUDGE_VOICE_AT_KEY = 'today_nudge_voice_at';
    const NUDGE_VOICES = new Set(['quiet-friend', 'butler', 'wizard']);

    function _getNudgeVoice() {
      const saved = localStorage.getItem(NUDGE_VOICE_KEY);
      return NUDGE_VOICES.has(saved) ? saved : 'quiet-friend';
    }

    function _nudgeVoiceBackup() {
      const voice = localStorage.getItem(NUDGE_VOICE_KEY);
      if (!NUDGE_VOICES.has(voice)) return null;
      const at = Number(localStorage.getItem(NUDGE_VOICE_AT_KEY));
      // Choices saved before sync are eligible, but rank below a dated choice.
      return { voice, at: Number.isSafeInteger(at) && at >= 0 ? at : 0 };
    }

    function _mergeNudgeVoice(remote) {
      const local = _nudgeVoiceBackup();
      if (!NUDGE_VOICES.has(remote?.voice) || !Number.isSafeInteger(remote.at) || remote.at < 0) return !!local;
      // An identical timestamp needs the same winner on both devices.
      if (local && (local.at > remote.at || (local.at === remote.at && local.voice > remote.voice))) return true;
      if (local?.at === remote.at && local.voice === remote.voice) return false;
      localStorage.setItem(NUDGE_VOICE_KEY, remote.voice);
      localStorage.setItem(NUDGE_VOICE_AT_KEY, String(remote.at));
      const select = document.getElementById('nudgeVoice');
      if (select) select.value = remote.voice;
      return false;
    }

    function _aiRenderConfig() {
      const container = document.getElementById('aiProviderRows');
      if (!container) return;

      const defaultProvider = _aiGetProvider();
      const hasGemini = !!_aiGetKey('gemini');
      const hasClaude = !!_aiGetKey('claude');
      const bothConnected = hasGemini && hasClaude;

      function _providerRow(id, label, hint, keyLink, keyLinkText, hasKey) {
        const isDefault = bothConnected && defaultProvider === id;
        const defaultBtn = bothConnected
          // The default is a state, not an action: read-only text, like a row status.
          ? (isDefault ? `<span class="connection-row-status connected conn-default">default</span>` : `<button class="btn-sm" data-today-click="connections.ai-default" data-provider="${id}">make default</button>`)
          : '';

        if (hasKey) {
          return `<div class="connection-row connected">
        <div class="connection-row-info">
          <span class="connection-row-title connected">${label}</span>
        </div>
        <span class="conn-check" aria-hidden="true">✓</span>
        <div class="connection-row-actions">
          ${defaultBtn}
          <button class="btn-sm btn-forget" data-today-click="connections.ai-clear" data-provider="${id}">Forget</button>
        </div>
      </div>`;
        }
        return `<div class="connection-row">
      <div class="connection-row-info">
        <span class="connection-row-title">${label}</span>
        <span class="connection-row-status"><a href="${keyLink}" target="_blank" rel="noopener" style="color:var(--highlight-ui);text-decoration:none">${keyLinkText}</a></span>
      </div>
      <div class="connection-row-actions">
        <label class="visually-hidden" for="aiKey_${id}">${label} API key</label><input class="ai-key-input" id="aiKey_${id}" type="password" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Paste key…"
          data-today-input="connections.ai-input" data-provider="${id}"
          data-today-keydown="connections.ai-key" />
        <button class="btn-sm primary" id="aiConnect_${id}" data-today-click="connections.ai-save" data-provider="${id}" disabled>Connect</button>
      </div>
      <div id="aiMsg_${id}" class="status-msg" role="status" aria-live="polite" style="display:none;margin-top:var(--space-2);width:100%"></div>
    </div>`;
      }

      container.innerHTML =
        _providerRow('gemini', 'Gemini Flash', 'Free tier', 'https://aistudio.google.com/apikey', 'Get free key →', hasGemini) +
        _providerRow('claude', 'Claude', 'Paid API', 'https://platform.claude.com/login', 'Get key →', hasClaude);
      const nudgeVoice = document.getElementById('nudgeVoice');
      if (nudgeVoice) nudgeVoice.value = _getNudgeVoice();

      // Show "Your name" card only once both AI keys are saved
      const nameWrap = document.getElementById('meetingNameWrap');
      if (nameWrap) nameWrap.style.display = bothConnected ? '' : 'none';

      // Gate AI surfaces on AI being configured
      document.body.classList.toggle('ai-connected', _aiIsConfigured());
      _renderConnectionsPrivacy();

      // Apply offline state to the newly rendered buttons.
      _applyOfflinePanel();
    }

    function _aiUpdateConnectBtn(provider) {
      const input = document.getElementById('aiKey_' + provider);
      const btn   = document.getElementById('aiConnect_' + provider);
      if (btn) btn.disabled = !input?.value?.trim();
    }

    async function saveAIKey(provider) {
      const input   = document.getElementById('aiKey_' + provider);
      const saveBtn = document.getElementById('aiConnect_' + provider);
      const msgEl   = document.getElementById('aiMsg_' + provider);
      // Strip non-printable / non-ASCII characters — pasting from some apps
      // includes smart quotes or zero-width spaces that break HTTP headers
      const key     = (input?.value || '').replace(/[^\x20-\x7E]/g, '').trim();

      function _msg(text, colour) {
        if (!msgEl) return;
        const isError = colour.includes('danger');
        msgEl.className   = 'status-msg' + (isError ? ' error' : ' success');
        msgEl.textContent = text;
        msgEl.style.color = colour;
        msgEl.style.display = text ? '' : 'none';
      }

      if (!key) { _msg('Paste your API key first', 'var(--danger)'); input?.focus(); return; }

      if (saveBtn) saveBtn.disabled = true;

      const storageKey = 'today_ai_key_' + provider;
      localStorage.setItem(storageKey, key);

      try {
        const res = await fetch('/.netlify/functions/ai-assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider, apiKey: key,
            messages: [{ role: 'user', content: 'ping' }],
            systemPrompt: 'Reply with only the word: pong',
          }),
        });

        if (!res.ok) {
          localStorage.removeItem(storageKey);
          const err = await res.text();
          const isHtml = err.includes('<!DOCTYPE') || err.includes('<html');
          const msg = isHtml ? 'Function not deployed — redeploy site'
            : (err.includes('API key') || err.includes('not valid') || err.includes('API_KEY'))
            ? 'That key didn\'t work — try again'
            : err.includes('quota') ? 'Quota exceeded — try later'
            : 'Can\'t connect — ' + err.slice(0, 50);
          _msg(msg, 'var(--danger)');
          if (saveBtn) saveBtn.disabled = false;
          input?.select(); input?.focus();
          return;
        }

        // Set as default only if the other provider has no key (first key wins default)
        const otherProvider = provider === 'gemini' ? 'claude' : 'gemini';
        if (!_aiGetKey(otherProvider)) {
          localStorage.setItem('today_ai_provider', provider);
        }
        _aiRenderConfig();
        _updateBarPlaceholder();
        Today.use('meeting')._meetingInit();
        Today.use('meeting')._voiceNoteInit();

      } catch(e) {
        localStorage.removeItem(storageKey);
        _msg('Can\'t reach the server — check your connection', 'var(--danger)');
        if (saveBtn) saveBtn.disabled = false;
      }
    }

    function clearAIKey(provider) {
      localStorage.removeItem('today_ai_key_' + provider);
      if (provider === 'claude') Today.use('task-enrich').clearFeedback();
      Today.use('gmail').clearFeedback(true);
      Today.use('pool-wording').clear();
      // If we just cleared the default, switch default to the other provider if it has a key
      const other = provider === 'gemini' ? 'claude' : 'gemini';
      if (_aiGetProvider() === provider) {
        if (_aiGetKey(other)) localStorage.setItem('today_ai_provider', other);
        else localStorage.removeItem('today_ai_provider');
      }
      _aiRenderConfig();
      _updateBarPlaceholder();
      Today.use('meeting')._meetingInit();
      Today.use('meeting')._voiceNoteInit();
    }

    function setDefaultProvider(p) {
      localStorage.setItem('today_ai_provider', p);
      _aiRenderConfig();
      _updateBarPlaceholder();
      Today.use('meeting')._meetingInit();
      Today.use('meeting')._voiceNoteInit();
    }

    if (window.Today) {
      _syncConnectionsNudge(); // an expiry flagged in an earlier session still shows on start
      Today.define('connections', {
        toggleConfig, placePanel, releasePanel, PLUG,
        _syncConnectionsNudge,
        _markConnectionsNudgeSeen,
        _renderConnectionsPrivacy,
        dropboxDisconnect,
        _aiUpdateConnectBtn,
        saveAIKey,
        clearAIKey,
        setDefaultProvider,
        setTrelloIcon,
        syncActiveButtons,
        _endConnectionsPrivacyVisit,
        _applyOfflinePanel,
        renderConnections,
        _getDueStr,
        _queueTagArrivalShimmer,
        renderManual,
        _wireManualTagShimmer,
        _playTagInteractionShimmer,
        taskHTML,
        _getCreatedFromId,
        _getAgeDays,
        _connectionsHaveCredentials,
        _aiGetProvider,
        _aiGetKey,
        _aiIsConfigured,
        _aiRenderConfig,
        _getNudgeVoice,
        _nudgeVoiceBackup,
        _mergeNudgeVoice,
        // Loads the existing opt-in reader; never changes credentials or consent.
        calendarForNudge: _loadCalendar,
      });
      Today.ui.register('click', 'connections.trello-auth', trelloAuth);
      Today.ui.register('click', 'connections.trello-load', loadTrello);
      Today.ui.register('click', 'connections.trello-clear', clearTrello);
      Today.ui.register('change', 'connections.board-change', onBoardChange);
      Today.ui.register('click', 'connections.trello-save-load', saveAndLoad);
      Today.ui.register('click', 'connections.assistant', toggleAssistant);
      Today.ui.register('click', 'connections.dropbox-auth', dropboxAuth);
      Today.ui.register('click', 'connections.dropbox-restore', dropboxRestore);
      Today.ui.register('click', 'connections.dropbox-disconnect', dropboxDisconnect);
      Today.ui.register('click', 'connections.gmail-auth', gmailAuth);
      Today.ui.register('click', 'connections.gmail-disconnect', gmailDisconnect);
      Today.ui.register('click', 'connections.calendar-auth', _calendarAuth);
      Today.ui.register('click', 'connections.calendar-forget', _calendarForget);
      Today.ui.register('click', 'connections.calendar-retry', () => {
        _loadCalendar().then(calendar => calendar.refresh(true)).catch(() => {});
      });
      Today.ui.register('click', 'connections.ai-default', (_event, button) => setDefaultProvider(button.dataset.provider));
      Today.ui.register('click', 'connections.back', (_event, button) => {
        const { panel, focus } = button.dataset;
        Today.use('sidebar').open(panel);
        document.getElementById(focus)?.focus({ preventScroll: true });
      });
      Today.ui.register('click', 'connections.nudge-compare', (_event, toggle) => {
        const voiceSelect = document.getElementById('nudgeVoice');
        const panel = document.getElementById('nudgeComparePanel');
        const on = toggle.getAttribute('aria-checked') !== 'true';
        toggle.setAttribute('aria-checked', String(on));
        if (on) {
          if (voiceSelect) voiceSelect.disabled = true;
          _runNudgeCompare();
        } else {
          if (voiceSelect) voiceSelect.disabled = false;
          if (panel) { panel.setAttribute('hidden', ''); panel.innerHTML = ''; }
        }
      });
      Today.ui.register('click', 'connections.nudge-compare-vote', (_event, button) => {
        const voice = button.dataset.voice;
        const {reaction, reason} = button.dataset;
        const shown = _nudgeCompareShown, text = shown?.results[voice]?.text;
        if (!text || !(reason ? Object.hasOwn(compareReasons,reason) : reaction)) return;
        _memoryRecordCompareReaction(voice, text, reaction, shown.date, reason);
        const panel = document.getElementById('nudgeComparePanel');
        _renderNudgeComparePanel(panel, shown);
        const choice = reason ? '[data-reason="' + reason + '"]' : '[data-reaction="' + reaction + '"]';
        panel.querySelector('[data-voice="' + voice + '"]' + choice)?.focus({ preventScroll: true });
      });
      Today.ui.register('change', 'connections.nudge-voice', (_event, select) => {
        if (!NUDGE_VOICES.has(select.value)) return;
        const at = Math.max(Date.now(), (_nudgeVoiceBackup()?.at ?? 0) + 1);
        localStorage.setItem(NUDGE_VOICE_KEY, select.value);
        localStorage.setItem(NUDGE_VOICE_AT_KEY, String(at));
        dropboxAutoSave();
      });
      Today.ui.register('click', 'connections.ai-clear', (_event, button) => clearAIKey(button.dataset.provider));
      Today.ui.register('input', 'connections.ai-input', (_event, input) => _aiUpdateConnectBtn(input.dataset.provider));
      Today.ui.register('keydown', 'connections.ai-key', (event, input) => {
        if (event.key === 'Enter') saveAIKey(input.dataset.provider);
      });
      Today.ui.register('click', 'connections.ai-save', (_event, button) => saveAIKey(button.dataset.provider));
    }

  };
})();
