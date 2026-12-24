// TODAY — morning line eval runner (2026-12-10 eng review R7; extended for the
// morning line rebuild, Phase 0c, docs/morning-line-rebuild.md).
//
// Runs mornings through two builds of the real app in a browser:
//   current = origin/dev   ·   new = this checkout
// for each nudge voice. Bench mode reports aggregate results and writes the lines
// to the private report; fictional mode can print lines to the terminal.
//
// Fictional mornings (default) live below. Real mornings (--bench) are built locally
// from the owner's own backup by scripts/morning-bench-extract.mjs and live outside
// the repo (~/.today-bench). The owner approved this on 2026-12-18. Real wording stays
// in private local reports and reaches only the isolated Claude login (claude -p).
//
// Fictional:  node scripts/nudge-chooser-trial.mjs [--mock]
// Bench:      node scripts/nudge-chooser-trial.mjs --bench [--samples=3] [--only=id,…] [--limit=N] [--jobs=2]
// Everyday path: add --list (the monthly pattern was already told, so the list is read)
// Gate:       node scripts/nudge-chooser-trial.mjs --bench --score-voted   (scores the owner's voted lines, no generation)
// Checks per line: under 30 words (code), true (judge, full inputs), restates the
// screen (judge, screen only), and per morning a blind voice match.
// Not part of the test gate: it spends real tokens.

import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { installFixtureClock } from './browser-fixture.mjs';
import { chromePath } from './test-browser.mjs';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { claude, claudeFailures, claudeUsageLimited, parseJSON, judgeRestates, judgeTrue, judgeVoice, words } from './lib/morning-judge.mjs';

import { privateDir, writePrivate } from './lib/morning-bench-files.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
// --mock answers locally (no tokens) to check the harness before a real run.
const MOCK = process.argv.includes('--mock');
const BENCH = process.argv.includes('--bench') || !!arg('bench');
const SCORE_VOTED = process.argv.includes('--score-voted');
const SAMPLES = Math.max(1, Math.floor(Number(arg('samples'))) || (BENCH ? 3 : 1));
const JOBS = Math.min(8, Math.max(1, Math.floor(Number(arg('jobs'))) || (BENCH ? 2 : 1)));
if (SCORE_VOTED && (!BENCH || MOCK)) throw new Error('--score-voted requires --bench and the Claude login');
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

// Each build writes with the model and effort its own proxy asks for.
function dailyWriter(root) {
  const proxy = readFileSync(join(root, 'netlify/functions/ai-assist.js'), 'utf8');
  return { model:/model: dailyNudge \? '([^']+)'/.exec(proxy)?.[1], effort:/dailyNudge \? \{ output_config: \{ effort: '(\w+)'/.exec(proxy)?.[1] };
}

async function aiAssist(body, signal, writer) {
  if (MOCK) {
    const text = body.messages?.[0]?.content || '';
    const offered = text.startsWith('Morning check-in.') && text.includes('\n[') ? JSON.parse(text.slice(text.lastIndexOf('\n[') + 1)) : null;
    return { statusCode:200, body:JSON.stringify(offered ? { observation:offered[0].id } : { content:'A quiet mock line for the harness.' }) };
  }
  const messages = body.messages || [];
  const input = messages.length === 1 ? messages[0].content
    : messages.map(m => (m.role === 'assistant' ? 'Your earlier reply:\n' : '') + m.content).join('\n\n');
  const text = await claude(body.systemPrompt || '', input, { signal, ...writer });
  if (!text) return { statusCode:503, body:'{"error":"cli unavailable"}' };
  return { statusCode:200, body:JSON.stringify(parseJSON(text) || { content:text }) };
}

function serve(root) {
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    let body;
    try { body = await readFile(join(root, path)); } catch { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' }); res.end(body);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

async function runMorning(browser, origin, morning, voice, candidate) {
  const clock = morning.now || NOW;
  if (morning.state?.trelloCards?.length && !morning.cards) morning = { ...morning, cards:morning.state.trelloCards };
  const context = await browser.createBrowserContext();
  const pending = new AbortController();
  try {
  const page = await context.newPage();
  // Same time zone as the fictional clock, so due times and the morning hour read true.
  await page.emulateTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  await installFixtureClock(page, clock);
  const requests = [], evidence = [], pageErrors = [];
  page.on('pageerror', e => pageErrors.push(String(e.message).slice(0, 160)));
  await page.setBypassServiceWorker(true);
  await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }]);
  await page.setRequestInterception(true);
  page.on('request', async request => {
    const url = new URL(request.url());
    if (url.origin !== origin) return request.abort().catch(() => {});
    if (url.pathname !== '/.netlify/functions/ai-assist') return request.continue().catch(() => {});
    let body;
    try { body = JSON.parse(await request.fetchPostData() || '{}'); } catch { return request.abort().catch(() => {}); }
    if (body.surface !== 'daily-nudge') return request.abort().catch(() => {});
    if (typeof body.messages?.[0]?.content === 'string') evidence.push(body.messages[0].content);
    requests.push(body.messages?.[0]?.content?.startsWith('Morning check-in.') ? 'choose/read'
      : body.messages?.[0]?.content?.startsWith('Qualified observation') ? 'observation writer'
      : body.messages?.[0]?.content?.startsWith('Evidence:') ? 'pool writer' : 'other');
    const res = await aiAssist(body, pending.signal, writers[candidate ? 'new' : 'current']);
    await request.respond({ status:res.statusCode, contentType:'application/json', body:res.body }).catch(() => {});
  });
  const seed = morning.state ? benchSeed(morning) : null;
  const tasks = seed ? null : morning.tasks.map((task, i) => ({ id:'manual_' + (NOW - (i + 2) * day), ...task }));
  await page.evaluateOnNewDocument(({ tasks, cards, voice, seed, candidate }) => {
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    if (seed) for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    else {
      localStorage.setItem('today_manual', JSON.stringify(tasks));
      localStorage.setItem('today_done', '[]');
    }
    // With Trello cards the key is added after the cards load, so the morning sees them.
    if (!cards) localStorage.setItem('today_ai_key_claude', 'trial');
    localStorage.setItem('today_ai_provider', 'claude');
    localStorage.setItem('today_nudge_voice', voice);
    if (candidate) localStorage.setItem('nudge_pipeline_v2', '1');
    if (cards) localStorage.setItem('today_trello_cache', JSON.stringify({ date:new Date().toDateString(), tasks:cards }));
    // Remember the plain strip only if the app actually displayed it during replay.
    new MutationObserver(() => {
      const strip = document.querySelector('#dayNudge.visible .nudge-text');
      if (!strip || !window.Today?.has('nudge')) return;
      const events = Today.use('nudge').generationAudit().events;
      if (events.filter(e => e.path === 'display').at(-1)?.status === 'default') window.__benchPlainLine = strip.textContent;
    }).observe(document, { subtree:true, childList:true, attributes:true, attributeFilter:['class'] });
  }, { tasks, cards:morning.cards?.map((card, i) => ({ id:'card_' + i, ...card })) || null, voice, seed, candidate });
  await page.goto(origin, { waitUntil:'domcontentloaded' });
  await page.waitForFunction(() => typeof checkDayNudge === 'function' && Today.use('nudge').memoryReady(), { timeout:20000 });
  if (morning.cards) await page.evaluate(cards => {
    trelloTasks = cards;
    localStorage.setItem('today_ai_key_claude', 'trial');
    checkDayNudge();
  }, morning.cards.map((card, i) => ({ id:'card_' + i, ...card })));
  // Otherwise the app's own start-up run is the morning; the trial only waits for it.
  else await page.evaluate(() => { if (!Today.use('nudge').generationAudit().attempts) checkDayNudge(); });
  const noInputs = await page.evaluate(() => {
    const review = safeJSON('today_day_review', null);
    return !manualTasks.some(t => !doneIds.has(t.id)) && !trelloTasks.some(c => !doneIds.has(c.id)) &&
      !(review?.done > 0 || review?.focusMins >= 5 || review?.habits > 0);
  });
  await page.waitForFunction(() => {
    const audit = Today.use('nudge').generationAudit();
    return audit.attempts >= 1 && !['started', 'idle'].includes(audit.status);
  }, { timeout:noInputs ? 1000 : 95000 }).catch(() => {});
  await page.waitForFunction(() => {
    const events = Today.use('nudge').generationAudit().events;
    const display = events.filter(e => e.path === 'display').at(-1)?.status;
    const accepted = Today.use('nudge').generationAudit().status === 'accepted';
    return document.querySelector('#dayNudge.visible .nudge-text') && !!display && (!accepted || display !== 'default');
  }, { timeout:1500 }).catch(() => {});
  const out = await page.evaluate(() => {
    const events = Today.use('nudge').generationAudit().events;
    const line = document.querySelector('#dayNudge.visible .nudge-text')?.textContent || '';
    const display = events.filter(e => e.path === 'display').at(-1)?.status;
    return {
      line,
      plainLine: window.__benchPlainLine || '',
      ai: !!line && ['line', 'line-synced', 'upgraded', 'upgraded-synced', 'swapped', 'retry-swapped'].includes(display),
      fallbackShown: events.some(e => e.path === 'display' && e.status === 'default'),
      events: events.map(e => e.path + ' ' + e.status),
    };
  });
  return { ...out, requests, evidence, pageErrors };
  } finally {
    pending.abort();
    await context.close().catch(() => {});
  }
}

// localStorage for a bench morning, as the app stores it. The day has already started
// (no rollover), yesterday's review is in place, and memory holds rows before that date.
function benchSeed(m) {
  const st = m.state, date = m.date;
  // --list: the monthly pattern was told days ago, as on most real mornings, so the
  // writer reads the list. Without it every replay counts as the pattern's first time.
  const told = process.argv.includes('--list') ? [{ surface:'morning nudge', kind:'soon-pullback', text:'An earlier pattern line.',
    date:new Date(Date.parse(date + 'T12:00:00Z') - 2 * day).toISOString().slice(0, 10) }] : [];
  return {
    today_manual: JSON.stringify(st.manual || []), today_soon: JSON.stringify(st.soon || []),
    today_past: JSON.stringify(st.past || []), today_done: JSON.stringify(st.done || []),
    today_daily_history: JSON.stringify(st.dailyHistory || []),
    today_memory: JSON.stringify({ ...st.memory, spokenLines:[...(st.memory?.spokenLines || []), ...told], preferences: { peakHour:null, dragKeywords:[], ...st.memory?.preferences } }),
    today_trello_firstseen: JSON.stringify(st.trelloFirstSeen || {}), today_trello_lastactive: JSON.stringify(st.trelloLastActive || {}),
    stat_last_visit: date, stat_streak_date: date,
    ...(st.dayReview ? { today_day_review: JSON.stringify(st.dayReview) } : {}),
  };
}

const benchDir = BENCH ? privateDir(arg('bench') || join(homedir(), '.today-bench'), ROOT) : null;
function loadBench(key) {
  const dir = privateDir(join(benchDir, 'mornings'), ROOT);
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  return manifest[key].filter(id => /^[\w-]+$/.test(id) && (!ONLY || ONLY.includes(id)))
    .map(id => JSON.parse(readFileSync(join(dir, id + '.json'), 'utf8')));
}
const pct = (n, d) => d ? `${Math.round(100 * n / d)}% (${n}/${d})` : '—';
async function pool(items, size, work) {
  const out = new Array(items.length); let next = 0;
  await Promise.all(Array.from({ length:Math.min(size, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await work(items[i], i); } }));
  return out;
}
async function writeReport(name, data, md) {
  const dir = privateDir(join(benchDir, 'reports'), ROOT, true);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  writePrivate(dir, `${stamp}-${name}.json`, JSON.stringify(data, null, 1));
  writePrivate(dir, `${stamp}-${name}.md`, md);
  console.log(`\nReport: ${join(dir, stamp + '-' + name + '.md')}`);
}
const group = m => m.voted ? (m.voted.reason || m.voted.reaction) : m.source;

if (!MOCK) {
  let failure = 'unexpected response';
  const probe = await claude('Reply with the single word READY.', 'Connection check.', { timeout:20000, onFailure: reason => { failure = reason; } });
  if (probe !== 'READY') {
    console.error(`Live eval blocked: isolated Claude login returned ${failure}.`);
    process.exit(1);
  }
}

// The gate: does the restating judge call the owner's "already knew" lines restating?
if (BENCH && SCORE_VOTED) {
  const mornings = loadBench('all').filter(m => m.voted);
  const rows = await pool(mornings, 4, async m => {
    const unknown = { verdict: 'unclear', note: '' };
    const [restates, truth] = m.rebuild === 'line-only' ? [unknown, unknown]
      : await Promise.all([judgeRestates(m, m.voted.text), judgeTrue(m, m.voted.text)]);
    return { id:m.id, group:group(m), rebuild:m.rebuild, words:words(m.voted.text), line:m.voted.text, restates:restates.verdict, restatesNote:restates.note, truth:truth.verdict, truthNote:truth.note };
  });
  for (const row of rows) {
    // When the historical screen is incomplete, a claim the truth judge cannot
    // verify may be absent from the reconstruction rather than new to the owner.
    row.calibration = row.rebuild !== 'exact' && row.restates === 'new' && row.truth !== 'true'
      ? 'unverified-novelty' : row.restates;
  }
  const groups = [...new Set(rows.map(r => r.group))].sort();
  const decided = (rows, key) => rows.filter(r => ['restates', 'new'].includes(r[key]));
  const lines = ['# Voted lines scored', '',
    `${rows.length} voted morning lines. Line-only cases abstain before model scoring. An apparent new claim on a reconstructed screen enters calibration only when the truth judge can verify it.`, '',
    '| vote | n | raw screen restatement | eligible screen restatement | verified new | unverified novelty | unclear | judge errors | screen evidence |',
    '|---|---|---|---|---|---|---|---|---|'];
  for (const group of groups) {
    const labels = rows.filter(r => r.group === group);
    const count = verdict => labels.filter(r => r.calibration === verdict).length;
    lines.push(`| ${group} | ${labels.length} | ${pct(count('restates'), decided(labels, 'restates').length)} | ${pct(count('restates'), decided(labels, 'calibration').length)} | ${count('new')} | ${count('unverified-novelty')} | ${count('unclear')} | ${count('error')} | ${labels.filter(r => r.rebuild !== 'line-only').length} |`);
  }
  const rate = group => {
    const eligible = decided(rows.filter(r => r.group === group), 'calibration');
    return eligible.length ? eligible.filter(r => r.calibration === 'restates').length / eligible.length : null;
  };
  const ak = rate('already_knew'), landed = rate('landed');
  const blocked = ak === null || landed === null;
  const pass = !blocked && ak >= 0.6 && ak - landed >= 0.3;
  lines.push('', `Gate (already knew ≥ 60% restatement and ≥ 30 points above landed on eligible cases): **${blocked ? 'blocked' : pass ? 'pass' : 'fail'}** — already knew ${ak === null ? '—' : Math.round(ak * 100) + '%'}, landed ${landed === null ? '—' : Math.round(landed * 100) + '%'}.`);
  console.log('\n' + lines.join('\n'));
  await writeReport('score-voted', rows, lines.join('\n') + '\n');
  process.exit(pass ? 0 : 1);
}

const base = arg('base') || 'origin/dev';
const benchMornings = BENCH ? loadBench('replay').slice(0, Number(arg('limit')) || Infinity) : null;
const mornings = benchMornings || MORNINGS.filter(m => !ONLY || ONLY.includes(m.id));
if (!mornings.length) throw new Error('No matching replay mornings');
const worktreeParent = join(ROOT, '.context', 'tmp');
mkdirSync(worktreeParent, { recursive:true });
const baseDir = mkdtempSync(join(worktreeParent, 'nudge-trial-'));
const results = [], voiceRows = [], servers = {}, writers = {};
let finished = 0, completeMornings = 0, browser, browserClosing, interrupted = false;
function closeBrowser() {
  if (browser) browserClosing ||= browser.close().catch(() => {});
  return browserClosing;
}
function stop() {
  interrupted = true;
  void closeBrowser();
}
const checkpointDir = BENCH ? privateDir(join(benchDir, 'reports', 'run-' + Date.now()), ROOT, true) : null;
if (checkpointDir) console.log(`Starting ${mornings.length} mornings with ${JOBS} workers. Checkpoints: ${checkpointDir}`);

async function replay(morning, index) {
  const rows = [], voices = [];
  if (interrupted || claudeUsageLimited()) return;
  for (let sample = 0; sample < SAMPLES; sample++) for (const voice of VOICES) {
    if (interrupted) return;
    if (claudeUsageLimited()) break;
    const row = { morning:morning.id, expect:morning.expect || group(morning), voice, sample };
    const builds = await Promise.all(Object.entries(servers).map(async ([build, server]) => {
      // An interrupted page counts as nothing shown.
      const display = await runMorning(browser, `http://127.0.0.1:${server.address().port}`, morning, voice, build === 'new')
        .catch(error => ({ line:'', fallbackShown:false, events:[], requests:[], error:String(error.message || error).slice(0, 120) }));
      return [build, display];
    }));
    if (interrupted) return;
    Object.assign(row, Object.fromEntries(builds));
    rows.push(row);
    if (!BENCH) {
      console.log(`\n${morning.id} · ${voice}${SAMPLES > 1 ? ' #' + (sample + 1) : ''} (expected: ${morning.expect})`);
      for (const build of ['current', 'new'])
        console.log(`  ${build.padEnd(7)} [${row[build].requests.join(' → ') || 'no AI'}] ${row[build].line || '(nothing shown)'}`
          + (process.argv.includes('--debug') ? `\n          events: ${(row[build].events || []).join(', ')} ${row[build].error || ''} ${(row[build].pageErrors || []).join(' | ')}` : ''));
    }
  }
  if (BENCH) {
    // Limit calls within each worker as well as limiting simultaneous mornings.
    for (const row of rows) for (const res of [row.current, row.new]) {
      if (interrupted) return;
      // Private model input is used for judging only and never written to the report.
      const sent = res.evidence || []; delete res.evidence;
      if (!res.ai) continue;
      res.words = words(res.line);
      if (MOCK) continue;
      const replayed = { ...morning, source:'replay', coverage:null, screen:{ ...morning.screen, plainLine:res.plainLine } };
      [res.restates, res.truth] = (await Promise.all([judgeRestates(replayed, res.line), judgeTrue(replayed, res.line, sent)])).map(v => v.verdict);
    }
    if (!MOCK) for (const build of ['current', 'new']) for (let sample = 0; sample < SAMPLES; sample++) {
      if (interrupted) return;
      const set = Object.fromEntries(rows.filter(r => r.sample === sample).map(r => [r.voice, r[build].ai ? r[build].line : '']));
      const eligible = VOICES.every(voice => set[voice]);
      voices.push({ build, eligible, correct:eligible ? await judgeVoice(set) : null });
    }
    if (interrupted) return;
    const voiceUnavailable = voices.some(r => r.eligible && r.correct === null);
    const complete = rows.length === SAMPLES * VOICES.length && !claudeUsageLimited() && !voiceUnavailable && rows.every(row =>
      [row.current, row.new].every(result => !result.error && result.restates !== 'error' && result.truth !== 'error'));
    if (complete) completeMornings++;
    writePrivate(checkpointDir, `${index + 1}.json`, JSON.stringify({ morning:morning.id, complete, rows, voices }, null, 1));
  }
  results[index] = rows;
  voiceRows[index] = voices;
  finished++;
  if (BENCH) console.log(`${finished}/${mornings.length} mornings processed`);
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);
try {
  execFileSync('git', ['-C', ROOT, 'worktree', 'add', '--detach', baseDir, base], { stdio:'ignore' });
  const puppeteer = (await import('puppeteer-core')).default;
  browser = await puppeteer.launch({ executablePath:await chromePath(), headless:'new', handleSIGINT:false, handleSIGTERM:false });
  writers.current = dailyWriter(baseDir);
  writers.new = dailyWriter(ROOT);
  servers.current = await serve(baseDir);
  servers.new = await serve(ROOT);
  await pool(mornings, JOBS, replay);
} finally {
  await closeBrowser();
  process.removeListener('SIGINT', stop);
  process.removeListener('SIGTERM', stop);
  for (const server of Object.values(servers)) server.close();
  try { execFileSync('git', ['-C', ROOT, 'worktree', 'remove', '--force', baseDir], { stdio:'ignore' }); } catch { rmSync(baseDir, { recursive:true, force:true }); }
}
const pairedRows = results.flat();
const voiceScores = voiceRows.flat();
const failures = Object.entries(claudeFailures()).map(([reason, count]) => `${reason} ${count}`).join(', ');
const calls = pairedRows.reduce((n, r) => n + r.current.requests.length + r.new.requests.length, 0);
console.log(`\n${pairedRows.length} runs × 2 builds, ${calls} ${MOCK ? 'mock requests' : 'generation requests intercepted'}.`);
if (!BENCH) {
  const out = arg('out');
  if (out) await writeFile(out, JSON.stringify(pairedRows, null, 2) + '\n');
} else {
  const byId = Object.fromEntries(benchMornings.map(m => [m.id, m]));
  const md = ['# Morning line eval: current vs new', '', `${benchMornings.length} mornings × ${SAMPLES} samples × ${VOICES.length} voices.`,
    `${completeMornings}/${benchMornings.length} morning checkpoints completed without browser or judge errors.`,
    ...(interrupted ? ['Partial run: interrupted during replay.'] : []),
    ...(claudeUsageLimited() ? ['Partial run: the Claude login reached its usage limit.'] : []),
    ...(failures ? [`Claude failures: ${failures}.`] : []),
    ...(MOCK ? ['Offline harness check. Mock responses carry no truth, novelty, or voice scores.'] : []), '',
    '| build | AI line shown | true | restates the screen | ≤ 30 words | voice matched (chance 33%) | fallback seen | restatement unclear/error | truth unclear/error |', '|---|---|---|---|---|---|---|---|---|'];
  for (const build of ['current', 'new']) {
    const all = pairedRows.map(r => r[build]), ai = all.filter(x => x.ai);
    const judged = ai.filter(x => ['restates', 'new'].includes(x.restates)), truthJudged = ai.filter(x => ['true', 'false'].includes(x.truth));
    const v = voiceScores.filter(x => x.build === build && x.correct !== null);
    md.push(`| ${build} | ${pct(ai.length, all.length)} | ${pct(truthJudged.filter(x => x.truth === 'true').length, truthJudged.length)} | ${pct(judged.filter(x => x.restates === 'restates').length, judged.length)} | ${pct(ai.filter(x => x.words <= 30).length, ai.length)} | ${pct(v.reduce((n, x) => n + x.correct, 0), v.length * 3)} | ${pct(all.filter(x => x.fallbackShown).length, all.length)} | ${MOCK ? '—' : ai.length - judged.length} | ${MOCK ? '—' : ai.length - truthJudged.length} |`);
  }
  md.push('', '## Screen restatement by vote group for current build', '', '| group | restates the screen |', '|---|---|');
  for (const g of [...new Set(benchMornings.map(group))].sort()) {
    const ai = pairedRows.filter(r => group(byId[r.morning]) === g).map(r => r.current).filter(x => ['restates', 'new'].includes(x.restates));
    md.push(`| ${g} | ${pct(ai.filter(x => x.restates === 'restates').length, ai.length)} |`);
  }
  console.log('\n' + md.join('\n'));
  await writeReport('eval', pairedRows, md.join('\n') + '\n');
}

if (interrupted) process.exitCode = 130;
else if (claudeUsageLimited()) process.exitCode = 1;
