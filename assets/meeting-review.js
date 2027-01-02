// What the review sheet shows after listening ends: digesting, tasks, or a dream.
// Capture, accepting and discarding stay in meeting.js.
(function() {
'use strict';

function _dreamReadingHTML(e) {
  if (e && e.readingState === 'done' && e.reading) return `<p class="dream-reading">${esc(e.reading)}</p>`;
  if (e && e.readingState === 'failed') return '<p class="dream-reading dream-reading-note">Can’t read it right now. Your dream is kept.</p>' +
    (Today.use('connections')._aiIsConfigured() ? `<button type="button" class="btn-ghost dream-read-again" data-today-click="meeting.read-dream" data-dream-id="${esc(e.id)}">Try again</button>` : '');
  // Tried once and refused: the next try is a minute away, so the sheet need not be kept open for it.
  if (e && e.readingTries > 0) return '<p class="dream-reading dream-reading-note">The AI is busy. TODAY tries again by itself, and your dream is kept.</p>';
  return `<div class="meeting-processing-center">
            <span class="loading-dots"><span></span><span></span><span></span></span>
            <span class="meeting-processing-label">reading</span>
          </div>`;
}

function _breatheDots(root) {
  root.querySelectorAll('.loading-dots span').forEach((s, i) => _breathe(s, _KF_BLINK, 1200, [0, 180, 400][i]));
}

// Reading, status, and save state arrive while the sheet is open. Patch only their
// nodes rather than rebuilding the list under the reader.
function patchDream(id) {
  const list = document.getElementById('meetingItems');
  if (!list || list.dataset.dreamView !== id) return;
  const e = Today.use('dreambank').get(id);
  const slot = document.getElementById('dreamReadingSlot');
  const html = _dreamReadingHTML(e);
  if (slot && slot.innerHTML !== html) { slot.innerHTML = html; _breatheDots(slot); }
  const told = list.querySelector('.dream-told');
  if (told && e && told.textContent !== e.retelling) told.textContent = e.retelling;
  const title = document.getElementById('meetingReviewTitle');
  const heading = _dreamTitle(e);
  if (title && title.textContent !== heading) title.textContent = heading;
  const sub = document.getElementById('meetingReviewSub');
  const text = Today.use('dreambank').statusText(id);
  if (sub && sub.textContent !== text) sub.textContent = text;
}

// The header's three slots say three different things: eyebrow "Dream", the day it was
// told as the title, where it is kept as the subtitle — no second "Your dream".
function _dreamTitle(e) {
  const day = e && e.night;
  if (!day) return 'Dream';
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

function render(state, { itemsHTML, updateCount }) {
  const list  = document.getElementById('meetingItems');
  const title = document.getElementById('meetingReviewTitle');
  const sub   = document.getElementById('meetingReviewSub');
  if (sub && !sub.dataset.meetingText) sub.dataset.meetingText = sub.textContent;
  if (sub) sub.textContent = sub.dataset.meetingText;
  const add   = document.getElementById('meetingAddBtn');
  if (!list) return;

  const processing = state.processingFinalChunk;
  const secs = state.finalChunkSecs || 0;
  const mins = Math.max(1, Math.round(secs / 60));
  const label = mins === 1 ? '1 min' : mins + ' min';

  // Suspend-end note — honesty about what was captured, shown in every state
  const note = state.suspendNote
    ? `<div class="meeting-suspend-note">${esc(state.suspendNote)}</div>` : '';

  // Audio the AI has not read yet lives only while this sheet is open: say so, with the way out.
  const unread = processing ? [] : state.unread;
  const missing = Math.max(1, Math.round(unread.reduce((sum, piece) => sum + piece.secs, 0) / 60));
  const why = !navigator.onLine ? 'You’re offline.' : unread.every(piece => piece.busy) ? 'The AI is busy.' : 'The AI didn’t take it.';
  const waiting = unread.length ? `<div class="meeting-unread" role="status"><p>${why} About ${missing} min of what you said isn’t read yet. It’s kept while this is open.</p>` +
    `<button type="button" class="btn-ghost" data-today-click="meeting.try-again">Try again</button></div>` : '';

  const actions = document.querySelector('.meeting-review-actions');
  const eyebrow = document.querySelector('#meetingPanel .meeting-eyebrow');
  const drop    = document.getElementById('meetingDropBtn');
  const discard = document.querySelector('.meeting-review-discard');
  const kept    = !!state.dreamId && !state.dreamDropped;
  const dream   = kept && !processing;
  // The mic hears a meeting, a dream, or a note to self. The eyebrow names what was
  // found once it is known — never assumes a meeting.
  if (eyebrow) eyebrow.textContent = dream ? 'Dream' : (!processing && state.items.length ? 'Tasks' : 'Voice');
  if (drop) drop.hidden = !dream;
  // Once a dream is detected, closing keeps it — so the button says so, even mid-digest.
  if (discard) { discard.textContent = kept ? 'Done' : 'Discard'; discard.style.display = ''; }
  list.dataset.dreamView = '';

  if (dream) {
    const bank = Today.use('dreambank');
    const e = bank.get(state.dreamId);
    if (title) title.textContent = _dreamTitle(e);
    if (sub) { sub.textContent = bank.statusText(state.dreamId); sub.style.display = ''; }
    const told = `<p class="dream-told">${esc(e ? e.retelling : state.dream)}</p>`;
    const hasItems = state.items.length > 0;
    const rows = hasItems ? '<div class="meeting-review-rule"></div>' + itemsHTML(state) : '';
    list.innerHTML = note + waiting +
      `<div id="dreamReadingSlot">${_dreamReadingHTML(e)}</div>` + told +
      rows;
    list.dataset.dreamView = state.dreamId;
    // Keeping is the default and the primary action, so it carries the sheet's primary
    // button (.meeting-review-add) — "Keep" alone, or "Add N tasks" when a real
    // commitment was also said (accepting keeps the dream too). Don't keep is secondary.
    if (add) { add.style.display = ''; add.disabled = false; if (!hasItems) add.textContent = 'Keep'; }
    if (discard && !hasItems) discard.style.display = 'none';
    if (actions) actions.classList.remove('no-add');
    _breatheDots(list);
    if (hasItems) updateCount();
    return;
  }

  if (!state.items.length) {
    // State 1 — digesting with no prior items, or empty result
    if (title) title.textContent = processing ? 'Digesting…' : waiting ? 'Not read yet' : 'From what you said';
    if (sub) sub.style.display = 'none';
    if (add) add.style.display = 'none';
    if (actions) actions.classList.add('no-add');
    if (processing) {
      list.innerHTML = note + `<div class="meeting-processing-center">
        <span class="loading-dots"><span></span><span></span><span></span></span>
        <span class="meeting-processing-label">last ${label}</span>
      </div>`;
    } else {
      list.innerHTML = note + (waiting || '<div class="meeting-review-empty">Nothing came up</div>');
    }
    list.querySelectorAll('.loading-dots span').forEach((s, i) => _breathe(s, _KF_BLINK, 1200, [0, 180, 400][i]));
    return;
  }

  // Items exist — states 2 and 3
  if (title) title.textContent = 'From what you said';
  if (sub) sub.style.display = '';
  if (add) { add.style.display = ''; add.disabled = false; }
  if (actions) actions.classList.remove('no-add');

  const rows = itemsHTML(state);

  if (processing) {
    // State 2 — inset strip above prior items
    list.innerHTML = note + `<div class="meeting-processing-strip">
      <span class="loading-dots"><span></span><span></span><span></span></span>
      Still digesting last ${label}
    </div>` + rows;
  } else {
    // State 3 — rule then items
    list.innerHTML = note + waiting + '<div class="meeting-review-rule"></div>' + rows;
  }

  list.querySelectorAll('.loading-dots span').forEach((s, i) => _breathe(s, _KF_BLINK, 1200, [0, 180, 400][i]));
  updateCount();
}

Today.define('meeting-review', { render, patchDream });
})();
