// Task-bound web/Trello context. Cache and withholding stay on this device.
(function() {
  'use strict';
  const CACHE_PREFIX = 'agent_enrichment_';
  const CACHE_VERSION = 4;
  const DAY_MS = 86400000, MAX_AGE = 30 * DAY_MS;
  // A price goes stale long before an address does. A hidden card keeps its full life, so it stays hidden.
  const PRICE_RE = /[$€£]\s?\d|\d\s?(?:[$€£]|(?:kr|sek|nok|dkk|eur|usd|gbp)\b|:-)/i;
  const _life = entry => entry.state === 'success' && PRICE_RE.test(entry.card?.headline + ' ' + entry.card?.body) ? 3 * DAY_MS : MAX_AGE;
  const TRIGGER_RE = /https?:\/\/|\b(book|order|where|directions|price|hours|find|look\s+up|compare|research|navigate|reserve|schedule|answer|reply|call|contact|email|message|reach\s+out|follow\s+up|respond|check\s+in)\b/i;
  const _inflight = new Map();
  let _focusView = null, _feedbackComponent = null, _feedbackLoading = null, _feedbackEpoch = 0;

  const _task = id => (typeof manualTasks !== 'undefined' ? manualTasks : []).find(t => t.id === id);
  const _owner = id => _task(id) || (typeof soonTasks !== 'undefined' ? soonTasks : []).find(t => t.id === id)
    || (typeof pastTasks !== 'undefined' ? pastTasks : []).find(t => t.id === id);
  function _source() {
    const token = localStorage.getItem('trello_token') || '';
    const boardId = token ? (safeJSON('trello_config', {}) || {}).boardId || '' : '';
    return { apiKey:Today.use('connections')._aiGetKey('claude'), trelloToken:token, trelloBoardId:boardId };
  }
  const _sourceKey = () => JSON.stringify(_source()); // transient; never stored
  function _card(value) {
    if (!value || typeof value.headline !== 'string' || !value.headline.trim()) return null;
    let cta = null;
    if (value.cta && typeof value.cta.href === 'string' && value.cta.href.startsWith('https://')) {
      try {
        const href = new URL(value.cta.href.slice(0, 500));
        if (href.protocol === 'https:') cta = { label:String(value.cta.label || 'Open').slice(0, 10), href:href.href };
      } catch (_) {}
    }
    return { icon:String(value.icon || '↗').slice(0, 8), headline:value.headline.slice(0, 40),
      body:typeof value.body === 'string' ? value.body.slice(0, 80) : '', cta };
  }
  function _getCache(taskId) {
    const key = CACHE_PREFIX + taskId;
    try {
      const entry = JSON.parse(localStorage.getItem(key) || 'null');
      if (!entry) return null;
      const task = _owner(taskId);
      if (!task || entry.v !== CACHE_VERSION || entry.taskText !== task.text
          || entry.boardId !== _source().trelloBoardId
          || !Number.isFinite(entry.fetchedAt) || Date.now() - entry.fetchedAt > _life(entry)
          || entry.fetchedAt > Date.now() + 60000
          || !['success','hidden','no_result'].includes(entry.state)
          || (entry.state !== 'no_result' && !_card(entry.card))) {
        localStorage.removeItem(key);
        return null;
      }
      entry.card = entry.state !== 'no_result' ? _card(entry.card) : null;
      return entry;
    } catch (_) { localStorage.removeItem(key); return null; }
  }
  function _agentCleanupCache() {
    const entries = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX))
      .map(key => ({ key, entry:_getCache(key.slice(CACHE_PREFIX.length)) }))
      .filter(row => row.entry).sort((a,b) => b.entry.fetchedAt - a.entry.fetchedAt || a.key.localeCompare(b.key));
    let bytes = 0;
    entries.forEach((row, i) => {
      bytes += new TextEncoder().encode(row.key + (localStorage.getItem(row.key) || '')).length;
      if (i >= 60 || bytes > 200000) localStorage.removeItem(row.key);
    });
    for (const [id, request] of _inflight) {
      if (_task(id)?.text !== request.text || _sourceKey() !== request.source) {
        request.controller.abort();
        _inflight.delete(id);
      }
    }
    if (_focusView && (_task(_focusView.id)?.text !== _focusView.text || _focusView.source !== _sourceKey())) {
      _closeFocus();
    }
  }
  function _setCache(taskId, entry) {
    try {
      localStorage.setItem(CACHE_PREFIX + taskId, JSON.stringify(entry));
      _agentCleanupCache();
      return !!_getCache(taskId);
    } catch (_) { return false; }
  }
  function _entries() {
    return Object.keys(localStorage).filter(key => key.startsWith(CACHE_PREFIX))
      .map(key => ({id:key.slice(CACHE_PREFIX.length),entry:_getCache(key.slice(CACHE_PREFIX.length))})).filter(row => row.entry);
  }
  function _feedbackChanged() {
    _feedbackEpoch++;
    for (const request of _inflight.values()) request.controller.abort();
    _inflight.clear();
  }
  function _clearFeedback() {
    _feedbackChanged();
    _agentCleanupCache();
    for (const {id,entry} of _entries()) if (entry.wording) { delete entry.wording; _setCache(id,entry); }
    if (_focusView) {
      _focusView.wordingUndo = null; _focusView.wordingSequence = (_focusView.wordingSequence || 0) + 1;
      const entry = _getCache(_focusView.id);
      if (entry?.card) _renderFocus(entry,_focusView);
    }
  }
  function _feedback() {
    return _feedbackLoading ||= import('/assets/enrichment-feedback.js').then(() => {
      return _feedbackComponent = Today.use('enrichment-feedback').create({
        entries:_entries,view:() => _focusView,get:_getCache,set:_setCache,current:_viewCurrent,identity:_identity,
        revision:id => localStorage.getItem(CACHE_PREFIX + id),changed:_feedbackChanged,
        clear:_clearFeedback,indicator:_agentUpdateIndicator,record:(id,change,save) => Today.use('gmail').record(id,change,save,'web'),retry:(view,entry) => _agentEnrichTask(view.id,view.text,{view,entry}),
        look:task => _enrichShouldTrigger(task.text) && !_inflight.has(task.id) && !_getCache(task.id) && (() => _agentEnrichTask(task.id,task.text)),
      });
    }).catch(error => { _feedbackLoading = null; throw error; });
  }
  function _enrichShouldTrigger(text) {
    if (typeof text !== 'string' || text.length > 500) return false;
    if (TRIGGER_RE.test(text)) return true;
    const lookup = text.match(/^\s*(?:check(?:\s+(?:on|out))?|view|track)\s+(.+)$/i);
    if (lookup && (lookup[1].match(/[\p{L}\p{N}]+/gu) || []).filter(word=>!/^(?:a|an|the|my|our)$/i.test(word)).length >= 2 && /\b(?:prices?|options?|availability|hours|directions|flights?|tickets?|reservations?|bookings?|invoices?|receipts?|shipments?|delivery|deliveries|warranty|verification|(?:order|application)\s+status)\b/i.test(lookup[1])) return true;
    if (/^\s*(?:search\s+for|look\s+into)\s+\S/i.test(text)) return true;
    const purchase = text.match(/^\s*(?:buy|shop\s+for)\s+(.+)$/i);
    if (!purchase || /\b(?:and|or)\b|[,;]/i.test(purchase[1])) return false;
    const object = purchase[1].match(/[\p{L}\p{N}]+/gu) || [];
    return object.filter(word => !/^(?:a|an|the|my|our|some|new|more)$/i.test(word)).length >= 2;
  }

  function _agentEnrichTask(taskId, taskText, retry = null) {
    const existing = _getCache(taskId);
    if (_task(taskId)?.text !== taskText || !_enrichShouldTrigger(taskText) || (!retry && existing)
        || (retry && (!_viewCurrent(retry.view) || existing?.state !== 'hidden'
          || _identity(existing) !== _identity(retry.entry) || doneIds.has(taskId)))) return Promise.resolve('stale');
    const source = _sourceKey();
    const prior = _inflight.get(taskId);
    if (prior && prior.text === taskText && prior.source === source) return prior.promise;
    prior?.controller.abort();
    const request = { text:taskText, source, controller:new AbortController(), view:retry?.view, epoch:_feedbackEpoch };
    const cache = localStorage.getItem(CACHE_PREFIX + taskId);
    _inflight.set(taskId, request);
    const current = (allowTimeout = false) => _inflight.get(taskId) === request && (!request.controller.signal.aborted || (allowTimeout && request.timedOut))
      && _task(taskId)?.text === taskText && _sourceKey() === source
      && cache === localStorage.getItem(CACHE_PREFIX + taskId) && request.epoch === _feedbackEpoch
      && (!request.support || request.support === _feedbackComponent.snapshot().stamp)
      && (!retry || _viewCurrent(retry.view));
    request.promise = (async () => {
      const timeout = setTimeout(() => { request.timedOut = true; request.controller.abort(); }, 26000);
      try {
        const help = await Promise.race([_feedback(),new Promise((_,reject) => {
          request.controller.signal.addEventListener('abort',() => reject(new DOMException('Aborted','AbortError')),{once:true});
        })]);
        const support = help.snapshot(); request.support = support.stamp;
        if (!current()) return 'stale';
        const res = await fetch('/.netlify/functions/task-enrich', {
          method:'POST', headers:{ 'Content-Type':'application/json' }, signal:request.controller.signal,
          body:JSON.stringify({ taskText, timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone, ..._source(), ...(support.concerns.length ? {wordingConcerns:support.concerns} : {}),
            ...(retry ? {avoidSource:help.avoidSource(retry.entry)} : {}) }),
        });
        if (!current()) return 'stale';
        if (!res.ok) {
          let detail;
          try { detail = await res.json(); } catch (_) { /* Proxy errors may not be JSON. */ }
          if (!current()) return 'stale';
          const diagnostic = { stage:'http', status:res.status };
          const reasons = ['provider-http','request-failed','provider-response','missing-answer',
            'invalid-card-json','invalid-card','output-limit','tool-limit','deadline',
            'invalid-tool-response','unsupported-stop'];
          if (reasons.includes(detail?.reason)) diagnostic.reason = detail.reason;
          if (diagnostic.reason === 'provider-http' && Number.isInteger(detail.upstreamStatus)
              && detail.upstreamStatus >= 100 && detail.upstreamStatus <= 599) diagnostic.upstreamStatus = detail.upstreamStatus;
          console.warn('[task context]',diagnostic);
          return 'failed';
        }
        const data = await res.json();
        if (!current()) return 'stale';
        if (!data || !Object.hasOwn(data,'card')) { console.warn('[task context]',{stage:'response',status:'invalid'}); return 'failed'; }
        const card = _card(data.card);
        if (data.card !== null && !card) { console.warn('[task context]',{stage:'response',status:'invalid-card'}); return 'failed'; }
        if (retry && (!card || JSON.stringify(card) === JSON.stringify(_card(existing.card)))) return 'empty';
        if (_setCache(taskId, { v:CACHE_VERSION, state:card ? 'success' : 'no_result', card,
          taskText, boardId:JSON.parse(source).trelloBoardId, fetchedAt:Date.now(),
          ...(retry && help.wording(existing) ? {wording:help.wording(existing)} : {}) })) {
          if (card) { Today.use('gmail').record(taskId, {}, false, 'web'); _agentUpdateIndicator(taskId,true); }
          return 'updated';
        }
        return 'failed';
      } catch (_) { if (!current(true)) return 'stale'; console.warn('[task context]',{stage:request.timedOut?'timeout':'request',status:'failed'}); return 'failed'; }
      finally {
        clearTimeout(timeout);
        if (_inflight.get(taskId) === request) _inflight.delete(taskId);
      }
    })();
    return request.promise;
  }

  // A phone has no Focus to look again from: open tasks with no answer get a quiet look (enrichment-feedback.js).
  const _lookAgain = async () => { if (!matchMedia('(hover: hover)').matches && document.visibilityState === 'visible' && _source().apiKey) await (await _feedback()).lookAgain(); };
  const _lookSoon = () => setTimeout(() => _lookAgain().catch(() => {}), 15000); // after sync has brought the other device's answers
  Today.ready('load', _lookSoon);
  document.addEventListener('visibilitychange', _lookSoon);

  function _agentUpdateIndicator(taskId, fresh) {
    if (fresh && document.querySelector('.dragging')) { setTimeout(_agentUpdateIndicator, 500, taskId, fresh); return; } // never touch a row in the hand
    const taskEl = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
    if (!taskEl) return;
    taskEl.querySelector('.agent-indicator')?.remove();
    if (!_task(taskId)) return;
    const cached = _getCache(taskId);
    if (!cached?.card || cached.state === 'hidden') return;
    const span = Today.use('ready-card').star('agent-indicator', taskId, _aiSeen('w:' + taskId, _seenKey(cached)), cached.fetchedAt);
    _attachRowIndicator(taskEl.querySelector('.task-text'), span);
    Today.use('ready-card').cap();
    if (fresh) _playEnrichmentArrival(span);
  }
  function _agentRestoreAllIndicators() {
    if (Today.has('ready-card')) Today.use('ready-card').notes();
    const focusId = _focusView?.id;
    const active = document.activeElement;
    const focusControl = active?.matches('.focus-agent-feedback') ? {action:active.dataset.todayClick,concern:active.dataset.concern} : null;
    _agentCleanupCache();
    document.querySelectorAll('.agent-indicator').forEach(el => el.remove());
    Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX))
      .forEach(k => _agentUpdateIndicator(k.slice(CACHE_PREFIX.length)));
    if (focusId) {
      const entry = _getCache(focusId);
      const button = document.querySelector('#focusAgentBlock .focus-agent-feedback');
      if (_focusView && _viewCurrent(_focusView) && entry?.card
          && button?.dataset.cardId === _identity(entry) && button.dataset.state === entry.state
          && button.dataset.wording === JSON.stringify(entry.wording || null)
          && _focusView.guidanceStamp === _feedbackComponent?.snapshot().stamp) return;
      _agentRenderFocusBlock(focusId, _task(focusId)?.text || '');
      if (focusControl) _feedbackComponent?.focus(focusControl.action,focusControl.concern);
    }
  }
  function _closeFocus(settle = true) {
    for (const [id,request] of _inflight) if (request.view && request.view === _focusView) {
      request.controller.abort(); _inflight.delete(id);
    }
    _focusView = null;
    const block = document.getElementById('focusAgentBlock');
    if (block) { block.hidden = true; block.innerHTML = ''; }
    if (settle) Today.use('ready-card').settle();
  }
  function _viewCurrent(view) {
    return _focusView === view && _task(view.id)?.text === view.text && view.source === _sourceKey()
      && (Today.use('ready-card').openId() === view.id || !!document.querySelector('.task.focused[data-taskid="' + CSS.escape(view.id) + '"]'));
  }
  function _agentRenderFocusBlock(taskId, taskText) {
    const block = document.getElementById('focusAgentBlock');
    if (!block) return;
    const prior = _focusView;
    const retain = prior && _viewCurrent(prior) && prior.id === taskId && prior.text === taskText;
    _closeFocus(false);
    const view = _focusView = { id:taskId, text:taskText, source:_sourceKey(),
      wordingOpen:retain && prior.wordingOpen,retryUsed:retain && prior.retryUsed };
    if (!_viewCurrent(view)) return;
    const cached = _getCache(taskId);
    if (cached?.card) { _renderFocus(cached,view); return; }
    if (!cached && !block.closest('.ready-card') && _enrichShouldTrigger(taskText)) _agentEnrichTask(taskId, taskText).then(() => {
      const entry = _getCache(taskId);
      if (_viewCurrent(view) && entry?.card) _renderFocus(entry,view);
    });
  }
  const _identity = entry => JSON.stringify([entry.v,entry.taskText,entry.boardId,entry.card,entry.fetchedAt]);
  const _seenKey = entry => entry.card.cta?.href || entry.card.headline;
  function _renderFocus(entry, view, undo = false) {
    if (entry.state !== 'hidden') {
      Today.use('gmail').record(view.id, { seen: true }, false, 'web');
      _aiMarkSeen('w:' + view.id, _seenKey(entry));
      document.querySelector('.task[data-taskid="' + CSS.escape(view.id) + '"] .agent-indicator')?.classList.add('seen');
    }
    if (_feedbackComponent) _feedbackComponent.render(entry,view,undo);
    else _feedback().then(help => { if (_viewCurrent(view)) help.render(entry,view,undo); }).catch(() => {});
  }

  Today.define('task-enrich', { closeFocus:_closeFocus, clearFeedback:_clearFeedback, lookAgain:_lookAgain });
  window.addEventListener('storage', event => {
    if (!event.key || event.key.startsWith(CACHE_PREFIX) || ['trello_config','trello_token','today_ai_key_claude'].includes(event.key)) {
      _feedbackChanged(); _agentRestoreAllIndicators();
    }
  });
  window._agentEnrichTask = _agentEnrichTask;
  window._agentUpdateIndicator = _agentUpdateIndicator;
  window._agentRestoreAllIndicators = _agentRestoreAllIndicators;
  window._agentRenderFocusBlock = _agentRenderFocusBlock;
  window._agentCleanupCache = _agentCleanupCache;
})();

// Whatever is ready on a task (its note, email, web) opens by tapping the task, never the ✦. With hover
// that is Focus; a phone has no Focus, so the task's words open this card with the same blocks.
(function() {
  'use strict';
  const MAX_READY = 3; // unopened stars shown at once, newest first; the rest wait
  const FOCUS = window.matchMedia('(hover: hover)').matches; // the same test focus.js makes at start
  let _row = null, _size = null;

  const _taskEl = id => document.querySelector('.task[data-taskid="' + CSS.escape(id) + '"]');
  const _stars = id => _taskEl(id)?.querySelectorAll('.gmail-indicator, .agent-indicator, .note-indicator') || [];
  const _openId = () => _row?.dataset.forTask || null;

  // Fixed markup, so the action stays a literal, reachable control.
  function star(cls, taskId, seen, at) {
    const holder = document.createElement('span');
    // On a phone a screen reader needs a control; for everyone else the words around it do the same.
    holder.innerHTML = FOCUS ? '<span role="img" aria-label="Something is ready in Focus">' + _AI_STAR + '</span>'
      : '<button type="button" data-today-click="ready.open" aria-label="Show what’s ready for this task">' + _AI_STAR + '</button>';
    const button = holder.firstElementChild;
    button.className = cls + (seen ? ' seen' : '');
    button.dataset.at = at || 0;
    if (!FOCUS) button.setAttribute('aria-expanded', String(_openId() === taskId));
    return button;
  }

  function cap() {
    [...document.querySelectorAll('.task :is(.gmail-indicator, .agent-indicator)')]
      .filter(el => { el.classList.remove('waiting'); return !el.classList.contains('seen'); })
      .sort((a, b) => b.dataset.at - a.dataset.at)
      .reduce((tasks, el) => {
        const id = el.closest('.task').dataset.taskid;
        if (!tasks.has(id) && tasks.size >= MAX_READY && id !== _openId()) el.classList.add('waiting');
        else tasks.add(id);
        return tasks;
      }, new Set());
  }

  // The note kept with a task. Its star is never held back: the words are the person's or their assistant's.
  function notes() {
    document.querySelectorAll('.note-indicator').forEach(el => el.remove());
    for (const task of manualTasks) if (task.note) {
      const words = _taskEl(task.id)?.querySelector('.task-text');
      if (words) _attachRowIndicator(words, star('note-indicator', task.id, _aiSeen('n:' + task.id, task.noteAt)));
    }
    const block = document.querySelector('#focusNoteBlock[data-for-task]'), shown = block && manualTasks.find(t => t.id === block.dataset.forTask);
    if (shown && block.dataset.at !== (shown.noteAt || '')) showNote(shown.id);
  }
  // In Focus and in the card. The block's code loads with the first note opened.
  function showNote(taskId) {
    if (!manualTasks.find(t => t.id === taskId)?.note && !Today.has('task-note')) return;
    import('/assets/task-note.js').then(() => Today.use('task-note').render(taskId)).catch(() => {});
  }
  const _keepNote = () => { if (Today.has('task-note')) Today.use('task-note').close(); };

  function close(taskId) {
    if (!_row || (taskId && _openId() !== taskId)) return;
    _keepNote();
    const row = _row, id = _openId();
    _row = null; _size?.disconnect(); _size = null;
    Today.use('gmail').closeFocus();
    Today.use('task-enrich').closeFocus();
    row.remove();
    _stars(id).forEach(el => el.setAttribute('aria-expanded', 'false'));
    cap();
  }
  // A source went away (sign-out, a stale answer): nothing left to show closes the card.
  function settle() {
    if (_row && ![..._row.children].some(block => !block.hidden)) close();
  }
  // Renders and drags move rows: the card stays under its own task.
  function anchor() {
    if (!_row) return;
    const id = _openId(), el = _taskEl(id);
    if (!el || doneIds.has(id) || !manualTasks.some(t => t.id === id)) { close(); return; }
    if (_row.previousElementSibling === el) return;
    el.after(_row);
    if (document.activeElement === document.body) _row.querySelector('textarea')?.focus({ preventScroll: true });
  }
  function _fit() {
    if (!_row) return;
    let band = null;
    try { band = Today.use('assistant')._aiClearBand(); } catch (_) { return; }
    const need = _row.getBoundingClientRect().bottom + 8 - band.bottom, top = _taskEl(_openId())?.getBoundingClientRect().top;
    if (need > 0 && top - need >= band.top) window.scrollBy({ top: need, behavior: _motionReduced() ? 'auto' : 'smooth' });
  }

  // Opened with its star showing, in Focus or in the card.
  function opened(taskId) {
    const has = cls => !!_taskEl(taskId)?.querySelector(cls + ':not(.waiting)');
    if (has('.gmail-indicator')) Today.use('gmail').record(taskId, { opened: true });
    if (has('.agent-indicator')) Today.use('gmail').record(taskId, { opened: true }, false, 'web');
  }

  function open(taskId) {
    if (FOCUS) return;
    const el = _taskEl(taskId), task = manualTasks.find(t => t.id === taskId), same = _openId() === taskId;
    close();
    if (same || !el || !task || doneIds.has(taskId)) return;
    if (document.querySelector('.task-suggestion[data-for-task="' + CSS.escape(taskId) + '"]')) {
      try { Today.use('assistant')._aiDismissSuggestion(); } catch (_) {}
    }
    const mail = !!el.querySelector('.gmail-indicator'), web = !!el.querySelector('.agent-indicator');
    _row = document.createElement('div');
    _row.className = 'ready-card';
    _row.dataset.forTask = taskId;
    _row.innerHTML = '<div class="focus-agent-block task-note" id="focusNoteBlock" hidden></div><div class="focus-gmail-block" id="focusGmailBlock" hidden></div><div class="focus-agent-block" id="focusAgentBlock" hidden></div>';
    el.after(_row);
    _stars(taskId).forEach(s => s.setAttribute('aria-expanded', 'true'));
    opened(taskId);
    showNote(taskId);
    if (mail) _gmailRenderFocusBlock(taskId, task.text);
    if (web) _agentRenderFocusBlock(taskId, task.text);
    _size = new ResizeObserver(_fit); _size.observe(_row);
  }

  Today.define('ready-card', { star, cap, open, opened, close, settle, anchor, notes, showNote, keepNote: _keepNote, openId: _openId });
  Today.ui.register('click', 'ready.open', (event, button) => {
    event.preventDefault();
    const id = button.closest('.task[data-taskid]')?.dataset.taskid;
    if (id) open(id);
  });
  if (!FOCUS) document.addEventListener('click', event => {
    const words = event.target.closest('#manualList .task[data-taskid] .task-text');
    if (!words || event.target.closest('a, button')) return;
    const id = words.closest('.task').dataset.taskid;
    if ([..._stars(id)].some(star => star.getClientRects().length)) open(id);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !_row) return;
    const id = _openId(), at = document.activeElement;
    if (at !== document.body && !_row.contains(at) && !_taskEl(id)?.contains(at)) return;
    event.preventDefault();
    close();
    (_taskEl(id)?.querySelector('[data-today-click="ready.open"]') || _taskEl(id))?.focus({ preventScroll: true });
  });
  // After "not this" the star is gone, so any tap elsewhere puts the leftover card away.
  document.addEventListener('click', event => {
    if (_row && event.target.isConnected && !_row.contains(event.target) && !_stars(_openId()).length) close();
  });
})();
