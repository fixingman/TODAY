// The shared stylesheet loader (Today.use('styles')): one request per file, shared
// promise, rejects on failure and retries on the next call (CSS architecture review).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png' };
let failCapture = 0, failTriage = 0, delayTriage = 0, failConn = 0, delayConn = 0, failHabits = 0, delayHabits = 0; const hits = {};
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (path === '/') path = '/index.html';
  // Count and fail the page's stylesheet requests only: the service worker's install precache
  // fetches the same files, and could use up the one planned failure before the page asks.
  const byPage = req.headers['sec-fetch-dest'] === 'style';
  if (path.endsWith('.css') && byPage) hits[path] = (hits[path] || 0) + 1;
  if (path === '/assets/capture.css' && byPage && failCapture > 0) { failCapture--; res.writeHead(500); return res.end(); }
  if (path === '/assets/triage.css' && byPage && failTriage > 0) { failTriage--; res.writeHead(500); return res.end(); }
  if (path === '/assets/triage.css' && delayTriage) await new Promise(r => setTimeout(r, delayTriage));
  if (path === '/assets/connections.css' && byPage && failConn > 0) { failConn--; res.writeHead(500); return res.end(); }
  if (path === '/assets/connections.css' && delayConn) await new Promise(r => setTimeout(r, delayConn));
  if (path === '/assets/habits.css' && byPage && failHabits > 0) { failHabits--; res.writeHead(500); return res.end(); }
  if (path === '/assets/habits.css' && delayHabits) await new Promise(r => setTimeout(r, delayHabits));
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new' });
try {
  const page = await browser.newPage();
  await page.setBypassServiceWorker(true); // precache would serve CSS and hide the requests counted here
  await page.evaluateOnNewDocument(() => { localStorage.clear(); localStorage.setItem('splash_shown_at', String(Date.now()));
    localStorage.setItem('today_manual', JSON.stringify([{ id: 'm1', text: 'One task' }]));
    Date.prototype.getHours = () => 12; /* before 8pm: the bar never warms triage.css on its own */
    window.requestIdleCallback = () => 0; /* no idle warm-up: this test drives every load */ });
  await page.goto(`http://127.0.0.1:${server.address().port}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.Today?.has('styles'), { timeout: 15000 });
  failCapture = 1;
  const result = await page.evaluate(async () => {
    const styles = Today.use('styles');
    let failed = false; try { await styles.load('capture'); } catch { failed = true; }
    const linkGoneAfterFailure = !document.getElementById('captureStyles');
    const a = styles.load('capture'), b = styles.load('capture');
    await a;
    const vp = document.getElementById('voicePill'); vp.hidden = false; vp.classList.add('show');
    return { failed, linkGoneAfterFailure, shared: a === b, links: document.querySelectorAll('#captureStyles').length,
      styled: getComputedStyle(vp).position === 'fixed',
      badName: await styles.load('../x').then(() => false, () => true) };
  });
  assert.equal(result.failed, true, 'a failed load rejects');
  assert.equal(result.linkGoneAfterFailure, true, 'a failed link is removed');
  assert.equal(result.shared, true, 'concurrent calls share one promise');
  assert.equal(result.links, 1, 'one link element per stylesheet');
  assert.equal(result.styled, true, 'the retry loads the styles');
  assert.equal(result.badName, true, 'only plain names load');
  assert.equal(hits['/assets/capture.css'], 2, 'one failed request, then exactly one retry');
  console.log('  ✓ shared loader: rejects on failure, retries once on the next call, one link and one promise per file');

  // A screen that opens instantly (triage sheet) never opens unstyled: a failed load
  // keeps it closed, and a tap before the styles arrive opens it once they have.
  const overlayOpen = () => page.evaluate(() => !document.getElementById('triageOverlay').classList.contains('hidden'));
  assert.equal(await page.evaluate(() => Today.use('styles').ready('triage')), false, 'triage styles not loaded yet');
  failTriage = 1;
  await page.evaluate(() => Today.use('triage').triageExpand());
  await page.waitForFunction(() => !document.getElementById('triageStyles'), { timeout: 5000 });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await overlayOpen(), false, 'a failed load keeps the sheet closed');
  delayTriage = 600;
  await page.evaluate(() => { Today.use('triage').triageExpand(); Today.use('triage').triageExpand(); });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await overlayOpen(), false, 'the sheet waits for its styles');
  await page.waitForFunction(() => !document.getElementById('triageOverlay').classList.contains('hidden'), { timeout: 5000 });
  const styled = await page.evaluate(() => ({ ready: Today.use('styles').ready('triage'),
    position: getComputedStyle(document.getElementById('triageOverlay')).position }));
  assert.deepEqual(styled, { ready: true, position: 'fixed' }, 'the sheet opens styled once they arrive');
  assert.equal(hits['/assets/triage.css'], 2, 'one failed request, one retry, no duplicate from the double tap');
  console.log('  ✓ triage sheet: stays closed when its styles fail, waits for them on an early tap, opens styled');

  // Connections: same contract through toggleConfig (no idle warm-up in this page).
  const panelOpen = () => page.evaluate(() => document.getElementById('configPanel').classList.contains('open'));
  failConn = 1;
  await page.evaluate(() => Today.use('connections').toggleConfig());
  await page.waitForFunction(() => !document.getElementById('connectionsStyles'), { timeout: 5000 });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await panelOpen(), false, 'a failed load keeps Connections closed');
  // Explore's file is in place before Connections loads: the fixed order still puts
  // connections.css first, so Explore's equal-specificity overrides keep winning.
  await page.evaluate(() => Today.use('styles').load('exploration'));
  delayConn = 600;
  await page.evaluate(() => { Today.use('connections').toggleConfig(); Today.use('connections').toggleConfig(); });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await panelOpen(), false, 'Connections waits for its styles');
  await page.waitForFunction(() => document.getElementById('configPanel').classList.contains('open'), { timeout: 5000 });
  const order = await page.evaluate(() => [...document.querySelectorAll('link[data-today-styles]')].map(l => l.dataset.todayStyles));
  assert.ok(order.indexOf('connections') < order.indexOf('exploration'), 'connections.css precedes exploration.css: ' + order.join(','));
  assert.equal(order.indexOf('capture') < order.indexOf('exploration') && order.indexOf('triage') < order.indexOf('capture'), true, 'fixed order: ' + order.join(','));
  assert.equal(hits['/assets/connections.css'], 2, 'one failed request, one retry, no duplicate from the double click');
  console.log('  ✓ Connections: stays closed when its styles fail, waits on an early open, files keep a fixed cascade order');

  // Habits opens through the sidebar, which waits for a panel's registered styles.
  const habitsOpen = () => page.evaluate(() => Today.use('sidebar').isOpen('habits') && !!document.getElementById('habitList'));
  failHabits = 1;
  await page.evaluate(() => Today.use('sidebar').open('habits'));
  await page.waitForFunction(() => !document.getElementById('habitsStyles'), { timeout: 5000 });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await habitsOpen(), false, 'a failed load keeps Habits closed');
  delayHabits = 600;
  await page.evaluate(() => { Today.use('sidebar').open('habits'); Today.use('sidebar').open('habits'); });
  await new Promise(r => setTimeout(r, 200));
  assert.equal(await habitsOpen(), false, 'Habits waits for its styles');
  await page.waitForFunction(() => Today.use('sidebar').isOpen('habits') && !!document.getElementById('habitList'), { timeout: 5000 });
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('habitList')).display), 'flex', 'Habits opens styled');
  assert.equal(hits['/assets/habits.css'], 2, 'one failed request, one retry, no duplicate from the double tap');
  await page.evaluate(() => Today.use('sidebar').close(true));
  console.log('  ✓ Habits: stays closed when its styles fail, waits on an early open (double tap opens once), opens styled');
} finally { await browser.close(); server.close(); }
console.log('\n✓ STYLES LOADER TEST PASSED');
