// TODAY — the one short note kept with a task, in Focus and in the phone's card (task-enrich.js).
// The person and their assistant both write it; the newest words win. Loaded with the first note opened.
(function() {
  'use strict';
  let _undo = null; // { id, note } after "remove", while the block still shows it

  const _block = () => document.getElementById('focusNoteBlock');
  const _task = id => manualTasks.find(t => t.id === id);
  function _button(label, action, name) {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'focus-agent-feedback'; el.textContent = label;
    el.dataset.todayClick = action; el.setAttribute('aria-label', name);
    return el;
  }
  function _show(block, id, ...parts) {
    block.replaceChildren(...parts);
    block.dataset.forTask = id; block.dataset.at = _task(id)?.noteAt || '';
    block.hidden = false;
    window._focusExpandTimer?.();
  }
  function _actions(...buttons) {
    const row = document.createElement('div');
    row.className = 'focus-agent-actions'; row.append(...buttons);
    return row;
  }
  // Words only; a web address in them becomes a link.
  function _words(note) {
    const el = document.createElement('div');
    el.className = 'task-note-words';
    for (const part of note.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/)) {
      if (!/^https?:\/\//.test(part)) { el.append(part); continue; }
      const link = document.createElement('a');
      link.href = part; link.target = '_blank'; link.rel = 'noopener'; link.textContent = part;
      el.append(link);
    }
    return el;
  }
  function render(id) {
    const block = _block(), task = _task(id);
    if (!block || block.querySelector('textarea')) return;
    const here = Today.use('ready-card').openId() === id || !!document.querySelector('.task.focused[data-taskid="' + CSS.escape(id) + '"]');
    if (!here) return;
    if (!task?.note) {
      if (_undo?.id !== id) { close(); Today.use('ready-card').settle(); return; }
      const gone = document.createElement('div');
      gone.className = 'focus-agent-body'; gone.textContent = 'Note removed.';
      _show(block, id, gone, _actions(_button('undo', 'note.undo', 'Bring the note back')));
      return;
    }
    _undo = null;
    _aiMarkSeen('n:' + id, task.noteAt);
    document.querySelector('.task[data-taskid="' + CSS.escape(id) + '"] .note-indicator')?.classList.add('seen');
    _show(block, id, _words(task.note), _actions(_button('edit', 'note.edit', 'Edit this note'), _button('remove', 'note.remove', 'Remove this note')));
  }
  function _edit(id) {
    const field = document.createElement('textarea');
    field.value = _task(id).note; field.maxLength = 1000; field.rows = 3; field.setAttribute('aria-label', 'Note for this task');
    const fit = () => { field.style.height = 'auto'; field.style.height = field.scrollHeight + 2 + 'px'; window._focusExpandTimer?.(); };
    field.addEventListener('input', fit);
    field.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); _leave(false); }
      else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); _leave(true); }
    });
    _show(_block(), id, field, _actions(_button('save', 'note.save', 'Save this note'), _button('cancel', 'note.cancel', 'Leave the note as it was')));
    fit(); field.focus({ preventScroll: true });
  }
  function _set(id, words) {
    Today.use('task-actions').setNote(id, words);
    Today.use('ready-card').notes();
  }
  // Back to the words, with or without what was typed; the keyboard's place stays in the block.
  function _leave(save) {
    const block = _block(), field = block?.querySelector('textarea'), id = block?.dataset.forTask;
    if (!field) return;
    const words = field.value, old = _task(id)?.note || '';
    field.remove();
    if (save) { if (!words.trim()) _undo = { id, note: old }; _set(id, words); }
    render(id);
    _block()?.querySelector('button')?.focus({ preventScroll: true });
  }
  // Focus or the card is closing: typed words are kept, never lost.
  function close() {
    const block = _block();
    if (!block) return;
    const field = block.querySelector('textarea'), id = block.dataset.forTask;
    _undo = null;
    block.replaceChildren(); block.hidden = true; delete block.dataset.forTask;
    if (field && field.value.trim()) _set(id, field.value);
  }

  const _on = (action, run) => Today.ui.register('click', action, (event, button) => {
    event.preventDefault(); event.stopImmediatePropagation();
    const id = button.closest('#focusNoteBlock')?.dataset.forTask;
    if (id && _task(id)) run(id);
  });
  _on('note.edit', _edit);
  _on('note.save', () => _leave(true));
  _on('note.cancel', () => _leave(false));
  _on('note.remove', id => {
    _undo = { id, note: _task(id).note };
    _set(id, '');
    render(id);
    _block()?.querySelector('button')?.focus({ preventScroll: true });
    if (window._a11yAnnounce) _a11yAnnounce('Note removed. Undo is available.');
  });
  _on('note.undo', id => { const words = _undo?.id === id ? _undo.note : ''; if (words) { _set(id, words); render(id); } });

  Today.define('task-note', { render, close });
})();
