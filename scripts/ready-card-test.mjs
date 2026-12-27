// The ready card: one ✦ per task opens email and web answers on phone and desktop.
// Real clicks, keys and touches; fictional answers; no lookup may start from a tap.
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
const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new', args: ['--no-first-run', '--disable-extensions'] });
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
    web.forEach((n, i) => localStorage.setItem('agent_enrichment_' + ids[n], JSON.stringify({ v: 3, state: 'success', taskText: text(n), boardId: '', fetchedAt: Date.now() - 8000 + i,
      card: { icon: '↗', headline: 'Answer ' + n, body: 'Open until 18:00', cta: { label: 'Website', href: 'https://example.com/' + n } } })));
    appMemory.mailMatches = [];
    _gmailRestoreAllIndicators(); _agentRestoreAllIndicators();
    window.__calls.length = 0;
  }, { mail, web, ids: TEXTS.map((_, n) => id(n)) });
  const finish = async label => { assert.deepEqual(errors, []); ok(label); await context.close(); };
  return { page, finish };
}
const visibleStar = (page, n) => page.evaluateHandle(selector => [...document.querySelectorAll(selector + ' [data-today-click="ready.open"]')].find(el => el.getClientRects().length), row(n));
const card = page => page.evaluate(() => {
  const el = document.querySelector('.ready-card'), shown = s => { const block = el?.querySelector(s); return !!block && !block.hidden && block.getClientRects().length > 0; };
  return { task: el?.dataset.forTask || null, under: el?.previousElementSibling?.dataset.taskid || null, mail: shown('#focusGmailBlock'), web: shown('#focusAgentBlock'),
    count: document.querySelectorAll('.ready-card').length, focus: !!document.querySelector('.task.focused') };
});
const filled = (page, block) => page.waitForFunction(block => { const el = document.querySelector('.ready-card ' + block); return el && !el.hidden && el.textContent.trim(); }, { timeout: 5000 }, block);
const seen = (page, n) => page.evaluate(selector => [...document.querySelectorAll(selector + ' [data-today-click="ready.open"]')].map(el => el.classList.contains('seen')).join(), row(n));

const checks = [
  async () => {
    const { page, finish } = await open();
    assert.equal(await page.$$eval(row(0) + ' .ai-star', els => els.filter(el => el.getClientRects().length).length), 1, 'email and web share one star');
    const wrap = () => page.$eval(row(0), el => el.getBoundingClientRect().height), plain = await page.$eval(row(2), el => el.getBoundingClientRect().height);
    assert.ok(Math.abs(await wrap() - plain) < 1, 'the star adds no row height');
    await (await visibleStar(page, 0)).click();
    await filled(page, '#focusGmailBlock'); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(0), under: id(0), mail: true, web: true, count: 1, focus: false });
    assert.equal(await page.$eval('.ready-card .focus-gmail-context', el => el.firstElementChild.className), 'focus-gmail-detail', 'the answer comes before its source');
    assert.equal(await seen(page, 0), 'true,true');
    // The app writes its own morning note around now on a slow machine; that is not the card's doing.
    assert.deepEqual(await page.evaluate(() => window.__calls.filter(call => !call.includes('Morning check-in'))), [], 'opening starts no lookup');
    const records = await page.evaluate(() => appMemory.mailMatches.map(r => [r.taskId, r.source || 'mail', !!r.opened, !!r.seen]));
    assert.deepEqual(records, [[id(0), 'mail', true, true], ['web:' + id(0), 'web', true, true]]);
    await (await visibleStar(page, 1)).click(); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false });
    await (await visibleStar(page, 1)).click();
    assert.equal((await card(page)).task, null, 'a second click closes it');
    await finish('desktop: a click on the ✦ opens email and web in one card, answer first, without Focus or a lookup, and records it');
  },
  async () => {
    const { page, finish } = await open();
    await page.focus(row(1) + ' [data-today-click="ready.open"]'); await page.keyboard.press('Enter'); await filled(page, '#focusAgentBlock');
    assert.equal(await page.$eval(row(1) + ' [data-today-click="ready.open"]', el => el.getAttribute('aria-expanded')), 'true');
    await page.keyboard.press('Escape');
    assert.equal((await card(page)).task, null);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.todayClick), 'ready.open', 'focus returns to the star');
    await page.keyboard.press('Enter'); await filled(page, '#focusAgentBlock');
    await page.evaluate(() => Today.use('connections').renderManual());
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false }, 'a redraw keeps the card');
    await page.click('.ready-card [data-today-click="enrichment.feedback"]');
    assert.equal(await page.$(row(1) + ' [data-today-click="ready.open"]'), null, 'a rejected answer takes its star away');
    assert.equal(await page.evaluate(() => appMemory.mailMatches.find(r => r.taskId.startsWith('web:')).rejected), true);
    await page.click('.ready-card [data-today-click="enrichment.feedback"]'); await page.waitForSelector(row(1) + ' [data-today-click="ready.open"]');
    assert.equal(await page.evaluate(() => appMemory.mailMatches.find(r => r.taskId.startsWith('web:')).rejected), false, 'undo clears the rejection');
    await page.click('.ready-card [data-today-click="enrichment.feedback"]'); await page.click('.header-left, .subheader');
    assert.equal((await card(page)).task, null, 'a leftover card closes on the next tap elsewhere');
    await finish('keyboard, redraw, not useful, undo and closing all work');
  },
  async () => {
    const { page, finish } = await open();
    await (await visibleStar(page, 0)).click(); await filled(page, '#focusGmailBlock');
    await page.click(row(1) + ' .task-text');
    await page.waitForFunction(() => document.querySelector('.focus-timer.open'));
    assert.equal((await card(page)).count, 0, 'Focus closes the card');
    await page.waitForFunction(() => !document.querySelector('.focus-timer #focusAgentBlock').hidden);
    await page.evaluate(selector => document.querySelector(selector + ' [data-today-click="ready.open"]').click(), row(1));
    assert.equal((await card(page)).count, 0, 'the star opens no second copy in Focus');
    assert.ok(await page.$('.focus-timer.open'), 'and does not end Focus');
    assert.equal(await page.evaluate(() => window.__calls.some(call => call.includes('focus suggestion')) || /\bask\b/.test(document.querySelector('.focus-timer').textContent)), false, 'Ask is gone');
    await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('.task.focused') && !window._focusJustExited);
    await page.click(row(0) + ' .task-text'); await page.waitForFunction(() => document.querySelector('.focus-timer.open'));
    await page.keyboard.press('Escape');
    await page.evaluate(selector => document.querySelector(selector + ' [data-today-click="ready.open"]').click(), row(1)); // while the timer is still leaving
    assert.equal((await card(page)).task, id(1)); await filled(page, '#focusAgentBlock');
    assert.equal(await page.$$eval('#focusAgentBlock, #focusGmailBlock', els => els.length), 2, 'each block exists once');
    await page.waitForFunction(() => !document.querySelector('.task.focused') && !window._focusJustExited);
    assert.equal((await card(page)).web, true, 'the leaving timer does not empty the card');
    await page.click(row(1) + ' .task-check');
    await page.waitForFunction(() => !document.querySelector('.ready-card'));
    assert.equal(await page.$$eval('.focus-timer #focusAgentBlock, .focus-timer #focusGmailBlock', els => els.length), 2, 'the timer has its blocks back');
    await finish('Focus and the card never show the same answer twice; finishing the task closes the card');
  },
  async () => {
    const { page, finish } = await open({ mail: [], web: [0, 1, 3, 4] });
    const shown = () => page.evaluate(() => [...document.querySelectorAll('.task')].filter(el => el.querySelector('[data-today-click="ready.open"]')?.getClientRects().length).map(el => Number(el.dataset.taskid.at(-1))));
    assert.deepEqual(await shown(), [1, 3, 4], 'three newest');
    await (await visibleStar(page, 4)).click(); await filled(page, '#focusAgentBlock');
    await (await visibleStar(page, 4)).click();
    assert.deepEqual(await shown(), [0, 1, 3, 4], 'opening one lets the next through');
    await finish('at most three unopened stars; the next appears once one is opened');
  },
  async () => {
    const { page, finish } = await open({ phone: true });
    const star = await visibleStar(page, 1), box = await star.boundingBox();
    assert.ok(box.width >= 24 && box.height >= 24, 'tap target');
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await filled(page, '#focusAgentBlock');
    assert.deepEqual(await card(page), { task: id(1), under: id(1), mail: false, web: true, count: 1, focus: false }, 'web answers open on the phone too');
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
    await finish('phone: a tap opens the card, holding the star never drags, and dragging a row keeps the card with its task');
  },
];

try {
  await runSideBySide(checks);
  console.log('\nReady card tests passed.');
} finally { await browser.close(); server.close(); }
