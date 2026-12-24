// What the morning line may be about: fictional records in, subjects out.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { offer, instruction } = createRequire(import.meta.url)('../assets/morning-subjects.js');
const ok = message => console.log('  ✓ ' + message);
const DAY = 86400000, today = '2026-03-20', at = iso => Date.parse(iso + 'T12:00:00Z');
const shift = (iso, n) => new Date(at(iso) + n * DAY).toISOString().slice(0, 10);
const manual = daysAgo => 'manual_' + (at(today) - daysAgo * DAY);
const created = id => Number(/^manual_(\d+)/.exec(id)?.[1]) || null, keyOf = text => 'k:' + text;
const history = (last = {}) => Array.from({ length: 14 }, (_, i) => ({ date: shift(today, i - 14), tasksDone: 3, tasksAdded: 3, dayStartCount: 10, focusMins: 30, ...(i === 13 ? last : {}) }));
const base = { today, tasks: [], spoken: [], created, keyOf };
const said = (daysAgo, subject, extra = {}) => ({ surface: 'morning nudge', date: shift(today, -daysAgo), text: 'x', ...(subject ? { subject } : {}), ...extra });
const texts = input => offer({ ...base, ...input }).map(s => s.text);

assert.deepEqual(offer(base), []);
assert.deepEqual(texts({ history: history() }), [], 'a usual day is not news');
assert.match(texts({ history: history({ tasksDone: 9 }) })[0], /^Yesterday 9 tasks were finished\. A usual day in the two weeks before was 3\.$/);
assert.match(texts({ history: history(), startCount: 6 })[0], /starts with 6 open tasks\. A usual morning has 10/);
assert.deepEqual(texts({ history: history(), startCount: null }), []);
assert.deepEqual(texts({ history: history({ tasksDone: 9 }).slice(-4) }), [], 'too little history to call anything usual');
ok('the day is news only against enough of its own history');

const names = { a: 'Fix the gate https://example.test/x', b: 'Paint the fence', c: 'Sell the piano' };
const outcomes = [
  { id: manual(40), key: 'a', date: shift(today, -1), outcome: 'done', focusSessions: 4 },
  { id: 'txt_1', key: 'a', date: shift(today, -9), outcome: 'soon_pull' },
  { id: 'txt_2', key: 'b', date: shift(today, -6), outcome: 'soon_pull' }, { id: 'txt_2', key: 'b', date: shift(today, -1), outcome: 'soon_pull' },
  { id: 'habit_1', key: 'c', date: shift(today, -1), outcome: 'done', focusSessions: 5 },
  { id: manual(40), key: 'unknown', date: shift(today, -1), outcome: 'done', focusSessions: 5 },
];
assert.deepEqual(texts({ names, outcomes }), [
  'Yesterday "Fix the gate" was finished, 39 days after it was added, after 4 focus sessions, after coming back from Soon.',
  'Yesterday "Paint the fence" was brought back from Soon for the 2nd time.']);
ok('finished and returned tasks carry their story, without links; habits and nameless rows stay out');

const completed = ['Post the parcel', 'Buy stamps', 'Water the herbs'].map(text => ({ text, date: shift(today, -1) }));
assert.match(texts({ completed })[0], /^Finished yesterday and no longer on screen: "Post the parcel", "Buy stamps", "Water the herbs"/);
assert.doesNotMatch(texts({ completed, tasks: [{ id: manual(1), text: 'Water the herbs' }] })[0], /herbs/, 'a task that is open again is not called finished');
assert.deepEqual(texts({ completed: completed.map(r => ({ ...r, date: shift(today, -2) })) }), [], 'only yesterday');
ok('yesterday\'s finished tasks are named as finished, and never when open again');

const habits = [{ id: 'h1', name: 'Stretch' }, { id: 'h2', name: 'Read' }, { id: 'h3', name: 'Old', archived: true }];
const completions = { h1: [shift(today, -1), shift(today, -6)], h2: Array.from({ length: 7 }, (_, i) => shift(today, -1 - i)), h3: [shift(today, -1), shift(today, -9)] };
assert.deepEqual(texts({ habits, completions }), ['The habit "Stretch" was done again yesterday, after 4 days without it.', 'The habit "Read" has now been kept 7 days in a row.']);
assert.deepEqual(texts({ habits: [habits[0]], completions: { h1: [shift(today, -1)] } }), [], 'a first check is not a return');
ok('habits: a return after a gap and round runs');

const tasks = [{ id: manual(30), text: 'Frame the print' }, { id: manual(12), text: 'Sort the shed' }, { id: manual(2), text: 'Buy soap' }];
assert.deepEqual(texts({ tasks }), ['"Frame the print" was added 30 days ago.']);
assert.deepEqual(texts({ tasks, spoken: [said(6, { family: 'waiting', key: 'k:Frame the print' })] }), ['"Sort the shed" was added 12 days ago.']);
assert.deepEqual(texts({ tasks, spoken: [said(3, { family: 'waiting', key: 'k:Frame the print' })] }), [], 'waiting is occasional');
assert.ok(!texts({ tasks, completed }).some(t => /days ago/.test(t)), 'any other news comes before waiting');
ok('a waiting task is the occasional subject, and not the same one within two weeks');

const both = { habits, completions, completed };
assert.ok(!offer({ ...base, ...both, spoken: [said(1, { family: 'habit', key: 'h2' })] }).some(s => s.family === 'habit'), 'not the same sort of news two mornings running');
assert.ok(!offer({ ...base, ...both, spoken: [said(1, null, { kind: 'habit-return' })] }).some(s => s.family === 'habit'), 'older pattern lines count too');
assert.deepEqual(texts({ habits, completions, spoken: [said(10, { family: 'habit', key: 'h1' })] }), ['The habit "Read" has now been kept 7 days in a row.']);
assert.equal(offer({ ...base, ...both, spoken: [said(0, { family: 'habit', key: 'h1' })] }).filter(s => s.family === 'habit').length, 2, 'today\'s own line is not an earlier one');
ok('subjects told lately stay away');

const dated = offer({ ...base, ...both, deadlines: ['“Permit” is due today.'] });
assert.deepEqual([dated[0].id, dated[0].family, dated[0].text], ['F1', 'date', '“Permit” is due today.']);
assert.match(instruction(dated), /The due ones come first/);
assert.doesNotMatch(instruction(offer({ ...base, ...both })), /due ones/);
assert.match(instruction([]), /never speak of it as still open/);
ok('what is due comes first');
console.log('✓ MORNING SUBJECTS UNIT TEST PASSED');
