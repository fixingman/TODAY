// DreamBank unit test — pure helpers (night resolution, grounding, file format) and the
// queue's loss, upload, tombstone, prune, and backoff rules, with fake I/O.
// Run: node scripts/dreambank-unit-test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const SRC = readFileSync(new URL('../assets/dreambank.js', import.meta.url), 'utf8');
const ok = msg => console.log('  ✓ ' + msg);

function boot({ seed, aiConfigured = true } = {}) {
  const store = new Map();
  if (seed) store.set('today-dream-queue', JSON.stringify(seed));
  const defined = {};
  const calls = { ai: [], upload: [], move: [], del: [], autosave: 0 };
  const io = { ai: [], upload: [], del: [] }; // queued responses (or gates) per call type
  const remote = new Map(); let remoteVersion = 0;
  async function write(path, text, baseRev) {
    calls.upload.push({ path, text });
    const next = io.upload.shift();
    if (next && !next.ok && !next.lost) return next;
    const existing = remote.get(path);
    if ((!baseRev && existing) || (baseRev && (!existing || existing.rev !== baseRev))) return { ok:false, conflict:true };
    const rev = 'r' + (++remoteVersion);
    remote.set(path, {text, rev});
    return next?.lost ? {ok:false} : {ok:true, rev};
  }
  const window = {
    crypto: webcrypto, TextEncoder,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    navigator: { onLine: true },
    setTimeout: () => 0, // flushes are driven explicitly below
    clearTimeout: () => {},
    _askAgainWhenBusy: ask => ask(), // util.js; its waits are covered by meeting-test
    fetch: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      calls.ai.push(body);
      const next = io.ai.shift() || { content: '' };
      if (next.gate) await next.gate;
      if (next.throw) throw new Error(next.throw);
      return { ok: true, json: async () => next.body || next };
    },
    appMemory: {},
    _saveMemory: () => {},
    _setLastLocalChange: () => {},
    dropboxAutoSave: () => { calls.autosave++; },
    safeJSON: (k, fb) => { try { return JSON.parse(store.get(k)) ?? fb; } catch { return fb; } },
    esc: s => String(s),
    Today: {
      define: (name, api) => { defined[name] = api; },
      use: name => {
        if (name === 'connections') return { _aiGetProvider: () => 'claude', _aiGetKey: () => 'k', _aiIsConfigured: () => aiConfigured };
        if (name === 'dropbox-files') return {
          dreamsDir: '/Dreams-test',
          upload: async (path, text) => { calls.upload.push({ path, text }); return io.upload.shift() || { ok: true, notFound: false }; },
          create: (path, text) => write(path, text, ''),
          update: (path, text, rev) => write(path, text, rev),
          download: async path => remote.has(path) ? {ok:true, ...remote.get(path)} : {ok:false, notFound:true},
          move: async (from, to) => { calls.move.push({ from, to }); if (!remote.has(from)) return {ok:false, notFound:true}; remote.set(to, remote.get(from)); remote.delete(from); return { ok: true, notFound: false }; },
          remove: async path => { calls.del.push(path); return io.del.shift() || { ok: true, notFound: false }; },
        };
        if (!defined[name]) throw new Error('not available: ' + name);
        return defined[name];
      },
      ui: { register: () => {} },
    },
  };
  window.window = window;
  window.localStorage.setItem('dropbox_token', 'dbx');
  vm.runInNewContext(SRC, window);
  defined['dream-core'].start();
  return { window, defined, calls, io, remote, store, queue: () => JSON.parse(store.get('today-dream-queue') || '[]') };
}
const tick = () => new Promise(r => setImmediate(r));
const settleAll = async () => { for (let i = 0; i < 8; i++) await tick(); };

// ── Pure core ─────────────────────────────────────────────────────────────────
{
  const { defined } = boot();
  const { dayLabel, groundImages: g, fileName, toMarkdown, fromMarkdown } = defined['dream-core'];
  assert.equal(defined['dream-core'].EXTRACT_SYSTEM, readFileSync(new URL('./dream-prompts/source-phrases-2026-12.txt', import.meta.url), 'utf8').trim(), 'the locally selected extraction prompt matches the evaluated candidate');
  const wed7 = new Date(2026, 8, 30, 7, 0);   // Wed 30 Sep 2026, 07:00
  assert.equal(dayLabel('2026-09-30', wed7), 'today');
  assert.equal(dayLabel('2026-09-29', wed7), 'yesterday');
  assert.equal(dayLabel('2026-09-26', wed7), 'Saturday');
  assert.equal(dayLabel('2026-09-01', wed7), 'Sep 1');
  assert.equal(dayLabel(null, wed7), 'undated');
  assert.ok(!('resolveNight' in defined['dream-core']) && !('NIGHT_HINT' in defined['dream-core']),
    'no night is guessed: a dream is dated by the day it was told');
  ok('dayLabel reads the day a dream was told; no night resolution');

  const told = "I was in my grandmother's kitchen and the floor was water. I felt calm.";
  assert.deepEqual([...g(["grandmother's kitchen", 'floor was water', 'kitchen full of Martian soldiers'], told, 'en')],
    ["grandmother's kitchen", 'floor was water']);
  const tr = 'Rüyamda büyükannemin mutfağındaydım. Masada eski bir kitabı ve bahçede bir ağacı gördüm. İstanbul uzaktaydı.';
  assert.deepEqual([...g(['büyükannemin mutfağı', 'eski kitap', 'ağaç', 'İstanbul', 'mor ejderha'], tr, 'tr')],
    ['büyükannemin mutfağı', 'eski kitap', 'ağaç', 'İstanbul']);
  assert.deepEqual([...g(['sea', 'sky'], 'I swam in the sea.', 'en')], ['sea'], 'short images ground as a phrase');
  assert.deepEqual([...g(['golden door'], 'A goldfish swam near the door.', 'en')], [], 'unrelated five-letter stems do not match');
  assert.deepEqual([...g(['red house'], 'A house was near the sea.', 'en')], [], 'short colour qualifier is checked');
  assert.deepEqual([...g(['sea'], 'The season ended.', 'en')], [], 'short words do not match substrings');
  assert.deepEqual([...g(['red chair'], 'A red scarf lay beside a blue chair.', 'en')], [], 'colour must qualify the same object');
  assert.deepEqual([...g(['red door'], 'A red door opened.', 'en')], ['red door']);
  assert.deepEqual([...g(['red door'], 'Two red doors opened.', 'en')], ['red door']);
  assert.deepEqual([...g(['red door'], 'The wall was red. Door opened.', 'en')], [], 'punctuation must not join separate phrases');
  assert.deepEqual([...g(['mavi kapı'], 'Mavi sandalye ve kırmızı kapı gördüm.', 'tr')], []);
  assert.deepEqual([...g(['mavi kapı'], 'Mavi bir kapıyı gördüm.', 'tr')], ['mavi kapı'], 'Turkish article and inflection remain supported');
  assert.deepEqual([...g(['water'], 'There was no water anywhere.', 'en')], ['no water'], 'explicit absence stays visible');
  assert.deepEqual([...g(['water'], 'There was no water, then water appeared.', 'en')], ['water'], 'mixed mentions must not be collapsed into an absence');
  assert.deepEqual([...g(['water'], 'I said no, water was everywhere.', 'en')], ['water'], 'punctuation must not create an absence');
  assert.deepEqual([...g(['no water'], 'Water filled the room.', 'en')], [], 'an absence cannot be inferred from a present object');
  assert.deepEqual([...g(['no water'], 'There was no water in the room.', 'en')], ['no water'], 'a directly stated absence remains available');
  assert.deepEqual([...g(['no water'], 'I said no, water was everywhere.', 'en')], [], 'punctuation does not become an absence');
  assert.deepEqual([...g(['göl'], 'Gölün yanında yürüdüm.', 'tr')], ['göl'], 'a short Turkish noun retains a known inflection');
  assert.deepEqual([...g(['göl'], 'Gölge kapıyı kapladı.', 'tr')], [], 'a short Turkish noun is not an unrelated longer word');
  assert.equal(g(['a', 'b', 'c', 'd', 'e', 'f'].map(x => 'water'), 'water water', 'en').length, 5, 'capped at five');
  ok('grounding: every substantive word must match; Turkish softening and İ/I; invented modifiers dropped');
  const role = defined['dream-core'].groundRole;
  assert.equal(role('I waited at the bus stop', 'My friend opened a door while I waited at the bus stop.', 'en'), 'I waited at the bus stop');
  assert.equal(role('I opened the door', 'My friend opened the door while I waited.', 'en'), '', 'an invented action is not source grounded');
  assert.equal(role('opened the door', 'My friend opened the door while I waited.', 'en'), '', 'another actor cannot become the dreamer through a subjectless excerpt');
  assert.equal(role('I waited', 'A figure waited.', 'en'), '');
  assert.equal(role('I ran', 'I ran' + 'x'.repeat(90), 'en'), '', 'a word prefix is not an excerpt');
  assert.equal(role('I ' + 'x'.repeat(90), 'I ' + 'x'.repeat(90), 'en'), '', 'long roles are withheld rather than clipped into misleading fragments');
  assert.equal(role('ben masanın yanında bekledim', 'Annem kapıyı açtı, ben masanın yanında bekledim.', 'tr'), 'ben masanın yanında bekledim');
  assert.equal(role('O bana sarı bir kutu verdi', 'O bana sarı bir kutu verdi. Kim olduğunu bilmiyordum.', 'tr'), '', 'another person giving an object is not the dreamer’s role');
  assert.equal(role('Annem kapıyı kapattı', 'Annem kapıyı kapattı, ben bahçede bekledim.', 'tr'), '', 'another person’s action is not the dreamer’s role');
  assert.equal(role('kim olduğunu bilmiyordum', 'O bana sarı bir kutu verdi. Kim olduğunu bilmiyordum.', 'tr'), '', 'implicit Turkish subjects are conservatively withheld');
  assert.equal(role('bir köpek sesi duydum ama onu göremedim', 'Sonra bir köpek sesi duydum ama onu göremedim.', 'tr'), '', 'a valid implicit subject is an acknowledged omission');
  assert.equal(role('güzel hayatım', 'Güzel hayatım bir resimdi.', 'tr'), '', 'a possessive noun ending is not proof of an action');

  const people = defined['dream-core'].groundPeople;
  assert.deepEqual([...people(['I', 'my friend'], 'My friend opened a window while I stayed by the stairs.', 'en')], ['my friend'], 'the dreamer is not a separate person');
  assert.deepEqual([...people(['ben', 'annem'], 'Annem kapıyı açtı, ben masanın yanında bekledim.', 'tr')], ['annem'], 'Turkish self-pronoun is not another person');
  assert.deepEqual([...people(['I could not tell who they were'], 'They offered me a book, but I could not tell who they were.', 'en')], [], 'a self-referential sentence is not a person label');
  assert.deepEqual([...people([], 'She opened the door.', 'en')], ['she']);
  assert.deepEqual([...people(['a girl'], 'She opened the door.', 'en')], ['she']);
  assert.deepEqual([...people(['my mother', 'a girl'], 'My mother opened the door.', 'en')], ['my mother']);
  assert.deepEqual([...people([], 'O kapıyı açtı.', 'tr')], []);
  assert.deepEqual([...people(['my grandmother, heard laughing from another room'], 'I heard my grandmother laughing from another room.', 'en')], ['my grandmother']);
  assert.deepEqual([...people(['he, who waved from the platform'], 'He waved from the platform.', 'en')], ['he']);
  assert.deepEqual([...people(['o, yanıma geldi; yüzünü göremedim'], 'O yanıma geldi ama yüzünü göremedim.', 'tr')], []);
  assert.deepEqual([...people(['o'], 'O yanıma geldi ama yüzünü göremedim.', 'tr')], ['o']);
  assert.deepEqual([...people(['O', 'kim olduğunu göremedim'], 'O bana bir mektup verdi, ama kim olduğunu göremedim.', 'tr')], ['O'], 'a statement about unknown identity is not another person');
  assert.deepEqual([...people(['O', 'Kim olduğunu bilmiyordum'], 'O bana sarı bir kutu verdi. Kim olduğunu bilmiyordum.', 'tr')], ['O'], 'not knowing an identity is not another person');
  assert.deepEqual([...people(['kim'], 'Kim kapıyı açtı.', 'en')], ['kim'], 'an English name must remain available');
  assert.deepEqual([...people(['o, kırmızıydı'], 'O araba kırmızıydı.', 'tr')], [], 'a Turkish demonstrative must not be introduced as a person');
  assert.deepEqual([...people(['sokakta hiç kimse yoktu'], 'Sokakta hiç kimse yoktu.', 'tr')], []);
  assert.deepEqual([...people(['my sister, looking away'], 'My brother looked away.', 'en')], []);
  assert.deepEqual([...people(['my sister (absent)'], 'I was alone; my sister was not there. Her coat hung on a chair.', 'en')], ['my sister'], 'preserve the named mention rather than falling back to her');
  assert.deepEqual([...people(['my sister (absent)'], 'My brother was not there.', 'en')], [], 'parenthetical qualifiers cannot invent a relationship');
  assert.deepEqual([...people(['my mother, waving'], 'My mother-in-law was waving.', 'en')], [], 'a qualified relationship must not be shortened to a different person');
  assert.deepEqual([...people(['my mother, waving'], 'My mother in law was waving.', 'en')], []);
  assert.deepEqual([...people(['my mother'], 'My mother-in-law waved.', 'en')], []);
  assert.deepEqual([...people(['my father, waving'], 'My father figure waved.', 'en')], []);
  assert.deepEqual([...people(['he, waving'], 'The hero waved.', 'en')], []);
  assert.deepEqual([...people(['my uncle, who wasn’t present'], 'My uncle, who wasn’t present, had left a note.', 'en')], ['my uncle, who wasn’t present']);
  assert.deepEqual([...people(['no one'], 'No one was there.', 'en')], []);
  assert.deepEqual([...people(['a dog'], 'A dog followed me.', 'en')], ['a dog'], 'a grounded animal remains available as a mention');
  assert.deepEqual([...people(['kimse yoktu'], 'Kimse yoktu.', 'tr')], []);
  assert.deepEqual([...people(['my teacher, walking beside me'], 'My teacher walked beside me.', 'en')], ['my teacher']);
  assert.deepEqual([...people(['my cousin, opening a book'], 'My cousin opened a book.', 'en')], ['my cousin']);
  assert.deepEqual([...people(['nobody was there'], 'Nobody was there.', 'en')], []);
  assert.deepEqual([...people(['no one was in the room'], 'No one was in the room.', 'en')], []);
  assert.deepEqual([...people(['hiç kimse gelmedi'], 'Hiç kimse gelmedi.', 'tr')], []);
  assert.deepEqual([...people(['nobody but my sister'], 'Nobody but my sister was there.', 'en')], ['nobody but my sister']);
  ok('people stay grounded; a pronoun does not become an invented age or identity');

  const e = { id: 'dream_x', night: '2026-09-29', recordedAt: '2026-09-30T05:00:00.000Z',
    lang: 'tr', images: ['a "quoted" door'], people: [], role: 'waits', retelling: 'Told.', reading: '' };
  assert.equal(fileName(e), '2026-09-29_dream_x.md');
  assert.equal(fileName({ ...e, night: null }), 'undated_dream_x.md');
  const md = toMarkdown(e);
  assert.match(md, /^---\nid: "dream_x"\nnight: "2026-09-29"\nrecorded_at: /);
  assert.match(md, /images: \["a \\"quoted\\" door"\]/);
  assert.match(md, /## Retelling\n\nTold\.\n\n## Reading\n\n\n$/, 'no thought section on new dreams');
  assert.match(toMarkdown({ ...e, thought: 'mine' }), /## Reading\n\n\n\n## My thought\n\nmine\n$/, 'a pre-v2.93.8 thought stays in its file');
  assert.match(toMarkdown({ ...e, night: null }), /\nnight: null\n/);
  assert.deepEqual(JSON.parse(JSON.stringify(fromMarkdown(toMarkdown({ ...e, reading: 'A reading.', thought: 'an older note' }), e.id))),
    { retelling: 'Told.', reading: 'A reading.', thought: 'an older note' });
  assert.deepEqual(JSON.parse(JSON.stringify(fromMarkdown(toMarkdown(e).replace(/\n/g, '\r\n'), e.id))),
    { retelling: 'Told.', reading: '', thought: '' }, 'CRLF and a missing reading remain readable');
  assert.equal(fromMarkdown(toMarkdown(e), 'dream_other'), null, 'a different dream id cannot be displayed');
  assert.equal(fromMarkdown('## Retelling\n\nTold.', e.id), null, 'an incomplete file cannot be displayed');
  const { withReading } = defined['dream-core'];
  assert.ok(withReading(md, e.id, 'A reading.', 'Told.'), 'matching retelling can receive its reading');
  assert.equal(withReading(md, e.id, 'A reading.', 'An older retelling.'), null,
    'a reading for an outdated retelling must not be added to the downloaded file');
  const { withRetelling } = defined['dream-core'];
  const original = toMarkdown({ ...e, images: ['door'], people: ['mother'], role: 'waits', reading: 'Old reading.', thought: 'An older note.' })
    .replace('recorded_at:', 'other_field: "keep"\nrecorded_at:');
  const corrected = withRetelling(original, e.id, 'A window.', 'Told.');
  assert.ok(corrected.includes('other_field: "keep"'));
  assert.match(corrected, /images: \[\]\npeople: \[\]\nrole: ""/);
  assert.deepEqual(JSON.parse(JSON.stringify(fromMarkdown(corrected, e.id))),
    { retelling: 'A window.', reading: '', thought: 'An older note.' });
  assert.equal(withRetelling(original, e.id, 'A window.', 'Older text.'), null, 'stale source cannot be corrected');
  assert.equal(withRetelling(original, 'dream_other', 'A window.', 'Told.'), null);
  assert.equal(withRetelling(original, e.id, '  ', 'Told.'), null);
  assert.equal(withRetelling(original, e.id, 'Told.', 'Told.'), null);
  assert.equal(withRetelling(original, e.id, 'A window.\n## Reading\nInjected.', 'Told.'), null, 'format headings cannot be injected into the retelling');
  assert.equal(withRetelling(original.replace('images:', 'unrecognized:'), e.id, 'A window.', 'Told.'), null, 'unknown metadata format is not rewritten');
  assert.equal(withRetelling(original.replace('Old reading.', 'Old reading.\n\n## Extra notes\n\nPrivate note.'), e.id, 'A window.', 'Told.'), null,
    'an unknown section is not discarded as though it were part of the old reading');
  ok('file name and Markdown format (empty sections kept, quotes escaped, undated, legacy thought kept)');

  // M2 — images that come back across dreams, computed on the device.
  const { recurringImages: rec } = defined['dream-core'];
  const rows = [
    { id: 'a', night: '2026-10-01', recordedAt: '2026-10-01T07:00:00Z', images: ['endless stairs', 'the old house'], people: ['my grandmother'] },
    { id: 'b', night: '2026-10-04', recordedAt: '2026-10-04T07:00:00Z', images: ['a staircase to the attic', 'water on the floor'], people: ['grandmother'] },
    { id: 'c', night: '2026-10-09', recordedAt: '2026-10-09T07:00:00Z', images: ['the stairs again', 'a red door'], people: [] },
    { id: 'd', deleted: true, recordedAt: '2026-10-09T08:00:00Z' },
    { id: 'e', night: '2026-10-10', recordedAt: '2026-10-10T07:00:00Z', lang: 'tr', images: ['eski kitap'], people: [] },
    { id: 'f', night: '2026-10-11', recordedAt: '2026-10-11T07:00:00Z', lang: 'tr', images: ['kitabı okuyorum'], people: [] },
  ];
  const items = JSON.parse(JSON.stringify(rec(rows)));
  assert.deepEqual(items.map(i => [i.label, i.count]), [['stairs', 3], ['kitap', 2], ['grandmother', 2]]);
  const absence = JSON.parse(JSON.stringify(rec([
    {id:'n1', recordedAt:'2026-01-01', images:['no water']},
    {id:'n2', recordedAt:'2026-01-02', images:['no water']},
    {id:'p1', recordedAt:'2026-01-03', images:['water']},
  ])));
  assert.deepEqual(absence.map(i => [i.label, i.count]), [['no water', 2]],
    'repeated absence is not combined with an image present in another dream');
  const mixed = JSON.parse(JSON.stringify(rec([
    {id:'n1', recordedAt:'2026-01-01', images:['no water']},
    {id:'n2', recordedAt:'2026-01-02', images:['no water']},
    {id:'p1', recordedAt:'2026-01-03', images:['water']},
    {id:'p2', recordedAt:'2026-01-04', images:['water']},
  ])));
  assert.deepEqual(mixed.map(i => [i.label, i.count]), [['water', 2], ['no water', 2]],
    'present and absent images can each recur without inflating one another');
  const longAbsence = JSON.parse(JSON.stringify(rec([
    {id:'n1', images:['no bird in the room']}, {id:'n2', images:['there was no bird near the door']},
    {id:'p1', images:['a bird landed on the windowsill']},
  ])));
  assert.ok(longAbsence.some(item => item.label === 'no bird' && item.count === 2), 'longer absence phrases are grouped as absence');
  assert.ok(!longAbsence.some(item => item.label === 'bird'), 'one present mention is not combined with absent mentions');
  const both = JSON.parse(JSON.stringify(rec([
    {id:'m1', images:['no bird, then a bird arrived']}, {id:'m2', images:['no bird, then a bird arrived']},
  ])));
  assert.ok(both.some(item => item.label === 'no bird' && item.count === 2));
  assert.ok(both.some(item => item.label === 'bird' && item.count === 2), 'a dream can mention both absence and presence');
  const punctuation = JSON.parse(JSON.stringify(rec([
    {id:'p1', images:['no, water arrived']}, {id:'p2', images:['no, water arrived']},
  ])));
  assert.ok(punctuation.some(item => item.label === 'water'));
  assert.ok(!punctuation.some(item => item.label === 'no water'), 'punctuation cannot create an absence');

  assert.deepEqual(items[0].days, ['2026-10-01', '2026-10-04', '2026-10-09']);
  assert.ok(!items.some(i => ['house', 'old', 'red', 'door', 'water', 'floor'].includes(i.label)), 'once-only and stop words stay out');
  assert.equal(rec(rows.slice(0, 1)).length, 0, 'one dream has nothing that comes back');
  assert.equal(rec([rows[0], rows[0]]).length, 0, 'duplicate rows are still one distinct dream');
  assert.deepEqual(JSON.parse(JSON.stringify(rec([...rows, rows[0]]))), items, 'duplicate dream IDs never inflate recurrence counts');
  assert.equal(rec([...Array(9)].map((_, n) => ({ id: 'x' + n, recordedAt: 'r' + n, images: ['w' + n + 'zz cat', 'w' + n + 'yy dog', 'a ' + ['moon','sea','fox','owl','bus','key','hat'][n % 7]] }))).length <= 5, true, 'at most five');
  ok('recurring images: shared stems across phrasings and Turkish forms, threshold of two dreams, cap');
}

// ── Queue ─────────────────────────────────────────────────────────────────────
{
  const { defined, calls, io, queue } = boot();
  const bank = defined.dreambank;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const id = bank.capture({ retelling: 'Part one.', hint: 'nights_ago:3' });
  assert.equal(queue().length, 1, 'kept before any AI call');
  assert.equal(calls.ai.length, 0);
  bank.capture({ id, retelling: 'Part one.\n\nPart two.', lang: 'en' });
  let e = queue()[0];
  assert.equal(e.retelling, 'Part one.\n\nPart two.');
  assert.equal(e.night, today, 'dated by the day it was told; a stray hint is ignored');
  assert.ok(!('nightCertainty' in e) && !('hint' in e) && !('thought' in e));
  assert.equal(e.lang, 'en');
  ok('capture: entry exists before any AI call; later chunks extend it; dated by the day told');

  // Failed upload → backoff; the next attempt checks Dropbox before retrying.
  io.upload.push({ ok: false, notFound: false });
  await bank.flush();
  e = queue()[0];
  assert.equal(calls.upload.length, 1);
  assert.equal(e.uploadTries, 1);
  assert.ok(e.uploadNextAt > Date.now());
  assert.equal(e.remotePath, '/Dreams-test/' + today + '_' + id + '.md');
  await bank.flush();
  assert.equal(calls.upload.length, 1, 'backoff holds the next tick');
  bank._list()[0].uploadNextAt = 0;
  await bank.flush();
  assert.equal(calls.upload.length, 2);
  assert.equal(queue()[0].uploadedRev, queue()[0].rev);
  ok('upload: path and attempted content recorded before write; retry checks Dropbox first');

  // A file left at an older name (a dream re-dated before v2.93.8) is moved, not copied.
  bank._list()[0].remotePath = '/Dreams-test/2026-09-20_' + id + '.md';
  bank.capture({ id, retelling: 'Part one.\n\nPart two, edited.' });
  await bank.flush();
  assert.deepEqual(calls.move[0], { from: '/Dreams-test/2026-09-20_' + id + '.md', to: '/Dreams-test/' + today + '_' + id + '.md' });
  assert.equal(calls.upload.at(-1).path, '/Dreams-test/' + today + '_' + id + '.md');
  ok('a file at an older name is moved, then re-uploaded');

  // Discard after upload → remote delete (retried until it succeeds), then gone.
  io.del.push({ ok: false, notFound: false });
  bank.discard(id);
  assert.equal(queue()[0].retelling, '', 'tombstone keeps no dream text');
  await bank.flush();
  assert.equal(calls.del.length, 1);
  assert.equal(queue().length, 1, 'failed delete keeps the tombstone');
  bank._list()[0].uploadNextAt = 0;
  await bank.flush();
  assert.equal(calls.del.length, 2);
  assert.equal(queue().length, 0);
  ok('"Don\'t keep": tombstone, remote delete retried, then removed');
}

{
  const { defined, calls, io, remote, queue } = boot();
  const bank = defined.dreambank;
  const id = bank.capture({ retelling: 'A green door.' });
  io.upload.push({ok:false, lost:true});
  await bank.flush();
  const first = queue()[0], path = first.remotePath;
  assert.ok(first.pendingWrite && remote.has(path), 'a lost response leaves a reconcilable pending write');
  assert.ok(!JSON.stringify(first.pendingWrite).includes('A green door'), 'pending metadata does not duplicate dream text');
  bank.capture({id, retelling:'A blue door.'});
  bank._list()[0].uploadNextAt = 0;
  await bank.flush();
  assert.equal(calls.upload.length, 1, 'readback acknowledges the lost response without writing twice');
  assert.equal(queue()[0].uploadedRev, first.pendingWrite.localRev);
  await bank.flush();
  assert.equal(calls.upload.length, 2);
  assert.match(remote.get(path).text, /A blue door\./);
  assert.equal(queue()[0].uploadedRev, queue()[0].rev);
  ok('a lost write response is reconciled before a newer local retelling is saved');
}

{
  const first = boot({aiConfigured:false});
  first.defined.dreambank.capture({retelling:'A blue bridge.'});
  first.io.upload.push({ok:false, lost:true});
  await first.defined.dreambank.flush();
  const seeded = first.queue(); seeded[0].uploadNextAt = 0;
  const resumed = boot({seed:seeded, aiConfigured:false});
  for (const [path, data] of first.remote) resumed.remote.set(path, data);
  await resumed.defined.dreambank.flush();
  assert.equal(resumed.calls.upload.length, 0, 'restart reconciles the already written content without another upload');
  assert.equal(resumed.queue()[0].pendingWrite, undefined);
  assert.equal(resumed.queue()[0].pruned, true);
  assert.equal(resumed.queue()[0].retelling, '');
  ok('restart reconciles an uncertain write before pruning the saved dream body');
}

{
  const { defined, calls, remote, queue } = boot();
  const bank = defined.dreambank;
  const id = bank.capture({ retelling: 'A green door.' });
  await bank.flush();
  const path = queue()[0].remotePath;
  bank.capture({id, retelling:'A blue door.'});
  const external = remote.get(path).text.replace('A green door.', 'A red door.');
  remote.set(path, {text:external, rev:'other-device'});
  await bank.flush();
  bank._list()[0].uploadNextAt = 0;
  await bank.flush();
  assert.equal(queue()[0].writeConflict, true);
  assert.equal(queue()[0].retelling, 'A blue door.', 'local content is kept');
  assert.equal(remote.get(path).text, external, 'remote content is not overwritten');
  assert.match(bank.statusText(id), /Dropbox dream changed/);
  const attempts = calls.upload.length;
  await bank.flush();
  assert.equal(calls.upload.length, attempts, 'a conflict does not loop or spend network calls');
  bank.discard(id);
  assert.equal(queue()[0].pendingWrite, undefined, 'discard immediately removes the pending private copy');
  ok('another device changing the dream fences the write and preserves both versions');
}

{
  const { defined, io, remote, queue } = boot();
  const bank = defined.dreambank;
  const id = bank.capture({ retelling: 'A green door.' });
  await bank.flush();
  const path = queue()[0].remotePath;
  bank.capture({id, retelling:'A blue door.'});
  io.upload.push({ok:false, lost:true});
  await bank.flush();
  const newer = remote.get(path).text.replace('A blue door.', 'A red door.');
  remote.set(path, {text:newer, rev:'other-after-lost-reply'});
  bank._list()[0].uploadNextAt = 0;
  await bank.flush();
  assert.equal(queue()[0].writeConflict, true, 'a newer remote write is not mistaken for our lost response');
  assert.equal(remote.get(path).text, newer);
  assert.equal(queue()[0].retelling, 'A blue door.');
  ok('lost update followed by another device is reported as a conflict, not acknowledged');
}

{
  const { defined, remote, queue } = boot();
  const bank = defined.dreambank;
  const id = bank.capture({retelling:'A local dream.'});
  const e = bank._list()[0];
  const path = '/Dreams-test/' + defined['dream-core'].fileName(e);
  remote.set(path, {text:'An existing remote dream.', rev:'legacy-rev'});
  await bank.flush();
  e.uploadNextAt = 0;
  await bank.flush();
  assert.equal(queue()[0].writeConflict, true);
  assert.equal(remote.get(path).text, 'An existing remote dream.');
  assert.equal(queue()[0].retelling, 'A local dream.');
  ok('a legacy file without a known revision is never overwritten by an unverified local copy');
}

{
  const { defined, calls, remote, queue } = boot();
  const bank = defined.dreambank;
  bank.capture({retelling:'A local dream.'});
  const e = bank._list()[0], core = defined['dream-core'];
  const path = '/Dreams-test/' + core.fileName(e);
  remote.set(path, {text:core.toMarkdown(e), rev:'legacy-matching'});
  await bank.flush();
  e.uploadNextAt = 0;
  await bank.flush();
  assert.equal(queue()[0].remoteRev, 'legacy-matching');
  assert.equal(queue()[0].uploadedRev, queue()[0].rev);
  assert.equal(calls.upload.length, 1, 'matching legacy content is adopted through readback');
  assert.equal(queue()[0].writeConflict, undefined);
  ok('an identical legacy file is safely adopted without overwriting it');
}

{
  const { defined, calls, io, queue } = boot();
  const bank = defined.dreambank;
  let releaseReading, releaseExtraction;
  io.ai.push({ gate: new Promise(r => { releaseReading = r; }), content: 'Old reading.' });
  io.ai.push({ gate: new Promise(r => { releaseExtraction = r; }), body: { images: ['door'], people: [], role: 'waits' } });
  const id = bank.capture({ retelling: 'A door.' });
  bank.settle(id);
  await settleAll();
  bank.capture({ id, retelling: 'A window.' });
  bank.capture({ id, retelling: 'A door.' }); // An old response is stale even if the text changes back.
  io.ai.push({ content: 'Fresh reading.' }, { body: { images: ['door'], people: [], role: 'opens it' } });
  releaseReading(); releaseExtraction();
  await settleAll();
  assert.equal(calls.ai.length, 4, 'each stale job runs again for the latest retelling');
  assert.equal(queue()[0].reading, 'Fresh reading.');
  assert.equal(queue()[0].role, '', 'the new response cannot invent an action absent from the source');
  ok('changing a settled retelling fences both in-flight jobs, including a change back to the original text');
}

{
  const { defined, io, window, queue } = boot();
  const bank = defined.dreambank;
  io.ai.push({ content: 'First reading.' }, { body: { images: ['door'], people: [], role: 'waits' } });
  const id = bank.capture({ retelling: 'A door.' });
  bank.settle(id);
  await settleAll();
  assert.deepEqual(window.appMemory.dreams.index[0].images, ['door']);
  const previousIndexTime = window.appMemory.dreams.index[0].updatedAt;
  let release;
  const gate = new Promise(r => { release = r; });
  io.ai.push({ gate, content: 'New reading.' }, { gate, body: { images: ['window'], people: [], role: 'looks' } });
  bank.capture({ id, retelling: 'A window.' });
  assert.equal(queue()[0].reading, '', 'the old reading is removed as soon as the retelling changes');
  assert.deepEqual([...window.appMemory.dreams.index[0].images], [], 'old symbols stop contributing while extraction is pending');
  assert.ok(window.appMemory.dreams.index[0].updatedAt > previousIndexTime, 'withdrawal wins over the old index row');
  release();
  await settleAll();
  assert.deepEqual(window.appMemory.dreams.index[0].images, ['window']);
  ok('changing a settled retelling withdraws the old reading and derived index until replacement results arrive');
}

{
  const { defined, calls, io, queue } = boot();
  const bank = defined.dreambank;
  let release;
  io.ai.push({ gate: new Promise(r => { release = r; }), content: 'A reading.' });
  io.ai.push({ body: { images: ['door'], people: [], role: 'waits' } });
  const id = bank.capture({ retelling: 'A door.' });
  bank.settle(id);
  await settleAll();
  assert.equal(calls.ai.length, 2, 'reading and extraction start together');
  assert.deepEqual(calls.ai.map(call => call.surface).sort(), ['dream-extraction', 'dream-reading']);
  bank.discard(id);
  release();
  await settleAll();
  assert.equal(queue()[0].reading, '', 'a reading that lands after discard is fenced out');
  await bank.flush();
  assert.equal(queue().length, 0, 'never uploaded → removed without a remote call');
  assert.equal(calls.del.length, 0);
  ok('tombstone fences a late reading; unuploaded discard needs no remote delete');
}

{
  const { defined, calls, io, queue, window } = boot();
  const bank = defined.dreambank;
  io.ai.push({ content: 'A reading.' });
  io.ai.push({ body: { images: ['red door', 'invented dragon'], people: ['a stranger'], role: 'opens it' } });
  const id = bank.capture({ retelling: 'A red door opened.' });
  bank.settle(id);
  await settleAll();
  await bank.flush();
  let e = queue()[0];
  assert.equal(e.reading, 'A reading.');
  assert.deepEqual(e.images, ['red door']);
  assert.equal(e.pruned, false, 'not pruned while the sheet is open (not ready)');
  const row = window.appMemory.dreams.index[0];
  assert.deepEqual([row.id, row.role, row.images.length], [id, '', 1]);
  assert.ok(!('retelling' in row), 'index never holds the retelling');
  assert.ok(calls.autosave >= 1, 'index change schedules a backup');
  bank.keep(id);
  await bank.flush();
  e = queue()[0];
  assert.equal(e.pruned, true);
  assert.equal(e.retelling, '');
  ok('extraction grounds into the synced index; prune waits for ready + settled + uploaded');
}


{
  const { defined, io, window, queue } = boot();
  const bank = defined.dreambank;
  io.ai.push({ content:'A reading.' }, { body:{ images:['a blue window'], people:['my friend'], role:'I waited by the door' } });
  bank.capture({ retelling:'My friend opened a blue window while I waited by the door.', lang:'en' });
  bank.settle(queue()[0].id); await settleAll();
  assert.equal(window.appMemory.dreams.index[0].role, 'I waited by the door', 'a grounded first-person role reaches the synced index');
  ok('source-grounded role survives the full extraction-to-index path');
}

{
  const { defined, io, queue } = boot();
  const bank = defined.dreambank;
  io.ai.push({ content: 'ok' }, { content: 'not json at all' });
  const id = bank.capture({ retelling: 'A door.' });
  bank.settle(id);
  await settleAll();
  let e = queue()[0];
  assert.equal(e.extraction, 'pending');
  assert.equal(e.extractionTries, 1);
  assert.ok(e.extractionNextAt > Date.now());
  for (let i = 0; i < 2; i++) {
    bank._list()[0].extractionNextAt = 0;
    io.ai.push({ content: 'still not json' });
    await bank.flush();
    await settleAll();
  }
  e = queue()[0];
  assert.equal(e.extraction, 'failed');
  assert.equal(e.extractionTries, 3);
  ok('bad extraction JSON backs off, then gives up after three tries');
}

{
  const { defined, calls, queue } = boot({ aiConfigured: false });
  const id = defined.dreambank.capture({ retelling: 'A door.' });
  defined.dreambank.settle(id);
  await settleAll();
  assert.equal(calls.ai.length, 0);
  assert.equal(queue()[0].readingState, 'failed');
  assert.equal(queue()[0].extraction, 'failed');
  ok('no AI configured: kept, jobs fail without calls');
}

{
  const seed = [{ id: 'dream_old', retelling: 'Old.', settled: false, ready: false, deleted: false, pruned: false,
    readingState: 'pending', extraction: 'pending', rev: 1, uploadedRev: 0 }];
  const { queue } = boot({ seed });
  assert.equal(queue()[0].settled, true);
  assert.equal(queue()[0].ready, true);
  ok('a dream left by a killed session is settled and kept on next start');
}

console.log('\nDreamBank unit tests passed.');
