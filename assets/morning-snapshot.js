// TODAY — morning snapshots for the morning line test bench (docs/morning-line-rebuild.md, Phase 0a).
// Loaded lazily by nudge.js through two calls: each model request of the live morning
// (`call`) and each display of the strip (`shown`). Everything else (the list, cards,
// yesterday, load inputs, the line's kind and the later vote) is read from app state
// here, so the startup shell carries almost nothing. Nothing here changes what the
// person sees, and a failure here never reaches the morning.
// Off until the person turns it on in Memory, per device. Kept on this device and copied to
// one file per device in their own Dropbox (/Morning Snapshots), apart from the backup.
(function(root) {
'use strict';

const KEY = 'today_morning_snapshots_v1';
const ON_KEY = 'today_morning_snapshots_on';
const PENDING_KEY = 'today_morning_snapshots_pending';
const DEVICE_KEY = 'today_morning_snapshots_device';
const UPLOAD_DELAY = 4000;
const KEEP_DAYS = 30;
const TEXT_MAX = 300, USER_MAX = 8192, ENTRY_MAX = 24 * 1024, STORE_MAX = 400 * 1024;
const DAY = 86400000;

const clip = (value, max = TEXT_MAX) => typeof value === 'string' ? value.slice(0, max) : null;
const size = value => new TextEncoder().encode(JSON.stringify(value)).length;
const enabled = () => localStorage.getItem(ON_KEY) === '1';
const empty = () => ({ schema: 1, clearedAt: null, entries: [] });
const json = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; } };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => typeof _localISO === 'function' ? _localISO() : iso(new Date());
// App state lives in global let bindings (not globalThis properties): read them by name.
const memory = () => typeof appMemory !== 'undefined' && appMemory && typeof appMemory === 'object' ? appMemory : null;
const state = () => ({
  manual: typeof manualTasks !== 'undefined' && Array.isArray(manualTasks) ? manualTasks : [],
  done: typeof doneIds !== 'undefined' && doneIds instanceof Set ? doneIds : new Set(),
  past: typeof pastTasks !== 'undefined' && Array.isArray(pastTasks) ? pastTasks : [],
  soon: typeof soonTasks !== 'undefined' && Array.isArray(soonTasks) ? soonTasks : [],
  cards: typeof trelloTasks !== 'undefined' && Array.isArray(trelloTasks) ? trelloTasks : [],
  version: typeof APP_VERSION === 'string' ? APP_VERSION : null,
});

function read() {
  const store = json(KEY, null);
  return store?.schema === 1 && Array.isArray(store.entries) ? store : empty();
}

// A memory clear (appMemory.clearedAt) also clears snapshots made before it.
function clearedAt(store) {
  return [store.clearedAt, memory()?.clearedAt].filter(v => typeof v === 'string').sort().pop() || null;
}
// The vote, the line's kind and the accepted wording live on the synced spoken line.
function withVotes(store) {
  const lines = Array.isArray(memory()?.spokenLines) ? memory().spokenLines : [];
  for (const e of store.entries) {
    const line = lines.find(l => l && l.surface === 'morning nudge' && l.date === e.date);
    if (!line) continue;
    e.line = { ...(e.line || {}), aiText: clip(line.text), kind: line.kind || null };
    e.vote = line.reaction ? { reaction: clip(line.reaction), reason: clip(line.reactionReason), at: clip(line.reactedAt) } : e.vote || null;
  }
  return store;
}
function fit(entry) {
  while (size(entry) > ENTRY_MAX && entry.calls?.length) entry.calls.shift();
  if (size(entry) <= ENTRY_MAX) return entry;
  delete entry.offered;
  return size(entry) <= ENTRY_MAX ? entry : null;
}
function prune(store, day = today()) {
  const floor = iso(new Date(Date.parse(day + 'T12:00:00') - KEEP_DAYS * DAY));
  const cleared = clearedAt(store);
  store.clearedAt = cleared;
  store.entries = store.entries.filter(e => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.date > floor
    && (!cleared || (e.capturedAt || '') > cleared))
    .sort((a, b) => a.date.localeCompare(b.date));
  while (size(store) > STORE_MAX && store.entries.length) store.entries.shift();
  return store;
}
function write(store) {
  prune(enabled() ? withVotes(store) : store);
  for (let attempt = 0; attempt < 2; attempt++) {
    const next = JSON.stringify(store);
    if (next === localStorage.getItem(KEY)) return true;
    try { localStorage.setItem(KEY, next); markPending(); return true; }
    catch (_) { if (store.entries.length > 1) store.entries.splice(0, Math.ceil(store.entries.length / 3)); }
  }
  return false;
}

// ── Dropbox copy: this device's whole store in one file, overwritten. A clear uploads the
// empty store, so the file empties too. The mark outlives the page: an upload that could
// not run (offline, not connected, app closed) goes out the next time this module loads.
let timer = null, uploading = false;
function markPending() {
  try { localStorage.setItem(PENDING_KEY, String(Date.now()) + Math.random()); } catch (_) {}
  schedule();
}
function schedule() {
  if (typeof setTimeout !== 'function') return;
  clearTimeout(timer);
  timer = setTimeout(() => { void upload(); }, UPLOAD_DELAY);
}
function device() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!/^[a-z0-9]{8}$/.test(id || '')) {
    id = Array.from({ length: 8 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}
async function upload() {
  const mark = localStorage.getItem(PENDING_KEY);
  if (!mark || uploading || root.navigator?.onLine === false || !root.Today?.has('dropbox-files')) return false;
  uploading = true;
  let ok = false;
  try {
    const files = root.Today.use('dropbox-files'), id = device();
    const body = JSON.stringify({ schema: 1, device: id, updatedAt: new Date().toISOString(), entries: read().entries });
    ok = (await files.upload(`${files.snapshotsDir}/${id}.json`, body))?.ok === true;
    if (ok && localStorage.getItem(PENDING_KEY) === mark) localStorage.removeItem(PENDING_KEY);
  } catch (_) { ok = false; }
  uploading = false;
  // Something was saved while this upload ran: send that too.
  if (ok && localStorage.getItem(PENDING_KEY)) schedule();
  if (ok) rerender();
  return ok;
}

function update(change, date = today()) {
  try {
    if (!enabled() || date !== today()) return;
    const store = prune(read(), date);
    const entry = store.entries.find(e => e.date === date) || { date, calls: [], vote: null };
    change(entry, date);
    entry.capturedAt = new Date().toISOString();
    if (fit(entry)) {
      store.entries = store.entries.filter(e => e.date !== date).concat(entry);
      write(store);
    }
  } catch (_) { /* capture never affects the morning */ }
}

// A live model request (Compare voices is filtered out in nudge.js). The chooser's menu
// is the JSON list at the end of its request; its pick is the chosen candidate.
function call(input) {
  if (!input || typeof input !== 'object') return;
  update(entry => {
    const { path, body, result, text } = input;
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const user = messages.map(m => (m?.role === 'assistant' ? '[assistant] ' : '') + (m?.content ?? '')).join('\n---\n');
    const picked = result?.picked;
    entry.calls = [...(entry.calls || []), { path: clip(path, 60), system: clip(body?.systemPrompt, 4096), user: clip(user, USER_MAX),
      reply: clip(text ?? (picked?.id ? JSON.stringify({ observation: picked.id }) : result?.text), 2048),
      status: clip(result?.status, 60), at: new Date().toISOString() }];
    const first = messages[0]?.content;
    if (picked && typeof first === 'string' && first.includes('\n[')) {
      try {
        entry.offered = JSON.parse(first.slice(first.lastIndexOf('\n[') + 1)).slice(0, 12)
          .map(o => ({ id: clip(o?.id, 60), kind: clip(o?.kind, 40), basis: clip(typeof o?.basis === 'string' ? o.basis : JSON.stringify(o?.basis ?? null)), line: clip(o?.line) }));
      } catch (_) { entry.offered = null; }
      entry.chosen = clip(picked.id, 60);
    }
  }, input.date);
}

// The strip showed a line: the plain line (isAI false) or the AI line.
function shown(input) {
  if (!input || typeof input !== 'object' || !enabled()) return;
  const date = today();
  if (!root.Today.has('habit-task-policy')) {
    return import('./habit-task-policy.js').then(() => { if (date === today()) shown(input); });
  }
  update((entry, date) => {
    const now = Date.now(), connections = root.Today.use('connections');
    const app = state(), done = app.done;
    const pastIds = new Set(app.past.map(t => t.id));
    const row = t => {
      const created = connections._getCreatedFromId(t.id) || null;
      return { id: t.id, text: clip(t.text), createdAt: created, ageDays: created ? Math.floor((now - created) / DAY) : null,
        focusSessions: parseInt(t.focusSessions) || 0, lastActive: t.lastActive || null, returnedFrom: t.returnedFrom || null,
        zoneChangedAt: t.zoneChangedAt || null, revived: !!t.revived, habitTask: !!t.habitTask };
    };
    const firstSeen = json('today_trello_firstseen', {}), lastActive = json('today_trello_lastactive', {});
    const review = json('today_day_review', null);
    const yd = new Date(); yd.setDate(yd.getDate() - 1);
    const text = clip(input.text);
    entry.screen = {
      tasks: app.manual.filter(t => t && !done.has(t.id) && !pastIds.has(t.id)).slice(0, 30).map(row),
      cards: app.cards.filter(c => c && !done.has(c.id)).slice(0, 8).map(c => ({ id: c.id, text: clip(c.text), due: c.due || null,
        checklist: c.checklist || null, firstSeen: firstSeen[c.id] || null, lastActive: lastActive[c.id] || null })),
      soon: app.soon.slice(0, 10).map(row),
      // The strip shows one line at a time; a plain line seen before the AI line stays recorded.
      plainLine: input.isAI ? entry.screen?.plainLine || null : text,
      omitted: {
        tasks: Math.max(0, app.manual.filter(t => t && !done.has(t.id) && !pastIds.has(t.id)).length - 30),
        cards: Math.max(0, app.cards.filter(c => c && !done.has(c.id)).length - 8),
        soon: Math.max(0, app.soon.length - 10),
      },
    };
    try { entry.load = root.Today.use('habit-task-policy').readLoad(date, true); } catch (_) { entry.load = null; }
    entry.history = {
      yesterday: review?.date === iso(yd) ? { done: review.done || 0, focusMins: review.focusMins || 0, habits: review.habits || 0 } : null,
      days: json('today_daily_history', []).slice(-14).map(r => ({ date: r.date, dayStartCount: r.dayStartCount ?? null, tasksDone: r.tasksDone ?? null, focusMins: r.focusMins ?? null })),
    };
    entry.line = { ...(entry.line || {}), text, ai: !!input.isAI };
    try { entry.events = root.Today.use('nudge').generationAudit().events.map(e => e.path + ' ' + e.status).slice(-20); } catch (_) {}
    entry.appVersion = clip(app.version, 20);
    try { entry.voice = connections._getNudgeVoice(); } catch (_) {}
  });
}

function list() {
  const store = read();
  if (store.entries.length) write(store);
  return store.entries;
}
function clear() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...empty(), clearedAt: new Date().toISOString() }));
  } catch (_) { localStorage.removeItem(KEY); }
  markPending();
}
function exportLocal() {
  const blob = new Blob([JSON.stringify({ schema: 1, entries: list() }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'today-morning-snapshots.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const escape = text => String(text).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

// Memory row, inside KEPT APART.
let clearPending = false;
function renderMemory(container) {
  if (!container || typeof document === 'undefined') return;
  const on = enabled(), entries = list(), count = entries.length;
  const old = document.getElementById('snapshotMemoryBlock');
  const focused = old?.contains(document.activeElement) ? document.activeElement.dataset.todayClick : null;
  const waiting = !!localStorage.getItem(PENDING_KEY);
  const text = count
    ? `${count} morning${count === 1 ? '' : 's'} kept here${waiting ? ', not in your Dropbox yet' : ' and in your Dropbox'}`
    : on ? 'the next morning note starts it' : 'nothing kept';
  const actions = !count ? '' : clearPending
    ? '<button type="button" class="memory-item-btn" data-today-click="snapshot.clear-confirm">yes, clear</button><button type="button" class="memory-item-btn" data-today-click="snapshot.clear-cancel">cancel</button>'
    : '<button type="button" class="memory-item-btn" data-today-click="snapshot.export">export</button><button type="button" class="memory-item-btn" data-today-click="snapshot.clear-request">clear</button>';
  const open = new Set([...old?.querySelectorAll('details[open]') || []].map(el => el.dataset.snapshotDate));
  const records = entries.slice().reverse().map(e => `<details data-snapshot-date="${e.date}"${open.has(e.date) ? ' open' : ''}><summary>${e.date}</summary><pre>${escape(JSON.stringify(e, null, 2))}</pre></details>`).join('');
  const html = '<div class="memory-type-block" id="snapshotMemoryBlock"><div class="memory-type-header"><span class="memory-type-name" id="snapshotLabel">MORNING SNAPSHOTS</span>' +
    `<button type="button" class="switch" role="switch" aria-checked="${on}" aria-labelledby="snapshotLabel" aria-describedby="snapshotHint" data-today-click="snapshot.toggle"></button></div>` +
    '<p class="memory-landing-note" id="snapshotHint">Keeps your list and the morning note for 30 days, on this device and in your own Dropbox, to test future notes on.</p>' +
    `<div class="memory-item"><span class="memory-item-text">${text}</span>${actions}</div>${records}</div>`;
  if (old) old.outerHTML = html; else container.insertAdjacentHTML('beforeend', html);
  if (focused) {
    const buttons = [...document.querySelectorAll('#snapshotMemoryBlock button')];
    (buttons.find(b => b.dataset.todayClick === focused) || buttons[0])?.focus({ preventScroll: true });
  }
}
function rerender() { const kept = root.document?.getElementById('memoryKept'); if (kept) renderMemory(kept); }
if (root.Today?.ui?.register) {
  root.Today.ui.register('click', 'snapshot.toggle', () => {
    localStorage.setItem(ON_KEY, enabled() ? '0' : '1');
    clearPending = false; rerender();
  });
  root.Today.ui.register('click', 'snapshot.export', exportLocal);
  root.Today.ui.register('click', 'snapshot.clear-request', () => { clearPending = true; rerender(); document.querySelector('[data-today-click="snapshot.clear-confirm"]')?.focus(); });
  root.Today.ui.register('click', 'snapshot.clear-cancel', () => { clearPending = false; rerender(); });
  root.Today.ui.register('click', 'snapshot.clear-confirm', () => { clearPending = false; clear(); rerender(); });
}

// Votes can land after the capture, including a reason selected in About.
function refresh() {
  const store = read();
  if (store.entries.length) write(store);
  if (localStorage.getItem(PENDING_KEY)) schedule();
}
try { refresh(); } catch (_) {}
root.addEventListener?.('online', schedule);
root.document?.addEventListener('today:spoken-reaction-change', e => {
  if (e.detail?.surface === 'morning nudge') refresh();
});

const api = Object.freeze({ KEY, call, shown, list, clear, upload, renderMemory });
if (typeof module === 'object' && module.exports) module.exports = api;
if (root.Today) root.Today.define('morning-snapshot', api);
})(globalThis);
