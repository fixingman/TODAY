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
let failCapture = 0; const hits = {};
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (path === '/') path = '/index.html';
  if (path.endsWith('.css')) hits[path] = (hits[path] || 0) + 1;
  if (path === '/assets/capture.css' && failCapture > 0) { failCapture--; res.writeHead(500); return res.end(); }
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const puppeteer = (await import('puppeteer-core')).default;
const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: 'new' });
try {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => { localStorage.clear(); localStorage.setItem('splash_shown_at', String(Date.now()));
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
} finally { await browser.close(); server.close(); }
console.log('\n✓ STYLES LOADER TEST PASSED');
