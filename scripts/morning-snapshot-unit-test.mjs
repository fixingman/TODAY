// TODAY — morning-snapshot: capture, caps, retention, votes, clear, and the backup boundary.
// Fictional data only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Values from the vm realm compare by structure.
const plain = v => JSON.parse(JSON.stringify(v));
const src = readFileSync(new URL('../assets/morning-snapshot.js', import.meta.url), 'utf8');
const NOW = new Date(2026, 11, 20, 8, 30).getTime();

const ON = 'today_morning_snapshots_on', PENDING = 'today_morning_snapshots_pending';
function load({ today = '2026-12-20', on = '1', reply = () => ({ ok: true }), seed = [] } = {}) {
  const store = new Map([...(on == null ? [] : [[ON, on]]), ...seed]), uploads = [];
  const fixtureTime = () => new Date(today + 'T08:30:00').getTime();
  class FixtureDate extends Date {
    constructor(...args) { super(...(args.length ? args : [fixtureTime()])); }
    static now() { return fixtureTime(); }
  }
  const ctx = {
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    Date: FixtureDate, TextEncoder, console,
    appMemory: { spokenLines: [], patterns: { dayStartCount: 2, dayStartDate: today } },
    manualTasks: [{ id: 'manual_' + (NOW - 4 * 86400000), text: 'Water the herbs', focusSessions: 1 }, { id: 'manual_' + (NOW - 86400000), text: 'Fold the laundry' }],
    doneIds: null, pastTasks: [], soonTasks: [{ id: 'manual_1', text: 'Sketch the bench', zoneChangedAt: '2026-12-10T10:00:00Z' }],
    trelloTasks: [{ id: 'card_a', text: 'Approve the proof', due: '2026-12-20T16:00:00Z' }], habitsList: [], habitCompletions: {}, APP_VERSION: '3.24.0',
  };
  ctx._localISO = () => today;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext('doneIds = new Set(); var Today;', ctx);
  ctx.Today = { define(name, api) { ctx.name = name; ctx.api = api; }, has: n => n === 'habit-task-policy' || n === 'dropbox-files',
    use: n => n === 'dropbox-files' ? { snapshotsDir: '/Morning Snapshots', upload: async (path, body) => { uploads.push({ path, body: JSON.parse(body) }); return reply(uploads.length); } } : n === 'habit-task-policy' ? { readLoad: (date, inputs) => ({ load: 'normal', carried: date === today && inputs ? 2 : null }) } : n === 'connections' ? { _getCreatedFromId: id => Number(String(id).split('_')[1]) || null, _getNudgeVoice: () => 'butler' }
      : n === 'nudge' ? { generationAudit: () => ({ events: [{ path: 'attempt', status: 'started' }] }) } : null };
  vm.runInContext(src, ctx);
  return { api: ctx.api, store, ctx, uploads, setToday: d => { today = d; ctx._localISO = () => d; } };
}

// ── capture: the list, the chooser's menu and pick, the line ────────────────
{
  const { api } = load();
  const offered = [{ id: 'o1', kind: 'listed', basis: { a: 1 }, line: 'plain' }];
  api.call({ path: 'task', body: { systemPrompt: 'sys', messages: [{ role: 'user', content: 'Morning check-in. Today is Sunday.\nchoose\n' + JSON.stringify(offered) }] },
    result: { status: 'accepted', picked: { id: 'o1' } } });
  api.call({ path: 'task-listed', body: { systemPrompt: 'w', messages: [{ role: 'user', content: 'Item' }] }, result: { status: 'accepted' }, text: 'The herbs again.' });
  api.shown({ text: '2 tasks still here from yesterday', isAI: false });
  api.shown({ text: 'The herbs again.', isAI: true });
  const [e] = api.list();
  assert.equal(api.list().length, 1);
  assert.equal(e.calls.length, 2);
  assert.equal(e.calls[0].reply, '{"observation":"o1"}'); assert.equal(e.calls[1].reply, 'The herbs again.');
  assert.equal(e.chosen, 'o1'); assert.equal(e.offered[0].basis, '{"a":1}');
  assert.equal(e.line.text, 'The herbs again.'); assert.equal(e.line.ai, true);
  assert.equal(e.screen.plainLine, '2 tasks still here from yesterday', 'the plain line seen first stays recorded');
  assert.deepEqual(plain(e.screen.tasks.map(t => [t.text, t.ageDays, t.focusSessions])), [['Water the herbs', 4, 1], ['Fold the laundry', 1, 0]]);
  assert.equal(e.screen.cards[0].id, 'card_a'); assert.equal(e.screen.soon.length, 1);
  assert.equal(e.load.carried, 2); assert.equal(e.voice, 'butler'); assert.equal(e.appVersion, '3.24.0');
  assert.deepEqual(plain(e.events), ['attempt started']);
  console.log('  ✓ one morning keeps its list, calls, menu, pick and line');
}

// ── the vote, kind and accepted wording come from the synced spoken line ────
{
  const { api, ctx } = load();
  api.shown({ text: 'plain', isAI: false });
  ctx.appMemory.spokenLines.push({ surface: 'morning nudge', date: '2026-12-20', text: 'Late AI line', kind: 'habit-return', reaction: 'missed', reactionReason: 'already_knew', reactedAt: '2026-12-20T09:00:00Z' });
  const [e] = api.list();
  assert.deepEqual(plain(e.vote), { reaction: 'missed', reason: 'already_knew', at: '2026-12-20T09:00:00Z' });
  assert.equal(e.line.aiText, 'Late AI line'); assert.equal(e.line.kind, 'habit-return');
  console.log('  ✓ votes and accepted wording are read from the spoken line, even later');
}

// ── capture never throws into the morning ───────────────────────────────────
{
  const { api } = load();
  assert.doesNotThrow(() => { api.call(); api.call({}); api.call({ body: { messages: [null] }, result: { picked: {} } }); api.shown(); api.shown({ text: {} }); });
  console.log('  ✓ malformed input never throws');
}

// ── caps: text clipped, entry ≤ 24 KB by dropping oldest calls ──────────────
{
  const { api, store } = load();
  for (let i = 0; i < 20; i++) api.call({ path: 'p' + i, body: { systemPrompt: 's'.repeat(5000), messages: [{ role: 'user', content: 'u'.repeat(20000) }] }, result: { status: 'ok' } });
  api.shown({ text: 'l'.repeat(1000), isAI: true });
  const [e] = api.list();
  assert.ok(JSON.stringify(e).length <= 24 * 1024);
  assert.equal(e.calls.at(-1).path, 'p19', 'the newest call is kept');
  assert.ok(e.calls[0].user.length <= 8192);
  assert.equal(e.line.text.length, 300);
  assert.ok(store.get(api.KEY).length < 400 * 1024);
  console.log('  ✓ entry and text caps hold; newest calls kept');
}

// ── retention: 30 days, pruned on write ─────────────────────────────────────
{
  const { api, setToday } = load({ today: '2026-11-01' });
  api.shown({ text: 'old' });
  setToday('2026-11-30'); api.shown({ text: 'kept' });
  setToday('2026-12-02'); api.shown({ text: 'new' });
  assert.deepEqual(plain(api.list().map(e => e.date)), ['2026-11-30', '2026-12-02']);
  assert.equal(api.list()[0].date, '2026-11-30');
  console.log('  ✓ entries older than 30 days are pruned');
}

// ── Local clear, clear-all watermark, and stale responses ─────────────────
{
  const { api, ctx, store, setToday } = load();
  api.shown({ text: 'local' });
  assert.equal(api.list().length, 1);
  api.clear();
  assert.equal(api.list().length, 0);
  assert.ok(!store.get(api.KEY).includes('local'));

  setToday('2026-12-21');
  api.shown({ text: 'second' });
  assert.equal(api.list().length, 1);
  ctx.appMemory.clearedAt = '9999-12-31T23:59:59Z';
  assert.equal(api.list().length, 0);
  assert.ok(!store.get(api.KEY).includes('second'));
  setToday('2026-12-22');
  api.call({ date: '2026-12-21', body: { messages: [{ role: 'user', content: 'old request' }] } });
  assert.equal(api.list().length, 0);
  console.log('  ✓ local clear removes records and late prior-day replies stay out');
}

// ── the Dropbox copy: one file per device, retried, emptied by a clear ───────
{
  const { api, store, uploads } = load({ reply: n => ({ ok: n !== 1 }) });
  api.shown({ text: 'Morning one' });
  assert.ok(store.has(PENDING), 'a save waits for upload');
  assert.equal(await api.upload(), false);
  assert.ok(store.has(PENDING), 'a failed upload stays pending');
  assert.equal(await api.upload(), true);
  assert.ok(!store.has(PENDING));
  assert.equal(await api.upload(), false, 'nothing new, nothing sent');
  assert.match(uploads[1].path, /^\/Morning Snapshots\/[a-z0-9]{8}\.json$/);
  assert.equal(uploads[1].body.entries[0].line.text, 'Morning one');
  store.set(ON, '0'); api.clear();
  assert.equal(await api.upload(), true, 'a clear empties the file even when switched off');
  assert.equal(uploads[2].path, uploads[1].path); assert.deepEqual(plain(uploads[2].body.entries), []);
  console.log('  ✓ one file per device; failure retries; clear empties the Dropbox copy');
}
{
  // Clear all memory after switching off still empties the copy on the next load.
  const first = load(); first.api.shown({ text: 'old' }); await first.api.upload();
  const seed = [...first.store]; seed.push([ON, '0']);
  const later = load({ on: null, seed });
  later.ctx.appMemory.clearedAt = '9999-12-31T23:59:59Z';
  assert.equal(later.api.list().length, 0);
  assert.equal(await later.api.upload(), true);
  assert.deepEqual(plain(later.uploads[0].body.entries), []);
  // A save during an upload is not lost.
  let release; const race = load({ reply: () => new Promise(r => { release = () => r({ ok: true }); }) });
  race.api.shown({ text: 'first' }); const running = race.api.upload();
  race.api.shown({ text: 'second' }); release(); await running;
  assert.ok(race.store.has(PENDING), 'the newer save still waits');
  console.log('  ✓ clear-all reaches Dropbox; a save during an upload stays pending');
}
{
  const { mergeSnapshots } = await import('./morning-bench-extract.mjs');
  const merged = mergeSnapshots([
    { entries: [{ date: '2026-12-20', capturedAt: '2', line: { ai: false } }, { date: '2026-12-21', capturedAt: '1', line: { ai: true } }] },
    { entries: [{ date: '2026-12-20', capturedAt: '1', line: { ai: true }, vote: { reaction: 'landed' } }, { date: '2026-12-21', capturedAt: '3', line: { ai: true } }] }, null]);
  assert.deepEqual(merged.entries.map(e => [e.date, e.capturedAt]), [['2026-12-20', '1'], ['2026-12-21', '3']]);
  console.log('  ✓ two devices merge to one capture per morning, voted first');
}

// ── boundary: never in the backup payload; two lazy hooks; Compare voices excluded ──
{
  const dropbox = readFileSync(new URL('../assets/dropbox.js', import.meta.url), 'utf8');
  const nudge = readFileSync(new URL('../assets/nudge.js', import.meta.url), 'utf8');
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(!/morning_snapshots|morning-snapshot/.test(dropbox), 'snapshots are not part of the backup');
  assert.ok(!index.includes('/assets/morning-snapshot.js') && nudge.includes("import('./morning-snapshot.js')"), 'loaded lazily');
  assert.ok(sw.includes("'/assets/morning-snapshot.js'"), 'precached');
  assert.ok(nudge.includes("if(voiceOverride==null)_sn('call',"), 'Compare voices is not captured');
  for (const on of [null, '0']) {
    const { api, store, uploads } = load({ on });
    api.call({ body: { messages: [{ role: 'user', content: 'must stay out' }] } });
    api.shown({ text: 'must stay out' });
    assert.equal(store.has(api.KEY), false, 'capture is off until switched on');
    assert.equal(await api.upload(), false); assert.equal(uploads.length, 0, 'nothing uploads while off');
  }
  assert.doesNotMatch(src, /fetch\(|netlify/i, 'the only way out is the Dropbox file helper');
  assert.equal((nudge.match(/_sn\('/g) || []).length, 2, 'two hooks only');
  console.log('  ✓ backup boundary, lazy load, precache, two hooks, Compare voices exclusion');
}
console.log('morning-snapshot unit test passed');
