#!/usr/bin/env node
// Draws the chat previews of shared poems: assets/share/NN.jpg, one per season picture, 1200x630.
// Each is the shared page (poem.html) without its date, poem and links, and with the big logo. Run it after changing a
// picture in assets/seasons, a colour or fade in season-data.js, or the look of poem.html.
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromePath, launchBrowser } from './test-browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/poem.html`;
const browser = await launchBrowser({ executablePath: await chromePath(), headless: 'new' });
try {
  await mkdir(join(ROOT, 'assets/share'), { recursive: true });
  const open = async () => {
    const page = await browser.newPage();
    await page.emulateTimezone('Europe/Stockholm');
    await page.setViewport({ width: 1200, height: 630 });
    return page;
  };
  const first = await open();
  await first.goto(base);
  const days = await first.evaluate(() => {
    const found = {};
    for (let i = 0; i < 365; i++) {
      const iso = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
      found[seasonOn(iso, false).picture] ||= iso;
    }
    return Object.entries(found);
  });
  const count = days.length;
  await Promise.all([first, await open(), await open(), await open()].map(async page => {
    for (let next; (next = days.pop());) {
      await page.goto(base + '?date=' + next[1], { waitUntil: 'load' });
      await page.addStyleTag({ content: '.poem-date, .poem-card, .page-footer { display: none !important } .logo { display: flex !important } .poem-wrap { padding: 0 var(--edge) !important }' });
      await page.evaluate(async () => {
        await document.fonts.load('800 96px Syne');
        const picture = new Image();
        picture.src = document.getElementById('art').style.backgroundImage.match(/url\("([^"]+)"\)/)[1];
        await picture.decode();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await page.screenshot({ path: join(ROOT, 'assets/share', next[0] + '.jpg'), type: 'jpeg', quality: 82 });
    }
  }));
  console.log(count + ' previews drawn');
} finally {
  await browser.close();
  server.close();
}
