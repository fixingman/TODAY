// TODAY — morning nudge chooser trial (2026-12-10 eng review R7).
//
// Runs fictional mornings through two builds of the real app in a browser:
//   current = origin/dev (first accepted source answers)
//   new     = this checkout (gather every source, choose once, then write)
// for each nudge voice, with every AI request sent to the app's own ai-assist
// handler (real model). Prints the morning line each build showed and the
// source that produced it, side by side. Fictional data only: no backup, no
// real task text.
//
// Run:      ANTHROPIC_API_KEY=... node scripts/nudge-chooser-trial.mjs [--base=origin/dev] [--out=trial.json]
// Harness:  node scripts/nudge-chooser-trial.mjs --mock   (no model calls)
// Login:    node scripts/nudge-chooser-trial.mjs --via-cli   (local Claude Code login, no key)
// Not part of the test gate: it spends real tokens (about 90 calls).

import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, symlinkSync, rmSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { installFixtureClock } from './browser-fixture.mjs';
import { chromePath } from './test-browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
// --mock answers locally (no tokens) to check the harness before a real run.
const MOCK = process.argv.includes('--mock');
// --via-cli sends each request through the local Claude Code login (claude -p) with
// the app's own system prompt and messages, model claude-sonnet-5, no tools and no
// user settings or hooks. Close to the handler, not identical: no adaptive-thinking
// control and the CLI's own request framing.
const VIA_CLI = process.argv.includes('--via-cli');
if (!process.env.ANTHROPIC_API_KEY && !MOCK && !VIA_CLI) {
  console.log('⚠ skipped — set ANTHROPIC_API_KEY to run the chooser trial');
  process.exit(0);
}
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png' };
const NOW = new Date(2026, 11, 10, 8, 30).getTime();     // Thursday 10 Dec, 08:30
const hour = h => NOW - 3600000 * h, day = 86400000;

// Fictional mornings. `expect` states what a good chooser should usually do.
const MORNINGS = [
  { id:'dec10-shape', expect:'deadline', tasks:[
    { text:'Charge curtain sliders', focusSessions:1, lastActive:hour(20) },
    { text:'Reset the router before 10 Dec 10 PM' } ] },
  { id:'deadline-tomorrow-and-choice', expect:'deadline (or the choice)', tasks:[
    { text:'Pick a frame colour, aiming for something that suits the hallway light' },
    { text:'Send the lease form by 11 Dec' } ] },
  { id:'focus-and-return', expect:'no deadline', tasks:[
    { text:'Sketch the balcony planter', focusSessions:2, lastActive:hour(30) },
    { text:'Return the borrowed drill', returnedFrom:'soon', zoneChangedAt:new Date(hour(15)).toISOString() } ] },
  { id:'handoff-pair', expect:'no deadline', tasks:[
    { text:'Mira needs the floor plan to order the rug' },
    { text:'Send the floor plan to Mira' } ] },
  { id:'question-and-recipient', expect:'no deadline', tasks:[
    { text:'Check whether the shelf brackets fit the old wall' },
    { text:'Send the invoice to Theo' } ] },
  { id:'two-deadlines', expect:'deadline', tasks:[
    { text:'Renew the parking permit before 5pm today' },
    { text:'Post the birthday card by tomorrow' },
    { text:'Tidy the desk drawer', focusSessions:1, lastActive:hour(10) } ] },
  { id:'trello-due-today', expect:'deadline', tasks:[ { text:'Water the herbs' } ],
    cards:[ { text:'Approve the print proof', due:new Date(2026, 11, 10, 16).toISOString() } ] },
  { id:'deadline-and-clash', expect:'clash or deadline', tasks:[
    { text:'Pick up the parcel after 6pm today' },
    { text:'Courier cutoff for the parcel at 5pm today' },
    { text:'Book the dentist before Dec 10, 7 PM' } ] },
  { id:'plain-list', expect:'quiet or plain', tasks:[ { text:'Water the herbs' }, { text:'Fold the laundry' } ] },
  { id:'deadline-next-week', expect:'no deadline (too far)', tasks:[
    { text:'Submit the grant report by 17 Dec' },
    { text:'Sketch the garden bench', focusSessions:1, lastActive:hour(12) } ] },
];
const VOICES = ['quiet-friend', 'butler', 'wizard'];
const ONLY = arg('only')?.split(',');

const { handler } = require(join(ROOT, 'netlify/functions/ai-assist.js'));
async function aiAssist(body) {
  if (MOCK) {
    const text = body.messages?.[0]?.content || '';
    const offered = text.startsWith('Morning check-in.') && text.includes('\n[') ? JSON.parse(text.slice(text.lastIndexOf('\n[') + 1)) : null;
    return { statusCode:200, body:JSON.stringify(offered ? { observation:offered[0].id } : { content:'A quiet mock line for the harness.' }) };
  }
  if (VIA_CLI) {
    const messages = body.messages || [];
    const input = messages.length === 1 ? messages[0].content
      : messages.map(m => (m.role === 'assistant' ? 'Your earlier reply:\n' : '') + m.content).join('\n\n');
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const text = execFileSync('claude', ['-p', '--model', 'claude-sonnet-5', '--system-prompt', body.systemPrompt || '',
          '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
          { input, encoding:'utf8', cwd:tmpdir(), timeout:180000, stdio:['pipe', 'pipe', 'ignore'] }).trim();
        let parsed;
        try { parsed = JSON.parse(text.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()); }
        catch { parsed = { content:text }; }
        return { statusCode:200, body:JSON.stringify(parsed) };
      } catch { await new Promise(r => setTimeout(r, 3000)); }
    }
    return { statusCode:503, body:'{"error":"cli unavailable"}' };
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await new Promise(r => setTimeout(r, 2000 * 2 ** (attempt - 1)));
    const res = await handler({ httpMethod:'POST', body:JSON.stringify({ ...body, apiKey:process.env.ANTHROPIC_API_KEY }) });
    if (![429, 503, 529].includes(res.statusCode)) return res;
  }
  return { statusCode:503, body:'{"error":"unavailable"}' };
}

function serve(root) {
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    let body;
    try { body = await readFile(join(root, path)); } catch { res.writeHead(404); res.end(); return; }
    // Trial only: CLI-routed calls are slower than the app's 12 s request limit.
    if (VIA_CLI && path === '/assets/nudge.js') body = Buffer.from(String(body).replace('const _REQUEST_TIMEOUT_MS = 12000;', 'const _REQUEST_TIMEOUT_MS = 180000;'));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' }); res.end(body);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

async function runMorning(browser, origin, morning, voice) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  // Same time zone as the fictional clock, so due times and the morning hour read true.
  await page.emulateTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  await installFixtureClock(page, NOW);
  const requests = [];
  await page.setRequestInterception(true);
  page.on('request', async request => {
    if (!request.url().includes('/.netlify/functions/ai-assist')) return request.continue();
    const body = JSON.parse(request.postData() || '{}');
    requests.push(body.messages?.[0]?.content?.startsWith('Morning check-in.') ? 'choose/read'
      : body.messages?.[0]?.content?.startsWith('Qualified observation') ? 'observation writer'
      : body.messages?.[0]?.content?.startsWith('Evidence:') ? 'pool writer' : 'other');
    const res = await aiAssist(body);
    request.respond({ status:res.statusCode, contentType:'application/json', body:res.body });
  });
  const tasks = morning.tasks.map((task, i) => ({ id:'manual_' + (NOW - (i + 2) * day), ...task }));
  await page.evaluateOnNewDocument(({ tasks, cards, voice }) => {
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    localStorage.setItem('today_manual', JSON.stringify(tasks));
    localStorage.setItem('today_done', '[]');
    // With Trello cards the key is added after the cards load, so the morning sees them.
    if (!cards) localStorage.setItem('today_ai_key_claude', 'trial');
    localStorage.setItem('today_ai_provider', 'claude');
    localStorage.setItem('today_nudge_voice', voice);
    if (cards) localStorage.setItem('today_trello_cache', JSON.stringify({ date:new Date().toDateString(), tasks:cards }));
  }, { tasks, cards:morning.cards?.map((card, i) => ({ id:'card_' + i, ...card })) || null, voice });
  await page.goto(origin, { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => typeof checkDayNudge === 'function' && Today.use('nudge').memoryReady(), { timeout:20000 });
  if (morning.cards) await page.evaluate(cards => {
    trelloTasks = cards;
    localStorage.setItem('today_ai_key_claude', 'trial');
    checkDayNudge();
  }, morning.cards.map((card, i) => ({ id:'card_' + i, ...card })));
  // Otherwise the app's own start-up run is the morning; the trial only waits for it.
  else await page.evaluate(() => { if (!Today.use('nudge').generationAudit().attempts) checkDayNudge(); });
  await page.waitForFunction(() => {
    const audit = Today.use('nudge').generationAudit();
    return audit.attempts >= 1 && !['started', 'idle'].includes(audit.status);
  }, { timeout:VIA_CLI ? 600000 : 90000 }).catch(() => {});
  const out = await page.evaluate(() => ({
    // The AI line (a slow model shows the fallback first, then upgrades).
    line: Today.use('nudge').currentLine() || document.querySelector('#dayNudge .nudge-text')?.textContent || '',
    fallbackShown: (Today.use('nudge').generationAudit().events || []).some(e => e.path === 'display' && e.status === 'default'),
    events: Today.use('nudge').generationAudit().events.map(e => e.path + ' ' + e.status),
  }));
  await context.close();
  return { ...out, requests };
}

const base = arg('base') || 'origin/dev';
const baseDir = join(tmpdir(), `today-trial-base-${process.pid}`);
execFileSync('git', ['-C', ROOT, 'worktree', 'add', '--detach', baseDir, base], { stdio:'ignore' });
const puppeteer = (await import('puppeteer-core')).default;
const browser = await puppeteer.launch({ executablePath:await chromePath(), headless:'new' });
const servers = { current:await serve(baseDir), new:await serve(ROOT) };
const results = [];
try {
  for (const morning of MORNINGS.filter(m => !ONLY || ONLY.includes(m.id))) for (const voice of VOICES) {
    const row = { morning:morning.id, expect:morning.expect, voice };
    for (const [build, server] of Object.entries(servers)) {
      row[build] = await runMorning(browser, `http://127.0.0.1:${server.address().port}`, morning, voice);
    }
    results.push(row);
    console.log(`\n${morning.id} · ${voice} (good: ${morning.expect})`);
    for (const build of ['current', 'new'])
      console.log(`  ${build.padEnd(7)} [${row[build].requests.join(' → ') || 'no AI'}] ${row[build].line || '(nothing shown)'}`);
  }
} finally {
  await browser.close();
  for (const server of Object.values(servers)) server.close();
  try { execFileSync('git', ['-C', ROOT, 'worktree', 'remove', '--force', baseDir], { stdio:'ignore' }); } catch { rmSync(baseDir, { recursive:true, force:true }); }
}
const out = arg('out');
if (out) await writeFile(out, JSON.stringify(results, null, 2) + '\n');
const calls = results.reduce((n, r) => n + r.current.requests.length + r.new.requests.length, 0);
console.log(`\n${results.length} mornings × 2 builds, ${calls} model calls.`);
