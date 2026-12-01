// TODAY — evening triage flow and history.
// Inert until index.html calls window._startTriage() before init().
(function() {
  'use strict';
  let started = false;
  window._startTriage = function() {
    if (started) return;
    started = true;

    let triageDecisions = {};
    let _triageSnapshot = null;
    let _triageAutoCloseTimer = null;
    let _triageAutoCloseStart = 0;
    let _triageAutoCloseRemaining = 3000;
    const _triageAutoClosePauses = new Set();
    let _triageActive = false;
    let _triageBarSilent = false;
    let _triageBarShown = false;
    let _triageBarGeneration = 0;
    let _triageRevealTimer = null;
    let _triageCollapseTimer = null;
    let _triageBarRect = null;

    // Morph to the bar geometry; offset* ignores the active transform.
    function _setMorphGeometry(panel) {
      const b = _triageBarRect;
      if (!panel || !b || !b.width || !panel.offsetWidth) return;
      const left = panel.offsetLeft, top = panel.offsetTop; // overlay is fixed at 0,0
      const w = panel.offsetWidth, h = panel.offsetHeight;
      const style = panel.style;
      style.setProperty('--triage-morph-sx', (b.width / w).toFixed(4));
      style.setProperty('--triage-morph-sy', (b.height / h).toFixed(4));
      style.setProperty('--triage-morph-x', ((b.left + b.width / 2) - (left + w / 2)).toFixed(1) + 'px');
      style.setProperty('--triage-morph-y', ((b.top + b.height) - (top + h)).toFixed(1) + 'px');
    }
    const TRIAGE_HISTORY_MAX = 50;

    function _undoneTasks() {
      return {
        manual: manualTasks.filter(t => !doneIds.has(t.id)),
        trello: (trelloTasks || []).filter(t => !doneIds.has(t.id)),
      };
    }

    function checkTriageBar() {
      const generation = ++_triageBarGeneration;
      const bar = $.triageBar || document.getElementById('triageBar');
      if (!bar) return;

      if (_triageActive) {
        bar.classList.remove('visible'); bar.classList.add('hidden');
        const overlay = $.triageOverlay || document.getElementById('triageOverlay');
        if (overlay && !overlay.classList.contains('hidden')) {
          const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
          const totalUndone = undoneManual.length + undoneTrello.length;
          renderTriageList();
          const titleEl = $.triageTitle || document.getElementById('triageTitle');
          const remaining = totalUndone - Object.keys(triageDecisions).length;
          if (titleEl && remaining > 0) titleEl.textContent = `${remaining} didn't happen`;
        }
        return;
      }

      if (_triageBarSilent) {
        bar.classList.remove('visible'); bar.classList.add('hidden');
        return;
      }

      const hour = new Date().getHours();
      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      const totalUndone = undoneManual.length + undoneTrello.length;
      const inTriageWindow = hour >= 20;

      if (inTriageWindow && totalUndone > 0 && !triageDismissedToday) {
        const countEl = $.triageCount || document.getElementById('triageCount');
        if (countEl) countEl.textContent = totalUndone;
        if (!bar.classList.contains('visible')) {
          Today.use('styles').load('triage').catch(() => {});
          bar.classList.remove('hidden');
          bar.style.display = '';
          requestAnimationFrame(() => {
            if (generation === _triageBarGeneration && !_triageActive && !_triageBarSilent && !triageDismissedToday)
              bar.classList.add('visible');
          });
        }
        _triageBarShown = true;
      } else if (_triageBarShown && inTriageWindow && !triageDismissedToday && totalUndone === 0) {
        bar.classList.remove('visible'); bar.classList.add('hidden');
        _triageBarShown = false;
      } else if (!inTriageWindow || triageDismissedToday) {
        bar.classList.remove('visible'); bar.classList.add('hidden');
        _triageBarShown = false;
      }
    }

    // The sheet's styles live in triage.css (CSS architecture T7). They warm while the
    // bar is showing; if a tap beats them, the sheet waits for them instead of opening
    // unstyled, and stays closed with a message if they cannot load.
    let _triageStylesWait = null;
    function triageExpand() {
      const styles = Today.use('styles');
      if (styles.ready('triage')) { _triageExpandNow(); return; }
      if (_triageStylesWait) return;
      _triageStylesWait = styles.load('triage').then(() => {
        _triageStylesWait = null;
        if (!_triageActive && !triageDismissedToday) _triageExpandNow();
      }, () => {
        _triageStylesWait = null;
        _logSyncError('Evening review', 'Could not open the review. Try again.');
      });
    }

    function _triageExpandNow() {
      _stopAutoClose();
      triageDecisions = {};
      _triageActive = true;

      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      const totalUndone = undoneManual.length + undoneTrello.length;

      const bar = $.triageBar || document.getElementById('triageBar');
      if (bar && bar.classList.contains('visible')) _triageBarRect = bar.getBoundingClientRect();
      if (bar) { bar.classList.remove('visible'); bar.classList.add('hidden'); }
      const titleEl = $.triageTitle || document.getElementById('triageTitle');
      if (titleEl) titleEl.textContent = `${totalUndone} didn't happen`;
      document.getElementById('triageComplete').classList.add('hidden');
      const triageHdrReset = document.querySelector('.triage-header');
      if (triageHdrReset) triageHdrReset.style.display = '';

      renderTriageList();

      const overlay = $.triageOverlay || document.getElementById('triageOverlay');
      const panel   = document.getElementById('triagePanel');

      // Keep opening class: removing it replays slideUp.
      clearTimeout(_triageRevealTimer);
      clearTimeout(_triageCollapseTimer);
      if (overlay) overlay.classList.remove('triage-morph-closing');
      if (panel) {
        panel.classList.remove('triage-morph-closing');
        panel.classList.add('triage-morph-active', 'triage-morph-opening');
      }

      if (overlay) {
        overlay.classList.add('triage-bg-fade'); // backdrop starts transparent
        overlay.hidden = false;
        overlay.classList.remove('hidden');
        if (window._a11yOpenDialog) _a11yOpenDialog(overlay, {
          modal: true,
          initialFocus: titleEl,
          returnFocus: document.getElementById('triageReviewBtn'),
          onEscape: triageMinimize
        });
        _setMorphGeometry(panel);
        // Backdrop fades in after overlay is rendered once at transparent
        requestAnimationFrame(() => overlay.classList.remove('triage-bg-fade'));
      }

      // Reveal panel content once the shell has settled (~200ms into 300ms morph)
      _triageRevealTimer = setTimeout(() => {
        if (!panel) return;
        const els = panel.querySelectorAll('#triageTitle, .triage-header-btn, #triageList');
        els.forEach(el => { el.style.transition = 'opacity var(--dur-exit) var(--ease-out)'; });
        panel.classList.remove('triage-morph-active');
        setTimeout(() => els.forEach(el => { el.style.transition = ''; }), 150);
      }, 200);
    }

    function renderTriageList() {
      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      const allUndone = [
        ...undoneManual.map(t => ({ ...t, source: 'manual' })),
        ...undoneTrello.map(t => ({ ...t, text: t.text || t.name, source: 'trello' }))
      ];
      const list = document.getElementById('triageList');

      const focusData = safeJSON('today_trello_focus_total', {});

      list.innerHTML = allUndone.map(t => {
        const decision = triageDecisions[t.id];
        const isTrello = t.source === 'trello';

        let metaText = 'from Trello';
        if (!isTrello) {
          const created = t.lastActive || t.createdAt || Today.use('connections')._getCreatedFromId(t.id);
          const age = Today.use('connections')._getAgeDays(created);
          metaText = age === 0 ? 'today' : age === 1 ? 'yesterday' : `${age} days`;
        }

        const focusCount = focusData[t.id] || 0;
        const metaClass = focusCount > 0 ? 'focus' : (isTrello ? 'trello' : '');
        if (focusCount > 0) metaText = `${focusCount} ⏱︎`;

        if (decision) {
          const badgeClass = decision;
          const badgeText = decision === 'done' ? 'done' : decision === 'kept' ? 'kept' : decision === 'soon' ? '↩︎ soon' : 'let go';
          const needsReason = decision === 'letgo' && !triageDecisions[t.id + '_reason'];
          const _rcs = (Today.has('habit-tasks') && Today.use('habit-tasks').reasonsFor(t)) || [['not_relevant','not relevant'],['no_energy','no energy'],['lost_interest','lost interest'],['replaced','replaced']];
          return `
        <div class="triage-task decided" data-id="${t.id}">
          <div class="triage-task-row">
            <span class="triage-task-text">${esc(t.text)}</span>
            <span class="triage-task-badge ${badgeClass}">${badgeText}</span>
          </div>
          ${needsReason ? `<div class="triage-actions"><div class="triage-reason-row">${_rcs.map(([k,l])=>`<button class="triage-reason-btn" data-today-click="triage.reason" data-task-id="${esc(t.id)}" data-reason="${k}">${l}</button>`).join('')}</div></div>` : ''}
        </div>
      `;
        }

        const actions = isTrello ? `
      <button class="triage-btn keep" data-today-click="triage.decide" data-task-id="${esc(t.id)}" data-decision="kept">Keep</button>
      <button class="triage-btn" data-today-click="triage.show-reason" data-task-id="${esc(t.id)}">Let go</button>
      <button class="triage-btn done" data-today-click="triage.decide" data-task-id="${esc(t.id)}" data-decision="done">Done</button>
    ` : `
      <button class="triage-btn keep" data-today-click="triage.decide" data-task-id="${esc(t.id)}" data-decision="kept">Keep</button>
      <button class="triage-btn" data-today-click="triage.decide" data-task-id="${esc(t.id)}" data-decision="soon">↩&#xFE0E; Soon</button>
      <button class="triage-btn" data-today-click="triage.show-reason" data-task-id="${esc(t.id)}">Let go</button>
      <button class="triage-btn done" data-today-click="triage.decide" data-task-id="${esc(t.id)}" data-decision="done">Done</button>
    `;

        return `
      <div class="triage-task${isTrello ? ' trello' : ''}" data-id="${t.id}">
        <div class="triage-task-row">
          <span class="triage-task-text">${esc(t.text)}</span>
          <span class="triage-task-meta ${metaClass}">${metaText}</span>
        </div>
        <div class="triage-actions">
          ${actions}
        </div>
      </div>
    `;
      }).join('');

      const remaining = allUndone.filter(t => !triageDecisions[t.id]).length;
      if (remaining > 0) {
        document.getElementById('triageTitle').textContent = `${remaining} didn't happen`;
      }
    }

    function _triageDecisionAnim(el, decision) {
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const spring = _motionEasing('--ease-spring');
      const frames = {
        kept:  [{ transform: 'translateX(0)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }],
        soon:  [{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(0)' }],
        done:  [{ transform: 'scale(1)',    filter: 'brightness(1)'    },
                { transform: 'scale(1.04)', filter: 'brightness(1.15)' },
                { transform: 'scale(1)',    filter: 'brightness(1)'    }],
        letgo: [{ transform: 'scale(1)', opacity: '1' },
                { transform: 'scale(0.96)', opacity: '0.55' }],
      };
      const fast = _motionDuration('--dur-fast');
      const dur  = { kept: fast, soon: fast, done: _motionDuration('--dur-base'), letgo: 130 };
      const ease = { kept: spring, soon: spring, done: spring, letgo: 'ease-in' };
      el.animate(frames[decision] || [], { duration: dur[decision] || fast, easing: ease[decision] || 'ease-out', fill: 'none' });
    }

    function triageShowReason(id) {
      triageDecisions[id] = 'letgo';
      _haptic('light');
      const taskEl = document.querySelector(`.triage-task[data-id="${id}"]`);
      if (taskEl) _triageDecisionAnim(taskEl, 'letgo');
      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      const allUndone = [...undoneManual, ...undoneTrello];
      const remaining = allUndone.filter(t => !triageDecisions[t.id]).length;
      const delay = taskEl ? 140 : 0;
      if (remaining === 0) {
        setTimeout(triageApplyAll, delay);
      } else {
        setTimeout(renderTriageList, delay);
      }
    }

    function triageSetReason(id, reason) {
      triageDecisions[id + '_reason'] = reason;
      renderTriageList();
    }

    function triageDecide(id, decision, reason = '') {
      triageDecisions[id] = decision;
      if (decision === 'letgo') triageDecisions[id + '_reason'] = reason;
      _haptic('light');

      const taskEl = document.querySelector(`.triage-task[data-id="${id}"]`);
      if (taskEl) _triageDecisionAnim(taskEl, decision);

      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      const allUndone = [...undoneManual, ...undoneTrello];
      const remaining = allUndone.filter(t => !triageDecisions[t.id]).length;
      const delay = taskEl ? 160 : 0;

      if (remaining === 0) {
        setTimeout(triageApplyAll, delay);
      } else {
        setTimeout(renderTriageList, delay);
      }
    }

    function triageKeepAll() {
      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();
      undoneManual.forEach(t => triageDecisions[t.id] = 'kept');
      undoneTrello.forEach(t => triageDecisions[t.id] = 'kept');
      triageApplyAll();
    }

    function _rollupStats(el, parts) {
      if (!parts.length) { el.innerHTML = ''; return; }
      const STAGGER = 150, DUR = 300;
      const parsed = parts.map(part => {
        let m = part.match(/^(\d+)(.*)/);
        if (m) return { pre: '', num: parseInt(m[1], 10), suf: esc(m[2]) };
        m = part.match(/^(day )(\d+)$/);
        if (m) return { pre: esc(m[1]), num: parseInt(m[2], 10), suf: '' };
        return { pre: '', num: null, raw: esc(part) };
      });
      const inner = parsed.map((p, i) =>
        p.num !== null
          ? `${p.pre}<span class="stat-roll" data-i="${i}">0</span>${p.suf}`
          : p.raw
      ).join(' · ');
      el.innerHTML = `<div class="triage-complete-sub">${inner}</div>`;
      parsed.forEach((p, i) => {
        if (p.num === null) return;
        const numEl = el.querySelector(`[data-i="${i}"]`);
        if (!numEl) return;
        const t0 = performance.now() + i * STAGGER;
        (function step(now) {
          if (now < t0) { requestAnimationFrame(step); return; }
          const t = Math.min(1, (now - t0) / DUR);
          numEl.textContent = String(Math.round((1 - Math.pow(1 - t, 3)) * p.num));
          if (t < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }

    function triageApplyAll() {
      triageDismissedToday = true;
      localStorage.setItem('triage_dismissed', _getAppDay());

      const { manual: undoneManual, trello: undoneTrello } = _undoneTasks();

      _triageSnapshot = {
        manualTasks:  JSON.parse(JSON.stringify(manualTasks)),
        doneIds:      new Set(doneIds),
        soonTasks:    JSON.parse(JSON.stringify(soonTasks)),
        pastTasks:    JSON.parse(JSON.stringify(pastTasks)),
        checkedIds:   localStorage.getItem('today_checked_ids')   || '[]',
        uncheckedIds: localStorage.getItem('today_unchecked_ids') || '[]',
      };
      let keptCount = 0, soonCount = 0, letgoCount = 0, doneCount = 0;

      const _markDoneInTriage = (id, text) => {
        doneIds.add(id);
        _addCheckedId(id);
        _removeUncheckedId(id);
        if (typeof _memoryOnTaskComplete === 'function') _memoryOnTaskComplete(text || '', id);
      };

      const hour = new Date().getHours();
      const dayOfWeek = new Date().getDay();
      const focusData = safeJSON('today_trello_focus_total', {});

      undoneManual.forEach(t => {
        const decision = triageDecisions[t.id];
        if (!decision) return;

        const created = t.lastActive || t.createdAt || Today.use('connections')._getCreatedFromId(t.id);
        const ageDays = Today.use('connections')._getAgeDays(created);
        const sessions = focusData[t.id] || 0;

        const _letgoReason = decision === 'letgo' ? (triageDecisions[t.id + '_reason'] || '') : '';
        _saveTriageHistory({
          text: t.text,
          decision: decision,
          sessions: sessions,
          ageDays: ageDays,
          dayOfWeek: dayOfWeek,
          hour: hour,
          ts: new Date().toISOString(),
          ...(decision === 'letgo' && _letgoReason && { reason: _letgoReason })
        });

        if (decision === 'kept') {
          keptCount++;
        } else if (decision === 'done') {
          doneCount++;
          _markDoneInTriage(t.id, t.text);
          if (Today.has('habit-tasks')) Today.use('habit-tasks').fromTask(t, true);
        } else if (decision === 'soon') {
          soonCount++;
          if (Today.has('habit-tasks')) Today.use('habit-tasks').detach(t);
          t.zone = 'soon';
          t.zoneChangedAt = new Date().toISOString();
          soonTasks.unshift(t);
        } else if (decision === 'letgo') {
          letgoCount++;
          // Habit-task reasons stay with the habit, not task let-go statistics (R3).
          const habitTask = Today.has('habit-tasks') && Today.use('habit-tasks').reasonsFor(t);
          if (!habitTask) _memoryOnTaskLetgo(t.text, _letgoReason);
          t.zone = 'past';
          t.status = 'let_go';
          if (Today.has('habit-tasks')) Today.use('habit-tasks').dismiss(t);
          if (habitTask && _letgoReason) Today.use('habit-tasks').recordReason(t, _letgoReason);
          t.zoneChangedAt = new Date().toISOString();
          pastTasks.unshift(t);
        }
      });

      undoneTrello.forEach(t => {
        const decision = triageDecisions[t.id];
        if (!decision) return;

        const sessions = focusData[t.id] || 0;

        const _tLetgoReason = decision === 'letgo' ? (triageDecisions[t.id + '_reason'] || '') : '';
        _saveTriageHistory({
          text: t.text || t.name,
          decision: decision,
          sessions: sessions,
          ageDays: 0,
          dayOfWeek: dayOfWeek,
          hour: hour,
          source: 'trello',
          ts: new Date().toISOString(),
          ...(decision === 'letgo' && _tLetgoReason && { reason: _tLetgoReason })
        });

        if (decision === 'kept') {
          keptCount++;
        } else if (decision === 'done') {
          doneCount++;
          _markDoneInTriage(t.id, t.text || t.name);
        } else if (decision === 'letgo') {
          letgoCount++;
          if (_tLetgoReason) _memoryOnTaskLetgo(t.text || t.name, _tLetgoReason);
          doneIds.add(t.id);
        }
      });

      _saveDone();

      const movedIds = undoneManual
        .filter(t => triageDecisions[t.id] !== 'kept' && triageDecisions[t.id] !== 'done')
        .map(t => t.id);
      manualTasks = manualTasks.filter(t => !movedIds.includes(t.id));

      const _postTriageDone = manualTasks.filter(t => doneIds.has(t.id));
      _postTriageDone.forEach(t => {
        t.zone = 'past';
        t.status = 'done';
        t.zoneChangedAt = new Date().toISOString();
        pastTasks.unshift(t);
      });
      if (_postTriageDone.length > 0) manualTasks = manualTasks.filter(t => !doneIds.has(t.id));

      _saveManual();
      if (soonCount > 0) _saveSoon();
      if (letgoCount > 0 || _postTriageDone.length > 0) _savePast();

      // Queue completion for retrying sync, including Keep all.
      if (typeof dropboxAutoSave === 'function') dropboxAutoSave(0);

      const triageParts = [];
      if (keptCount > 0) triageParts.push(`${keptCount} kept`);
      if (soonCount > 0) triageParts.push(`${soonCount} to soon`);
      if (letgoCount > 0) triageParts.push(`${letgoCount} let go`);

      const _doneToday = _doneTodayCount();
      const _focusMins = parseInt(localStorage.getItem('stat_focus_mins_today') || '0');
      const _streak    = parseInt(localStorage.getItem('stat_streak') || '1');
      const _habitsDoneCount = habitsList.filter(h =>
        (habitCompletions[h.id] || []).includes(_habitTodayISO())
      ).length;

      let headline = 'All sorted';
      if (_doneToday >= 8)                          headline = 'Big day';
      else if (_doneToday >= 5)                     headline = 'Solid day';
      else if (_doneToday >= 3 && _focusMins >= 50) headline = 'Deep work today';
      else if (_doneToday >= 3)                     headline = 'Good day';
      else if (_doneToday >= 1)                     headline = 'You showed up';
      else if (_habitsDoneCount > 0)                headline = 'Habits held';
      else                                          headline = 'All sorted';

      const detailParts = [];
      if (_doneToday > 0) detailParts.push(`${_doneToday} done`);
      if (_focusMins >= 5) detailParts.push(_formatFocusTime(_focusMins) + ' focused');
      if (_habitsDoneCount > 0) detailParts.push(`${_habitsDoneCount} habit${_habitsDoneCount > 1 ? 's' : ''}`);
      if (_streak >= 3) detailParts.push(`day ${_streak}`);

      document.getElementById('triageList').innerHTML = '';
      document.getElementById('triageComplete').classList.remove('hidden');
      const triageHdr = document.querySelector('.triage-header');
      if (triageHdr) triageHdr.style.display = 'none';

      const msgEl = document.querySelector('.triage-complete-msg');
      if (msgEl) msgEl.textContent = headline + '.';

      const subParts = [];
      if (_doneToday > 0) subParts.push(`${_doneToday} done`);
      if (_focusMins >= 25) subParts.push(_formatFocusTime(_focusMins) + ' focused');
      if (_habitsDoneCount > 0 && _doneToday === 0) subParts.push(`${_habitsDoneCount} habit${_habitsDoneCount > 1 ? 's' : ''}`);
      if (_streak >= 3 && subParts.length < 2) subParts.push(`day ${_streak}`);

      const summaryEl = document.getElementById('triageSummary');
      if (summaryEl) _rollupStats(summaryEl, subParts);

      localStorage.setItem('today_day_review', JSON.stringify({
        done: _doneToday,
        focusMins: _focusMins,
        habits: _habitsDoneCount,
        habitsTotal: habitsList.length,
        streak: _streak,
        kept: keptCount,
        soon: soonCount,
        letgo: letgoCount,
        date: _localISO(),
      }));

      _haptic('success');

      Today.use('connections').renderManual();
      renderTrello();
      renderSoon();
      renderPast();
      updateStats();

      const undoBtn = document.getElementById('triageUndoBtn');
      if (undoBtn) undoBtn.style.display = '';

      const reflectionState = Today.use('reflections')._reflectionShowAfterTriage();

      const initialMs = reflectionState.timeoutMs || 3000;
      _startAutoClose(initialMs);

      Today.use('reflections')._reflectionMountInTriage(reflectionState);

      Today.use('memory').abstract();
    }

    function _startCountdown(ms) {
      const bar = document.getElementById('triageCountdown');
      if (!bar) return;
      bar.style.animationDuration = ms + 'ms';
      bar.style.animationName = 'none';
      void bar.offsetWidth;
      bar.style.animationName = '';
      bar.style.animationPlayState = 'running';
    }

    function _pauseAutoClose(reason) {
      if (!_triageSnapshot) return;
      _triageAutoClosePauses.add(reason);
      if (_triageAutoCloseTimer) {
        clearTimeout(_triageAutoCloseTimer);
        _triageAutoCloseTimer = null;
        _triageAutoCloseRemaining = Math.max(0, _triageAutoCloseRemaining - (Date.now() - _triageAutoCloseStart));
      }
      const bar = document.getElementById('triageCountdown');
      if (bar) bar.style.animationPlayState = 'paused';
    }

    function _resumeAutoClose(reason) {
      if (!_triageAutoClosePauses.delete(reason) || _triageAutoClosePauses.size
          || !_triageSnapshot || _triageAutoCloseTimer) return;
      _triageAutoCloseStart = Date.now();
      const bar = document.getElementById('triageCountdown');
      if (bar) bar.style.animationPlayState = 'running';
      _triageAutoCloseTimer = setTimeout(() => {
        _triageSnapshot = null;
        triageClose();
      }, Math.max(_triageAutoCloseRemaining, 600));
    }

    function _stopAutoClose() {
      clearTimeout(_triageAutoCloseTimer);
      _triageAutoCloseTimer = null;
      _triageAutoClosePauses.clear();
    }

    function _startAutoClose(durationMs) {
      clearTimeout(_triageAutoCloseTimer);
      _triageAutoCloseTimer = null;
      _triageAutoCloseRemaining = durationMs;
      _triageAutoCloseStart = Date.now();
      _startCountdown(durationMs);
      if (_triageAutoClosePauses.size) {
        document.getElementById('triageCountdown').style.animationPlayState = 'paused';
      } else {
        _triageAutoCloseTimer = setTimeout(() => {
          _triageSnapshot = null;
          triageClose();
        }, durationMs);
      }

      const complete = document.getElementById('triageComplete');
      const panel = document.getElementById('triagePanel');
      if (complete && panel && !complete._pauseWired) {
        complete._pauseWired = true;
        complete.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse') _pauseAutoClose('hover');
        });
        complete.addEventListener('pointerleave', event => {
          if (event.pointerType === 'mouse') _resumeAutoClose('hover');
        });
        panel.addEventListener('pointerdown', event => {
          const action = event.target.closest('button, a, input, select, textarea, [role="button"], [contenteditable], [data-today-click]');
          if (event.pointerType === 'mouse' || !_triageSnapshot || complete.classList.contains('hidden')
              || (action && panel.contains(action))) return;
          _pauseAutoClose('touch-' + event.pointerId);
          panel.setPointerCapture(event.pointerId);
        }, { passive: true });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
          panel.addEventListener(type, event => _resumeAutoClose('touch-' + event.pointerId));
        }
      }
    }

    function _triageResetAutoClose(ms) {
      _startAutoClose(ms);
    }

    window._triageResetAutoClose = _triageResetAutoClose;

    function _saveTriageHistory(entry) {
      let history = safeJSON('today_triage_history', []);
      history.unshift(entry);
      if (history.length > TRIAGE_HISTORY_MAX) {
        history = history.slice(0, TRIAGE_HISTORY_MAX);
      }
      localStorage.setItem('today_triage_history', JSON.stringify(history));
    }

    function triageMinimize() {
      if (triageDismissedToday) {
        triageClose();
        return;
      }
      _triageActive = false;
      const overlay = document.getElementById('triageOverlay');
      const panel   = document.getElementById('triagePanel');

      // Hide content before collapse.
      if (panel) {
        const els = panel.querySelectorAll('#triageTitle, .triage-header-btn, #triageList, #triageComplete');
        els.forEach(el => { el.style.transition = 'none'; });
        clearTimeout(_triageRevealTimer);
        _setMorphGeometry(panel);
        panel.classList.remove('triage-morph-opening');
        panel.classList.add('triage-morph-active', 'triage-morph-closing');
      }
      // Delay display:none until collapse ends; isolate the dialog immediately.
      overlay.classList.add('hidden', 'triage-morph-closing', 'triage-bg-fade');
      if (window._a11yCloseDialog) _a11yCloseDialog(overlay, { hide: false, restoreFocus: false });
      const focusWasInSheet = overlay.contains(document.activeElement);

      _triageCollapseTimer = setTimeout(() => {
        // Hand off from sheet to bar in the same frame.
        const bar = document.getElementById('triageBar');
        if (bar) {
          bar.style.transition = 'none';
          bar.classList.remove('hidden');
          bar.classList.add('visible');
          void bar.offsetWidth;
          bar.style.transition = '';
        }
        if (panel) panel.classList.remove('triage-morph-active', 'triage-morph-closing');
        overlay.classList.remove('triage-morph-closing', 'triage-bg-fade');
        overlay.hidden = true;
        const els = panel ? panel.querySelectorAll('#triageTitle, .triage-header-btn, #triageList, #triageComplete') : [];
        els.forEach(el => { el.style.transition = ''; });
        if (focusWasInSheet) document.getElementById('triageReviewBtn')?.focus({ preventScroll: true });
      }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : _motionDuration('--dur-slow'));
    }

    function triageClose() {
      _stopAutoClose();
      _triageActive = false;
      triageDismissedToday = true;
      localStorage.setItem('triage_dismissed', _getAppDay());
      const overlay = document.getElementById('triageOverlay');
      clearTimeout(_triageRevealTimer);
      clearTimeout(_triageCollapseTimer);
      overlay.classList.remove('triage-morph-closing', 'triage-bg-fade');
      document.getElementById('triagePanel')?.classList.remove('triage-morph-active', 'triage-morph-opening', 'triage-morph-closing');
      overlay.classList.add('hidden');
      if (window._a11yCloseDialog) _a11yCloseDialog(overlay);
      else overlay.hidden = true;
      const _tbClose = document.getElementById('triageBar');
      if (_tbClose) {
        _tbClose.classList.remove('visible');
        setTimeout(() => _tbClose.classList.add('hidden'), 300);
      }

      if (typeof dropboxAutoSave === 'function') dropboxAutoSave(0);
    }

    function triageUndo() {
      if (!_triageSnapshot) return;
      _stopAutoClose();
      manualTasks  = _triageSnapshot.manualTasks;
      doneIds      = _triageSnapshot.doneIds;
      soonTasks    = _triageSnapshot.soonTasks;
      pastTasks    = _triageSnapshot.pastTasks;
      // Restore check logs before calling fromTask so nextOperation reads pre-triage timestamps.
      localStorage.setItem('today_checked_ids',   _triageSnapshot.checkedIds);
      localStorage.setItem('today_unchecked_ids', _triageSnapshot.uncheckedIds);
      for (const task of manualTasks.filter(t => t.habitTask)) {
        const decision = triageDecisions[task.id];
        if (['done', 'soon', 'letgo'].includes(decision) && Today.has('habit-tasks')) {
          Today.use('habit-tasks').restore(task);
          if (decision === 'done') Today.use('habit-tasks').fromTask(task, doneIds.has(task.id));
        }
      }
      _saveManual(); _saveDone(); _saveSoon(); _savePast();
      _triageSnapshot = null;
      triageDecisions = {};
      _triageActive = false;
      triageDismissedToday = false;
      localStorage.removeItem('triage_dismissed');
      const overlay = document.getElementById('triageOverlay');
      overlay.classList.add('hidden');
      if (window._a11yCloseDialog) _a11yCloseDialog(overlay);
      else overlay.hidden = true;
      const undoBtn = document.getElementById('triageUndoBtn');
      if (undoBtn) undoBtn.style.display = 'none';
      if (typeof _memoryOnTriageUndo === 'function') _memoryOnTriageUndo();
      Today.use('connections').renderManual(); renderTrello(); renderSoon(); renderPast(); updateStats();
      if (typeof dropboxAutoSave === 'function') dropboxAutoSave(0);
      if (window._a11yAnnounce) _a11yAnnounce('Triage changes undone.');
    }

    if (window.Today) {
      Today.define('triage', {
        checkTriageBar,
        triageExpand,
        renderTriageList,
        triageShowReason,
        triageSetReason,
        triageDecide,
        triageKeepAll,
        triageApplyAll,
        triageMinimize,
        triageClose,
        triageUndo,
        setBarSilent(value) { _triageBarSilent = value; },
      });
      Today.ui.register('click', 'triage.backdrop', (event, overlay) => {
        if (event.target === overlay) triageMinimize();
      });
      Today.ui.register('click', 'triage.keep-all', triageKeepAll);
      Today.ui.register('click', 'triage.undo', triageUndo);
      Today.ui.register('click', 'triage.expand', triageExpand);
      Today.ui.register('click', 'triage.reason', (_event, button) => triageSetReason(button.dataset.taskId, button.dataset.reason));
      Today.ui.register('click', 'triage.show-reason', (_event, button) => triageShowReason(button.dataset.taskId));
      Today.ui.register('click', 'triage.decide', (_event, button) => triageDecide(button.dataset.taskId, button.dataset.decision));
    }

  };
})();
