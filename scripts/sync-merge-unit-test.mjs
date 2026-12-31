import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
context.window.window = context.window;
context.window.Today = {
  define(name, api) { context.apiName = name; context.api = api; },
};
vm.runInNewContext(readFileSync(new URL('../assets/sync-merge.js', import.meta.url), 'utf8'), context);

assert.equal(context.apiName, 'sync-merge');
const { keepYear, mergeDailyHistory, mergeMailMatches, mergeCompareVotes, mergeSuggestionOutcomes, mergeDreamIndex, mergeDreamDismissed } = context.api;

const days = mergeDailyHistory(
  [{ date: '2026-09-01', tasksDone: 2, tasksAdded: 99, focusMins: 10 }],
  [
    { date: '2026-09-01', tasksDone: 3, tasksAdded: 4, tasksAddedFixed: true, focusMins: 5 },
    { date: '2026-09-02', tasksDone: 1, tasksAdded: 2 },
  ],
  value => Math.min(Number(value) || 0, 20),
);
assert.equal(days.length, 2);
assert.deepEqual(JSON.parse(JSON.stringify(days[0])), {
  date: '2026-09-01', tasksDone: 3, tasksAdded: 4, focusMins: 10,
  habitsKept: 0, habitsTotal: 0, tasksAddedFixed: true,
});

{
  const now = Date.parse('2026-12-25T12:00:00Z'), row = (taskId, at, extra = {}) => ({ taskId, task: 'Fictional', date: at.slice(0, 10), at, ...extra });
  const merged = mergeMailMatches(
    [row('a', '2026-12-24T08:00:00Z', { rejected: true }), row('b', '2026-12-24T08:00:00Z', { used: true, opened: true }), row('old', '2025-12-20T08:00:00Z')],
    [row('a', '2026-12-24T09:00:00Z', { rejected: false }), row('b', '2026-12-24T10:00:00Z', { rejected: true }), row('cleared', '2026-12-23T08:00:00Z'), null, {}],
    '2026-12-23T12:00:00Z', now);
  assert.equal(merged.map(r => r.taskId).join(), 'a,b', 'email matches: one row per task; cleared, expired and malformed rows are dropped');
  assert.equal(mergeMailMatches([row('y', '2026-01-05T08:00:00Z')], [], '', now).length, 1, 'an email match is kept for a year');
  assert.equal(merged[0].rejected, false, 'an undo made later wins over the earlier rejection');
  assert.ok(merged[1].rejected && merged[1].used && merged[1].opened, 'having opened or used a match is never lost to a later change on another device');
}
{
  const now = Date.parse('2026-12-30T12:00:00Z'), vote = (date, voice, text, reaction, time, extra) => ({ date, voice, text, reaction, ...(time ? { at: date + 'T' + time + ':00.000Z' } : {}), ...extra });
  const phone = [vote('2026-12-22', 'butler', 'Old voice.', 'missed'), vote('2026-12-28', 'butler', 'One.', 'landed', '08:00'), vote('2026-12-28', 'wizard', 'Two.', 'missed', '09:00', { reason: 'voice_off' })];
  const mac = [vote('2026-12-28', 'butler', 'One.', 'missed', '10:00'), vote('2026-12-28', 'butler', 'Another.', 'landed', '10:05'), vote('2026-12-26', 'quiet-friend', 'No stamp.', 'landed'), null, {}];
  const read = rows => rows.map(r => [r.voice, r.text, r.reaction, r.reason || ''].join('|')).join();
  const merged = read(mergeCompareVotes(phone, mac, '', now));
  assert.equal(merged, 'quiet-friend|No stamp.|landed|,wizard|Two.|missed|voice_off,butler|One.|missed|,butler|Another.|landed|',
    'compare votes from both devices are kept, the later vote on a sentence wins, votes before 26 December are dropped');
  assert.equal(read(mergeCompareVotes(mac, phone, '', now)), merged, 'both devices end with the same votes');
  assert.equal(read(mergeCompareVotes(phone, mac, '2026-12-28T09:30:00.000Z', now)), 'butler|One.|missed|,butler|Another.|landed|', 'a memory clear removes earlier votes');
  assert.equal(mergeCompareVotes(phone, mac, '', Date.parse('2028-01-01')).length, 0, 'a compare vote is kept for a year');
}
const outcomes = mergeSuggestionOutcomes(
  [{ id: 'a', offeredAt: '2026-09-01', appliedAt: '2026-09-02', outcome: 'applied', resultTaskIds: ['one'] }],
  [
    { id: 'a', offeredAt: '2026-09-01', helpedAt: '2026-09-03', updatedAt: '2026-09-03', resultTaskIds: ['two'] },
    { id: 'b', offeredAt: '2026-09-04', ignoredAt: '2026-09-04', outcome: 'ignored' },
    { id: 'expired', offeredAt: '2025-09-01', outcome: 'ignored' },
  ],
  undefined, Date.parse('2026-12-25T12:00:00Z'),
);
assert.equal(outcomes.length, 2, 'a suggestion older than a year is dropped');
{
  const now = Date.parse('2026-12-25T12:00:00Z');
  const rows = [null, { id: 'undated' }, { date: '2025-12-24' }, { date: '2025-12-25' }, { date: '2026-06-01' }, { date: '2026-12-25' }];
  assert.equal(keepYear(rows, 10, now).map(r => r.date).join(), '2025-12-25,2026-06-01,2026-12-25', 'learning history is kept for a year');
  assert.equal(keepYear(rows, 2, now).map(r => r.date).join(), '2026-06-01,2026-12-25', 'the cap drops the oldest rows');
}
assert.equal(outcomes[0].id, 'b');
assert.equal(outcomes[1].outcome, 'helped');
assert.deepEqual([...outcomes[1].resultTaskIds].sort(), ['one', 'two']);

console.log('  ✓ daily history max/fixed-field merge is deterministic');
console.log('  ✓ suggestion outcome merge preserves monotonic evidence');
const dreams = mergeDreamIndex(
  [{ id: 'a', recordedAt: '2026-09-20T07:00:00Z', updatedAt: '2026-09-20T08:00:00Z', images: ['door'] },
   { id: 'old', recordedAt: '2026-09-01T07:00:00Z', updatedAt: '2026-09-01T07:00:00Z' }],
  [{ id: 'a', deleted: true, recordedAt: '2026-09-20T07:00:00Z', updatedAt: '2026-09-21T08:00:00Z' },
   { id: 'b', recordedAt: '2026-09-22T07:00:00Z', updatedAt: '2026-09-22T07:00:00Z', night: '2026-08-01' },
   { id: 'a', recordedAt: '2026-09-20T07:00:00Z', updatedAt: '2026-09-19T08:00:00Z', images: ['stale'] }],
  '2026-09-10T00:00:00Z',
);
assert.deepEqual(JSON.parse(JSON.stringify(dreams.map(r => r.id))), ['a', 'b']);
assert.equal(dreams[0].deleted, true, 'newer tombstone beats the older live copy');
assert.equal(dreams[1].night, '2026-08-01', 'clear compares recordedAt, not the dream night');
console.log('  ✓ dream index merges by id, latest wins, tombstones and clear watermark honoured');

assert.deepEqual(JSON.parse(JSON.stringify(mergeDreamDismissed(
  { stai: '2026-10-05T00:00:00Z', old1: '2026-09-01T00:00:00Z' },
  { stai: '2026-10-07T00:00:00Z', gran: '2026-10-06T00:00:00Z', bad: 3 },
  '2026-09-10T00:00:00Z'))), { stai: '2026-10-07T00:00:00Z', gran: '2026-10-06T00:00:00Z' });
console.log('  ✓ dismissed dream images merge per key, later wins, cleared and malformed entries dropped');

const {poolReadingKey,poolWordingEvent,mergePoolWording}=context.api;
const at='2026-10-20T10:00:00.000Z',later='2026-10-20T10:01:00.000Z',now=Date.parse('2026-10-25T12:00:00.000Z');
const reading={surface:'Sunday reflection',date:'2026-10-20',kind:'week-shape',policy:'earned-v5',text:'You finished more than you let go or brought back from Soon.'};
const wording={policy:1,sourceId:'a'.repeat(64),sourceTag:context.api.poolReadingTag(reading),writer:'pool-sunday-v1',concern:'unclear',at};
const voted={...reading,reaction:'landed',reactedAt:later,wording};
const revised={...reading,wording:{...wording,concern:'formal',at:later}};
const cleared={...reading,wording:{...wording,concern:null,at:later}};
for(const pair of [[voted,revised],[revised,voted]])assert.equal(mergePoolWording(reading,...pair,'',now).concern,'formal');
for(const pair of [[cleared,revised],[revised,cleared]])assert.equal(mergePoolWording(reading,...pair,'',now).concern,null);
assert.equal(mergePoolWording(reading,voted,reading,'',now).concern,'unclear','an older client missing optional metadata is neutral');
const withdrawal=mergePoolWording({...reading,text:'Replacement reading'},voted,revised,'',now);
assert.equal(withdrawal.concern,null);
assert.equal(mergePoolWording(reading,{...reading,wording:withdrawal},revised,'',now).concern,null,'source withdrawal survives a stale original-wording backup');
assert.equal(poolWordingEvent(voted,later,now),null,'exact-time clear also applies to same-day source rows');
for(const extra of [{policy:2},{writer:'ordinary-v1'},{concern:'infer a problem'},{sourceId:['a'.repeat(64)]},{at:'2026-10-25T20:00:00.000Z'}])assert.equal(poolWordingEvent({...voted,wording:{...wording,...extra}},'',now),null);
for(const extra of [{surface:'focus question'},{surface:'morning nudge',kind:null},{kind:'focus-completion'},{date:'2026-02-30'},{text:'x'.repeat(201)}])assert.equal(poolReadingKey({...reading,...extra}),null);
assert.equal(poolWordingEvent({...voted,date:'2026-09-20'},'',now),null,'natural expiry strips metadata even when legacy prose is retained');
const ahead={...reading,date:'2026-10-26'};ahead.wording={...wording,sourceTag:context.api.poolReadingTag(ahead)};
assert.equal(poolWordingEvent(ahead,'',now).concern,'unclear','nearby future source dates survive sync; the writer separately withholds them');
const normalized=poolWordingEvent({...voted,wording:{...wording,privateText:'do not retain'}},'',now);
assert.equal(normalized.privateText,undefined);
assert.ok(Buffer.byteLength(JSON.stringify({wording:normalized}),'utf8')<=256);
assert.ok(120*256+64<=32768,'all existing rows plus the watermark fit the approved aggregate delta');
console.log('  ✓ pool wording merges independently, null-clear wins ties, source/expiry/clear fences hold and added metadata is bounded');

console.log('✓ SYNC MERGE UNIT TEST PASSED');

{
  const {mergeObservationChoice,normalizeObservationChoices}=context.api;
  const legacy={surface:'morning nudge',date:'2026-11-23',text:'A scheduled pickup follows the cutoff.'};
  const tag={key:'a'.repeat(64),reading:'b'.repeat(64)};
  const tagged={...legacy,observationChoice:tag,reactedAt:'2026-11-23T09:00:00.000Z',reaction:'missed'};
  const cleared={...legacy,reactedAt:'2026-11-23T10:00:00.000Z'};
  const json=value=>JSON.parse(JSON.stringify(value));
  assert.deepEqual(json(mergeObservationChoice(cleared,tagged,cleared)),tag);
  assert.deepEqual(json(mergeObservationChoice(cleared,cleared,tagged)),tag);
  assert.equal(mergeObservationChoice({...legacy,text:'Different reading'},tagged),null);
  const conflict={...tagged,observationChoice:{...tag,key:'c'.repeat(64)}};
  const unknown=mergeObservationChoice(tagged,conflict,tagged);
  assert.deepEqual(json(unknown),{key:null});
  assert.deepEqual(json(mergeObservationChoice(tagged,{...tagged,observationChoice:unknown},tagged)),{key:null});
  const memory={spokenLines:[{...tagged}],clearedAt:'2026-11-23T11:00:00.000Z'};
  normalizeObservationChoices(memory);
  assert.equal(memory.spokenLines[0].observationChoice,undefined);
}
{
  // Renamed tasks: the newest name reaches every copy; copies without a rename keep theirs.
  const { keepNewestNames } = context.api, json = value => JSON.parse(JSON.stringify(value));
  const stale = { id:'t1', text:'Old', url:'https://example.com' }, named = { id:'t1', text:'New', textAt:'2026-12-29T08:00:02.000Z' };
  const older = { id:'t1', text:'Middle', textAt:'2026-12-29T08:00:01.000Z' }, other = { id:'t2', text:'Other', url:'https://example.com' };
  assert.equal(keepNewestNames([stale, named, older, other]), true);
  for (const copy of [stale, named, older]) assert.deepEqual(json(copy), { id:'t1', text:'New', textAt:'2026-12-29T08:00:02.000Z' });
  assert.deepEqual(json(other), { id:'t2', text:'Other', url:'https://example.com' });
  assert.equal(keepNewestNames([stale, named, older, other]), false);
  // A note and a name travel on their own; a removed note stays removed.
  const mine = { id:'t3', text:'New name', textAt:'2026-12-31T08:00:01.000Z' }, theirs = { id:'t3', text:'Old name', note:'Asked', noteAt:'2026-12-31T08:00:02.000Z' };
  assert.equal(keepNewestNames([mine, theirs]), true);
  for (const copy of [mine, theirs]) assert.deepEqual({ text:copy.text, note:copy.note }, { text:'New name', note:'Asked' });
  const gone = { id:'t3', text:'New name', textAt:mine.textAt, noteAt:'2026-12-31T08:00:03.000Z' };
  keepNewestNames([mine, theirs, gone]);
  for (const copy of [mine, theirs, gone]) assert.equal('note' in copy, false);
}
