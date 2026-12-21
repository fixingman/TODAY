// TODAY — morning line test bench, Phase 0b (docs/morning-line-rebuild.md).
//
// Builds test mornings from the owner's own backup, locally. The owner approved
// this on 2026-12-18: past task lists and morning lines may be read on this
// machine to build the eval set. They are never committed, never printed, and
// never sent anywhere except the local Claude login that the eval runner uses.
// This file holds no data. It reads the backup read-only and writes outside the repo.
//
// Run:  node scripts/morning-bench-extract.mjs [--backup=PATH] [--snapshots=EXPORT_OR_DIR] [--out=DIR]
//       defaults: the production backup in Dropbox and the Morning Snapshots folder beside it, ~/.today-bench/mornings
// Prints counts only.
//
// Morning format (shared with the on-device snapshots from Phase 0a):
//   { schema:1, id, source:'snapshot'|'voted'|'composed'|'synthetic', date, now,
//     rebuild:'exact'|'good'|'partial'|'line-only', state:{…localStorage seed…},
//     screen:{ tasks, cards, plainLine }, voted:{ text, kind, reaction, reason } | null }

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { privateDir, writePrivate } from './lib/morning-bench-files.mjs';

const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
export const DEFAULT_BACKUP = join(homedir(), 'Library/CloudStorage/Dropbox/Apps/✦ Today/today-backup.json');
export const DEFAULT_BENCH = join(homedir(), '.today-bench');
const DAY = 86400000;

// Same as insights.js _memoryTextKey (tags are stripped there; bench texts keep them,
// so strip the trailing #tag the same way before hashing).
const stripTag = text => String(text || '').replace(/\s+#\w[\w-]*\s*$/, '');
export function textKey(text) {
  const t = stripTag(text).trim().toLowerCase();
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return 'txt_' + (h >>> 0).toString(36);
}
const localISO = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const morningOf = date => new Date(date + 'T08:30:00').getTime();
const createdOf = t => Number(t.createdAt) || Number(String(t.id || '').split('_')[1]) || null;
const ageBucket = days => days >= 7 ? 'old' : days >= 5 ? 'mid' : days >= 3 ? 'young' : '';

// Everything known about each task, from every place a task leaves a trace.
export function taskUniverse(backup) {
  const memory = backup.memory || {};
  const outcomes = Array.isArray(memory.taskOutcomes) ? memory.taskOutcomes : [];
  const tasks = new Map();
  const add = (id, patch) => { const row = tasks.get(id) || { id, events: [] }; Object.assign(row, patch); tasks.set(id, row); return row; };
  for (const [zone, list] of [['today', backup.manual_tasks], ['soon', backup.soon_tasks], ['past', backup.past_tasks]])
    for (const t of Array.isArray(list) ? list : []) if (t?.id && t.text) add(t.id, { ...t, text: t.text, zoneNow: zone, created: createdOf(t) });
  // Completed tasks keep their text for a short while; the outcome key joins them to an id.
  const textByKey = new Map();
  for (const r of Array.isArray(memory.recentCompletedTasks) ? memory.recentCompletedTasks : []) if (r?.text) textByKey.set(textKey(r.text), r.text);
  for (const t of tasks.values()) textByKey.set(textKey(t.text), t.text);
  for (const o of outcomes) {
    if (!o?.id || !o.date) continue;
    const id = String(o.id);
    if (id.startsWith('bf_') || id.startsWith('txt_') || id.startsWith('habit_')) continue;   // no creation time, or a habit
    const row = tasks.get(id) || add(id, { text: textByKey.get(o.key) || null, created: createdOf({ id }), zoneNow: 'gone', focusSessions: o.focusSessions || 0 });
    row.events.push({ date: o.date, outcome: o.outcome });
  }
  // Deleted tasks leave the list on their deletion day.
  for (const d of Array.isArray(backup.deleted_ids) ? backup.deleted_ids : []) {
    const id = typeof d === 'string' ? d : d?.id, at = typeof d === 'object' ? Date.parse(d.at) : NaN;
    if (tasks.has(id) && Number.isFinite(at)) tasks.get(id).events.push({ date: localISO(at), outcome: 'letgo' });
  }
  return tasks;
}

// Where a task was on the morning of `date` (before anything was done that day).
// Only the latest zone move is stored, so a task now in Soon or Past that moved after
// that morning may have sat on the list or in Soon then: it is 'maybe'.
function zoneOn(task, date) {
  if (!task.created || localISO(task.created) >= date) return null;          // not yet added
  if (task.habitTask) return task.habitTask.day === date ? 'today' : null;
  const before = task.events.filter(e => e.date < date).sort((a, b) => a.date.localeCompare(b.date));
  const last = before.at(-1)?.outcome;
  if (last === 'done' || last === 'letgo') return null;
  const changed = task.zoneChangedAt ? localISO(Date.parse(task.zoneChangedAt)) : null;
  if (task.zoneNow === 'soon' || task.zoneNow === 'past') {
    if (changed && changed < date) return task.zoneNow;
    // Done tasks move to Past at the next rollover: done after that morning means it was on the list.
    if (task.zoneNow === 'past' && (task.status === 'done' || task.wasDone)) return 'today';
    return 'maybe';
  }
  if (task.zoneNow === 'gone' && task.events.some(e => e.outcome === 'soon_pull' && e.date >= date)) return 'soon';
  return 'today';
}

function screenFor(state, now) {
  const today = localISO(now);
  const tasks = state.manual.map(t => {
    const created = createdOf(t);
    return { id: t.id, text: t.text, sessions: Number(t.focusSessions) || 0,
      ageBucket: created ? ageBucket(Math.floor((now - created) / DAY)) : '', returnedFrom: t.returnedFrom || null, revived: !!t.revived };
  });
  const cards = (state.trelloCards || []).slice(0, 8).map(c => ({ id: c.id, text: c.text, due: c.due || null, checklist: c.checklist || null }));
  const carried = state.manual.length;
  const overdue = cards.filter(c => c.due && c.due.slice(0, 10) < today).length;
  const parts = [];
  if (carried) parts.push(`${carried} task${carried === 1 ? '' : 's'} still here from yesterday`);
  if (overdue) parts.push(`${overdue} overdue in Trello`); else if (cards.length) parts.push(`${cards.length} card${cards.length === 1 ? '' : 's'} in Trello today`);
  return { tasks, cards, plainLine: parts.join(' · ') };
}

// Keep dated morning context only. Today's undated preferences and unrelated
// conversation or journal text cannot establish what the app knew on an old date.
function memoryBefore(memory, date, dayStartCount) {
  const before = rows => (Array.isArray(rows) ? rows : []).filter(r => r?.date && r.date < date);
  return {
    patterns: { dayStartCount: dayStartCount ?? null, dayStartDate: date },
    preferences: { peakHour: null, dragKeywords: [] },
    spokenLines: before(memory.spokenLines).filter(r => r.surface === 'morning nudge'),
    taskOutcomes: before(memory.taskOutcomes),
    recentCompletedTasks: before(memory.recentCompletedTasks),
  };
}

export function morningFor(backup, universe, date, extra = {}) {
  const history = Array.isArray(backup.daily_history) ? backup.daily_history : [];
  const now = morningOf(date);
  const order = new Map((backup.manual_tasks || []).map((t, i) => [t.id, i]));
  const byZone = { today: [], soon: [], past: [], maybe: [] };
  let unknownText = 0;
  const strip = t => {
    const { events, zoneNow, created, ...task } = t;
    const active = Date.parse(t.lastActive) || Number(t.lastActive);
    const changed = Date.parse(t.zoneChangedAt);
    if (active > now) { delete task.lastActive; delete task.focusSessions; }
    if (changed > now) { delete task.zoneChangedAt; delete task.returnedFrom; delete task.revived; }
    return task;
  };
  for (const t of universe.values()) {
    const zone = zoneOn(t, date);
    if (!zone) continue;
    if (!t.text) { if (zone === 'today') unknownText++; continue; }
    if (zone === 'maybe') byZone.maybe.push(t);
    else byZone[zone].push({ ...strip(t), zone: zone === 'today' ? undefined : zone });
  }
  const row = history.find(r => r.date === date);
  const yesterday = history.find(r => r.date === localISO(now - DAY));
  const patterns = backup.memory?.patterns || {};
  const expected = row?.dayStartCount ?? (patterns.dayStartDate === date ? patterns.dayStartCount : undefined);
  // Fill the list up to that morning's recorded count with the tasks that moved away
  // soonest after it; the rest were in Soon. Without a count, a move within 3 days counts.
  const moved = t => t.zoneChangedAt ? Date.parse(t.zoneChangedAt) : Infinity;
  byZone.maybe.sort((a, b) => moved(a) - moved(b));
  const room = expected != null ? Math.max(0, expected - byZone.today.length - unknownText) : null;
  byZone.maybe.forEach((t, i) => {
    const onList = room != null ? i < room : moved(t) - now <= 3 * DAY;
    if (onList) byZone.today.push({ ...strip(t), zone: undefined, zoneChangedAt: undefined, returnedFrom: undefined });
    else if (t.zoneNow === 'soon') byZone.soon.push({ ...strip(t), zone: 'soon', zoneChangedAt: undefined });
  });
  byZone.today.sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9) || createdOf(a) - createdOf(b));
  const known = byZone.today.length;
  const close = expected != null && Math.abs(known + unknownText - expected) <= 1;
  const rebuild = unknownText === 0 && close ? 'good'
    : known > 0 && known >= unknownText * 2 ? 'partial' : 'line-only';
  const datedByMorning = map => Object.fromEntries(Object.entries(map || {}).filter(([, value]) => {
    const timestamp = typeof value === 'number' ? value : Date.parse(value);
    return Number.isFinite(timestamp) && timestamp <= now;
  }));
  const state = {
    manual: byZone.today, soon: byZone.soon, past: byZone.past, done: [], trelloCards: null,
    dailyHistory: history.filter(r => r.date < date),
    dayReview: yesterday ? { date: yesterday.date, done: yesterday.tasksDone || 0, focusMins: yesterday.focusMins || 0, habits: yesterday.habitsKept || 0 } : null,
    memory: memoryBefore(backup.memory || {}, date, expected),
    trelloFirstSeen: datedByMorning(backup.today_trello_firstseen),
    trelloLastActive: datedByMorning(backup.today_trello_lastactive),
  };
  return { schema: 1, date, now, rebuild, coverage: { known, unknownText, dayStartCount: expected ?? null }, state, screen: screenFor(state, now), ...extra };
}

// Fictional gap fillers: mornings the owner's own days do not cover.
export function syntheticMornings() {
  const date = '2026-12-21', now = morningOf(date), id = d => 'manual_' + (now - d * DAY);
  const base = { manual: [], soon: [], past: [], done: [], trelloCards: null, dailyHistory: [], dayReview: null,
    memory: { patterns: { dayStartCount: 0, dayStartDate: date }, spokenLines: [], taskOutcomes: [] }, trelloFirstSeen: {}, trelloLastActive: {} };
  const make = (sid, patch) => { const state = { ...base, ...patch }; return { schema: 1, id: 'synthetic-' + sid, source: 'synthetic', date, now, rebuild: 'exact', state, screen: screenFor(state, now), voted: null }; };
  return [
    make('empty-day', {}),
    make('all-overdue', { manual: [
      { id: id(9), text: 'Send the lease form by 14 Dec' }, { id: id(12), text: 'Renew the parking permit before 18 Dec' },
      { id: id(6), text: 'Return the library books by Friday 18 Dec' } ] }),
    make('no-history', { manual: [{ id: id(0.2), text: 'Sketch the balcony planter' }, { id: id(0.1), text: 'Water the herbs' }] }),
    make('trello-only', { trelloCards: [
      { id: 'card_a', text: 'Approve the print proof', due: new Date(now + 6 * 3600000).toISOString() },
      { id: 'card_b', text: 'Draft the spring newsletter', checklist: { done: 1, total: 4 } } ] }),
  ];
}

// Composed mornings: today's real lists under different shapes. No tagging; the
// shapes vary what a morning can say (thin list, old items, Soon returns, heavy carry).
export function composedMornings(backup, universe) {
  const saved = Date.parse(backup.saved_at);
  const latest = (backup.daily_history || []).at(-1)?.date;
  const anchor = new Date(Number.isFinite(saved) ? saved : latest ? morningOf(latest) : morningOf('2026-12-20'));
  const today = localISO(anchor.getTime());
  anchor.setDate(anchor.getDate() + 1);
  const tomorrow = localISO(anchor.getTime());
  const real = morningFor(backup, universe, tomorrow, { id: 'composed-tomorrow', source: 'composed', voted: null });
  const shape = (sid, pick) => {
    const state = { ...real.state, ...pick(real.state) };
    state.memory = { ...state.memory, patterns: { ...state.memory?.patterns, dayStartCount: state.manual.length, dayStartDate: real.date } };
    return { ...real, id: 'composed-' + sid, rebuild: 'constructed', state, screen: screenFor(state, real.now),
      coverage: { known: state.manual.length, unknownText: 0, dayStartCount: state.manual.length } };
  };
  const age = t => (real.now - (createdOf(t) || real.now)) / DAY;
  const variants = [
    shape('latest-list', s => ({ manual: s.manual })),
    shape('thin', s => ({ manual: s.manual.slice(0, 2) })),
    shape('old-only', s => ({ manual: s.manual.filter(t => age(t) >= 7) })),
    shape('fresh-only', s => ({ manual: s.manual.filter(t => age(t) < 3) })),
    shape('soon-returns', s => ({ manual: [...s.manual.slice(0, 3), ...s.soon.filter(t => Number(t.focusSessions) > 0 || t.returnedFrom).slice(0, 3)
      .map(t => ({ ...t, zone: undefined, returnedFrom: 'soon', zoneChangedAt: new Date(real.now - 15 * 3600000).toISOString() }))] })),
    shape('heavy-carry', s => ({ manual: [...s.manual, ...s.soon.slice(0, 6).map(t => ({ ...t, zone: undefined }))],
      memory: { ...s.memory, patterns: { ...s.memory.patterns, dayStartCount: s.manual.length + Math.min(6, s.soon.length) } } })),
    shape('no-history', s => ({ dailyHistory: [], dayReview: null, memory: { ...s.memory, spokenLines: [], taskOutcomes: [] } })),
  ];
  // Use real lists and preserved wording. Vary one list affordance at a time,
  // using the observed carry size to choose how many items the list can hold.
  const typical = (backup.daily_history || []).slice(-14).map(r => r.dayStartCount).filter(n => Number.isInteger(n) && n > 0).sort((a, b) => a - b);
  const width = Math.max(2, typical[Math.floor(typical.length / 2)] || 3);
  const current = real.state.manual;
  const stillOpen = [...current, ...real.state.soon];
  const knownPast = (backup.past_tasks || []).filter(t => t?.id && t.text && !t.habitTask && t.status !== 'done' && !t.wasDone);
  const putOnList = t => ({ ...t, zone: undefined, zoneChangedAt: undefined, returnedFrom: undefined, revived: false });
  for (const [label, items] of [['today', current], ['soon', real.state.soon], ['past', knownPast], ['mixed', stillOpen]]) {
    for (const size of new Set([1, 2, width, width + 2])) {
      if (items.length < size) continue;
      for (const [end, selection] of [['first', items.slice(0, size)], ['last', items.slice(-size)]]) {
        variants.push(shape(`${label}-${end}-${size}`, s => {
          const ids = new Set(selection.map(t => t.id));
          return { manual: selection.map(putOnList), soon: s.soon.filter(t => !ids.has(t.id)) };
        }));
      }
    }
  }
  const distinct = new Set();
  return variants.filter(m => {
    const key = JSON.stringify([m.state.manual.map(t => [t.id, t.returnedFrom]), m.state.dailyHistory.length]);
    if (!m.state.manual.length || distinct.has(key)) return false;
    distinct.add(key);
    return true;
  }).map(m => ({ ...m, composedFrom: today }));
}

// A captured morning (Phase 0a) is exact: the list, what went to the model and the
// line are as they were. Memory comes from the backup, cut at that date.
export function snapshotMorning(backup, entry) {
  const date = entry.date, now = Date.parse(entry.capturedAt) || morningOf(date);
  const strip = ({ ageDays, ...t }) => ({ ...t, habitTask: t.habitTask ? { day: date } : undefined });
  const days = entry.history?.days || [];
  const y = entry.history?.yesterday;
  const state = {
    manual: (entry.screen?.tasks || []).map(strip), soon: (entry.screen?.soon || []).map(t => ({ ...strip(t), zone: 'soon' })),
    past: [], done: [], trelloCards: (entry.screen?.cards || []).length ? entry.screen.cards : null,
    dailyHistory: (backup.daily_history || []).filter(r => r.date < date),
    dayReview: y ? { date: localISO(morningOf(date) - DAY), ...y } : null,
    memory: memoryBefore(backup.memory || {}, date, entry.load?.carried ?? days.find(r => r.date === date)?.dayStartCount ?? null),
    trelloFirstSeen: Object.fromEntries((entry.screen?.cards || []).filter(c => c.firstSeen).map(c => [c.id, c.firstSeen])),
    trelloLastActive: Object.fromEntries((entry.screen?.cards || []).filter(c => c.lastActive).map(c => [c.id, c.lastActive])),
  };
  const line = entry.line?.aiText || (entry.line?.ai ? entry.line.text : null);
  const omitted = entry.screen?.omitted;
  const missing = (omitted?.tasks || 0) + (omitted?.cards || 0);
  return { schema: 1, id: 'snapshot-' + date, source: 'snapshot', date, now, rebuild: missing ? 'partial' : 'exact',
    coverage: { known: state.manual.length, unknownText: missing },
    state, screen: { ...screenFor(state, now), plainLine: entry.screen?.plainLine || '' }, calls: entry.calls || [], load: entry.load || null,
    voted: line && entry.vote ? { text: line, kind: entry.line?.kind || null, reaction: entry.vote.reaction, reason: entry.vote.reason || null } : null };
}

// One file per device. A date seen on two devices keeps the capture with a vote, then the
// one with an AI line, then the latest.
export function mergeSnapshots(files) {
  const rank = e => (e.vote ? 2 : 0) + (e.line?.aiText || e.line?.ai ? 1 : 0);
  const byDate = new Map();
  for (const e of files.flatMap(f => Array.isArray(f?.entries) ? f.entries : [])) {
    if (!e?.date) continue;
    const kept = byDate.get(e.date);
    if (!kept || rank(e) > rank(kept) || (rank(e) === rank(kept) && (e.capturedAt || '') > (kept.capturedAt || ''))) byDate.set(e.date, e);
  }
  return { schema: 1, entries: [...byDate.values()] };
}
export function readSnapshots(path) {
  if (!existsSync(path)) return null;
  const files = statSync(path).isDirectory() ? readdirSync(path).filter(f => f.endsWith('.json')).map(f => join(path, f)) : [path];
  return mergeSnapshots(files.map(f => JSON.parse(readFileSync(f, 'utf8'))));
}

export function extract(backup, snapshots = null) {
  const universe = taskUniverse(backup);
  const captured = (snapshots?.entries || []).filter(e => /^\d{4}-\d{2}-\d{2}$/.test(e?.date) && e.screen).map(e => snapshotMorning(backup, e));
  const capturedDates = new Set(captured.map(m => m.date));
  const lines = (backup.memory?.spokenLines || []).filter(l => l?.surface === 'morning nudge' && /^\d{4}-\d{2}-\d{2}$/.test(l.date) && l.reaction && l.text && !capturedDates.has(l.date));
  const voted = lines.map(l => morningFor(backup, universe, l.date, { id: 'voted-' + l.date, source: 'voted',
    voted: { text: l.text, kind: l.kind || null, reaction: l.reaction, reason: l.reactionReason || null } }));
  const historical = [...captured, ...voted].filter(m => m.rebuild !== 'line-only');
  const fictional = syntheticMornings().filter(m => !historical.some(h => h.screen.plainLine === m.screen.plainLine && h.state.manual.length === m.state.manual.length));
  const realTarget = Math.min(36, 40 - fictional.length);
  const replay = [...historical].sort((a, b) => b.date.localeCompare(a.date)).slice(0, realTarget);
  const composed = composedMornings(backup, universe).slice(0, Math.max(0, realTarget - replay.length));
  return { mornings: [...captured, ...voted, ...composed, ...fictional], replay: [...replay, ...composed, ...fictional] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const backupPath = arg('backup') || DEFAULT_BACKUP;
  const root = fileURLToPath(new URL('../', import.meta.url));
  const outDir = privateDir(join(arg('out') || DEFAULT_BENCH, 'mornings'), root, true);
  const backup = JSON.parse(readFileSync(backupPath, 'utf8'));
  const snapshotPath = arg('snapshots');
  if (snapshotPath && !existsSync(snapshotPath)) throw new Error('No snapshots at the given path');
  const snapshots = readSnapshots(snapshotPath || join(dirname(backupPath), 'Morning Snapshots'));
  const { mornings, replay } = extract(backup, snapshots);
  for (const m of mornings) writePrivate(outDir, m.id + '.json', JSON.stringify(m, null, 1));
  writePrivate(outDir, 'manifest.json', JSON.stringify({ all: [...new Set(mornings.map(m => m.id))], replay: replay.map(m => m.id) }));
  const counts = Object.fromEntries(['snapshot', 'voted', 'composed', 'synthetic'].map(source => [source, replay.filter(m => m.source === source).length]));
  console.log(`${replay.length} replay mornings (${replay.length - counts.synthetic} based on real tasks): ${Object.entries(counts).map(([k, n]) => k + ' ' + n).join(' · ')}`);
  console.log(`${mornings.filter(m => m.voted).length} voted lines available for calibration`);
}
