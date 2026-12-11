// TODAY — Habit tracking, completions, strength, and archive flow.
// Inert until index.html calls window._startHabits() before init().
(function() {
  'use strict';
  let started = false;
  window._startHabits = function() {
    if (started) return;
    started = true;
    // No state moves into this closure — habitsList, habitCompletions, habitEvents,
    // habitEditMode remain as inline globals (wholesale-reassigned by Dropbox sync/
    // restore; read directly by drag.js, focus module, merge layer).

    let historyObserver, historyList, historyFrame = 0;
    function _stopHistoryFit() {
      historyObserver?.disconnect();
      historyList = null;
      cancelAnimationFrame(historyFrame);
    }

    const PLUS = '<path d="M10 4v12M4 10h12"/>';
    const PENCIL = '<path d="m13.5 3.5 3 3M4 16l1-4L14 3a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2l-9 9-4 1Z"/>';
    const DONE = '<path d="m4 10 4 4 8-8"/>';
    const _habitIcon = path => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;

    function _saveHabits() {
      localStorage.setItem('today_habits',            JSON.stringify(habitsList));
      localStorage.setItem('today_habit_completions', JSON.stringify(habitCompletions));
      localStorage.setItem('today_habit_events',      JSON.stringify(habitEvents));
      document.dispatchEvent(new Event('today:stats-change'));
      dropboxAutoSave();
    }

    // All habit dates share the local 3am boundary; see architecture/Data.md.
    function _getHabitDates() {
      // Last 21 days ending with the current habit-day (3am-shifted, local time)
      const now = _habitNow();
      const days = [];
      for (let i = 20; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        days.push(_localISO(d));
      }
      return days;
    }

    function _getHabitStrength(id) {
      // Build at 0.90, forgive misses at 0.97 over 90 days.
      const completions = new Set(habitCompletions[id] || []);
      const alpha_up   = 0.90;
      const alpha_down = 0.97;
      let score = 0;
      const today = new Date();
      for (let i = 89; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const done = completions.has(_localISO(d)) ? 1 : 0;
        const alpha = done === 1 ? alpha_up : alpha_down;
        score = score * alpha + done * (1 - alpha);
      }
      return Math.round(score * 100);
    }

    function renderHabits() {
      const list    = document.getElementById('habitList');
      const empty   = document.getElementById('habitEmpty');
      const editBtn = document.getElementById('habitEditBtn');
      if (!list) return;
      const week = _getHabitDates();
      const todayISO = _habitTodayISO();

      const activeHabits = habitsList.filter(h => !h.archived);

      const allDoneToday = activeHabits.length > 0 && activeHabits.every(h =>
        (habitCompletions[h.id] || []).includes(todayISO)
      );

      if (activeHabits.length === 0) {
        empty.textContent = 'No habits yet';
        empty.classList.add('show');
      } else if (allDoneToday) {
        empty.innerHTML = '<span class="done-star">✦</span> All done';
        _breathe(empty.querySelector('.done-star'),
          [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.6, transform: 'scale(0.92)' }, { opacity: 1, transform: 'scale(1)' }], 2400);
        empty.classList.add('show');
      } else {
        empty.classList.remove('show');
      }

      if (editBtn) editBtn.style.display = activeHabits.length > 0 ? '' : 'none';

      // Countdown line — shown 10pm–3am when habits are incomplete
      const _countdown = document.getElementById('habitCountdown');
      if (_countdown) {
        const _hour = new Date().getHours();
        const _inWindow = _hour >= 22 || _hour < 3;
        if (_inWindow && activeHabits.length > 0 && !allDoneToday) {
          let _ctText;
          if (_hour < 3) {
            _ctText = 'before 3am';
          } else {
            const _reset = new Date();
            _reset.setDate(_reset.getDate() + 1);
            _reset.setHours(3, 0, 0, 0);
            const _diff = _reset - new Date();
            const _h = Math.floor(_diff / 3600000);
            const _m = Math.floor((_diff % 3600000) / 60000);
            _ctText = _h > 0 ? `${_h}h ${_m}m left today` : `${_m}m left today`;
          }
          const compact = _hour < 3 ? 'by 3am' : _ctText.replace(' left today', '');
          _countdown.innerHTML = `<span class="habit-countdown-full" aria-hidden="true">${esc(_ctText.replace(' today', ''))}</span><span class="habit-countdown-short" aria-hidden="true">${esc(compact)}</span><span class="visually-hidden">${esc(_ctText)}</span>`;
          _countdown.style.display = '';
        } else {
          _countdown.style.display = 'none';
        }
      }

      // Rescue focus timer before wiping the list so an active habit session
      // survives the re-render.
      const _focusedHabitId = list.querySelector('.habit.focused')?.dataset.habitId;
      const _fTimer = _focusedHabitId ? document.querySelector('.focus-timer') : null;
      const _fHint  = _focusedHabitId ? document.querySelector('.focus-kbd-hint') : null;
      if (_fTimer) document.body.appendChild(_fTimer);
      if (_fHint)  document.body.appendChild(_fHint);

      list.innerHTML = '';
      const CHK = `<svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true" focusable="false"><path d="M1 4L3.5 6.5L9 1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      activeHabits.forEach(h => {
        const ds     = new Set(habitCompletions[h.id] || []);
        const isDone = ds.has(_habitTodayISO());
        const strength = _getHabitStrength(h.id);
        const { dots, completedDays } = _historyDots(h, week.length);
        const strengthTxt = strength > 0 ? `${strength}%` : '—';
        const sessions    = parseInt(h.focusSessions) || 0;
        const sessionBadge = sessions > 0
          ? `<span class="session-count has-sessions">${sessions} 🍅</span>`
          : `<span class="session-count"></span>`;
        const el = document.createElement('div');
        el.className = `habit${isDone ? ' done-today' : ''}`;
        el.dataset.habitId = h.id;
        el.setAttribute('role', 'listitem');
        el.tabIndex = 0;
        el.setAttribute('aria-describedby', `habitSummary-${h.id} reorderHelp`);
        el.innerHTML = `
          <button type="button" class="habit-check" aria-pressed="${isDone}" aria-label="${isDone ? 'Mark incomplete' : 'Mark complete'}: ${esc(h.name)}" data-today-click="habits.toggle-done" data-habit-id="${esc(h.id)}">${CHK}</button>
          <div class="habit-body"><div class="habit-name">${esc(h.name)}${_dailyMarkHTML(h.id)}${sessionBadge}</div></div>
          <div class="habit-streak" title="${strength}% habit strength">
            <span class="streak-label${strength >= 80 ? ' hot' : ''}">${strengthTxt}</span>
          </div>
          <div class="habit-history"><div class="habit-week" aria-hidden="true">${dots}</div></div>
          <span class="visually-hidden" id="habitSummary-${h.id}">${completedDays} of the last ${week.length} days complete. ${strength}% habit strength.</span>`;
        list.appendChild(el);
      });
      // Re-anchor focus timer to the refreshed habit row.
      if (_focusedHabitId && window._focusReanchorHabit) {
        const _newRow = list.querySelector(`.habit[data-habit-id="${CSS.escape(_focusedHabitId)}"]`);
        if (_newRow) window._focusReanchorHabit(_newRow);
      }
      if (historyList !== list) {
        _stopHistoryFit();
        historyList = list;
        if (typeof ResizeObserver === 'function') {
          historyObserver ||= new ResizeObserver(() => {
            cancelAnimationFrame(historyFrame);
            historyFrame = requestAnimationFrame(_fitHabitHistory);
          });
          historyObserver.observe(list);
        }
      }
      _fitHabitHistory();
    }

    // History fits real stored days across the row; recent seven stay opaque.
    const DOT_STEP = 10; // 5px dot + 5px gap
    function _historyDays(count) {
      const now = _habitNow(), days = [];
      for (let i = count - 1; i >= 0; i--) { const d = new Date(now); d.setDate(now.getDate() - i); days.push(_localISO(d)); }
      return days;
    }
    function _availableDays(h) {
      const first = [h.created_at, ...(habitCompletions[h.id] || [])]
        .filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T12:00:00')))
        .sort()[0];
      if (!first) return 1;
      const span = Math.round((new Date(_habitTodayISO() + 'T12:00:00') - new Date(first + 'T12:00:00')) / 86400000) + 1;
      return Math.max(1, span);
    }
    function _historyDots(h, count) {
      const ds = new Set(habitCompletions[h.id] || []), today = _habitTodayISO(), days = _historyDays(count);
      let completedDays = 0;
      const dots = days.map((d, i) => {
        const done = ds.has(d); if (done) completedDays++;
        const fadeDays = count - 7;
        const opacity = i >= fadeDays ? 1 : 0.12 + (i / Math.max(1, fadeDays)) * 0.70;
        return `<span class="week-dot${done ? ' filled' : ''}${d === today ? ' is-today' : ''}" style="opacity:${opacity.toFixed(2)}"></span>`;
      }).join('');
      return { dots, completedDays };
    }
    function _fitHabitHistory() {
      const list = document.getElementById('habitList');
      const rows = list ? [...list.querySelectorAll('.habit[data-habit-id]')] : [];
      if (!rows.length) return;
      rows.forEach(row => {
        const h = habitsList.find(x => x.id === row.dataset.habitId); if (!h) return;
        const history = row.querySelector('.habit-history');
        if (!history?.clientWidth) return;
        const inset = parseFloat(getComputedStyle(history).paddingInlineEnd) || 0;
        const capacity = Math.max(1, Math.floor((history.clientWidth - inset + 5) / DOT_STEP));
        const count = Math.min(capacity, _availableDays(h));
        const week = row.querySelector('.habit-week');
        week.classList.toggle('short-history', count < capacity);
        if (Number(row.dataset.visibleDays) === count) return;
        week.innerHTML = _historyDots(h, count).dots;
        row.dataset.visibleDays = String(count);
        _updateHistorySummary(row, _getHabitStrength(h.id));
      });
    }
    function _updateHistorySummary(row, strength) {
      const dots = row.querySelectorAll('.week-dot');
      const summary = row.querySelector('.visually-hidden');
      if (summary) summary.textContent = `${row.querySelectorAll('.week-dot.filled').length} of the last ${dots.length} days complete. ${strength}% habit strength.`;
    }

    // Daily-task mark after a habit's name: ✦ written fresh each day, list-in for a varied set.
    const DAILY_MARK = {
      // Drawn, not the ✦ glyph: a text glyph sits on the baseline and renders smaller than the 14px icon.
      fresh: '<svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M10 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/></svg>',
      set: '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h8M4 10h6M4 14h5M15 8v8M12.5 13.5L15 16l2.5-2.5"/></svg>',
    };
    const DAILY_LABEL = { fresh: 'fresh each day', set: 'varied set' };
    function _dailyMode(id) {
      const c = safeJSON('today_habit_tasks_v1', {})?.configs?.[id];
      return c?.enabled === true ? (c.mode === 'fresh' ? 'fresh' : 'set') : '';
    }
    function _dailyMarkHTML(id) {
      const mode = _dailyMode(id); if (!mode) return '';
      const label = 'Daily task, ' + DAILY_LABEL[mode];
      return `<span class="habit-daily-mark" role="img" aria-label="${label}" title="${label}">${DAILY_MARK[mode]}</span>`;
    }

    function toggleHabits() {
      if (Today.use('sidebar').isOpen('habits')) { Today.use('sidebar').close(); return; }
      Today.use('sidebar').open('habits');
    }
    function _mountHabits(container) {
      habitEditMode = false;
      container.innerHTML = `<div class="ex-sheet-head habit-head"><h2 class="config-title" id="habitsTitle" tabindex="-1">◎&#xFE0E; Habits</h2><div class="habit-countdown" id="habitCountdown" style="display:none"></div><div class="habit-head-actions"><button type="button" class="ex-hide" id="habitNewBtn" data-today-click="habits.new" aria-label="New habit" title="New habit" aria-expanded="false" aria-controls="habitAddRow">${_habitIcon(PLUS)}</button><button type="button" class="ex-hide" id="habitEditBtn" data-today-click="habits.edit" aria-label="Edit habits" title="Edit habits" aria-pressed="false" style="display:none">${_habitIcon(PENCIL)}</button><button type="button" class="ex-hide" data-sidebar-close aria-label="Hide Habits"></button></div></div><div class="ex-sheet-scroll" id="habitsContent"><div class="habit-list" id="habitList" role="list" aria-label="Habits"></div><div class="habit-empty" id="habitEmpty">No habits yet</div><div class="habit-add-row" id="habitAddRow"><label class="visually-hidden" for="habitInput">Habit name</label><input class="habit-input" id="habitInput" type="text" autocomplete="off" maxlength="100" placeholder="Name the habit…" data-today-keydown="habits.input-key"><button class="habit-add-btn" data-today-click="habits.add">Add</button></div></div><div class="ex-sheet-foot"></div>`;
      Today.use('sidebar').setCloseIcon(container.querySelector('[data-sidebar-close]'));
      $.configPanel.classList.remove('open');
      Today.use('connections')._endConnectionsPrivacyVisit();
      renderHabits();
      const _hBtn = document.getElementById('habitsBtn');
      if (_hBtn && _hBtn.classList.contains('btn-icon-habits')) {
        _hBtn.classList.remove('btn-icon-habits');
        localStorage.setItem('habit_nudge_opened_' + _habitTodayISO(), '1');
        _pruneLS('habit_nudge_opened_', 'habit_nudge_opened_' + _habitTodayISO());
      }
      document.getElementById('habitsTitle')?.focus({ preventScroll: true });
      Today.use('connections').syncActiveButtons();
    }

    function toggleHabitEditMode() {
      if (habitEditMode) {
        // Exiting edit — save the names; renderHabits() below rebuilds the rows.
        document.querySelectorAll('#habitList .habit-edit-input').forEach(input => {
          const h = habitsList.find(h => h.id === input.dataset.id), name = input.value.trim();
          if (h && name) h.name = name;
        });
        _saveHabits();
        // iOS: reset any zoom triggered by the input gaining focus
        const vp = document.querySelector('meta[name=viewport]');
        if (vp) { const c = vp.content; vp.content = c + ',maximum-scale=1'; setTimeout(() => { vp.content = c; }, 50); }
      } else {
        _enterHabitEditMode();
      }
      habitEditMode = !habitEditMode;
      const btn = document.getElementById('habitEditBtn');
      btn.innerHTML = _habitIcon(habitEditMode ? DONE : PENCIL);
      btn.setAttribute('aria-label', habitEditMode ? 'Finish editing habits' : 'Edit habits');
      btn.title = btn.getAttribute('aria-label');
      btn.setAttribute('aria-pressed', String(habitEditMode));
      btn.classList.toggle('active', habitEditMode);
      if (!habitEditMode) renderHabits();
    }

    function _enterHabitEditMode() {
      document.querySelectorAll('#habitList .habit[data-habit-id]').forEach(row => {
        const id      = row.dataset.habitId;
        const h       = habitsList.find(h => h.id === id);
        if (!h) return;
        const nameDiv = row.querySelector('.habit-name');
        if (!nameDiv) return;
        // Edit row: name field, then one quiet row of actions. Check, history and strength
        // are hidden by CSS while editing; they come back with renderHabits() on exit.
        row.classList.add('editing');
        const input       = document.createElement('input');
        input.className   = 'habit-edit-input';
        input.value       = h.name;
        input.maxLength   = 100;
        input.dataset.id  = id;
        input.placeholder = 'Name the habit…';
        input.setAttribute('aria-label', 'Habit name');
        input.addEventListener('keydown', handleHabitEditKey);
        nameDiv.replaceWith(input);
        const daily = document.createElement('div');
        daily.className = 'habit-daily-config';
        const mode = _dailyMode(id);
        daily.innerHTML = '<button type="button" class="habit-daily-link" data-today-click="habits.daily-task"></button>';
        const link = daily.firstElementChild;
        if (mode) { link.classList.add('on'); link.insertAdjacentHTML('afterbegin', DAILY_MARK[mode]); }
        link.append('daily task' + (mode ? ' · ' + DAILY_LABEL[mode] : ''));
        daily.querySelector('button').dataset.habitId = id;
        const del       = document.createElement('button');
        del.type        = 'button';
        del.className   = 'habit-edit-delete';
        del.textContent = 'archive';
        del.setAttribute('aria-label', 'Archive ' + h.name);
        del.addEventListener('click', () => archiveHabit(id));
        daily.append(del);
        input.parentElement.append(daily);
      });
      document.getElementById('habitAddRow').classList.remove('open');
      document.getElementById('habitNewBtn').classList.remove('active');
      document.getElementById('habitNewBtn').setAttribute('aria-expanded', 'false');
    }

    function handleHabitEditKey(e) {
      if (e.key === 'Escape') toggleHabitEditMode();
      if (e.key === 'Enter')  e.target.blur();
    }

    function toggleHabitInput() {
      const row = document.getElementById('habitAddRow');
      const btn = document.getElementById('habitNewBtn');
      const isOpen = row.classList.contains('open');
      row.classList.toggle('open', !isOpen);
      btn.classList.toggle('active', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen) {
        // Close edit mode if open — exit cleanly without re-rendering
        if (habitEditMode) toggleHabitEditMode();
        setTimeout(() => document.getElementById('habitInput')?.focus(), 30);
      }
    }

    function handleHabitKey(e) {
      if (e.key === 'Enter')  addHabit();
      if (e.key === 'Escape') toggleHabitInput();
    }

    function addHabit() {
      const input = document.getElementById('habitInput');
      const name  = input.value.trim();
      if (!name) return;
      const newId = 'habit_' + Date.now();
      habitsList.push({ id: newId, name, created_at: _habitTodayISO() });
      _saveHabits(); renderHabits();
      const newRow = document.querySelector('.habit[data-habit-id="' + newId + '"]');
      _rowEnter(newRow);
      input.value = '';
      document.getElementById('habitAddRow').classList.remove('open');
      document.getElementById('habitNewBtn').classList.remove('active');
      document.getElementById('habitNewBtn').setAttribute('aria-expanded', 'false');
    }

    // Brief neutral opacity pulse on a checkbox — the uncheck acknowledgement
    // (Rule 9: uncheck is neutral, no celebration). One-shot, so CSS transition
    // is fine here (Rule 29 applies to looping animations only). Shared by the
    // habit and task uncheck paths.
    function _pulseCheck(check) {
      check.style.transition = 'opacity var(--dur-exit) var(--ease-std)';
      check.style.opacity = '0.4';
      setTimeout(() => { check.style.opacity = ''; check.style.transition = ''; }, _motionDuration('--dur-exit') * 2);
    }

    function toggleHabitDone(id, keyboardCheck = false) {
      if (!habitCompletions[id]) habitCompletions[id] = [];
      const today   = _habitTodayISO();
      const i       = habitCompletions[id].indexOf(today);
      const isNowDone = i === -1;
      if (isNowDone) { habitCompletions[id].push(today); playHabitDoneSound(); }
      else           { habitCompletions[id].splice(i, 1); }
      // Record explicit check/uncheck event so sync merge can apply LWW instead of pure union.
      // Without this, a 7s background sync re-checks the habit from stale Dropbox data. (BUG-026)
      habitEvents[id + '::' + today] = { type: isNowDone ? 'check' : 'uncheck', at: new Date().toISOString() };
      _saveHabits();
      if (Today.has('habit-tasks')) Today.use('habit-tasks').fromHabit(id, today, isNowDone);

      // If this habit is currently in focus mode, close the UI cleanly — same
      // transition as checking a task during focus (log session, collapse timer).
      if (isNowDone && window._focusOnCheck) window._focusOnCheck(id, keyboardCheck);

      // Surgical DOM — never rebuild the list, just patch the affected row
      const el = document.querySelector('.habit[data-habit-id="' + id + '"]');
      if (!el) return;

      el.classList.toggle('done-today', isNowDone);
      const checkButton = el.querySelector('.habit-check');
      const habit = habitsList.find(h => h.id === id);
      if (checkButton) {
        checkButton.setAttribute('aria-pressed', String(isNowDone));
        checkButton.setAttribute('aria-label', `${isNowDone ? 'Mark incomplete' : 'Mark complete'}: ${habit?.name || 'habit'}`);
      }
      if (window._a11yAnnounce) _a11yAnnounce(`${habit?.name || 'Habit'} ${isNowDone ? 'completed' : 'marked incomplete'}.`);

      el.querySelectorAll('.week-dot.is-today').forEach(dot => {
        dot.classList.toggle('filled', isNowDone);
        if (isNowDone && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          dot.animate(
            [{ transform: 'scale(0.4)', opacity: '0.5' }, { transform: 'scale(1.5)', opacity: '1' }, { transform: 'scale(1)', opacity: '1' }],
            { duration: _motionDuration('--dur-base'), easing: _motionEasing('--ease-spring'), fill: 'none' }
          );
        }
      });

      // Update strength and the accessible history count without replacing the row.
      const strength = _getHabitStrength(id);
      _updateHistorySummary(el, strength);
      const strengthCell = el.querySelector('.habit-streak');
      if (strengthCell) strengthCell.title = strength + '% habit strength';
      const streakEl = el.querySelector('.streak-label');
      if (streakEl) {
        const newTxt = strength > 0 ? strength + '%' : '—';
        streakEl.className = 'streak-label' + (strength >= 80 ? ' hot' : '');
        if (newTxt !== streakEl.textContent && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const spring = _motionEasing('--ease-spring');
          const exitAnim = streakEl.animate(
            [{ transform: 'translateY(0)', opacity: '1' }, { transform: 'translateY(-6px)', opacity: '0' }],
            { duration: _motionDuration('--dur-exit'), easing: _motionEasing('--ease-in'), fill: 'forwards' }
          );
          exitAnim.onfinish = function() {
            exitAnim.cancel(); // clear fill:forwards so it can't re-assert after enter finishes
            streakEl.textContent = newTxt;
            streakEl.animate(
              [{ transform: 'translateY(6px)', opacity: '0' }, { transform: 'translateY(0)', opacity: '1' }],
              { duration: _motionDuration('--dur-fast'), easing: spring, fill: 'none' }
            );
          };
        } else {
          streakEl.textContent = newTxt;
        }
      }

      const check = el.querySelector('.habit-check');
      if (isNowDone) {
        _haptic('success');
        if (check && typeof fireEmberDrift === 'function') {
          const r = check.getBoundingClientRect();
          fireEmberDrift(r.left + r.width / 2, r.top + r.height / 2);
        }

        const todayISO = _habitTodayISO();
        const activeHabits = habitsList.filter(h => !h.archived);
        const allDone = activeHabits.length > 0 && activeHabits.every(h =>
          (habitCompletions[h.id] || []).includes(todayISO)
        );

        if (allDone) {
          checkHabitNudge(); // clear button pulse immediately on completion
          _flashAccentGlow();

          setTimeout(() => _haptic('success'), 150);

          if (check && typeof fireEmberDrift === 'function') {
            const r = check.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            for (let i = 0; i < 3; i++) {
              setTimeout(() => fireEmberDrift(cx + (Math.random() - 0.5) * 40, cy), i * 60);
            }
          }
        }

        // Checkmark pop-in via Web Animations API — creates a fresh Animation object
        // each call, so rapid back-to-back checks never share state or drop each other.
        if (check) {
          const svg = check.querySelector('svg');
          if (svg && !_motionReduced()) svg.animate(
            [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: _motionDuration('--dur-fast'), easing: _motionEasing('--ease-out'), fill: 'none' }
          );
        }

        // Consecutive-run dot cascade — ripple left-to-right across the run
        const completions = new Set(habitCompletions[id]);
        let runLen = 0;
        const runCursor = new Date();
        while (completions.has(_localISO(runCursor))) {
          runLen++;
          runCursor.setDate(runCursor.getDate() - 1);
        }
        if (runLen >= 2) {
          const filledDots = Array.from(el.querySelectorAll('.week-dot.filled'));
          filledDots.slice(-runLen).forEach((dot, i) => {
            setTimeout(() => {
              dot.classList.add('dot-ripple');
              dot.addEventListener('animationend', () => dot.classList.remove('dot-ripple'), { once: true });
            }, i * 40);
          });
        }
      } else {
        // Uncheck: brief neutral pulse on the checkbox
        if (check) {
          _pulseCheck(check);
        }
      }
    }

    function archiveHabit(id) {
      const h = habitsList.find(h => h.id === id);
      if (!h) return;
      h.archived = true;
      _saveHabits();
      if (Today.has('habit-tasks')) void Today.use('habit-tasks').reconcile();
      renderHabits();
      if (habitEditMode) _enterHabitEditMode();
      _archiveHabitUndo(h);
    }

    if (window.Today) {
      Today.define('habits', {
        _saveHabits,
        _getHabitStrength,
        renderHabits,
        toggleHabits,
        toggleHabitEditMode,
        _enterHabitEditMode,
        handleHabitEditKey,
        toggleHabitInput,
        handleHabitKey,
        addHabit,
        _pulseCheck,
        toggleHabitDone,
        archiveHabit,
      });
      Today.use('sidebar').register('habits', {
        mount: _mountHabits,
        unmount() { _stopHistoryFit(); Today.use('connections').syncActiveButtons(); },
        label: 'Habits', icon: '◎', order: 3, mobileHost: 'habitsPanel', styles: 'habits',
      });
      // habits.css warms at idle so Habits opens at once (CSS architecture T7).
      document.addEventListener('today:boot-ready', () => {
        const warm = () => Today.use('styles').load('habits').catch(() => {});
        if (window.requestIdleCallback) requestIdleCallback(warm); else setTimeout(warm, 0);
      }, { once: true });
      Today.ui.register('click', 'habits.toggle', toggleHabits);
      Today.ui.register('click', 'habits.add', addHabit);
      Today.ui.register('click', 'habits.daily-task', (_event, button) => {
        if (habitEditMode) toggleHabitEditMode();
        const id = button.dataset.habitId;
        _loadHabitTaskEditor().then(() => Today.use('habit-task-editor').open(id)).catch(() => {});
      });
      Today.ui.register('click', 'habits.new', toggleHabitInput);
      Today.ui.register('click', 'habits.edit', toggleHabitEditMode);
      Today.ui.register('click', 'habits.toggle-done', (event, button) => toggleHabitDone(button.dataset.habitId, event.detail === 0));
      Today.ui.register('keydown', 'habits.input-key', handleHabitKey);
    }

    // _getHabitDates is private (only called by renderHabits inside this module)
  };

  let _habitTasksReady = null;
  function _loadHabitTasksCore() {
    if (!_habitTasksReady) _habitTasksReady = import('./habit-task-policy.js')
      .then(() => import('./habit-tasks.js'))
      .catch(err => { _habitTasksReady = null; throw err; });
    return _habitTasksReady;
  }
  function _loadHabitTaskEditor() {
    return _loadHabitTasksCore().then(() => import('./habit-task-editor.js'));
  }

  Today.ready('load', () => {
    if (localStorage.getItem('today_habit_tasks_v1')) _loadHabitTasksCore().catch(() => {});
  });
})();
