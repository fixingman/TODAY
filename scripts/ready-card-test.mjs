// What is ready on a task opens by tapping the task, never its ✦: Focus on desktop, one card on
// a phone. Real clicks, keys and touches; fictional answers; opening a found answer starts no lookup.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { runSideBySide, waitForAppReady } from './browser-fixture.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const URL_BASE = `http://localhost:${server.address().port}`;
const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new', // Dev CI's Linux has no mouse; the desktop checks need its hover styles.
  args: ['--no-first-run', '--disable-extensions', '--blink-settings=availableHoverTypes=2,primaryHoverType=2,availablePointerTypes=4,primaryPointerType=4'] });
const ok = message => console.log('  ✓ ' + message);
const id = n => 'manual_170000000000' + n;
const row = n => `.task[data-taskid="${id(n)}"]`;
const TEXTS = ['Reply to Nora about the lease', 'Find hours for the tile shop', 'Water the plants', 'Find a frame for the poster', 'Find train times to Aarhus'];

// mail / web: task numbers that have an answer ready, oldest first.
async function open({ phone = false, mail = [0], web = [0, 1] } = {}) {
  const context = await browser.createBrowserContext(), page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewport(phone ? { width: 375, height: 760, isMobile: true, hasTouch: true } : { width: 1100, height: 900 });
  await page.evaluateOnNewDocument(({ phone, tasks }) => {
    const native = window.matchMedia.bind(window), input = { '(hover: hover)': !phone, '(hover: none)': phone, '(pointer: fine)': !phone, '(pointer: coarse)': phone };
    window.matchMedia = query => Object.hasOwn(input, query) ? { matches: input[query], media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : native(query);
    if (!localStorage.getItem('today_manual')) for (const [key, value] of Object.entries({ splash_shown_at: String(Date.now()), today_manual: JSON.stringify(tasks),
      today_ai_provider: 'claude', today_ai_key_claude: 'fictional-key', gmail_access_token: 'fictional', gmail_refresh_token: 'fictional-grant', gmail_token_expiry: String(Date.now() + 36e5) })) localStorage.setItem(key, value);
    const original = window.fetch.bind(window);
    window.__calls = [];
    window.fetch = (url, options) => /netlify|googleapis/.test(String(url))
      ? (window.__calls.push(String(url) + ' ' + (options?.body || '')), Promise.resolve({ ok: true, status: 200, json: async () => ({ threads: [], content: '', card: null }) })) : original(url, options);
    // Before noon the morning note slides in above the list and moves a star between measuring and tapping it.
    localStorage.setItem('day_nudge_dismissed_' + new Date().toLocaleDateString('sv'), '1');
    // Once idle, the app rechecks mail for open tasks. Spend only that allowance, so a lookup the card starts still shows up.
    localStorage.setItem('gmail_daily_v1', JSON.stringify({ day: new Date().toLocaleDateString('sv'), total: 20, recheck: 20 }));
  }, { phone, tasks: TEXTS.map((text, n) => ({ id: id(n), text })) });
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded' });
  await waitForAppReady(page, { timeout: 30000, label: 'Ready card fixture', ready: () => Today.has('ready-card') && !!document.querySelector('.task') });
  await page.evaluate(async ({ mail, web, ids }) => {
    dropboxAutoSave = () => {};
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.origin + '\0fictional-grant'));
    const connectionKey = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join(''), text = n => manualTasks[n].text;
    for (const n of mail) localStorage.setItem('gmail_enrichment_' + ids[n], JSON.stringify({ taskText: text(n), ownerPolicy: 'owner-v2', connectionKey, matchPolicy: 'judge-v1',
      fetchedAt: Date.now() - 9000, threadId: 'thread' + n, messageId: n + '@example.test', subject: 'Lease', from: 'Nora <nora@example.test>', replyFrom: 'Nora <nora@example.test>',
      date: 'Mon, 21 Dec 2026 10:00:00 +0100', snippet: 'Could you confirm the date', detail: 'Date needed by 31 December' }));
    web.forEach((n, i) => localStorage.setItem('agent_enrichment_' + ids[n], JSON.stringify({ v: 4, state: 'success', taskText: text(n), boardId: '', fetchedAt: Date.now() - 8000 + i,
      card: { icon: '↗', headline: 'Answer ' + n, body: 'Open until 18:00', cta: { label: 'Website', href: 'https://example.com/' + n } } })));
    appMemory.mailMatches = [];
    _gmailRestoreAllIndicators(); _agentRestoreAllIndicators();
    window.__calls.length = 0;
  }, { mail, web, ids: TEXTS.map((_, n) => id(n)) });
  const finish = async label => { assert.deepEqual(errors, []); ok(label); await context.close(); };
  return { page, finish };
}
// A phone looks again on its own; a computer waits for Focus.
const lookAgain = async phone => {
  const { page, finish } = await open({ phone, mail: [], web: [1] });
  const result = await page.evaluate(async () => {
    const web = () => window.__calls.filter(c => c.includes('task-enrich')).map(c => JSON.parse(c.slice(c.indexOf(' ') + 1)).taskText), look = () => Today.use('task-enrich').lookAgain();
    const base = window.fetch, answers = [];
    window.fetch = (url, options) => /task-enrich$/.test(String(url)) ? (base(url, options), new Promise(done => answers.push(() => done({ ok: true, status: 200,
      json: async () => ({ card: { icon: '↗', headline: 'Found later', body: 'Open until 18:00', cta: null } }) })))) : base(url, options);
    const until = async test => { for (let i = 0; i < 100 && !test(); i++) await new Promise(r => setTimeout(r, 20)); };
    const running = look(); look();
    await until(() => answers.length);
    const id = manualTasks.find(t => t.text === web()[0])?.id, row = () => document.querySelector('.task[data-taskid="' + id + '"]');
    if (!id) { await running; return { asked: web() }; }
    row().classList.add('dragging'); const before = row().innerHTML;
    answers.shift()(); await until(() => answers.length); await new Promise(r => setTimeout(r, 100));
    const untouched = row().innerHTML === before && row().classList.contains('dragging');
    row().classList.remove('dragging'); await until(() => row().querySelector('.agent-indicator'));
    const star = !!row().querySelector('.agent-indicator'), focus = !!document.querySelector('.task.focused, .ready-card');
    let more = true; running.then(() => { more = false; }); await until(() => { answers.shift()?.(); return !more; });
    const asked = web(); await look();
    return { asked, again: web().length - asked.length, untouched, star, focus, spent: JSON.parse(localStorage.getItem('agent_looks_v1')).n };
  });
  if (phone) assert.deepEqual(result, { asked: [TEXTS[0], TEXTS[3], TEXTS[4]], again: 0, untouched: true, star: true, focus: false, spent: 3 });
  else assert.deepEqual(result, { asked: [] });
  await finish(phone ? 'phone: up to 3 open tasks a day get a quiet look; a row being dragged is left alone and nothing opens' : 'computer: no quiet look, Focus does it');
};
const visibleStar = (page, n) => page.evaluateHandle(selector => [...document.querySelectorAll(selector + ' [data-today-click="ready.open"]')].find(el => el.getClientRects().length), row(n));
const tapWords = async (page, n) => { const box = await (await page.$(row(n) + ' .task-text')).boundingBox(); await page.touchscreen.tap(box.x + 20, box.y + 8); };
const focused = page => page.waitForFunction(() => document.querySelector('.focus-timer.open'), { timeout: 5000 });
const leave = async page => { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('.task.focused') && !window._focusJustExited); };
const inFocus = page => page.evaluate(() => { const has = id => { const el = document.querySelector('.focus-timer #' + id); return !!el && !el.hidden && !!el.textContent.trim(); };
  return { task: document.querySelector('.task.focused')?.dataset.taskid || null, mail: has('focusGmailBlock'), web: has('focusAgentBlock'), cards: document.querySelectorAll('.ready-card').length }; });
const card = page => page.evaluate(() => {
  const el = document.querySelector('.ready-card'), shown = s => { const block = el?.querySelector(s); return !!block && !block.hidden && block.getClientRects().length > 0; };
  return { task: el?.dataset.forTask || null, under: el?.previousElementSibling?.dataset.taskid || null, mail: shown('#focusGmailBlock'), web: shown('#focusAgentBlock'),
    count: document.querySelectorAll('.ready-card').length, focus: !!document.querySelector('.task.focused') };
});
const filled = (page, block) => page.waitForFunction(block => { const el = document.querySelector('.ready-card ' + block); return el && !el.hidden && el.textContent.trim(); }, { timeout: 5000 }, block);
const seen = (page, n) => page.evaluate(selector => [...document.querySelectorAll(selector + ' :is(.gmail-indicator, .agent-indicator)')].map(el => el.classList.contains('seen')).join(), row(n));

const checks = [
  async () => {
    const { page, finish } = await open();
    assert.equal(await page.$$eval(row(0) + ' .ai-star', els => els.filter(el => el.getClientRects().length).length), 1, 'email and web share one star');
    const height = n => page.$eval(row(n), el => el.getBoundingClientRect().height);
    assert.ok(Math.abs(await height(0) - await height(2)) < 1, 'the star adds no row height');
    assert.equal(await page.$('.task [data-today-click="ready.open"]'), null, 'on desktop the star is a mark, not a control');
    const star = await page.$$eval(row(0) + ' .ai-star', els => { const r = els.find(el => el.getClientRects().length).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.mouse.click(...star); await focused(page); // right on the star: the same as the words
    await page.waitForFunction(() => ['focusGmailBlock', 'focusAgentBlock'].every(id => document.querySelector('.focus-timer #' + id)?.textContent.trim()));
    assert.deepEqual(await inFocus(page), { task: id(0), mail: true, web: true, cards: 0 });
    assert.equal(await page.$eval('.focus-timer .focus-gmail-context', el => el.firstElementChild.className), 'focus-gmail-detail', 'the answer comes before its source');
    assert.equal(await seen(page, 0), 'true,true');
    // The app writes its own morning note around now on a slow machine; that is not Focus's doing.
    assert.deepEqual(await page.evaluate(() => window.__calls.filter(call => !call.includes('Morning check-in'))), [], 'showing found answers starts no lookup');
    const records = await page.evaluate(() => appMemory.mailMatches.map(r => [r.taskId, r.source || 'mail', !!r.opened, !!r.seen]));
    assert.deepEqual(records, [[id(0), 'mail', true, true], ['web:' + id(0), 'web', true, true]]);
    await leave(page);
    await page.focus(row(1)); await page.keyboard.press('Enter'); await focused(page);
    await page.waitForFunction(() => document.querySelector('.focus-timer #focusAgentBlock').textContent.trim());
    const next = await inFocus(page); assert.equal(next.task, id(1)); assert.equal(next.web, true); assert.equal(next.cards, 0);
    assert.equal(/\bask\b/.test(await page.$eval('.focus-timer', el => el.textContent)), false, 'Ask is gone');
    await finish('desktop: clicking the task, even right on its ✦, or Enter shows email and web in Focus, answer first, without a lookup, and records it');
  },
  async () => {
    const { page, finish } = await open({ mail: [], web: [0, 1, 3, 4] });
    const shown = () => page.evaluate(() => [...document.querySelectorAll('.task')].filter(el => el.querySelector('.agent-indicator')?.getClientRects().length).map(el => Number(el.dataset.taskid.at(-1))));
    assert.deepEqual(await shown(), [1, 3, 4], 'three newest');
    await page.click(row(4) + ' .task-text'); await focused(page); await leave(page);
    assert.deepEqual(await shown(), [0, 1, 3, 4], 'opening one lets the next through');
    await finish('at most three unopened stars; the next appears once one is opened in Focus');
  },
  async () => {
    const { page, finish } = await open({ phone: true });
    await tapWords(page, 2); assert.equal((await card(page)).count, 0, 'a task without a star has nothing to open');
    await tapWords(page, 0); await filled(page, '#focusGmailBlock'); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(0), under: id(0), mail: true, web: true, count: 1, focus: false });
    assert.equal(await seen(page, 0), 'true,true');
    assert.deepEqual(await page.evaluate(() => window.__calls.filter(call => !call.includes('Morning check-in'))), [], 'opening starts no lookup');
    assert.deepEqual(await page.evaluate(() => appMemory.mailMatches.map(r => [r.taskId, !!r.opened])), [[id(0), true], ['web:' + id(0), true]]);
    await tapWords(page, 1); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false }, 'one card at a time');
    await tapWords(page, 1); assert.equal((await card(page)).count, 0, 'a second tap closes it');
    // A screen reader reaches the same card through the star.
    await page.focus(row(1) + ' [data-today-click="ready.open"]'); await page.keyboard.press('Enter'); await filled(page, '#focusAgentBlock');
    assert.equal(await page.$eval(row(1) + ' [data-today-click="ready.open"]', el => el.getAttribute('aria-expanded')), 'true');
    await page.keyboard.press('Escape'); assert.equal((await card(page)).count, 0);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.todayClick), 'ready.open', 'focus returns to the star');
    await page.click(row(1) + ' .task-check'); await page.click(row(1) + ' .task-check'); assert.equal((await card(page)).count, 0, 'the checkbox opens nothing');
    await tapWords(page, 1); await filled(page, '#focusAgentBlock');
    await page.evaluate(() => Today.use('connections').renderManual());
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false }, 'a redraw keeps the card');
    const reject = () => page.click('.ready-card [data-today-click="enrichment.feedback"]'), rejected = () => page.evaluate(() => appMemory.mailMatches.find(r => r.taskId === 'web:manual_1700000000001').rejected);
    await reject(); assert.equal(await page.$(row(1) + ' [data-today-click="ready.open"]'), null, 'a rejected answer takes its star away'); assert.equal(await rejected(), true);
    await reject(); await page.waitForSelector(row(1) + ' [data-today-click="ready.open"]'); assert.equal(await rejected(), false, 'undo clears the rejection');
    await page.click(row(1) + ' .task-check'); await page.waitForFunction(() => !document.querySelector('.ready-card')); // finishing closes it
    await page.click(row(1) + ' .task-check'); await page.waitForSelector(row(1) + ' [data-today-click="ready.open"]'); await page.focus(row(1) + ' [data-today-click="ready.open"]'); await page.keyboard.press('Enter'); await filled(page, '#focusAgentBlock');
    await reject(); await page.click('.header-left, .subheader'); assert.equal((await card(page)).count, 0, 'a leftover card closes on the next tap elsewhere');
    await finish('phone: tapping the words opens and closes one card; redraw, not useful, undo, screen reader and finishing the task all work');
  },
  async () => {
    const { page, finish } = await open({ phone: true });
    const star = await visibleStar(page, 1), box = await star.boundingBox();
    assert.ok(box.width >= 24 && box.height >= 24, 'tap target');
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false }, 'a tap that lands on the star opens the same card, once');
    // Holding the star is not a drag; holding the row is.
    const hold = async (x, y, move) => { const touch = await page.touchscreen.touchStart(x, y); await new Promise(r => setTimeout(r, 550));
      const ghost = await page.evaluate(() => !!document.querySelector('.touch-drag-ghost'));
      if (move) for (let step = 1; step <= 8; step++) { await touch.move(x, y + move * step / 8); await new Promise(r => setTimeout(r, 40)); }
      const under = (await card(page)).under; await touch.end(); await new Promise(r => setTimeout(r, 400)); return { ghost, under }; };
    const again = await (await visibleStar(page, 0)).boundingBox();
    assert.equal((await hold(again.x + again.width / 2, again.y + again.height / 2)).ghost, false, 'holding the star never drags');
    if ((await card(page)).task !== id(1)) { await (await visibleStar(page, 1)).tap(); await filled(page, '#focusAgentBlock'); }
    const text = await (await page.$(row(0) + ' .task-text')).boundingBox(), last = await (await page.$(row(2))).boundingBox();
    const drag = await hold(text.x + 20, text.y + 8, last.y + last.height / 2 - text.y);
    assert.equal(drag.ghost, true, 'holding the row still drags');
    assert.equal(drag.under, id(1), 'the card stays under its task while rows move');
    const after = await page.evaluate(() => ({ dom: [...document.querySelectorAll('#manualList .task:not(.touch-drag-ghost)')].map(el => el.dataset.taskid), saved: manualTasks.map(t => t.id) }));
    assert.deepEqual(after.dom, after.saved); assert.notEqual(after.saved[0], id(0), 'the drag changed the order');
    assert.equal((await card(page)).under, id(1), 'and after dropping');
    await finish('phone: holding the star never drags, and dragging a row keeps the card with its task and opens no other');
  },
  () => lookAgain(true),
  () => lookAgain(false),
];

try {
  await runSideBySide(checks);
  console.log('\nReady card tests passed.');
} finally { await browser.close(); server.close(); }
