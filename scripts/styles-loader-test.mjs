// The shared stylesheet loader (Today.use('styles')): one request per file, shared
// promise, rejects on failure and retries on the next call (CSS architecture review).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromePath } from './test-browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png' };
let failCapture = 0, failTriage = 0, delayTriage = 0; const hits = {};
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (path === '/') path = '/index.html';
  // Count the page's stylesheet requests only; the service worker's install precache fetches too.
  if (path.endsWith('.css') && req.headers['sec-fetch-dest'] === 'style') hits[path] = (hits[path] || 0) + 1;
  if (path === '/assets/capture.css' && failCapture > 0) { failCapture--; res.writeHead(500); return res.end(); }
  if (path === '/assets/triage.css' && failTriage > 0) { failTriage--; res.writeHead(500); return res.end(); }
  if (path === '/assets/triage.css' && delayTriage) await new Promise(r => setTimeout(r, delayTriage));
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const puppeteer = (await import('puppeteer-core')).default;
const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: 'new' });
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
} finally { await browser.close(); server.close(); }
console.log('\n✓ STYLES LOADER TEST PASSED');
