// TODAY — season pictures, notes and poems (seasons.js, season-data.js, seasons.css)
//
// Data: 72 seasons on the app's own dates, both pictures present and small enough, reviewed
//   poems and notes; a season poem shows on its first day only and never in the daily pool;
//   the app and the shared-poem edge function agree on every day of a year.
// Splash: picture on a wide and a tall screen, subject room above the logo, no movement after
//   the reveal; slow files or pictures never hold the logo; a missing picture leaves the colour, missing files leave the plain splash.
// About: week line every day, note opens by keyboard, survives a refresh, offline fallback.
// Offline: only this season's picture and the next are stored, and they are served offline.
//
// Run from repo root:  node scripts/seasons-test.mjs
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createServer } from 'node:http';
import { readFile, stat, readdir } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { installFixtureClock, waitForAppReady } from './browser-fixture.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFile(join(ROOT, path), 'utf8');
const ok = message => console.log('  ✓ ' + message);
const list = (source, name) => vm.runInNewContext(source + `;JSON.stringify(${name})`);
const [seasonSource, poemSource, utilSource, modelSource] = await Promise.all(
  ['assets/season-data.js', 'assets/poems.js', 'assets/poem-utils.js', 'assets/noticed-model.js'].map(read));
const SEASONS = JSON.parse(list(seasonSource, 'SEASONS')), POEMS = JSON.parse(list(poemSource, 'POEMS'));

// ── Data ─────────────────────────────────────────────────────────────────────
{
  const model = { window: {} };
  model.window.Today = { define(_name, api) { model.api = api; } };
  vm.runInNewContext(modelSource, model);
  assert.deepEqual(SEASONS.map(s => s.day), [...model.api.microSeasons].map(m => m.date), 'same seasons, same order as noticed-model');
  const files = new Set(await readdir(join(ROOT, 'assets/seasons')));
  assert.equal(files.size, 144, 'exactly one wide and one tall picture per season');
  for (const [i, season] of SEASONS.entries()) {
    const at = season.day;
    for (const shape of ['wide', 'tall']) {
      const name = `${String(i + 1).padStart(2, '0')}-${shape}.webp`;
      assert.ok(files.has(name), `${name} exists`);
      assert.ok((await stat(join(ROOT, 'assets/seasons', name))).size < 800 * 1024, `${name} stays under 800 KB`);
    }
    assert.match(season.page, /^[a-z-]+$/, at + ' page');
    const rgb = season.deep.split(' ').map(Number);
    assert.ok(rgb.length === 3 && rgb.every(v => v >= 0 && v <= 70), at + ' deep colour is dark enough for the words');
    const sentences = season.note.split(/[.!?]["”]?(?:\s|$)/).filter(Boolean).length;
    assert.ok(sentences >= 2 && season.note.length <= 260, at + ' note is short');
    assert.doesNotMatch(season.note + (season.poem?.text || ''), /['"]/, at + ' uses curly quotes');
    if (season.poem) {
      const lines = season.poem.text.split('\n').filter(line => line.trim()).length;
      assert.ok(season.poem.author && season.poem.source && lines >= 2 && lines <= 8, at + ' poem shape');
    }
  }
  const poems = SEASONS.filter(s => s.poem);
  assert.equal(poems.length, 63, '63 reviewed season poems; nine seasons keep the daily poem');
  const key = text => text.toLowerCase().replace(/[^\p{L}]/gu, '');
  const seen = new Set(POEMS.map(p => key(p.text)));
  for (const { day, poem } of poems) {
    assert.ok(!seen.has(key(poem.text)), day + ' poem is stored once and stays out of the daily pool');
    seen.add(key(poem.text));
  }
  assert.deepEqual(SEASONS.filter(s => s.credit).map(s => s.day), ['01-20', '02-19'], 'pictures whose licence asks for credit');
  ok('72 seasons: dates, pictures, notes and 63 poems, none repeated in the daily pool');
}

// ── The app and the shared page choose the same poem ─────────────────────────
{
  const { default: edge } = await import('../netlify/edge-functions/poem.js');
  const pick = (date, timezone) => vm.runInNewContext(
    `${poemSource};${seasonSource};${utilSource};_isSouthernTimezone = () => ${timezone === 'south'};JSON.stringify(_poemForDate(${JSON.stringify(date)}))`);
  const realFetch = globalThis.fetch;
  try {
    let missing = false;
    globalThis.fetch = async url => String(url).endsWith('season-data.js')
      ? new Response(missing ? '' : seasonSource, { status: missing ? 404 : 200 }) : new Response(poemSource);
    const shared = async date => (await (await edge(new Request('https://today.test/poem.html?date=' + date),
      { next: async () => new Response('<meta property="og:description" content="">', { headers: { 'content-type': 'text/html' } }) })).text());
    const attr = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const dates = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10));
    for (const date of dates) {
      const poem = JSON.parse(pick(date)), own = SEASONS.find(s => s.day === date.slice(5))?.poem;
      if (own) assert.equal(poem.text, own.text, date + ' shows its season poem');
      else assert.ok(POEMS.some(p => p.text === poem.text), date + ' shows a daily poem');
      const start = attr(poem.text.replace(/\n/g, ' ')).slice(0, 60);
      assert.ok((await shared(date)).includes(start), date + ' shared page agrees');
    }
    assert.equal(JSON.parse(pick('2028-01-10', 'south')).text, SEASONS[37].poem.text, 'Southern Hemisphere is half a year on');
    missing = true;
    assert.match(await shared('2026-12-27'), /content="[^"]{20,}/, 'without the season file the shared page keeps the daily poem');
  } finally { globalThis.fetch = realFetch; }
  ok('season poem on its first day only; app and shared page agree on all 366 days');
}

// ── Browser ──────────────────────────────────────────────────────────────────
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
  '.woff2': 'font/woff2', '.css': 'text/css', '.webp': 'image/webp' };
let down = false; // a page set offline does not cut off its service worker, so the server hangs up
const server = createServer(async (req, res) => {
  if (down) return req.socket.destroy();
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const BASE = `http://localhost:${server.address().port}`;
const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new', args: ['--no-first-run', '--disable-extensions'] });
const DESK = { width: 1440, height: 900 }, PHONE = { width: 375, height: 812, isMobile: true, hasTouch: true };

async function open(iso, viewport, { splash = true, block, slow, worker = false, stored = !worker } = {}) {
  const context = await browser.createBrowserContext(), page = await context.newPage(), errors = [];
  let held = []; // `slow` requests wait here until the test calls arrive()
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateTimezone('Europe/Istanbul');
  await page.setViewport(viewport);
  const epoch = new Date(iso + 'T06:00:00Z').getTime();
  await installFixtureClock(page, epoch);
  await page.evaluateOnNewDocument((skip, at, stored) => {
    // A returning device: the splash waits for stored season files, not for a first download.
    if (stored) Object.defineProperty(navigator.serviceWorker, 'controller', { get: () => ({ postMessage() {} }) });
    if (skip) localStorage.setItem('splash_shown_at', String(at));
    if (!localStorage.getItem('today_daily_history'))
      localStorage.setItem('today_daily_history', JSON.stringify([{ date: new Date(at).toISOString().slice(0, 10), tasks: 2, focusMins: 25 }]));
  }, !splash, epoch, stored);
  if (!worker || block || slow) {
    await page.setRequestInterception(true);
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if ((!worker && path === '/sw.js') || block?.test(path)) request.respond({ status: 404, body: '' });
      else if (held && slow?.test(path)) held.push(request);
      else request.continue();
    });
  }
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  const arrive = () => { const waiting = held; held = null; return Promise.all(waiting.map(request => request.continue())); };
  return { page, errors, arrive, close: () => context.close() };
}
const splashState = page => page.evaluate(() => {
  const box = selector => document.querySelector(selector)?.getBoundingClientRect();
  const splash = document.getElementById('splash'), art = document.querySelector('.season-art');
  return {
    background: getComputedStyle(splash).backgroundColor,
    picture: art ? getComputedStyle(art).backgroundImage : '', artBottom: box('.season-art')?.bottom,
    logoTop: box('#splash-logo').top, end: box('#splash-inner').bottom,
    poem: document.querySelector('.splash-poem-text').textContent, author: document.querySelector('#splash-poem .poem-author').textContent,
  };
});
const revealed = page => page.waitForFunction(() => document.getElementById('splash-logo')?.style.visibility === 'visible', { timeout: 15000, polling: 50 });
const poemShown = page => page.waitForFunction(() => document.getElementById('splash-poem')?.classList.contains('visible'), { timeout: 15000, polling: 50 });

async function pictureSplash(label, viewport, shape) {
  const { page, errors, close } = await open('2026-12-27', viewport);
  await revealed(page);
  const first = await splashState(page);
  await poemShown(page); await page.waitForSelector('.season-art');
  const later = await splashState(page);
  assert.equal(later.logoTop, first.logoTop, label + ': nothing moves after the logo shows');
  assert.equal(first.background, 'rgb(16, 15, 17)', label + ': deep colour from the picture');
  assert.match(later.picture, new RegExp(`/assets/seasons/71-${shape}\\.webp`), label + ': its own picture');
  assert.match(later.poem, /Well rests the ruddy deer/, label + ': season poem');
  if (shape === 'tall') {
    assert.ok(first.logoTop >= viewport.height * 0.45, 'phone: the picture has the top of the screen');
    assert.ok(first.end <= viewport.height, 'phone: the whole poem fits');
    assert.ok(Math.abs(later.artBottom - later.logoTop - 52) <= 2, 'phone: the picture runs down behind the logo');
  }
  assert.deepEqual(errors, []);
  await close();
  ok(label + ' splash: colour, picture and season poem, still after the reveal');
}
// Slow files or a slow picture never hold the logo, and arriving late never moves it.
async function slowSplash(label, slow, poem) {
  const { page, errors, arrive, close } = await open('2026-12-27', PHONE, { slow, stored: poem });
  await page.evaluate(() => { window.shift = 0;
    new PerformanceObserver(list => { for (const e of list.getEntries()) window.shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await revealed(page);
  const first = await splashState(page);
  assert.equal(first.picture, '', label + ': the logo does not wait');
  await arrive();
  await page.waitForSelector('.season-art', { timeout: 6000 });
  const later = await splashState(page);
  assert.equal(later.logoTop, first.logoTop, label + ': nothing moves');
  assert.ok(Math.abs(later.artBottom - later.logoTop - 52) <= 2, label + ': the picture ends behind the logo');
  assert.equal(/ruddy deer/.test(later.poem), poem, label + ': the poem on screen is never swapped');
  assert.equal(later.poem, first.poem);
  assert.ok(await page.evaluate(() => window.shift) < 0.01, label + ': no layout shift');
  assert.deepEqual(errors, []);
  await close();
  ok('splash with ' + label + ': starts at once, the picture fades in');
}
async function fallbackSplash(label, block, check) {
  const { page, errors, close } = await open('2026-12-27', PHONE, { block });
  await poemShown(page);
  check(await splashState(page));
  assert.deepEqual(errors, []);
  await close();
  ok('splash without ' + label);
}
async function aboutNote() {
  const { page, errors, close } = await open('2027-01-20', DESK, { splash: false });
  await waitForAppReady(page);
  await page.evaluate(() => Today.use('about').toggleInfo());
  await page.waitForSelector('.season-toggle', { visible: true, timeout: 5000 });
  assert.equal(await page.$eval('.week-season', el => el.textContent), '款冬華 · Butterbur buds', 'week line under This week');
  assert.equal(await page.$('.season-more'), null, 'the note waits for a tap');
  await page.focus('.season-toggle');
  await page.keyboard.press('Enter');
  const note = await page.evaluate(() => ({
    expanded: document.querySelector('.season-toggle').getAttribute('aria-expanded'),
    controls: document.getElementById(document.querySelector('.season-toggle').getAttribute('aria-controls')) !== null,
    text: document.querySelector('.season-more p').textContent, link: document.querySelector('.season-read').href,
    credit: document.querySelector('.season-credit').textContent, votes: document.querySelectorAll('#seasonBlock .nudge-react').length,
  }));
  assert.equal(note.expanded, 'true'); assert.ok(note.controls);
  assert.match(note.text, /^Butterbur flowers before its leaves/);
  assert.equal(note.link, 'https://72seasons.maikojapan.com/en/fuki-no-hana-saku/');
  assert.match(note.credit, /Wellcome Collection.*CC BY 4\.0/);
  assert.equal(note.votes, 0, 'no votes on a note');
  const kept = await page.evaluate(async () => {
    Today.use('about').renderInfoStats();
    await Today.use('season-files').load();
    await new Promise(resolve => setTimeout(resolve, 50));
    return { open: !!document.querySelector('.season-more'), focus: document.activeElement.className, lines: document.querySelectorAll('.week-season').length };
  });
  assert.deepEqual(kept, { open: true, focus: 'season-toggle', lines: 1 }, 'a refresh keeps the open note and focus');
  await page.keyboard.press('Enter');
  assert.equal(await page.$('.season-more'), null, 'the same key closes it');
  assert.deepEqual(errors, []);
  await close();
  ok('About: week line, note by keyboard, link, credit, kept through a refresh');
}
async function aboutOffline() {
  const { page, errors, close } = await open('2026-12-27', PHONE, { splash: false, block: /^\/assets\/seasons\// });
  await waitForAppReady(page);
  await page.evaluate(() => Today.use('about').toggleInfo());
  await page.waitForSelector('.season-toggle', { visible: true, timeout: 5000 });
  await page.evaluate(() => document.querySelector('.season-toggle').click());
  await page.waitForFunction(() => document.querySelector('.season-more') && !document.querySelector('.season-print'), { timeout: 5000 });
  assert.match(await page.$eval('.season-more p', el => el.textContent), /milu/);
  assert.deepEqual(errors, []);
  await close();
  ok('About: without its picture the note is colour and words');
}
async function storedPictures() {
  const { page, errors, close } = await open('2026-12-31', PHONE, { splash: false, worker: true });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 15000, polling: 100 });
  // An older season's picture from last week is waiting in the store.
  await page.evaluate(async () => (await caches.open('today-seasons')).add('/assets/seasons/70-tall.webp'));
  await page.reload({ waitUntil: 'load' });
  const stored = () => page.evaluate(async () => (await (await caches.open('today-seasons')).keys()).map(r => new URL(r.url).pathname).sort());
  await page.waitForFunction(async () => {
    const keys = await (await caches.open('today-seasons')).keys();
    return keys.length === 2 && !keys.some(r => r.url.includes('/70-'));
  }, { timeout: 15000, polling: 200 });
  assert.deepEqual(await stored(), ['/assets/seasons/71-tall.webp', '/assets/seasons/72-tall.webp'], 'this season and the next, never all 72');
  down = true;
  const offline = await page.evaluate(async () => {
    const get = path => fetch(path).then(r => r.ok, () => false);
    return [await get('/assets/seasons/72-tall.webp'), await get('/assets/seasons/20-tall.webp'), await get('/assets/season-data.js')];
  });
  assert.deepEqual(offline, [true, false, true], 'offline: the next picture and the words are there');
  assert.deepEqual(errors, []);
  await close();
  ok('offline store: this season and the next, older ones removed');
}

try {
  await Promise.all([
    pictureSplash('desktop', DESK, 'wide'),
    pictureSplash('phone', PHONE, 'tall'),
    slowSplash('a slow picture', /^\/assets\/seasons\//, true),
    slowSplash('slow season files', /^\/assets\/season/, false),
    fallbackSplash('its picture: the colour and the season poem', /^\/assets\/seasons\//, state => {
      assert.equal(state.picture, ''); assert.equal(state.background, 'rgb(16, 15, 17)'); assert.match(state.poem, /ruddy deer/);
    }),
    fallbackSplash('the season files: the plain splash and a daily poem', /^\/assets\/season/, state => {
      assert.equal(state.picture, ''); assert.equal(state.background, 'rgb(14, 14, 16)');
      assert.ok(state.poem.length > 10 && !/ruddy deer/.test(state.poem));
    }),
    aboutNote(), aboutOffline(),
  ]);
  await storedPictures(); // last: it takes the server down
} catch (error) {
  console.error('✗ FAIL — ' + (error.stack || error));
  process.exitCode = 1;
} finally { await browser.close(); server.close(); }
