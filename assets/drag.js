// TODAY — delegated desktop and touch reorder controllers.
// Inert until index.html calls window._startDrag() after app state and persistence
// helpers are defined. Classic script by design: no build step, SW-precached.
(function() {
  'use strict';

  let started = false;

  window._startDrag = function() {
    if (started) return;
    started = true;

    function _reorderReduced() {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        typeof Element.prototype.animate !== 'function';
    }

    function _snapshotRows(list, selector) {
      if (!list || _reorderReduced()) return null;
      const rows = [...list.querySelectorAll(selector)];
      const positions = new Map(rows.map(row => [row, row.getBoundingClientRect()]));
      // Rapid touch moves may arrive before the previous FLIP finishes. Capture the
      // current visual position first, then cancel, so the next motion continues from
      // what the finger actually saw rather than stacking transforms.
      rows.forEach(row => row._todayReorderAnimation?.cancel());
      return positions;
    }

    function _animateReorder(snapshot, movedRow) {
      if (!snapshot || _reorderReduced()) return;
      const duration  = _motionDuration('--dur-base');
      const easeOut   = _motionEasing('--ease-out');
      const easeSpring = _motionEasing('--ease-spring');
      snapshot.forEach((before, row) => {
        if (!row.isConnected) return;
        const after = row.getBoundingClientRect();
        const dx = before.left - after.left;
        const dy = before.top  - after.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        row.style.willChange = 'transform';
        const animation = row.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
          { duration, easing: row === movedRow ? easeSpring : easeOut, fill: 'none' }
        );
        row._todayReorderAnimation = animation;
        const finish = () => {
          if (row._todayReorderAnimation !== animation) return;
          delete row._todayReorderAnimation;
          row.style.willChange = '';
        };
        animation.onfinish = finish;
        animation.oncancel = finish;
      });
    }

    function _moveRowWithMotion(list, selector, source, target, afterTarget) {
      const snapshot = _snapshotRows(list, selector);
      if (afterTarget) list.insertBefore(source, target.nextSibling);
      else list.insertBefore(source, target);
      Today.use('ready-card').anchor();
      _animateReorder(snapshot, source);
    }

    function _saveReorderedList(listId, preserveDesktopHabitAutosave) {
      const sel = listId === 'habitList' ? '.habit[data-habit-id]' : '.task[data-taskid]';
      const list = document.getElementById(listId);
      if (!list) return;
      const rows = [...list.querySelectorAll(sel)];
      if (listId === 'manualList') {
        const ids = rows.map(el => el.dataset.taskid);
        manualTasks.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        _saveManual();
        localStorage.setItem('today_manual_order_at', new Date().toISOString());
        _setLastLocalChange();
        dropboxAutoSave();
      } else if (listId === 'trelloList') {
        const ids = rows.map(el => el.dataset.taskid);
        trelloTasks.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        localStorage.setItem('today_trello_order', JSON.stringify(ids));
        localStorage.setItem('today_trello_order_at', new Date().toISOString());
        try {
          const cached = safeJSON('today_trello_cache', null);
          if (cached) { cached.tasks = trelloTasks; localStorage.setItem('today_trello_cache', JSON.stringify(cached)); }
        } catch(e) {}
        _setLastLocalChange();
        dropboxAutoSave();
      } else if (listId === 'habitList') {
        const ids = rows.map(el => el.dataset.habitId);
        habitsList.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        Today.use('habits')._saveHabits();
        if (preserveDesktopHabitAutosave) dropboxAutoSave();
      }
      Today.use('assistant')._aiReanchorSuggestion();
    }

    window._a11yMoveRow = function(row, delta) {
      const list = row?.parentElement;
      if (!list || !['manualList', 'trelloList', 'habitList'].includes(list.id)) {
        return { moved: false, message: 'This item cannot be reordered.' };
      }
      if (row.classList.contains('done') || row.classList.contains('editing')) {
        return { moved: false, message: 'This item cannot be reordered in its current state.' };
      }
      const selector = list.id === 'habitList' ? '.habit[data-habit-id]' : '.task[data-taskid]';
      const rows = [...list.querySelectorAll(selector)];
      const from = rows.indexOf(row);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= rows.length) {
        return { moved: false, message: delta < 0 ? 'Already first in the list.' : 'Already last in the list.' };
      }
      const snapshot = _snapshotRows(list, selector);
      if (delta < 0) list.insertBefore(row, rows[to]);
      else list.insertBefore(rows[to], row);
      Today.use('ready-card').anchor();
      _animateReorder(snapshot, row);
      _saveReorderedList(list.id);
      _haptic('selection');
      return { moved: true, position: to + 1, total: rows.length };
    };

    // ── Drag-to-reorder — manual tasks, trello tasks, habits ────────────────
    (function() {
      let dragSrc    = null;
      let dragListId = null;
      let dragOver   = null; // currently highlighted target row

      // Identify which draggable list a row belongs to, and return its config
      function _rowConfig(el) {
        if (!el) return null;
        const row = el.closest('#manualList .task[data-taskid]');
        if (row) return { row, listId: 'manualList', attr: 'taskid' };
        const trow = el.closest('#trelloList .task[data-taskid]');
        if (trow) return { row: trow, listId: 'trelloList', attr: 'taskid' };
        const hrow = el.closest('#habitList .habit[data-habit-id]');
        if (hrow) return { row: hrow, listId: 'habitList', attr: 'habitId' };
        return null;
      }

      document.addEventListener('mousedown', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        if (!cfg) return;
        if (e.target.closest('.task-check') || e.target.closest('.task-delete') ||
            e.target.closest('.habit-check') || e.target.closest('.habit-edit-delete') ||
            e.target.closest('.habit-edit-input') ||
            e.target.tagName === 'A' || e.target.closest('button')) return;
        if (cfg.listId === 'manualList' && cfg.row.classList.contains('done')) return;
        if (cfg.listId === 'habitList' && cfg.row.classList.contains('editing')) return;

        cfg.row.setAttribute('draggable', 'true');
        cfg.row.style.userSelect = 'none';
        const cleanup = () => {
          setTimeout(() => {
            cfg.row.removeAttribute('draggable');
            cfg.row.style.userSelect = '';
          }, 0);
          document.removeEventListener('mouseup', cleanup);
        };
        document.addEventListener('mouseup', cleanup);
      });

      document.addEventListener('dragstart', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        if (!cfg || !cfg.row.getAttribute('draggable')) return;
        dragSrc    = cfg.row;
        dragListId = cfg.listId;
        cfg.row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', cfg.listId + ':' + cfg.row.dataset[cfg.attr]);
      });

      document.addEventListener('dragend', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        if (cfg) {
          cfg.row.classList.remove('dragging');
          cfg.row.removeAttribute('draggable');
          cfg.row.style.userSelect = '';
        }
        if (dragOver) { dragOver.classList.remove('drag-over'); dragOver = null; }
        dragSrc = null; dragListId = null;
      });

      document.addEventListener('dragover', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        if (!cfg || cfg.row === dragSrc || cfg.listId !== dragListId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        // Skip if already highlighting this row — avoids clearing/re-adding on every mousemove
        if (dragOver === cfg.row) return;
        if (dragOver) dragOver.classList.remove('drag-over');
        cfg.row.classList.add('drag-over');
        dragOver = cfg.row;
      });

      document.addEventListener('dragleave', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        // Only remove when the pointer truly leaves the row, not when it moves to a child
        // element within it (which triggers dragleave on the child's parent)
        if (cfg && !cfg.row.contains(e.relatedTarget)) {
          cfg.row.classList.remove('drag-over');
          if (dragOver === cfg.row) dragOver = null;
        }
      });

      document.addEventListener('drop', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowConfig(e.target);
        if (!cfg || !dragSrc || cfg.row === dragSrc || cfg.listId !== dragListId) return;
        e.preventDefault();
        if (dragOver) { dragOver.classList.remove('drag-over'); dragOver = null; }

        const list   = document.getElementById(cfg.listId);
        const sel    = cfg.listId === 'habitList' ? '.habit[data-habit-id]' : '.task[data-taskid]';
        const rows   = [...list.querySelectorAll(sel)];
        const srcIdx = rows.indexOf(dragSrc);
        const tgtIdx = rows.indexOf(cfg.row);
        if (srcIdx === -1 || tgtIdx === -1) return;

        _moveRowWithMotion(list, sel, dragSrc, cfg.row, srcIdx < tgtIdx);
        _haptic('selection');

        _saveReorderedList(cfg.listId, cfg.listId === 'habitList');
      });
    })();

    // ── Touch drag-to-reorder (mobile long-press) ───────────────────────────
    (function() {
      const LONG_PRESS_MS = 380;
      let pressTimer = null, touchSrc = null, touchListId = null;
      let ghost = null, ghostOffX = 0, ghostOffY = 0;
      let detachRelay = null;
      const handlers = {};

      function _rowCfgTouch(el) {
        if (!el) return null;
        const row = el.closest('#manualList .task[data-taskid]');
        if (row) return { row, listId: 'manualList', sel: '.task[data-taskid]' };
        const trow = el.closest('#trelloList .task[data-taskid]');
        if (trow) return { row: trow, listId: 'trelloList', sel: '.task[data-taskid]' };
        const hrow = el.closest('#habitList .habit[data-habit-id]');
        if (hrow) return { row: hrow, listId: 'habitList', sel: '.habit[data-habit-id]' };
        return null;
      }

      function _cancelPress() {
        clearTimeout(pressTimer); pressTimer = null;
      }

      function _startGhost(row, touchX, touchY) {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) sel.removeAllRanges();
        const rect = row.getBoundingClientRect();
        ghost = row.cloneNode(true);
        ghost.classList.add('touch-drag-ghost');
        ghost.style.width  = rect.width + 'px';
        ghost.style.padding = getComputedStyle(row).padding;
        ghostOffX = touchX - rect.left;
        ghostOffY = touchY - rect.top;
        ghost.style.left = '0px';
        ghost.style.top  = '0px';
        ghost.style.transform = `translate(${touchX - ghostOffX}px, ${touchY - ghostOffY}px) scale(1.03)`;
        document.body.appendChild(ghost);
        row.classList.add('dragging');
      }

      function _moveGhost(touchX, touchY) {
        if (!ghost) return;
        ghost.style.transform = `translate(${touchX - ghostOffX}px, ${touchY - ghostOffY}px) scale(1.03)`;
      }

      // Returns the row to insert touchSrc BEFORE, or null to append at end.
      // Uses each row's midpoint so the decision is stable: only changes when the
      // finger crosses a midpoint, not every time the DOM shifts after a reorder.
      function _findSlot(fingerY, list, sel) {
        const rows = [...list.querySelectorAll(sel)].filter(r => r !== touchSrc);
        for (const row of rows) {
          const rect = row.getBoundingClientRect();
          if (fingerY < rect.top + rect.height / 2) return row;
        }
        return null;
      }

      function _cleanup() {
        _cancelPress();
        if (detachRelay) { detachRelay(); detachRelay = null; }
        if (ghost) { ghost.remove(); ghost = null; }
        if (touchSrc) { touchSrc.classList.remove('dragging'); }
        if (touchListId) document.querySelectorAll('#' + touchListId + ' .dragging').forEach(r => r.classList.remove('dragging'));
        touchSrc = null; touchListId = null;
      }

      function _settleGhost(row, floating) {
        if (!row || !floating) return;
        row.classList.remove('dragging');
        if (_reorderReduced()) { floating.remove(); return; }
        const rect = row.getBoundingClientRect();
        const animation = floating.animate(
          [
            { transform: floating.style.transform, opacity: 0.85 },
            { transform: `translate(${rect.left}px, ${rect.top}px) scale(1)`, opacity: 0 },
          ],
          {
            duration: _motionDuration('--dur-base'),
            easing: _motionEasing('--ease-spring'),
            fill: 'forwards',
          }
        );
        const finish = () => floating.remove();
        animation.onfinish = finish;
        animation.oncancel = finish;
      }

      document.addEventListener('touchstart', function(e) {
        if (!(e.target instanceof Element)) return;
        const cfg = _rowCfgTouch(e.target);
        if (!cfg) return;
        if (e.target.closest('.task-check') || e.target.closest('.task-delete') ||
            e.target.closest('.habit-check') || e.target.closest('.habit-edit-delete') ||
            e.target.closest('.habit-edit-input') ||
            e.target.tagName === 'A' || e.target.closest('button')) return;
        if (cfg.listId === 'habitList' && cfg.row.classList.contains('editing')) return;

        if (e.touches.length > 1 || ghost) { _cleanup(); return; }
        // Detached rows' events skip document: relay them (BUG-{touch-ghost-stuck}).
        if (detachRelay) detachRelay();
        const pressed = e.target;
        const relay = ev => { if (!pressed.isConnected) handlers[ev.type](ev); };
        ['touchmove', 'touchend', 'touchcancel'].forEach(type =>
          pressed.addEventListener(type, relay, { passive: type !== 'touchmove' }));
        detachRelay = () => ['touchmove', 'touchend', 'touchcancel'].forEach(type =>
          pressed.removeEventListener(type, relay));
        const t = e.touches[0];
        pressTimer = setTimeout(() => {
          if (!cfg.row.isConnected) { _cleanup(); return; }
          _haptic('heavy');
          touchSrc    = cfg.row;
          touchListId = cfg.listId;
          _startGhost(cfg.row, t.clientX, t.clientY);
        }, LONG_PRESS_MS);
      }, { passive: true });

      handlers.touchmove = function(e) {
        if (!touchSrc) {
          _cancelPress();
          return;
        }
        e.preventDefault();
        if (!touchSrc.isConnected) { _cleanup(); return; }
        const t  = e.touches[0];
        _moveGhost(t.clientX, t.clientY);

        const list = document.getElementById(touchListId);
        const sel  = touchListId === 'habitList' ? '.habit[data-habit-id]' : '.task[data-taskid]';
        const slot = _findSlot(t.clientY, list, sel);
        // Only move if source isn't already in the right place
        const alreadyThere = slot === null
          ? list.lastElementChild === touchSrc
          : touchSrc.nextSibling === slot;
        if (!alreadyThere) {
          const snapshot = _snapshotRows(list, sel);
          if (slot) list.insertBefore(touchSrc, slot);
          else list.appendChild(touchSrc);
          _animateReorder(snapshot, touchSrc);
        }
      };
      document.addEventListener('touchmove', handlers.touchmove, { passive: false });

      handlers.touchend = function() {
        _cancelPress();
        if (detachRelay) { detachRelay(); detachRelay = null; }
        if (!touchSrc) return;
        if (!touchSrc.isConnected) { _cleanup(); return; }
        _haptic('selection');
        _saveReorderedList(touchListId);
        const settledRow = touchSrc;
        const settledGhost = ghost;
        ghost = null; touchSrc = null; touchListId = null;
        _settleGhost(settledRow, settledGhost);
      };
      document.addEventListener('touchend', handlers.touchend, { passive: true });

      handlers.touchcancel = function() { _cleanup(); };
      document.addEventListener('touchcancel', handlers.touchcancel, { passive: true });
    })();
  };
})();
