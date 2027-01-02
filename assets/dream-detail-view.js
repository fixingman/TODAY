(function () {
// Loaded only when a dream correction or version history is opened.
function renderEditor(edit, id, esc) {
      const comparison = edit?.latest ? `<div class="dream-edit-compare"><p>Dropbox version</p><p class="dream-told">${esc(edit.latest.content.retelling)}</p>${edit.latest.content.reading ? `<p class="dream-reading">${esc(edit.latest.content.reading)}</p>` : ''}</div>` : '';
      const editNote = edit?.local && Today.use('connections')._aiIsConfigured()
        ? 'Saving replaces the old reading and symbols; TODAY will make new ones.'
        : 'Saving removes the old reading and symbols. You can ask for a new reading after connecting AI.';
      const savedNote = 'Saving removes the old reading and symbols. You can ask for a new reading afterwards.';
      return edit ? `<div class="dream-edit"><label for="dreamEditText">Your dream</label><textarea id="dreamEditText" rows="6" data-today-input="dream.edit-input" ${edit.busy ? 'disabled' : ''}>${esc(edit.draft)}</textarea><p>${edit.local ? editNote : savedNote} Keep TODAY updated on all devices; older versions can overwrite this change. Unsaved wording stays only in this page.</p>${edit.error ? `<p role="status">${esc(edit.error)}</p>` : ''}${comparison}<div class="dream-actions">${edit.latest ? `<button type="button" class="memory-item-btn" data-today-click="dream.edit-replace" data-dream-id="${esc(id)}" ${edit.busy ? 'disabled' : ''}>replace Dropbox with my wording</button><button type="button" class="memory-item-btn" data-today-click="dream.edit-use-remote" ${edit.busy ? 'disabled' : ''}>use Dropbox version</button>` : `<button type="button" class="memory-item-btn" data-today-click="dream.edit-save" data-dream-id="${esc(id)}" ${edit.busy ? 'disabled' : ''}>${edit.busy ? 'saving…' : 'save correction'}</button>`}<button type="button" class="memory-item-btn" data-today-click="dream.edit-cancel" ${edit.busy ? 'disabled' : ''}>cancel</button></div></div>` : '';
}

function renderHistory(history, id, currentRev, esc) {
      let html = '';
      if (history) {
        html += '<div class="dream-edit"><p>Showing up to 10 versions Dropbox still keeps. Viewing or copying a version does not change the current dream.</p>';
        if (history.busy) html += '<p role="status">opening versions…</p>';
        else if (history.error) html += `<p role="status">${esc(history.error)}</p>`;
        else if (!history.entries.length) html += '<p>No earlier versions are available.</p>';
        else {
          html += '<div class="dream-actions">' + history.entries.map((item, index) => {
            const label = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(item.at) ? item.at.slice(0, 10) + ' ' + item.at.slice(11, 16) + ' UTC' : 'version';
            return `<button type="button" class="memory-item-btn" data-today-click="dream.history-version" data-dream-id="${esc(id)}" data-dream-rev="${esc(item.rev)}" aria-pressed="${history.selected?.rev === item.rev}">version ${index + 1} · ${esc(label)}${item.rev === currentRev ? ' · current' : ''}</button>`;
          }).join('') + '</div>';
          if (history.selected) html += `<p>Selected version</p><p class="dream-told">${esc(history.selected.content.retelling)}</p>${history.selected.content.reading ? `<p class="dream-reading">${esc(history.selected.content.reading)}</p>` : ''}${history.selected.content.thought ? `<p class="dream-told">earlier note · ${esc(history.selected.content.thought)}</p>` : ''}<div class="dream-actions"><button type="button" class="memory-item-btn" data-today-click="dream.history-copy" data-copy-part="retelling">copy this dream</button>${history.selected.content.reading ? '<button type="button" class="memory-item-btn" data-today-click="dream.history-copy" data-copy-part="reading">copy this reading</button>' : ''}</div><p>To use this wording, copy it and choose “correct dream.” Saving a correction removes the current reading and symbols.</p>`;
        }
        html += '<button type="button" class="memory-item-btn" data-today-click="dream.history-close">close versions</button></div>';
      }
      return html;
}

function renderConflict(review, id, esc) {
        let html = '';
        if (review.busy) html += '<p role="status">checking…</p>';
        else {
          if (review.error) html += `<p role="status">${esc(review.error)} <button type="button" class="memory-item-btn" data-today-click="dream.conflict-review" data-dream-id="${esc(id)}">compare again</button></p>`;
          if (review.content) {
            html += `<div class="dream-edit-compare"><p>Dropbox version</p><p class="dream-told">${esc(review.content.retelling)}</p>${review.content.reading ? `<p class="dream-reading">${esc(review.content.reading)}</p>` : ''}${review.content.thought ? `<p class="dream-told">earlier note · ${esc(review.content.thought)}</p>` : ''}</div>`;
            if (review.choice) html += `<p>${review.choice === 'remote' ? 'Discard this device’s version and use Dropbox?' : 'Replace the Dropbox file, including its reading and notes, with this device’s version?'}</p><div class="dream-actions"><button type="button" class="memory-item-btn" data-today-click="dream.conflict-confirm" data-dream-id="${esc(id)}">yes, continue</button><button type="button" class="memory-item-btn" data-today-click="dream.conflict-cancel">cancel</button></div>`;
            else html += `<p>The version below is kept on this device.</p><div class="dream-actions"><button type="button" class="memory-item-btn" data-today-click="dream.conflict-remote" data-dream-id="${esc(id)}">use Dropbox version</button><button type="button" class="memory-item-btn" data-today-click="dream.conflict-local" data-dream-id="${esc(id)}">replace Dropbox with device version</button></div>`;
          }
        }
        return html;
}

    function memoryBody(content, id, problem, esc) {
      const waiting = content.readingState === 'pending';
      const line = problem === '' ? 'reading…' : waiting && content.readingTries ? 'the AI is busy — TODAY tries again by itself' : waiting ? 'reading…' : problem || 'no reading was kept';
      const needsReopen = typeof problem === 'string' && problem.startsWith('this dream changed');
      const ask = problem !== '' && !needsReopen && !waiting && Today.use('connections')._aiIsConfigured()
        ? ` <button type="button" class="memory-item-btn" data-today-click="dream.memory-ask" data-dream-id="${esc(id)}">${problem ? 'try again' : 'ask for one'}</button>` : '';
      return (content.reading
        ? `<p class="dream-reading">${esc(content.reading)}</p>`
        : `<div class="memory-pending" role="status">${line}${ask}</div>`) +
        `<p class="dream-told">${esc(content.retelling)}</p>` +
        (content.thought ? `<p class="dream-told">earlier note · ${esc(content.thought)}</p>` : '');
    }


function renderOpenDream({e, r, id, where, esc, groundPeople, _conflictReview, _remoteRead, _editing, _history, _confirmDeleteId, problem}) {
      let html = '';
      if (e?.writeConflict) {
        const review = _conflictReview?.id === id ? _conflictReview : null;
        html += '<p class="dream-told" role="status">This dream also changed in Dropbox. Your local version is kept on this device. Older TODAY versions can overwrite newer changes.</p>';
        if (!review) html += `<button type="button" class="memory-item-btn" data-today-click="dream.conflict-review" data-dream-id="${esc(id)}">compare versions</button>`;
        else html += renderConflict(review, id, esc);
      }
      const content = e && e.retelling ? e : _remoteRead && _remoteRead.id === id ? _remoteRead.content : null;
      const people = content ? groundPeople((e || r).people, content.retelling, (e || r).lang) : [];
      const edit = _editing?.id === id ? _editing : null;
      const editHTML = edit ? renderEditor(edit, id, esc) : '';
      html += content ? memoryBody(content, id, problem, esc) + (people.length ? `<p class="dream-told">mentioned · ${people.map(esc).join(' · ')}</p>` : '') + (edit ? editHTML : `<div class="memory-item dream-actions"><button type="button" class="memory-item-btn" data-today-click="exploration.open" data-ex-origin="dream" data-dream-id="${esc(id)}">explore this dream</button><button type="button" class="memory-item-btn" data-today-click="dream.copy" data-copy-part="retelling" data-dream-id="${esc(id)}">copy dream</button>${content.reading ? `<button type="button" class="memory-item-btn" data-today-click="dream.copy" data-copy-part="reading" data-dream-id="${esc(id)}">copy reading</button>` : ''}${!e?.writeConflict && (e && !e.pruned || _remoteRead?.rev) ? `<button type="button" class="memory-item-btn" data-today-click="dream.edit" data-dream-id="${esc(id)}">correct dream</button>` : ''}${(!e || e.pruned) && _remoteRead?.id === id && _remoteRead?.content ? `<button type="button" class="memory-item-btn" data-today-click="dream.history-open" data-dream-id="${esc(id)}">earlier versions</button>` : ''}</div>`)
        : `<div class="memory-pending" role="status">${_remoteRead && _remoteRead.id === id && _remoteRead.error
          ? esc(_remoteRead.error) + ' <button type="button" class="memory-item-btn" data-today-click="dream.memory-retry" data-dream-id="' + esc(id) + '">retry</button>'
          : 'opening from Dropbox…'}</div>`;
      if (edit) return html;
      const history = _history?.id === id ? _history : null;
      if (history) html += renderHistory(history, id, _remoteRead?.rev, esc);
      if (_confirmDeleteId === id) {
        return html + `<div class="memory-item"><span class="memory-confirm-msg">delete this dream and its file?</span>` +
          `<button type="button" class="memory-clear-btn memory-clear-confirm" data-today-click="dream.memory-delete-confirm" data-dream-id="${esc(id)}">yes, delete</button>` +
          `<span class="memory-confirm-actions"><button type="button" class="btn-ghost memory-conn-link" data-today-click="dream.memory-delete-cancel">cancel</button></span></div>`;
      }
      return html + `<div class="memory-item"><span class="memory-item-text">${esc(where)}</span>` +
        `<button type="button" class="memory-item-btn" data-today-click="dream.memory-delete" data-dream-id="${esc(id)}">delete</button></div>`;
}

Today.define('dream-detail-view', { renderEditor, renderHistory, renderConflict, renderOpenDream });
})();
