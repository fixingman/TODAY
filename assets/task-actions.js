// TODAY — task mutation actions: add, check/uncheck, delete, undo stack, row controls, stats.
// Inert until index.html calls window._startTaskActions() before init().
window._startTaskActions = (function() {
  let started = false;
  return function() {
    if (started) return; started = true;

    // ── Closure state ──
    const MAX_TASK_LENGTH = 500;
    let _deletedStack = [];
    let _archivedHabitStack = [];
    let _lastUndoType = 'task';
    let _undoTimeout = null;
    let _undoTimeoutStart = 0;
    let _undoTimeoutRemaining = 5000;
    let _pendingDeleteText = '';
    // The deleted task behind the reason row; habit daily tasks get habit reasons (R3).
    let _pendingDeleteTask = null;
    const _habitReasons = task => Today.has('habit-tasks') ? Today.use('habit-tasks').reasonsFor(task) : null;
    let _lastFaviconKey = null;

    // ── Functions ──

    function _applyDoneStyles(el, isDone) {
      // Fade concurrent with focus-mode scroll-back; without this the task snaps to 0.25 while the viewport is still moving.
      el.style.transition = 'opacity var(--dur-base) var(--ease-out)';
      setTimeout(() => { if (el) el.style.transition = ''; }, 220);
      el.style.opacity = isDone ? '0.25' : '';
      const textEl = el.querySelector('.task-text');
      if (textEl) {
        textEl.style.textDecoration = isDone ? 'line-through' : '';
        textEl.style.textDecorationColor = isDone ? 'var(--done-line)' : '';
        textEl.style.color = '';
      }
      const checkEl = el.querySelector('.task-check');
      if (checkEl) {
        checkEl.style.background  = isDone ? 'var(--accent)' : '';
        checkEl.style.borderColor = isDone ? 'var(--accent)' : '';
        checkEl.setAttribute('aria-pressed', String(isDone));
        const name = el.querySelector('.task-text')?.textContent?.replace(/\s+/g, ' ').trim() || 'task';
        checkEl.setAttribute('aria-label', `${isDone ? 'Mark incomplete' : 'Mark complete'}: ${name}`);
      }
      const svgEl = el.querySelector('.task-check svg');
      if (svgEl) svgEl.style.display = isDone ? 'block' : 'none';
    }

    // One delegated listener owns the task-row controls across manual and Trello
    // renders. Keeping it inside this started-once module prevents duplicate
    // handlers while allowing rows to be replaced without rebinding controls.
    function _bindTaskActionDelegation() {
      document.addEventListener('click', function(e) {
        // Copy task text and briefly show feedback on the originating control.
        const copyEl = e.target.closest('.task-copy');
        if (copyEl) {
          const taskEl = copyEl.closest('.task[data-taskid]');
          if (taskEl) {
            const textEl = taskEl.querySelector('.task-text');
            const clone = textEl.cloneNode(true);
            // Preserve actual link targets in copied text. Remove visual-only task
            // metadata that should not become part of the clipboard payload.
            clone.querySelectorAll('.task-link').forEach(a => {
              a.replaceWith(document.createTextNode(' ' + a.href));
            });
            clone.querySelectorAll('.session-count, .task-tag').forEach(el => el.remove());
            const text = clone.textContent.replace(/\s+/g, ' ').trim();
            const feedbackGeneration = (copyEl._copyFeedbackGeneration || 0) + 1;
            copyEl._copyFeedbackGeneration = feedbackGeneration;

            function _showCopied() {
              if (copyEl._copyFeedbackGeneration !== feedbackGeneration) return;
              clearTimeout(copyEl._copyFeedbackTimer);
              copyEl.textContent = 'copied';
              copyEl.classList.add('copied');
              copyEl._copyFeedbackTimer = setTimeout(() => {
                if (copyEl._copyFeedbackGeneration !== feedbackGeneration) return;
                copyEl.textContent = 'copy';
                copyEl.classList.remove('copied');
                delete copyEl._copyFeedbackTimer;
              }, 1800);
            }

            _copyToClipboard(text, _showCopied);
          }
          return;
        }

        const checkEl = e.target.closest('.task-check');
        if (checkEl) {
          const id = checkEl.dataset.taskid;
          if (id) {
            const row = checkEl.closest('.task[data-taskid]');
            const keyboardCheck = e.detail === 0 && row?.contains(document.activeElement);
            // Focus mode owns completion teardown before the shared mutation path.
            if (window._focusOnCheck && window._focusOnCheck(id, keyboardCheck)) return;
            toggleDone(id);
            if (keyboardCheck && doneIds.has(id) && row.contains(document.activeElement)) {
              const rows = [...row.parentElement.querySelectorAll('.task[data-taskid]')];
              const index = rows.indexOf(row);
              const nearest = [...rows.slice(index + 1), ...rows.slice(0, index).reverse()]
                .find(item => !item.matches('.done,.removing') && !item.closest('[inert],[hidden]') &&
                  item.getClientRects().length);
              (nearest || document.getElementById('newTask'))?.focus();
            }
          }
          return;
        }

        const deleteEl = e.target.closest('.task-delete');
        if (deleteEl) {
          const id = deleteEl.dataset.taskid;
          if (id) { _haptic('warning'); deleteManual(id); }
        }
      });
    }

    function toggleDone(taskId) {
      if (doneIds.has(taskId)) {
        doneIds.delete(taskId);
        _addUncheckedId(taskId);  // explicit uncheck — track with timestamp
        _removeCheckedId(taskId); // clear any prior check timestamp
      } else {
        doneIds.add(taskId);
        _addCheckedId(taskId);    // explicit check — track with timestamp
        _removeUncheckedId(taskId); // clear any prior uncheck timestamp
      }

      _saveDone();
      _setLastLocalChange();
      dropboxAutoSave();

      const linkedTask = manualTasks.find(t => t.id === taskId);
      if (Today.has('habit-tasks')) Today.use('habit-tasks').fromTask(linkedTask, doneIds.has(taskId));

      // Done-today count derives from today_checked_ids (set above via _addCheckedId) — no
      // separate counter to increment. See _doneTodayCount.
      if (doneIds.has(taskId)) {
        // Update memory with task completion
        const task = manualTasks.find(t => t.id === taskId) ||
                     (trelloTasks || []).find(t => 'trello_' + t.id === taskId);
        const taskText = task?.text || task?.name || '';
        _memoryOnTaskComplete(taskText, task?.id);
        Today.use('ready-card').close(taskId);
      }

      const el = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
      if (el) {
        const isNowDone = doneIds.has(taskId);
        el.classList.toggle('done', isNowDone);
        _applyDoneStyles(el, isNowDone);

        // Haptic feedback on check — success pattern on both Android and iOS
        if (isNowDone) _haptic('success');

        // Sound + celebration on check only — not on uncheck
        if (isNowDone) playCompleteSound();
        if (isNowDone && typeof fireEmberDrift === 'function') {
          const check = el.querySelector('.task-check');
          if (check) {
            const r = check.getBoundingClientRect();
            fireEmberDrift(r.left + r.width/2, r.top + r.height/2);
          }
        }
        // Checkmark pop-in via Web Animations API — fresh Animation object per call,
        // immune to Chrome's CSS animation restart-drop on rapid back-to-back checks.
        if (isNowDone) {
          const svg = el.querySelector('.task-check svg');
          if (svg && !_motionReduced()) svg.animate(
            [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'scale(1)' }],
            { duration: _motionDuration('--dur-fast'), easing: _motionEasing('--ease-out'), fill: 'none' }
          );
        }
        // Uncheck: brief neutral pulse on the checkbox
        if (!isNowDone) {
          const check = el.querySelector('.task-check');
          if (check) {
            Today.use('habits')._pulseCheck(check);
          }
        }

        // ── ALL DONE celebration — the reward moment ──
        if (isNowDone) {
          const total = manualTasks.length;
          const doneCount = manualTasks.filter(t => doneIds.has(t.id)).length;
          const justCompletedAll = total > 0 && doneCount === total;

          if (justCompletedAll) {
            // Fire celebration from multiple points
            if (typeof fireEmberDrift === 'function') {
              const rect = el.getBoundingClientRect();
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              // Extra particles burst
              for (let i = 0; i < 3; i++) {
                setTimeout(() => fireEmberDrift(cx + (Math.random() - 0.5) * 60, cy), i * 80);
              }
            }

            // Accent glow pulse on the whole screen
            _flashAccentGlow();

            // Enhanced haptic
            _haptic('success');
            setTimeout(() => _haptic('success'), 150);
          }
        }
      }
      updateStats();
      updateManualEmptyState(true);
      if (window._a11yAnnounce) {
        const name = el?.querySelector('.task-text')?.textContent?.replace(/\s+/g, ' ').trim() || 'Task';
        _a11yAnnounce(`${name} ${doneIds.has(taskId) ? 'completed' : 'marked incomplete'}.`);
      }
    }

    function _buildTask(rawText) {
      let text = rawText.trim().slice(0, MAX_TASK_LENGTH);
      if (!text) return null;
      // Extract URL — keep in task.text for inline rendering, also store in task.url
      const urlMatch = text.match(/(https?:\/\/[^\s]+)/i);
      let url = null;
      if (urlMatch) {
        url = urlMatch[1];
        const textWithoutUrl = text.replace(urlMatch[1], '').trim();
        if (!textWithoutUrl) {
          try { text = new URL(url).hostname.replace(/^www\./, ''); }
          catch(e) { text = url; }
        }
      }
      const task = { id: 'manual_' + Date.now(), text };
      if (url) task.url = url;
      return task;
    }

    function _commitTask(task) {
      manualTasks.push(task);
      _saveManual();
      _setLastLocalChange();
      dropboxAutoSave();
      // Track reactive (mid-day) additions for emergent vs planned insight
      const addHour = new Date().getHours();
      if (appMemory?.patterns) {
        appMemory.patterns.tasksAddedToday = (appMemory.patterns.tasksAddedToday || 0) + 1;
        if (addHour >= 8) {
          if (!appMemory.patterns.lateAdditions) appMemory.patterns.lateAdditions = [];
          appMemory.patterns.lateAdditions.push({ h: addHour, date: _localISO() });
          if (appMemory.patterns.lateAdditions.length > 50)
            appMemory.patterns.lateAdditions = appMemory.patterns.lateAdditions.slice(-50);
        }
        _saveMemory();
      }
      Today.use('assistant')._aiDismissSuggestion();
      _insertRow(task);
      Today.use('assistant')._aiAnalyzeTask(task.id, task.text);
      if (window._gmailEnrichTask) _gmailEnrichTask(task.id, task.text);
      if (window._agentEnrichTask) _agentEnrichTask(task.id, task.text);
    }

    // Insert new element directly — no full re-render
    function _insertRow(task) {
      const list  = $.manualList;
      const empty = $.manualEmpty;
      const div   = document.createElement('div');
      div.innerHTML = Today.use('connections').taskHTML(task, 'manual');
      const el = div.firstElementChild;
      list.appendChild(el);
      _rowEnter(el);
      const tagEl = el.querySelector('.task-tag');
      Today.use('connections')._queueTagArrivalShimmer(tagEl);
      // Desktop: wire hover shimmer for new task (mobile gets add-shimmer above, skip to avoid conflict).
      if (window.matchMedia('(hover: hover)').matches) Today.use('connections')._wireManualTagShimmer(el);
      if (empty) empty.style.display = 'none';
      $.manualCount.textContent = manualTasks.length;
      updateStats();
      if (window._a11yAnnounce) _a11yAnnounce(`${task.text} added.`);
    }

    // Changes the person's assistant asked for (assistant-inbox.js), oldest first. Returns which ones
    // were used. Every change carries the note's own time (`at`): each device reaches the same result,
    // and whatever the person did after the note wins. No sound, celebration or AI follow-up.
    const NOTE_MAX = 1000;
    let _assistantUndo = [];
    const _plain = text => String(text).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase().replace(/\s+/g, ' ').trim();
    const _findTask = id => manualTasks.find(t => t.id === id) || soonTasks.find(t => t.id === id);
    const _isSoon = task => soonTasks.includes(task);
    const _opAt = (key, id) => safeJSON(key, []).find(row => row.id === id)?.at || '';

    function _setZone(task, zone, at) {
      if (zone === 'soon' && Today.has('habit-tasks')) Today.use('habit-tasks').detach(task);
      manualTasks = manualTasks.filter(t => t !== task);
      soonTasks = soonTasks.filter(t => t !== task);
      task.zone = zone; task.zoneChangedAt = at;
      (zone === 'soon' ? soonTasks : manualTasks).unshift(task);
    }
    function _setText(task, built, at) {
      task.text = built.text; task.textAt = at;
      if (built.url) task.url = built.url; else delete task.url;
    }
    function _setDone(task, done, at) {
      doneIds[done ? 'add' : 'delete'](task.id);
      if (done) { _addCheckedId(task.id, at); _removeUncheckedId(task.id); }
      else { _addUncheckedId(task.id); _removeCheckedId(task.id); }
      if (Today.has('habit-tasks')) Today.use('habit-tasks').fromTask(task, done);
    }
    function _setNote(task, note, at) {
      if (note) task.note = note; else delete task.note;
      task.noteAt = at;
    }
    // One task: by its code (#k3f9x, alone or before the name), else by exactly that name; open ones
    // first, so an old finished twin does not get in the way. Returns { task } or { why }. A habit's daily
    // task is never the one: finishing it ticks the habit, and that tick is the person's own.
    function _named(name) {
      const tasks = [...manualTasks, ...soonTasks], code = /^(#[a-z0-9]{5})(?:\s|$)/i.exec(name.trim())?.[1].toLowerCase();
      const byCode = code ? tasks.filter(t => _taskCode(t.id) === code) : [];
      const one = task => task.habitTask ? { why: 'it is part of a habit, which only the person changes' } : { task };
      if (byCode.length === 1) return one(byCode[0]);
      const all = tasks.filter(t => _plain(t.text) === _plain(name));
      const open = all.filter(t => !doneIds.has(t.id)), found = open.length ? open : all;
      return found.length === 1 ? one(found[0])
        : { why: found.length ? 'several tasks have that name, use the ID' : 'no open task has that ID or name' };
    }
    const _now = () => new Date().toISOString();

    // Each returns { why } (does not fit), or { task, say, undo } — without `say` when nothing had to change.
    const _assistantDoes = {
      add({ text, stamp }) {
        const task = _buildTask(text);
        if (!task) return { why: 'the task has no words' };
        task.id = 'manual_' + stamp;
        const known = [...manualTasks, ...soonTasks, ...pastTasks, ..._getDeletedIds()].some(item => item.id === task.id);
        if (known || [...manualTasks, ...soonTasks].some(t => !doneIds.has(t.id) && _plain(t.text) === _plain(task.text))) return {};
        task.from = 'assistant';
        manualTasks.push(task);
        return { task, say: name => `added "${name(task.text)}"`, undo() {
          _addDeletedId(task.id);
          manualTasks = manualTasks.filter(t => t.id !== task.id);
          soonTasks = soonTasks.filter(t => t.id !== task.id);
          doneIds.delete(task.id);
        } };
      },
      done({ text, at }) {
        const { task, why } = _named(text);
        if (!task) return { why };
        if (doneIds.has(task.id) || _opAt('today_unchecked_ids', task.id) >= at) return {};
        const wasSoon = _isSoon(task);
        if (wasSoon) _setZone(task, 'today', at);
        _setDone(task, true, at);
        if (_localISO(new Date(at)) === _localISO()) _memoryOnTaskComplete(task.text, task.id);
        Today.use('ready-card').close(task.id);
        return { task, say: name => `marked "${name(task.text)}" done`, undo() {
          const now = _findTask(task.id);
          if (!now || !doneIds.has(now.id)) return;
          _setDone(now, false);
          if (wasSoon) _setZone(now, 'soon', _now());
        } };
      },
      rename({ text, at }) {
        let why = 'write it as rename: #id -> the new name';
        for (const arrow of text.matchAll(/\s*(?:->|→)\s*/g)) {
          const next = _buildTask(text.slice(arrow.index + arrow[0].length));
          if (!next) continue;
          const { task, why: missing } = _named(text.slice(0, arrow.index));
          // Another device already did it: that task carries this note's time.
          if (!task && [...manualTasks, ...soonTasks].some(t => t.textAt === at && t.text === next.text)) return {};
          if (!task) { why = missing; continue; }
          if ((task.textAt || '') >= at || task.text === next.text) return {};
          if ([...manualTasks, ...soonTasks].some(t => t !== task && !doneIds.has(t.id) && _plain(t.text) === _plain(next.text))) return { why: 'another open task already has that name' };
          const old = { text: task.text, url: task.url };
          _setText(task, next, at);
          return { task, say: name => `renamed a task to "${name(next.text)}"`, undo() {
            const now = _findTask(task.id);
            if (now?.textAt === at) _setText(now, old, _now());
          } };
        }
        return { why };
      },
      note({ text, at }) {
        let why = 'write it as note: #id -> the note';
        for (const arrow of text.split('\n')[0].matchAll(/\s*(?:->|→)\s*/g)) {
          const left = text.slice(0, arrow.index), read = /\s(~[a-z0-9]{5})$/i.exec(left)?.[1].toLowerCase();
          const { task, why: missing } = _named(read ? left.slice(0, -7) : left);
          if (!task) { why = missing; continue; }
          const body = text.slice(arrow.index + arrow[0].length).trim(), note = body === '-' ? '' : body, old = task.note || '';
          if (!body) return { why: 'the note is empty; "-" removes a note' };
          if (note.length > NOTE_MAX) return { why: `the note is longer than ${NOTE_MAX} characters` };
          if ((task.noteAt || '') >= at || old === note) return {};
          // Written over words the assistant has not read: keep them.
          if (read ? read !== _noteCode(task) : old) return { why: 'the note is not the one you read: read the list again, and give its ~code' };
          _setNote(task, note, at);
          const what = !note ? 'removed the note from' : old ? 'updated the note on' : 'added a note to';
          return { task, say: name => `${what} "${name(task.text)}"`, undo() {
            const now = _findTask(task.id);
            if (now?.noteAt === at) _setNote(now, old, _now());
          } };
        }
        return { why };
      },
      soon: note => _assistantMoves(note, 'soon'),
      today: note => _assistantMoves(note, 'today'),
    };
    function _assistantMoves({ text, at }, zone) {
      const { task, why } = _named(text), from = zone === 'soon' ? 'today' : 'soon';
      if (!task) return { why };
      if (zone === 'soon' && doneIds.has(task.id)) return { why: 'that task is already done' };
      if (_isSoon(task) === (zone === 'soon') || (task.zoneChangedAt || '') >= at) return {};
      _setZone(task, zone, at);
      return { task, say: name => `moved "${name(task.text)}" to ${zone === 'soon' ? 'Soon' : 'Today'}`, undo() {
        const now = _findTask(task.id);
        if (now?.zoneChangedAt === at) _setZone(now, from, _now());
      } };
    }

    function _afterAssistant() {
      _saveManual(); _saveSoon(); _saveDone();
      _setLastLocalChange();
      dropboxAutoSave();
      Today.use('connections').renderManual();
      renderSoon();
      updateStats();
    }
    // One { used, said } per change; `said` is what the assistant reads back.
    function applyFromAssistant(notes) {
      const results = notes.map(note => note ? _assistantDoes[note.kind](note) : { why: 'not one of the lines below' });
      const made = results.filter(result => result?.say);
      if (made.length) {
        _afterAssistant();
        _assistantUndo = made.map(result => result.undo).reverse();
        const say = made.length > 1 ? `made ${made.length} changes`
          : made[0].say(text => text.length > 40 ? text.slice(0, 40).trimEnd() + '…' : text);
        _showUndoToast(`Your assistant ${say}`, 1, 'assistant');
        if (window._a11yAnnounce) _a11yAnnounce(`Your assistant ${say}.`);
      }
      return results.map(({ why, say, task }) => ({ used: !why,
        said: why ? 'not applied: ' + why : say ? 'applied, ' + _taskCode(task.id) : 'nothing changed: it was already so, or the person changed it later' }));
    }
    function _undoAssistant() {
      const undo = _assistantUndo;
      _assistantUndo = [];
      _hideUndoToast();
      undo.forEach(step => step());
      _afterAssistant();
      document.dispatchEvent(new Event('today:assistant-undone'));
      if (window._a11yAnnounce) _a11yAnnounce('Undone.');
    }

    function addManual() {
      const input = $.newTask;
      if (!input) return;
      const task = _buildTask(input.value);
      if (!task) return;
      _commitTask(task);
      input.value = '';
      input.focus();
      toggleClearBtn();
    }

    function addTaskFromText(text) {
      const task = _buildTask(text);
      if (task) _commitTask(task);
      return task?.id || null;
    }

    // Clean-slate echo (Roadmap #2) — the calm states re-surface the morning's poem,
    // the same one the splash coda showed. Falls back to the plain lines if the corpus
    // is missing.
    function _poemEchoHTML() {
      const poem = window.Today?.use('about')?._poemOfTheDay?.() ?? null;
      if (!poem) return null;
      return '<div class="empty-poem">' + _poemHTML(poem.text) + '</div>'
        + '<div class="poem-author">' + esc(poem.author) + '</div>';
    }

    function updateManualEmptyState(animate) {
      const empty = $.manualEmpty || document.getElementById('manualEmpty');
      if (!empty) return;

      const total = manualTasks.length;
      if (total === 0) {
        // First-run (v2.34.0): a blank slate on day one isn't a clean slate — the
        // poem echo rewards an emptied list, but a never-used list needs a pointer
        // at the one action that matters. Gone forever after the first completion
        // (Dropbox restore brings totalTasksCompleted with it, so returning users
        // get the echo once sync lands).
        const neverUsed = typeof appMemory !== 'undefined' && appMemory && !appMemory.totalTasksCompleted;
        if (neverUsed) {
          empty.textContent = 'What matters today? Start below.';
          empty.style.display = 'block';
          return;
        }
        const echo = _poemEchoHTML();
        if (echo) empty.innerHTML = echo;
        else empty.textContent = 'Nothing added yet';
        empty.style.display = 'block';
        return;
      }

      const doneCount = manualTasks.filter(t => doneIds.has(t.id)).length;
      const allDone   = doneCount === total;

      if (allDone) {
        const echo = _poemEchoHTML();
        empty.innerHTML = echo
          ? '<span class="done-star echo-star">✦</span>' + echo
          : '<span class="done-star">✦</span> All done';
        _breathe(empty.querySelector('.done-star'),
          [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.6, transform: 'scale(0.92)' }, { opacity: 1, transform: 'scale(1)' }], 2400);
        if (animate) {
          empty.style.opacity = '0';
          empty.style.display = 'block';
          requestAnimationFrame(() => {
            empty.classList.add('fading-in');
            empty.style.opacity = '';
            empty.addEventListener('animationend', () => empty.classList.remove('fading-in'), { once: true });
          });
        } else {
          empty.style.display = 'block';
        }
      } else {
        empty.style.display = 'none';
      }
    }

    function toggleClearBtn() {
      const input = document.getElementById('newTask');
      const btn   = document.getElementById('clearTaskBtn');
      if (btn) btn.style.display = input.value.length > 0 ? 'block' : 'none';
    }

    function clearTaskInput() {
      const input = document.getElementById('newTask');
      input.value = '';
      input.focus();
      toggleClearBtn();
    }

    function _editFromToast() {
      const text = _pendingDeleteText;
      _hideUndoToast();
      if (!text) return;
      const input = document.getElementById('newTask');
      if (input) { input.value = text; input.focus(); }
    }

    function _recordDeleteReason(reason, btn) {
      if (_pendingDeleteText) {
        // Habit-task reasons stay with the habit; they are not task let-go statistics.
        if (_habitReasons(_pendingDeleteTask)) Today.use('habit-tasks').recordReason(_pendingDeleteTask, reason);
        else _memoryOnTaskLetgo(_pendingDeleteText, reason);
        _pendingDeleteText = ''; _pendingDeleteTask = null;
      }
      const row = document.getElementById('undoReasonRow');
      if (row) {
        row.querySelectorAll('button').forEach(b => { b.disabled = true; b.style.opacity = '0.3'; });
        if (btn) { btn.style.opacity = '1'; btn.style.background = 'var(--accent-dim)'; btn.style.borderColor = 'var(--accent)'; btn.style.color = 'var(--accent)'; }
      }
      clearTimeout(_undoTimeout);
      _undoTimeout = setTimeout(_hideUndoToast, 800);
    }

    function _showUndoToast(text, stackSize, type = 'task', task = null) {
      const toast = document.getElementById('undoToast');
      const msg = document.getElementById('undoMsg');
      if (!toast || !msg) return;
      _lastUndoType = type;
      const displayText = text.length > 25 ? text.slice(0, 25) + '…' : text;
      const countText = stackSize > 1 ? ` (+${stackSize - 1} more)` : '';
      msg.textContent = type === 'habit'
        ? `"${displayText}" archived${countText}`
        : type === 'assistant' ? text
        : `"${displayText}" removed${countText}`;
      const reasonRow = document.getElementById('undoReasonRow');
      if (type === 'task' && reasonRow) {
        _pendingDeleteText = text; _pendingDeleteTask = task;
        const _reasons = _habitReasons(task) || [
          ['not_relevant', 'not relevant'], ['no_energy', 'no energy'],
          ['lost_interest', 'lost interest'], ['replaced', 'replaced'],
        ];
        reasonRow.innerHTML = _reasons.map(([k, l]) =>
          `<button class="triage-reason-btn" data-today-click="tasks.delete-reason" data-reason="${k}">${l}</button>`
        ).join('');
        reasonRow.style.display = 'flex';
        reasonRow.style.opacity = '1';
      } else if (reasonRow) {
        reasonRow.style.display = 'none';
        reasonRow.innerHTML = '';
        _pendingDeleteText = '';
      }
      const editBtn = document.getElementById('undoEditBtn');
      if (editBtn) editBtn.hidden = (type !== 'task');
      toast.classList.add('show');
      toast.hidden = false;
      toast.setAttribute('aria-hidden', 'false');
      const _countdown = document.getElementById('undoCountdown');
      if (_countdown) {
        _countdown.style.animation = 'none';
        void _countdown.offsetWidth;
        _countdown.style.animation = '';
      }
      clearTimeout(_undoTimeout);
      _undoTimeoutRemaining = 5000;
      _undoTimeoutStart = Date.now();
      _undoTimeout = setTimeout(() => {
        toast.classList.remove('show');
        toast.hidden = true;
        toast.setAttribute('aria-hidden', 'true');
        _deletedStack = [];
        _archivedHabitStack = [];
        if (_pendingDeleteText && !_habitReasons(_pendingDeleteTask) && typeof _memoryOnTaskLetgo === 'function') _memoryOnTaskLetgo(_pendingDeleteText, '');
        _pendingDeleteText = '';
      }, 5000);

      if (!toast._hoverWired) {
        toast._hoverWired = true;
        toast.addEventListener('mouseenter', () => {
          if (!_undoTimeout) return;
          clearTimeout(_undoTimeout);
          _undoTimeout = null;
          _undoTimeoutRemaining -= (Date.now() - _undoTimeoutStart);
          const _cd = document.getElementById('undoCountdown');
          if (_cd) _cd.style.animationPlayState = 'paused';
        });
        toast.addEventListener('mouseleave', () => {
          if (!toast.classList.contains('show')) return;
          _undoTimeoutStart = Date.now();
          const _cd = document.getElementById('undoCountdown');
          if (_cd) _cd.style.animationPlayState = 'running';
          _undoTimeout = setTimeout(() => {
            toast.classList.remove('show');
            toast.hidden = true;
            toast.setAttribute('aria-hidden', 'true');
            _deletedStack = [];
            _archivedHabitStack = [];
            if (_pendingDeleteText && !_habitReasons(_pendingDeleteTask) && typeof _memoryOnTaskLetgo === 'function') _memoryOnTaskLetgo(_pendingDeleteText, '');
            _pendingDeleteText = '';
          }, Math.max(_undoTimeoutRemaining, 600));
        });
      }
    }

    function _hideUndoToast() {
      const toast = document.getElementById('undoToast');
      if (toast) {
        toast.classList.remove('show');
        toast.hidden = true;
        toast.setAttribute('aria-hidden', 'true');
      }
      clearTimeout(_undoTimeout);
      if (_pendingDeleteText && !_habitReasons(_pendingDeleteTask) && typeof _memoryOnTaskLetgo === 'function') _memoryOnTaskLetgo(_pendingDeleteText, '');
      _pendingDeleteText = '';
      const reasonRow = document.getElementById('undoReasonRow');
      if (reasonRow) { reasonRow.style.display = 'none'; reasonRow.innerHTML = ''; }
    }

    function _undoDelete() {
      if (_deletedStack.length === 0) return;
      _pendingDeleteText = '';
      const task = _deletedStack.pop();

      // Remove from deleted IDs
      const deletedIds = _getDeletedIds().filter(d => d.id !== task.id);
      localStorage.setItem('today_deleted_ids', JSON.stringify(deletedIds));

      if (Today.has('habit-tasks')) Today.use('habit-tasks').restore(task);
      // Re-add task
      const pos = (task._idx != null && task._idx <= manualTasks.length) ? task._idx : manualTasks.length;
      manualTasks.splice(pos, 0, task);
      if (task.wasDone) doneIds.add(task.id);

      _saveManual();
      _saveDone();
      _setLastLocalChange();
      dropboxAutoSave();

      Today.use('connections').renderManual();
      updateStats();
      _haptic('success');
      if (window._a11yAnnounce) _a11yAnnounce(`${task.text || 'Task'} restored.`);

      // Update toast or hide if stack is empty
      if (_deletedStack.length > 0) {
        const lastTask = _deletedStack[_deletedStack.length - 1];
        _showUndoToast(lastTask.text || 'Task', _deletedStack.length, 'task', lastTask);
      } else {
        _hideUndoToast();
      }
    }

    function _undoLast() {
      if (_lastUndoType === 'habit') _undoArchiveHabit();
      else if (_lastUndoType === 'assistant') _undoAssistant();
      else _undoDelete();
    }

    function _archiveHabitUndo(h) {
      _archivedHabitStack.push({ ...h });
      if (_archivedHabitStack.length > 10) _archivedHabitStack.shift();
      _showUndoToast(h.name || 'Habit', _archivedHabitStack.length, 'habit');
    }

    function _undoArchiveHabit() {
      if (_archivedHabitStack.length === 0) return;
      const snapshot = _archivedHabitStack.pop();
      const habit = habitsList.find(h => h.id === snapshot.id);
      if (habit) {
        habit.archived = false;
        if (Today.has('habit-tasks')) Today.use('habit-tasks').restoreHabit(habit.id);
        Today.use('habits')._saveHabits();
        Today.use('habits').renderHabits();
        if (habitEditMode) Today.use('habits')._enterHabitEditMode();
        _haptic('success');
      }
      if (_archivedHabitStack.length > 0) {
        const last = _archivedHabitStack[_archivedHabitStack.length - 1];
        _showUndoToast(last.name || 'Habit', _archivedHabitStack.length, 'habit');
      } else {
        _hideUndoToast();
      }
    }

    function deleteManual(taskId) {
      // Store task for undo before removing
      const idx  = manualTasks.findIndex(t => t.id === taskId);
      const task = idx !== -1 ? manualTasks[idx] : null;
      if (task) {
        _deletedStack.push({ ...task, wasDone: doneIds.has(taskId), _idx: idx });
        // Keep stack reasonable size (max 10)
        if (_deletedStack.length > 10) _deletedStack.shift();
      }

      if (Today.has('habit-tasks')) Today.use('habit-tasks').dismiss(task);
      _addDeletedId(taskId); // track deletion with timestamp for union merge
      const el = document.querySelector('.task[data-taskid="' + CSS.escape(taskId) + '"]');
      if (!el) return;

      _rowExit(el, () => {
        manualTasks = manualTasks.filter(t => t.id !== taskId);
        doneIds.delete(taskId);
        _saveManual();
        _saveDone();
        _setLastLocalChange();
        dropboxAutoSave();
        // Animate in if showing empty state for first time
        const empty = $.manualEmpty;
        if (empty && manualTasks.length === 0) {
          empty.style.opacity = '0';
          empty.style.display = 'block';
          requestAnimationFrame(() => {
            empty.classList.add('fading-in');
            empty.style.opacity = '';
            empty.addEventListener('animationend', () => empty.classList.remove('fading-in'), { once: true });
          });
        } else {
          updateManualEmptyState();
        }
        $.manualCount.textContent = manualTasks.length;
        updateStats();

        // Show undo toast
        if (task) {
          _showUndoToast(task.text || 'Task', _deletedStack.length, 'task', task);
          if (window._a11yAnnounce) _a11yAnnounce(`${task.text || 'Task'} removed. Undo available.`);
        }
      });
    }

    function drawFavicon(pct, isEmpty) {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const cx = size / 2;
      const cy = size / 2;

      ctx.fillStyle = COLOR_BG;
      ctx.fillRect(0, 0, size, size);

      // Ring track is always visible; the fill reflects aggregate completion.
      const ringR = size * 0.38;
      const lineWidth = size * 0.10;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = COLOR_BORDER;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      if (!isEmpty && pct > 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(pct, 1));
        ctx.strokeStyle = COLOR_ACCENT;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.fillStyle = COLOR_ACCENT;
      ctx.font = `${size * 0.48}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', cx, cy + 2);

      return canvas.toDataURL('image/png');
    }

    function updateStats() {
      const all      = [...trelloTasks, ...manualTasks];
      // PAST counts only tasks checked today (evening triage moves them there). Older done
      // tasks also sit in PAST for 7 days, and a not-yet-rolled-over device can sync their
      // ids back into doneIds; counting those inflated "x of y done" with earlier days' work.
      const _today = _localISO();
      const _checkedToday = new Set(_getCheckedIds().filter(c => c.at && _localISO(new Date(c.at)) === _today).map(c => c.id));
      const pastDone = pastTasks.filter(t => doneIds.has(t.id) && _checkedToday.has(t.id)).length;
      const total    = all.length + pastDone;
      let   done     = all.filter(t => doneIds.has(t.id)).length + pastDone;
      // Guard: done can't exceed total (double-counted tasks inflate both; cap display)
      if (done > total) {
        console.warn('[stats] done(' + done + ') > total(' + total + ') — capping. all=' + all.length + ' pastDone=' + pastDone + ' doneIds=' + doneIds.size + ' pastTasks=' + pastTasks.length);
        done = total;
      }
      const left     = total - done;
      const pct      = total > 0 ? done / total : 0;
      const s = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      s('statTotal', total);
      s('statDone',  done);
      const fill = document.getElementById('progressFill');
      if (fill) fill.style.transform = 'scaleX(' + pct + ')';
      const progress = document.getElementById('progressTrack');
      if (progress) {
        progress.setAttribute('aria-valuemax', String(total));
        progress.setAttribute('aria-valuenow', String(done));
        progress.setAttribute('aria-valuetext', `${done} of ${total} tasks complete`);
      }

      updateFavicon(total > 0 ? done / total : 0, total === 0);

      // Update tab title
      if (left === 0 && total > 0) document.title = '✓ TODAY';
      else document.title = `(${left})TODAY`;

      document.dispatchEvent(new Event('today:stats-change'));

      // Dropbox saves are triggered directly from user actions (toggleDone, addManual, deleteManual)
      // not from updateStats — avoids spurious writes on every render
    }

    function updateFavicon(pct, isEmpty) {
      const key = isEmpty + ':' + Math.round(pct * 20); // only redraw if visually changed
      if (key === _lastFaviconKey) return;
      _lastFaviconKey = key;
      const dataURL = drawFavicon(pct, isEmpty);
      const link = document.getElementById('favicon');
      if (link) link.href = dataURL;
    }

    _bindTaskActionDelegation();
    if (window.Today) {
      Today.define('task-actions', {
        deleteManual,
        _undoLast,
        _undoDelete,
        _recordDeleteReason,
        _editFromToast,
        addTaskFromText,
        applyFromAssistant,
        // The person's own change to a note, from the card under the task.
        setNote(id, words) {
          const task = _findTask(id), note = String(words).trim().slice(0, NOTE_MAX);
          if (!task || (task.note || '') === note) return;
          _setNote(task, note, _now());
          _aiMarkSeen('n:' + id, task.noteAt);
          _saveManual(); _saveSoon(); _setLastLocalChange(); dropboxAutoSave();
        },
      });
      Today.ui.register('input', 'tasks.input-change', toggleClearBtn);
      Today.ui.register('click', 'tasks.clear-input', clearTaskInput);
      Today.ui.register('pointerdown', 'tasks.preserve-input-focus', event => event.preventDefault());
      Today.ui.register('click', 'tasks.edit-undo', _editFromToast);
      Today.ui.register('click', 'tasks.undo', _undoLast);
      Today.ui.register('click', 'tasks.delete-reason', (_event, button) => _recordDeleteReason(button.dataset.reason, button));
    }

    // ── Exports ──
    window.updateManualEmptyState = updateManualEmptyState;
    window._archiveHabitUndo = _archiveHabitUndo;
    window.addManual = addManual;
    window.toggleDone = toggleDone;
    window.toggleClearBtn = toggleClearBtn;
    window.clearTaskInput = clearTaskInput;
    window.updateStats = updateStats;
    window._applyDoneStyles = _applyDoneStyles;
  };
}());
