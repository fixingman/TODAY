import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { waitForAppReady } from './browser-fixture.mjs';
import { chromePath, launchBrowser } from './test-browser.mjs';
// TODAY — the assistant's list file and inbox, on two devices sharing one pretend Dropbox.
// Run: node scripts/assistant-inbox-test.mjs [--shots <folder>]

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const URL_BASE = `http://localhost:${server.address().port}`;

// A pretend Dropbox: only what TODAY calls.
function makeDropbox() {
  const files = new Map(), folders = new Set(), calls = [];
  let count = 0, clock = Date.parse('2026-12-29T08:00:00Z');
  const missing = { status: 409, body: '{"error_summary":"path/not_found/."}' };
  const find = path => path.startsWith('id:') ? [...files].find(([, f]) => f.id === path)?.[0] : files.has(path) ? path : null;
  const put = (path, text, id) => {
    const file = { id: id || 'id:f' + ++count, rev: 'rev' + ++count, text, server_modified: new Date(clock += 1000).toISOString().replace('.000', '') };
    files.set(path, file);
    folders.add(path.slice(0, path.lastIndexOf('/')));
    return file;
  };
  const box = { files, folders, calls, put, failing: null, call(endpoint, args, body) {
    calls.push({ endpoint, ...args });
    if (box.failing?.(endpoint, args)) return { status: 503, body: '' };
    if (endpoint === 'upload') return { status: 200, body: JSON.stringify({ rev: put(args.path, body, files.get(args.path)?.id).rev }) };
    if (endpoint === 'list_folder') return !folders.has(args.path) ? missing : { status: 200, body: JSON.stringify({ has_more: false,
      entries: [...files].filter(([path]) => path.slice(0, path.lastIndexOf('/')) === args.path)
        .map(([path, f]) => ({ '.tag': 'file', name: path.split('/').pop(), id: f.id, rev: f.rev, size: f.text.length, server_modified: f.server_modified })) }) };
    if (endpoint === 'create_folder_v2') { folders.add(args.path); return { status: 200, body: '{}' }; }
    const path = find(args.path || args.from_path);
    if (!path) return missing;
    const file = files.get(path);
    if (endpoint === 'get_metadata') return { status: 200, body: JSON.stringify({ rev: file.rev }) };
    if (endpoint === 'download') return { status: 200, body: file.text, result: JSON.stringify({ rev: file.rev }) };
    if (endpoint === 'delete_v2') { files.delete(path); return { status: 200, body: '{}' }; }
    if (endpoint === 'move_v2') {
      if (files.has(args.to_path)) return { status: 409, body: '{"error_summary":"to/conflict/file/."}' };
      files.delete(path); files.set(args.to_path, file); return { status: 200, body: '{}' };
    }
    return { status: 400, body: '' };
  } };
  return box;
}

const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new', args: ['--no-first-run', '--disable-extensions'] });
const TASKS = [{ id: 'manual_1', text: 'Water the fern' }, { id: 'manual_2', text: 'Fix the tap' }];

async function device(box, seed = {}, view = { width: 1200, height: 900 }) {
  const context = await browser.createBrowserContext(), page = await context.newPage(), errors = [], scripts = [];
  await page.setViewport(view);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => scripts.push(request.url()));
  await page.exposeFunction('__dropbox', (...args) => box.call(...args));
  await page.evaluateOnNewDocument(seed => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.clear();
      Object.entries({ splash_shown_at: String(Date.now()), dropbox_token: 'fictional-token', ...seed })
        .forEach(([key, value]) => localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)));
    }
    const other = window.fetch;
    window.fetch = async (input, options = {}) => {
      const match = /dropboxapi\.com\/2\/files\/(\w+)/.exec(String(input));
      if (!match) return String(input).startsWith('http') && !String(input).startsWith(location.origin)
        ? new Response('', { status: 503 }) : other(input, options);
      const arg = new Headers(options.headers).get('Dropbox-API-Arg');
      const out = await window.__dropbox(match[1], JSON.parse(arg || options.body), arg ? String(options.body ?? '') : '');
      return new Response(out.body, { status: out.status, headers: out.result ? { 'dropbox-api-result': out.result } : {} });
    };
  }, seed);
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitForAppReady(page, { label: 'Assistant fixture' });
  const synced = () => page.waitForFunction(() => Today.use('dropbox-files') && !!window._assistantTick, { timeout: 15000 });
  await synced();
  return { page, errors, scripts, close: () => context.close(),
    // One full round: read the newest backup, save anything waiting, then the assistant's turn.
    async round() {
      await page.evaluate(() => document.getElementById('undoToast').classList.remove('show')); // its five seconds passed
      await page.evaluate(async () => { window._dbxSyncNow(); await new Promise(r => setTimeout(r, 150)); });
      await page.evaluate(() => window.dropboxBackup(true));
      await page.evaluate(() => window._assistantTick(true));
      await new Promise(resolve => setTimeout(resolve, 1000)); // TODAY saves 0.8 s after a change
    },
    async openConnections() {
      await page.evaluate(() => { if (!$.configPanel.classList.contains('open')) Today.use('connections').toggleConfig(); });
      await page.waitForSelector('#configPanel.open #connectionsContainer > *');
    },
    state: () => page.evaluate(() => { const names = list => list.map(t => t.text).sort();
      return { today: names(manualTasks), soon: names(soonTasks), done: names(manualTasks.filter(t => doneIds.has(t.id))), links: manualTasks.filter(t => t.url).length }; }),
    tasks: () => page.evaluate(() => manualTasks.map(({ id, text, from }) => ({ id, text, from }))),
    stored: key => page.evaluate(key => localStorage.getItem(key), key),
  };
}
const ON = { on: true, at: 1000 };
const LIST = box => [...box.files.keys()].find(path => path.endsWith('/today-list.txt'));
const list = box => box.files.get(LIST(box))?.text;
const DIR = box => box.calls.find(call => call.path?.startsWith('/Assistant'))?.path.split('/')[1];

const cases = {
  async 'off by default: no file, no folder, no download'() {
    const box = makeDropbox(), a = await device(box, { today_manual: TASKS });
    await a.round();
    assert.equal(DIR(box), undefined);
    assert.ok(!a.scripts.some(url => url.includes('assistant-inbox')), 'the module is not downloaded');
    assert.deepEqual(a.errors, []);
    await a.close();
  },

  async 'reading a note, and one ID per note'() {
    const box = makeDropbox(), a = await device(box, { today_assistant_list: ON });
    await a.round();
    const got = await a.page.evaluate(() => {
      const { parseNote, stampOf } = Today.use('assistant-inbox');
      const at = { rev: 'r1', server_modified: '2026-12-29T08:00:00Z' };
      return { good: ['add: Buy stamps', '\uFEFFAdd:  Buy   stamps \r\n\n', 'done: Fix the tap', 'rename: A -> B', 'soon: A', 'today: A', 'note: #abcde -> One\nTwo\n\n\n\nThree'].map(parseNote),
        bad: ['', 'Buy stamps', 'add:', 'add: One\nadd: Two', 'done:', 'delete: Fix the tap', 'Please add: tea'].map(parseNote),
        same: stampOf(at) === stampOf({ ...at }), other: stampOf(at) !== stampOf({ ...at, rev: 'r2' }), digits: String(stampOf(at)).length };
    });
    assert.deepEqual(got, { good: [{ kind: 'add', text: 'Buy stamps' }, { kind: 'add', text: 'Buy stamps' }, { kind: 'done', text: 'Fix the tap' },
      { kind: 'rename', text: 'A -> B' }, { kind: 'soon', text: 'A' }, { kind: 'today', text: 'A' }, { kind: 'note', text: '#abcde -> One\nTwo\n\nThree' }], bad: Array(7).fill(null), same: true, other: true, digits: 13 });
    await a.close();
  },

  async 'the list holds open tasks, Soon and habits, and nothing else'() {
    const box = makeDropbox();
    const a = await device(box, { today_assistant_list: ON,
      today_manual: [...TASKS, { id: 'manual_3', text: 'Finished thing' }], today_done: ['manual_3'],
      today_soon: [{ id: 'manual_4', text: 'Plan a picnic' }], today_past: [{ id: 'manual_5', text: 'Old thing' }],
      today_habits: [{ id: 'h1', name: 'Stretch' }, { id: 'h2', name: 'Read' }] });
    await a.page.evaluate(() => { habitCompletions.h1 = [_habitTodayISO()]; });
    await a.round();
    const text = list(box).replace(/^- #[a-z0-9]{5} /gm, '- ');
    assert.equal(list(box).match(/^- #[a-z0-9]{5} /gm).length, 3, 'every task has a code');
    for (const part of ['Today\n- Water the fern\n- Fix the tap\n', 'Soon\n- Plan a picnic\n', 'Latest changes\n(nothing)\n', '- Stretch: done today', '- Read: not yet today', 'add: Buy stamps'])
      assert.ok(text.includes(part), part + '\n---\n' + text);
    for (const part of ['Finished thing', 'Old thing', 'manual_', 'fictional-token']) assert.ok(!text.includes(part), part);
    const writes = () => box.calls.filter(call => call.endpoint === 'upload' && call.path === LIST(box)).length;
    assert.equal(writes(), 1);
    await a.round();
    assert.equal(writes(), 1, 'an unchanged list is not written again');
    // Next day, nothing new: written once more, with only the time it was checked moved on.
    const at = () => /^TODAY list, checked (.+?), last changed (.+)\n/.exec(list(box)).slice(1);
    box.files.get(LIST(box)).text = list(box).replace(/^.*/, 'TODAY list, checked Mon 1 Dec, 09:00, last changed Mon 1 Dec, 08:00');
    await a.page.evaluate(() => { const sent = localStorage.getItem('today_assistant_sent'); localStorage.setItem('today_assistant_sent', sent.slice(0, -10) + '2026-01-01'); });
    await a.round(); await a.round();
    assert.equal(writes(), 2, 'one write for a quiet day');
    assert.ok(at()[0] !== 'Mon 1 Dec, 09:00' && at()[1] === 'Mon 1 Dec, 08:00', at().join(' | '));
    await a.page.evaluate(() => { manualTasks[0].text = 'Water both ferns'; _saveManual(); });
    await a.round();
    assert.ok(list(box).includes('Water both ferns') && writes() === 3);
    assert.equal(at()[0], at()[1], 'a real change moves both');
    assert.deepEqual(a.errors, []);
    await a.close();
  },

  async 'two devices add one note once, and undo holds on both'() {
    const box = makeDropbox(), seed = { today_assistant_list: ON, today_manual: TASKS };
    const a = await device(box, seed), b = await device(box, seed);
    await a.round(); await b.round();
    const inbox = `/${DIR(box)}/Inbox`;
    assert.ok(box.folders.has(inbox), 'the inbox folder is made');
    box.put(`${inbox}/note-1.txt`, 'add: Buy stamps');
    // Both read the note before either can move it away.
    box.failing = endpoint => endpoint === 'move_v2';
    await a.round();
    await b.page.evaluate(() => window._assistantTick(true));
    box.failing = null;
    const added = (await a.tasks()).filter(task => task.text === 'Buy stamps');
    assert.equal(added.length, 1);
    assert.equal(added[0].from, 'assistant');
    assert.deepEqual((await b.tasks()).filter(task => task.text === 'Buy stamps'), added);
    const row = await a.page.evaluate(() => ({ star: document.querySelectorAll('#manualList .ai-written[aria-label="Added by your assistant"]').length,
      toast: document.getElementById('undoMsg').textContent, reasons: document.getElementById('undoReasonRow').style.display,
      counted: appMemory?.patterns?.tasksAddedToday || 0 }));
    assert.deepEqual(row, { star: 1, toast: 'Your assistant added "Buy stamps"', reasons: 'none', counted: 0 });
    await a.round(); await b.round(); await a.round();
    for (const d of [a, b]) assert.equal((await d.tasks()).filter(task => task.text === 'Buy stamps').length, 1);
    assert.ok([...box.files.keys()].some(path => /\/Done\/\d{13} note-1\.txt$/.test(path)), 'the note is kept in Done');
    assert.ok(![...box.files.keys()].some(path => path.startsWith(inbox + '/')));
    await a.page.evaluate(() => Today.use('task-actions')._undoLast());
    await a.round(); await b.round(); await a.round();
    for (const d of [a, b]) {
      assert.ok(!(await d.tasks()).some(task => task.text === 'Buy stamps'), 'undo reaches both devices');
      assert.deepEqual(d.errors, []);
    }
    await a.close(); await b.close();
  },

  async 'done, rename and move: both devices agree, and undo puts all of it back'() {
    const box = makeDropbox(), seed = { today_assistant_list: ON,
      today_manual: [...TASKS, { id: 'manual_3', text: 'Read https://example.com/a' }],
      today_soon: [{ id: 'manual_4', text: 'Plan a picnic', zone: 'soon', zoneChangedAt: '2026-12-20T08:00:00.000Z' }, { id: 'manual_5', text: 'Sort the photos', zone: 'soon', zoneChangedAt: '2026-12-20T08:00:00.000Z' }] };
    const a = await device(box, seed), b = await device(box, seed);
    await a.round(); await b.round();
    const start = await a.state();
    const inbox = `/${DIR(box)}/Inbox`;
    ['done: water the  fern', 'rename: Fix the tap → Fix the kitchen tap', 'rename: Read https://example.com/a -> Read the short story',
      'soon: Fix the kitchen tap', 'today: Plan a picnic', 'done: Sort the photos'].forEach((text, i) => box.put(`${inbox}/${i}.txt`, text));
    box.failing = endpoint => endpoint === 'move_v2'; // both devices see every note
    await a.round();
    assert.equal(await a.page.evaluate(() => document.getElementById('undoMsg').textContent), 'Your assistant made 6 changes');
    await b.page.evaluate(() => window._assistantTick(true));
    box.failing = null;
    const after = await a.state();
    assert.deepEqual(after, { today: ['Plan a picnic', 'Read the short story', 'Sort the photos', 'Water the fern'], soon: ['Fix the kitchen tap'],
      done: ['Sort the photos', 'Water the fern'], links: 0 });
    assert.deepEqual(await b.state(), after);
    await a.round(); await b.round(); await a.round();
    assert.deepEqual(await a.state(), after); assert.deepEqual(await b.state(), after);
    assert.equal([...box.files.keys()].filter(path => path.includes('/Done/')).length, 6);
    assert.ok(await b.page.evaluate(() => [...document.querySelectorAll('#manualList .task')].some(el => el.textContent.includes('Read the short story'))));
    assert.match(list(box), /Soon\n- #\w{5} Fix the kitchen tap\n/);
    await a.page.evaluate(() => Today.use('task-actions')._undoLast());
    assert.deepEqual(await a.state(), start);
    await a.round(); await b.round(); await a.round();
    assert.deepEqual(await a.state(), start); assert.deepEqual(await b.state(), start, 'undo reaches the other device');
    for (const d of [a, b]) assert.deepEqual(d.errors, []);
    await a.close(); await b.close();
  },

  async 'a newer choice wins, unclear names change nothing, and Focus is left alone'() {
    const box = makeDropbox();
    const a = await device(box, { today_assistant_list: ON, today_done: ['manual_7'],
      today_manual: [...TASKS, { id: 'manual_3', text: 'Call home' }, { id: 'manual_4', text: 'call home' }, { id: 'manual_6', text: 'Post the letter' }, { id: 'manual_7', text: 'Post the letter' },
        { id: 'manual_8', text: 'Stretch for a minute', habitTask: { habitId: 'h1', day: '2026-12-29' } }],
      today_habits: [{ id: 'h1', name: 'Stretch' }],
      today_unchecked_ids: [{ id: 'manual_1', at: '2030-01-01T00:00:00.000Z' }] });
    await a.round();
    const start = await a.state(), inbox = `/${DIR(box)}/Inbox`;
    const notes = { uncheckedLater: 'done: Water the fern', twins: 'done: Call home', unknown: 'done: Paint the shed', taken: 'rename: Fix the tap -> Water the fern',
      noArrow: 'rename: Fix the tap', empty: 'rename: Fix the tap -> ', habit: 'done: Stretch', habitRename: 'rename: Stretch for a minute -> Rest', habitSoon: 'soon: Stretch for a minute', wasToday: 'today: Fix the tap' };
    for (const [name, text] of Object.entries(notes)) box.put(`${inbox}/${name}.txt`, text);
    await a.page.evaluate(() => document.body.classList.add('focus-locked'));
    await a.round();
    assert.equal([...box.files.keys()].filter(path => path.startsWith(inbox + '/')).length, 10, 'notes wait for Focus to end');
    await a.page.evaluate(() => document.body.classList.remove('focus-locked'));
    await a.round();
    assert.deepEqual(await a.state(), start, 'nothing changed');
    const aside = [...box.files.keys()].filter(path => path.includes('/Not understood/')).map(path => path.split(' ').pop().replace('.txt', '')).sort();
    assert.deepEqual(aside, ['empty', 'habit', 'habitRename', 'habitSoon', 'noArrow', 'taken', 'twins', 'unknown']);
    // A habit's daily task is for the person: finishing it would tick the habit.
    assert.match(list(box), /- #\w{5} Stretch for a minute \(part of a habit, read-only\)\n/);
    const daily = await a.page.evaluate(() => _taskCode('manual_8'));
    box.put(`${inbox}/tick.txt`, `done: ${daily}`); box.put(`${inbox}/tickName.txt`, 'done: Stretch for a minute'); box.put(`${inbox}/jot.txt`, `note: ${daily} -> Did it`);
    await a.round();
    assert.deepEqual(await a.state(), start, 'the daily task stays open');
    assert.deepEqual(await a.page.evaluate(() => [habitCompletions.h1 || [], manualTasks.some(t => t.note)]), [[], false], 'the habit is not ticked');
    assert.equal(list(box).match(/ (?:tick|tickName|jot)\.txt: not applied: it is part of a habit/g).length, 3);
    box.put(`${inbox}/x.txt`, 'done: Post the letter');
    await a.round();
    assert.deepEqual((await a.page.evaluate(() => [...doneIds])).sort(), ['manual_6', 'manual_7'], 'the open twin is the one meant');
    assert.equal(await a.page.evaluate(() => document.getElementById('undoMsg').textContent), 'Your assistant marked "Post the letter" done');
    if (SHOTS) await a.page.screenshot({ path: join(SHOTS, 'done.png') });
    assert.deepEqual(a.errors, []);
    await a.close();
  },

  async 'unclear, repeated and unreadable notes'() {
    const box = makeDropbox(), a = await device(box, { today_assistant_list: ON, today_manual: TASKS });
    await a.round();
    const inbox = `/${DIR(box)}/Inbox`;
    box.put(`${inbox}/a.txt`, 'delete: Fix the tap');
    box.put(`${inbox}/b.txt`, 'add: fix the  TAP');
    box.put(`${inbox}/c.txt`, 'add: ' + 'x'.repeat(3000));
    box.put(`${inbox}/d.txt`, 'add: <img src=x onerror=alert(1)> tea');
    const waiting = box.put(`${inbox}/e.txt`, 'add: Call the library');
    box.failing = (endpoint, args) => endpoint === 'download' && args.path === waiting.id;
    await a.round();
    let texts = (await a.tasks()).map(task => task.text);
    assert.deepEqual(texts, ['Water the fern', 'Fix the tap', '<img src=x onerror=alert(1)> tea']);
    assert.equal(await a.page.evaluate(() => document.querySelectorAll('#manualList img').length), 0, 'shown as plain text');
    const where = () => [...box.files.keys()].filter(path => path.startsWith(`/${DIR(box)}/`)).map(path => path.split('/').slice(2).join('/').replace(/\d{13} /, '')).sort();
    assert.deepEqual(where(), ['Done/b.txt', 'Done/d.txt', 'Inbox/e.txt', 'Not understood/a.txt', 'Not understood/c.txt', 'today-list.txt']);
    box.failing = null;
    await a.round();
    assert.ok((await a.tasks()).some(task => task.text === 'Call the library'), 'a failed read is tried again');
    for (let i = 0; i < 60; i++) box.put(`${inbox}/many-${i}.txt`, `add: Thing ${i}`);
    await a.round();
    assert.ok((await a.tasks()).filter(task => task.from).length <= 50, 'no more than fifty a day');
    assert.ok(where().some(path => path.startsWith('Inbox/many-')), 'the rest stays in the inbox');
    assert.deepEqual(a.errors, []);
    await a.close();
  },

  async 'the switch: on, off everywhere, and Forget'() {
    const box = makeDropbox(), a = await device(box, { today_manual: TASKS }), b = await device(box);
    await a.round(); await b.round();
    const press = async d => { await d.openConnections(); await d.page.evaluate(() => document.getElementById('assistantSwitch').click());
      await new Promise(resolve => setTimeout(resolve, 1000)); };
    await press(a);
    assert.equal(await a.page.evaluate(() => document.getElementById('assistantSwitch').getAttribute('aria-checked')), 'true');
    await a.round(); await b.round();
    assert.equal(JSON.parse(await b.stored('today_assistant_list')).on, true, 'on reaches the other device');
    assert.ok(LIST(box));
    box.failing = endpoint => endpoint === 'delete_v2';
    await press(a);
    await a.page.evaluate(() => window._assistantTick(true));
    assert.ok(LIST(box) && await a.stored('today_assistant_sent'), 'a failed removal is remembered');
    box.failing = null;
    await a.round();
    assert.equal(LIST(box), undefined, 'the list is gone');
    await b.round(); await a.round();
    assert.equal(LIST(box), undefined, 'the other device does not bring it back');
    assert.equal(await b.stored('today_assistant_sent'), null);
    await press(a); await a.round();
    assert.ok(LIST(box));
    await a.page.evaluate(() => document.querySelector('[data-today-click="connections.dropbox-disconnect"]').click());
    await a.page.waitForFunction(() => !localStorage.getItem('dropbox_token'));
    assert.equal(LIST(box), undefined, 'Forget removes the list first');
    assert.equal(JSON.parse(await a.stored('today_assistant_list')).on, false);
    assert.equal(await a.page.evaluate(() => !!document.getElementById('assistantSwitch')), false);
    const touched = box.calls.filter(call => ['delete_v2', 'move_v2'].includes(call.endpoint)).map(call => call.path || call.to_path);
    assert.ok(touched.every(path => path.startsWith(`/${DIR(box)}/`)), 'only the assistant folder is ever changed');
    for (const d of [a, b]) assert.deepEqual(d.errors, []);
    await a.close(); await b.close();
  },

  async 'a code names one task, and the list says what became of each file'() {
    const box = makeDropbox(), seed = { today_assistant_list: ON,
      today_manual: [...TASKS, { id: 'manual_3', text: 'Call home' }, { id: 'manual_4', text: 'Call home' }] };
    const a = await device(box, seed), b = await device(box, seed);
    await a.round(); await b.round();
    const inbox = `/${DIR(box)}/Inbox`, code = id => a.page.evaluate(id => _taskCode(id), id);
    const [fern, tap, twin] = [await code('manual_1'), await code('manual_2'), await code('manual_4')];
    assert.ok(list(box).includes(`- ${fern} Water the fern\n- ${tap} Fix the tap\n`));
    assert.equal(await b.page.evaluate(() => _taskCode('manual_1')), fern, 'the same code on every device');
    const said = name => list(box).match(new RegExp(`^- \\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\dZ ${name}: (.+)$`, 'm'))?.[1];
    box.put(`${inbox}/name.txt`, 'done: Call home');
    box.put(`${inbox}/twin.txt`, `done: ${twin}`);
    box.put(`${inbox}/rename.txt`, `rename: ${tap} -> Fix the kitchen tap`);
    box.put(`${inbox}/both.txt`, `soon: ${tap.toUpperCase()} Fix the tap`);
    box.put(`${inbox}/what.txt`, 'please do it');
    box.put(`${inbox}/lost.txt`, 'done: #zzzzz');
    // One pass of the assistant's own turn is enough: the answer does not wait for the next backup.
    await a.page.evaluate(() => window._assistantTick(true));
    assert.deepEqual(await a.page.evaluate(() => [...doneIds]), ['manual_4'], 'the code picks one of two twins');
    assert.deepEqual({ twin: said('twin.txt'), rename: said('rename.txt'), both: said('both.txt'), what: said('what.txt'), lost: said('lost.txt') }, {
      twin: 'applied, ' + twin, rename: 'applied, ' + tap, both: 'applied, ' + tap,
      what: 'not applied: not one of the lines below', lost: 'not applied: no open task has that ID or name' });
    assert.equal(said('name.txt'), 'not applied: several tasks have that name, use the ID');
    assert.match(list(box), new RegExp(`Soon\\n- ${tap} Fix the kitchen tap\\n`), 'a renamed task keeps its code');
    // The other device writes the list too: what this one said stays.
    await a.round(); await b.round();
    await b.page.evaluate(() => { manualTasks[0].text = 'Water both ferns'; _saveManual(); });
    await b.round();
    assert.ok(list(box).includes('Water both ferns') && said('twin.txt') === 'applied, ' + twin, 'one device keeps the other\'s answers');
    await a.page.evaluate(() => { document.getElementById('undoToast').classList.remove('show'); Today.use('task-actions')._undoLast(); });
    await a.round(); await a.round(); await b.round();
    assert.equal(said('twin.txt'), 'undone by the person');
    assert.equal(said('what.txt'), 'not applied: not one of the lines below');
    for (const d of [a, b]) { assert.deepEqual(d.errors, []); await d.close(); }
  },

  async 'a note goes from the assistant to the task and back, on both devices'() {
    const box = makeDropbox(), seed = { today_assistant_list: ON, today_manual: TASKS };
    const a = await device(box, seed), b = await device(box, seed);
    await a.round(); await b.round();
    const inbox = `/${DIR(box)}/Inbox`, tap = await a.page.evaluate(() => _taskCode('manual_2'));
    const note = d => d.page.evaluate(() => manualTasks.find(t => t.id === 'manual_2').note);
    const seen = () => list(box).split(`- ${tap} `)[1].match(/^.*\n  Note (~\w{5}): /)?.[1]; // the code the assistant reads
    const later = file => { file.server_modified = new Date().toISOString().replace(/\.\d+/, ''); };
    box.put(`${inbox}/1.txt`, `note: ${tap} -> Asked the plumber.\nWaiting for a reply -> Friday`);
    box.put(`${inbox}/2.txt`, `note: ${tap} -> ${'x'.repeat(1001)}`);
    box.put(`${inbox}/3.txt`, 'note: Water the fern -> <img src=x onerror=alert(1)> see https://example.com/fern.');
    await a.round();
    assert.equal(await note(a), 'Asked the plumber.\nWaiting for a reply -> Friday');
    assert.ok(list(box).includes(`- ${tap} Fix the tap\n  Note ${await seen()}: Asked the plumber.\n    Waiting for a reply -> Friday\n`), list(box));
    assert.match(list(box), / 2\.txt: not applied: the note is longer than 1000 characters/);
    await b.round();
    assert.equal(await note(b), await note(a), 'the note reaches the other device');
    assert.equal(await b.page.evaluate(() => document.querySelectorAll('#manualList .note-indicator:not(.seen)').length), 2);
    const before = seen();
    // The person answers on the other device: the assistant reads it, and an older file does not win.
    await b.page.evaluate(() => Today.use('task-actions').setNote('manual_2', 'Coming on Friday at 9'));
    await b.round(); await a.round();
    assert.equal(await note(a), 'Coming on Friday at 9');
    await a.round(); // the list follows once this device has saved
    assert.ok(list(box).includes(`  Note ${seen()}: Coming on Friday at 9\n`) && seen() !== before);
    box.put(`${inbox}/older.txt`, `note: ${tap} -> Still waiting`); // left before the person's words
    await a.round();
    assert.equal(await note(a), 'Coming on Friday at 9');
    assert.match(list(box), / older\.txt: nothing changed/);
    // Left after the person's words but without having read them: the words stay.
    await new Promise(resolve => setTimeout(resolve, 1100));
    later(box.put(`${inbox}/unread.txt`, `note: ${tap} ${before} -> Still waiting`)); later(box.put(`${inbox}/nocode.txt`, `note: ${tap} -> Still waiting`));
    await a.round();
    assert.equal(await note(a), 'Coming on Friday at 9');
    assert.equal(list(box).match(/ (?:unread|nocode)\.txt: not applied: the note is not the one you read/g).length, 2);
    // Having read them, it may replace them, on both devices.
    later(box.put(`${inbox}/read.txt`, `note: ${tap} ${seen()} -> Coming on Friday at 9. Key is with the neighbour`));
    box.failing = endpoint => endpoint === 'move_v2'; // both devices see the file
    await a.round();
    await b.page.evaluate(() => window._assistantTick(true));
    box.failing = null;
    await a.round(); await b.round(); await a.round();
    for (const d of [a, b]) assert.equal(await note(d), 'Coming on Friday at 9. Key is with the neighbour');
    assert.match(list(box), / read\.txt: applied/);
    await new Promise(resolve => setTimeout(resolve, 1100));
    later(box.put(`${inbox}/4.txt`, `note: ${tap} ${seen().toUpperCase()} -> -`));
    await a.round(); await b.round(); await a.round();
    for (const d of [a, b]) assert.equal(await note(d), undefined, 'a removed note does not come back');
    await a.page.evaluate(() => Today.use('task-actions')._undoLast());
    await a.round(); await b.round();
    for (const d of [a, b]) { assert.equal(await note(d), 'Coming on Friday at 9. Key is with the neighbour', 'undo brings it back'); assert.deepEqual(d.errors, []); await d.close(); }
  },

  async 'the note opens with its task: Focus on a computer, a tap on a phone'() {
    for (const phone of [false, true]) {
      const a = await device(makeDropbox(), { today_manual: [
        { id: 'manual_1', text: 'Ask the lamp shop about a discount', note: 'Requested 450 kr back because of a scratch. Sent 31 December, waiting for a reply. https://example.com/lamp', noteAt: '2026-12-31T09:00:00.000Z' },
        { id: 'manual_2', text: 'Fix the tap' }] }, phone ? { width: 390, height: 844, isMobile: true, hasTouch: true } : { width: 1200, height: 900 });
      const { page } = a, box = '#focusNoteBlock', words = () => page.$eval(box, el => el.hidden ? null : el.querySelector('.task-note-words, .focus-agent-body, textarea')?.textContent);
      const press = async label => { await page.evaluate(label => [...document.querySelectorAll('#focusNoteBlock button')].find(b => b.textContent === label).scrollIntoView({ block: 'center' }), label);
        const button = await page.evaluateHandle(label => [...document.querySelectorAll('#focusNoteBlock button')].find(b => b.textContent === label), label);
        await (phone ? button.tap() : button.click()); await new Promise(resolve => setTimeout(resolve, 250)); };
      const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('today_manual'))[0].note);
      assert.equal(await page.$$eval('#manualList .note-indicator', all => all.length), 1);
      assert.ok(!a.scripts.some(url => url.includes('task-note')), 'the note code waits for the first note');
      const text = '.task[data-taskid="manual_1"] .task-text';
      await (phone ? page.tap(text) : page.click(text));
      await page.waitForFunction(box => document.querySelector(box + ':not([hidden]) .task-note-words'), {}, box);
      await new Promise(resolve => setTimeout(resolve, 700));
      assert.equal(await page.$eval(box + ' a', el => el.href + el.rel), 'https://example.com/lampnoopener');
      assert.ok(await page.$eval('.note-indicator', el => el.classList.contains('seen')));
      const fits = await page.$eval(box, el => { const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.bottom - 14); return r.left >= 0 && r.right <= innerWidth && el.contains(hit); });
      assert.ok(fits, 'the whole note shows');
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `note-${phone ? 'phone' : 'desk'}.png`) });
      await press('edit');
      await page.keyboard.press('Space'); // typing, not a pause of Focus
      await page.$eval(box + ' textarea', el => { el.value = 'They said yes'; el.dispatchEvent(new Event('input')); });
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `note-edit-${phone ? 'phone' : 'desk'}.png`) });
      // A redraw of the list keeps the words being typed.
      await page.evaluate(() => Today.use('connections').renderManual());
      assert.equal(await page.$eval(box + ' textarea', el => el.value), 'They said yes');
      await press('save');
      assert.equal(await words(), 'They said yes'); assert.equal(await stored(), 'They said yes');
      await press('edit');
      await page.$eval(box + ' textarea', el => { el.value = 'Not this'; });
      await page.keyboard.press('Escape'); await new Promise(resolve => setTimeout(resolve, 200));
      assert.equal(await words(), 'They said yes', 'Escape leaves the note as it was, and the task open');
      await press('remove');
      assert.equal(await words(), 'Note removed.'); assert.equal(await stored(), undefined);
      await press('undo');
      assert.equal(await words(), 'They said yes'); assert.equal(await stored(), 'They said yes');
      // Leaving with words half typed keeps them.
      await press('edit');
      await page.$eval(box + ' textarea', el => { el.value = 'They said yes, 450 kr'; });
      await (phone ? page.evaluate(() => Today.use('ready-card').close()) : page.evaluate(() => document.activeElement.blur()).then(() => page.keyboard.press('Escape')));
      await new Promise(resolve => setTimeout(resolve, 900));
      assert.equal(await stored(), 'They said yes, 450 kr');
      await (phone ? page.tap(text) : page.click(text));
      await page.waitForFunction(box => document.querySelector(box + ':not([hidden]) .task-note-words')?.textContent === 'They said yes, 450 kr', {}, box);
      assert.deepEqual(a.errors, []);
      await a.close();
    }
  },

  async 'Undo stays in one place whatever the length of the name, on a phone and beside an open panel'() {
    const NAMES = ['Sow peas', 'Buy orchid fertiliser', 'Ask the garden centre about winter care for ferns'];
    for (const [width, panel] of [[390, false], [1200, false], [1200, true], [900, true]]) {
      const places = new Set(), lines = [];
      const phone = width < 500, a = await device(makeDropbox(), { today_manual: NAMES.map((text, i) => ({ id: 'manual_' + i, text })) }, { width, height: 844, isMobile: phone, hasTouch: phone });
      if (panel) await a.page.evaluate(() => Today.use('sidebar').open('habits'));
      for (const name of NAMES) {
        await a.page.evaluate(text => Today.use('task-actions').applyFromAssistant([{ kind: 'done', text, at: new Date().toISOString() }]), name);
        await a.page.evaluate(() => Promise.all(document.getElementById('undoToast').getAnimations().map(move => move.finished.catch(() => {}))));
        const at = await a.page.evaluate(() => { const box = el => el.getBoundingClientRect(), toast = document.getElementById('undoToast');
          const m = box(document.getElementById('undoMsg')), u = box(toast.querySelector('[data-today-click="tasks.undo"]')), t = box(toast);
          return { docked: document.body.classList.contains('ex-open'), after: u.left - m.right, inside: t.right - u.right, height: m.height, place: [u.left, u.top].map(Math.round).join() }; });
        assert.ok(at.docked === panel && at.after >= 0 && at.inside >= 0, `Undo beside the message at ${width}: ${JSON.stringify(at)}`);
        places.add(at.place); lines.push(at.height);
      }
      assert.equal(places.size, 1, `Undo moves with the name at ${width}: ${[...places].join(' | ')}`);
      assert.ok(lines[0] < lines[2], 'a short message stays on one line');
      assert.deepEqual(a.errors, []);
      await a.close();
    }
  },

  async 'the row fits small screens'() {
    for (const [width, theme] of [[320, 'dark'], [390, 'light'], [1200, 'dark']]) for (const on of [false, true]) {
      const box = makeDropbox(), a = await device(box, { today_theme: theme, theme, today_manual: TASKS, ...(on ? { today_assistant_list: ON } : {}) },
        { width, height: 844, isMobile: width < 500, hasTouch: width < 500 });
      if (on) { await a.round(); box.put(`/${DIR(box)}/Inbox/n.txt`, 'add: Buy stamps for the holiday cards'); await a.round();
        if (SHOTS) await a.page.screenshot({ path: join(SHOTS, `list-${width}.png`) }); }
      await a.openConnections();
      await a.page.evaluate(() => { document.querySelector('.assistant-row').scrollIntoView({ block: 'center' }); });
      await new Promise(resolve => setTimeout(resolve, SHOTS ? 900 : 100));
      assert.ok(await a.page.evaluate(() => !!document.querySelector('#aiConfigSection .assistant-row') && !document.querySelector('#connectionsContainer .assistant-row')), 'in the AI section');
      const gaps = await a.page.evaluate(() => { const rows = [...document.querySelectorAll('#aiProviderRows .connection-row, .assistant-row')].map(el => el.getBoundingClientRect());
        return rows.slice(1).map((row, i) => Math.round(row.top - rows[i].bottom)); });
      assert.equal(new Set(gaps).size, 1, 'even gaps: ' + gaps);
      const fits = await a.page.evaluate(() => [...document.querySelectorAll('.assistant-row, .assistant-row :not(.switch)')].filter(el => el.scrollWidth > el.clientWidth + 1 && el.clientWidth).map(el => el.className));
      if (SHOTS) await a.page.screenshot({ path: join(SHOTS, `row-${width}-${on ? 'on' : 'off'}.png`) });
      assert.deepEqual(fits, [], `${width}px`);
      await a.close();
    }
  },

  async 'loaded only when needed, and available offline'() {
    const [index, sw, dropbox] = await Promise.all(['index.html', 'sw.js', 'assets/dropbox.js'].map(file => readFile(join(ROOT, file), 'utf8')));
    assert.ok(!index.includes('assistant-inbox.js') && dropbox.includes("import('./assistant-inbox.js')"));
    assert.ok(sw.includes("'/assets/assistant-inbox.js'"));
  },
};

let failed = 0;
const queue = Object.entries(cases);
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let next; (next = queue.shift());) {
    try { await next[1](); console.log('  ✓ ' + next[0]); }
    catch (error) { failed++; console.error('✗ FAIL — ' + next[0] + '\n' + error.stack); }
  }
}));
await browser.close();
server.close();
if (failed) process.exit(1);
console.log('assistant-inbox test passed');
