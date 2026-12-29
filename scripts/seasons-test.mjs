// TODAY — season pictures, notes and poems (seasons.js, season-data.js, seasons.css)
//
// Data: 72 seasons and 24 solar terms on the app's own dates, both pictures present and small enough, reviewed
//   poems and notes; a poem shows on one day only and never in the daily pool: a term's on
//   its day, its season's the day after, any other season's on its first day;
//   the app and the shared-poem edge function agree on every day of a year.
// Splash: picture on a wide and a tall screen, subject room above the logo, no movement after
//   the reveal; slow files or pictures never hold the logo; a missing picture leaves the colour, missing files leave the plain splash.
// About: week line every day, note opens by keyboard, survives a refresh, offline fallback.
// Offline: only the picture in view and the next are stored, and they are served offline.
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
const SEASONS = JSON.parse(list(seasonSource, 'SEASONS')), TERMS = SEASONS.filter(s => s.term), POEMS = JSON.parse(list(poemSource, 'POEMS'));

// ── Data ─────────────────────────────────────────────────────────────────────
{
  const model = { window: {} };
  model.window.Today = { define(_name, api) { model.api = api; } };
  vm.runInNewContext(modelSource, model);
  assert.deepEqual(SEASONS.map(s => s.day), [...model.api.microSeasons].map(m => m.date), 'same seasons, same order as noticed-model');
  const files = new Set(await readdir(join(ROOT, 'assets/seasons')));
  assert.equal(files.size, 192, 'exactly one wide and one tall picture per season and term');
  assert.deepEqual(TERMS.map(s => s.day), [...model.api.seasonMoments].map(m => m.date), 'every term, on its own date');
  const pad = i => String(i + 1).padStart(2, '0');
  const all = [...SEASONS.map((s, i) => ({ ...s, at: s.day, file: pad(i) })), ...TERMS.map((s, i) => ({ ...s.term, at: 'term ' + s.day, file: 't' + pad(i) }))];
  for (const season of all) {
    const { at } = season;
    for (const shape of ['wide', 'tall']) {
      const name = `${season.file}-${shape}.webp`;
      assert.ok(files.has(name), `${name} exists`);
      assert.ok((await stat(join(ROOT, 'assets/seasons', name))).size < 800 * 1024, `${name} stays under 800 KB`);
    }
    if (!season.file.startsWith('t')) assert.match(season.page, /^[a-z-]+$/, at + ' page');
    const rgb = season.deep.split(' ').map(Number);
    assert.ok(rgb.length === 3 && rgb.every(v => v >= 0 && v <= 70), at + ' deep colour is dark enough for the words');
    const sentences = season.note.split(/[.!?]["”]?(?:\s|$)/).filter(Boolean).length;
    assert.ok(sentences >= 2 && season.note.length <= 260, at + ' note is short');
    assert.doesNotMatch(season.note + (season.poem?.text || ''), /['"]/, at + ' uses curly quotes');
    const lines = season.poem?.text.split('\n').filter(line => line.trim()).length;
    assert.ok(season.poem?.author && season.poem.source && lines >= 2 && lines <= 8, at + ' has its reviewed poem');
  }
  const key = text => text.toLowerCase().replace(/[^\p{L}]/gu, '');
  // Three summer season poems are also daily poems (the owner, December 2026), word for word.
  const both = ['term 07-07', '08-07', '06-11'];
  for (const at of both) {
    const own = all.find(s => s.at === at).poem;
    assert.ok(POEMS.some(p => p.text === own.text && p.author === own.author && p.season === 'summer'), at + ' reads the same in the daily pool');
  }
  const shared = new Set(all.filter(s => both.includes(s.at)).map(s => key(s.poem.text)));
  const seen = new Set(POEMS.map(p => key(p.text)).filter(text => !shared.has(text)));
  for (const { at, poem } of all) {
    assert.ok(!seen.has(key(poem.text)), at + ' poem is stored once and stays out of the daily pool');
    seen.add(key(poem.text));
  }
  assert.deepEqual(all.filter(s => s.credit).map(s => s.at), ['01-20', '02-19', 'term 06-21'], 'pictures whose licence asks for credit');
  ok('72 seasons and 24 terms: dates, pictures, notes and poems, only the three chosen ones also in the daily pool');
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
      const before = new Date(Date.parse(date) - 864e5).toISOString().slice(5, 10);
      const today = SEASONS.find(s => s.day === date.slice(5)), own = (today ? today.term || today : TERMS.find(s => s.day === before))?.poem;
      const poem = JSON.parse(pick(date));
      if (own) assert.equal(poem.text, own.text, date + ' shows its term or season poem');
      else assert.ok(POEMS.some(p => p.text === poem.text), date + ' shows a daily poem');
      const start = attr(poem.text.replace(/\n/g, ' ')).slice(0, 60);
      assert.ok((await shared(date)).includes(start), date + ' shared page agrees');
    }
    assert.equal(JSON.parse(pick('2028-01-10', 'south')).text, SEASONS[37].poem.text, 'Southern Hemisphere is half a year on');
    assert.equal(JSON.parse(pick('2028-01-06', 'south')).text, SEASONS[36].term.poem.text, 'and so is its term');
    assert.equal(JSON.parse(pick('2028-01-07', 'south')).text, SEASONS[36].poem.text, 'with the season the day after');
    assert.equal(pick('nonsense'), undefined, 'a broken date finds no poem');
    assert.ok(await shared('nonsense'), 'and the shared page still answers');
    missing = true;
    assert.match(await shared('2026-12-27'), /content="[^"]{20,}/, 'without the season file the shared page keeps the daily poem');
  } finally { globalThis.fetch = realFetch; }
  ok('term poem on its day, season poem the day after or on its first day; app and shared page agree on all 366 days');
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
const launch = async () => launchBrowser({ executablePath: await chromePath(), headless: 'new', args: ['--no-first-run', '--disable-extensions'] });
// Pages that must not get a picture have their own browser: one browser keeps a loaded picture in
// memory and hands it to its other pages without asking the network.
const [browser, without] = await Promise.all([launch(), launch()]);
const DESK = { width: 1440, height: 900 }, PHONE = { width: 375, height: 812, isMobile: true, hasTouch: true };

async function open(iso, viewport, { splash = true, block, slow, worker = false, stored = !worker } = {}) {
  const context = await (block ? without : browser).createBrowserContext(), page = await context.newPage(), errors = [];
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
  // The worker's own requests pass by the blocking below: once it takes over, a blocked picture arrives.
  if (!worker) await page.setBypassServiceWorker(true);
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

async function pictureSplash(label, viewport, shape, [iso, background, file, poem] = ['2026-12-27', 'rgb(16, 15, 17)', '71', /Well rests the ruddy deer/]) {
  const { page, errors, close } = await open(iso, viewport);
  await revealed(page);
  const first = await splashState(page);
  await poemShown(page); await page.waitForSelector('.season-art');
  const later = await splashState(page);
  assert.equal(later.logoTop, first.logoTop, label + ': nothing moves after the logo shows');
  assert.equal(first.background, background, label + ': deep colour from the picture');
  assert.match(later.picture, new RegExp(`/assets/seasons/${file}-${shape}\\.webp`), label + ': its own picture');
  assert.match(later.poem, poem, label + ': season poem');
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
  const { page, errors, close } = await open('2027-01-21', DESK, { splash: false });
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
// A solar term has its day to itself: its name, line, note and credit, and no Japanese link.
async function aboutTerm() {
  const { page, errors, close } = await open('2027-06-21', DESK, { splash: false });
  await waitForAppReady(page);
  await page.evaluate(() => Today.use('about').toggleInfo());
  await page.waitForSelector('.season-toggle', { visible: true, timeout: 5000 });
  await page.evaluate(() => document.querySelector('.season-toggle').click());
  const term = await page.evaluate(() => ({ week: document.querySelector('.week-season').textContent,
    label: document.querySelector('#seasonBlock .week-label').textContent, line: document.querySelector('#seasonBlock .week-summary').textContent,
    note: document.querySelector('.season-more p').textContent, link: !!document.querySelector('.season-read'),
    credit: document.querySelector('.season-credit').textContent, picture: document.querySelector('.season-print').style.backgroundImage }));
  assert.equal(term.week, '夏至 · Summer Solstice'); assert.equal(term.label, '夏至 · Summer Solstice');
  assert.match(term.line, /longest day/); assert.match(term.note, /shadow at noon/);
  assert.equal(term.link, false); assert.match(term.credit, /Monet.*CC BY-SA 4\.0/); assert.match(term.picture, /t12-wide/);
  assert.deepEqual(errors, []);
  await close();
  ok('About on a term day: the term, its note and its credit');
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
  const { page, errors, close } = await open('2027-01-06', PHONE, { splash: false, worker: true });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, { timeout: 15000, polling: 100 });
  // An older season's picture from last week is waiting in the store.
  await page.evaluate(async () => (await caches.open('today-seasons')).add('/assets/seasons/70-tall.webp'));
  await page.reload({ waitUntil: 'load' });
  const stored = () => page.evaluate(async () => (await (await caches.open('today-seasons')).keys()).map(r => new URL(r.url).pathname).sort());
  await page.waitForFunction(async () => {
    const keys = await (await caches.open('today-seasons')).keys();
    return keys.length === 2 && !keys.some(r => r.url.includes('/70-'));
  }, { timeout: 15000, polling: 200 });
  assert.deepEqual(await stored(), ['/assets/seasons/01-tall.webp', '/assets/seasons/t01-tall.webp'], 'on a term day the term and the season after it, never all of them');
  const next = await page.evaluate(() => ['2027-01-05', '2027-01-06', '2027-01-07'].map(iso => seasonOn(iso, false).picture));
  assert.deepEqual(next, ['72', 't01', '01'], 'a term comes between two seasons');
  down = true;
  const offline = await page.evaluate(async () => {
    const get = path => fetch(path).then(r => r.ok, () => false);
    return [await get('/assets/seasons/01-tall.webp'), await get('/assets/seasons/20-tall.webp'), await get('/assets/season-data.js')];
  });
  assert.deepEqual(offline, [true, false, true], 'offline: the next picture and the words are there');
  assert.deepEqual(errors, []);
  await close();
  ok('offline store: this season and the next, older ones removed');
}

try {
  // Four pages at a time: more starve each other on a busy machine, and the splash has a deadline.
  const pages = [
    () => pictureSplash('desktop', DESK, 'wide'),
    () => pictureSplash('phone', PHONE, 'tall'),
    () => pictureSplash('term day', PHONE, 'tall', ['2027-01-06', 'rgb(42, 53, 70)', 't01', /Icicle-like trees/]),
    () => pictureSplash('the day after', DESK, 'wide', ['2027-01-07', 'rgb(21, 39, 50)', '01', /wakana/]),
    () => slowSplash('a slow picture', /^\/assets\/seasons\//, true),
    () => slowSplash('slow season files', /^\/assets\/season/, false),
    () => fallbackSplash('its picture: the colour and the season poem', /^\/assets\/seasons\//, state => {
      assert.equal(state.picture, ''); assert.equal(state.background, 'rgb(16, 15, 17)'); assert.match(state.poem, /ruddy deer/);
    }),
    () => fallbackSplash('the season files: the plain splash and a daily poem', /^\/assets\/season/, state => {
      assert.equal(state.picture, ''); assert.equal(state.background, 'rgb(14, 14, 16)');
      assert.ok(state.poem.length > 10 && !/ruddy deer/.test(state.poem));
    }),
    aboutNote, aboutTerm, aboutOffline,
  ];
  await Promise.all(Array.from({ length: 4 }, async () => { while (pages.length) await pages.shift()(); }));
  await storedPictures(); // last: it takes the server down
} catch (error) {
  console.error('✗ FAIL — ' + (error.stack || error));
  process.exitCode = 1;
} finally { await Promise.all([browser.close(), without.close()]); server.close(); }
