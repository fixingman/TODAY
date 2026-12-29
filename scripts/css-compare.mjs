// CSS refactor proof (CSS architecture review R2, 2026-11-30). Renders the same views
// from a base revision and from this checkout, then compares pixels and the computed
// style of every visible element. Any difference fails. Run before every CSS move:
//   node scripts/css-compare.mjs [--base origin/dev]
// Views: every main screen at rest, the capture UI, and the mode states whose rules
// cross screens (focus on a task and a habit, Explore beside the list, the 8pm triage
// bar and sheet, reduced motion, the phone voice pill above a home bar).
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync, symlinkSync, rmSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { chromePath } from './test-browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[process.argv.indexOf('--base') + 1] && process.argv.includes('--base')
  ? process.argv[process.argv.indexOf('--base') + 1] : 'origin/dev';
// --only about-390,memory-rows-390 repeats single views; a publish check runs them all.
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const OUT = join(ROOT, '.context/css-compare', new Date().toISOString().replace(/[:.]/g, '-'));
const MIME = { '.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml' };

const DESKTOP = { width: 1200, height: 900 };
const PHONE = { width: 390, height: 844, isMobile: true, hasTouch: true };
const SEED = {
  today_manual: [{ id: 'm1', text: 'Reply to Maria about the contract' }, { id: 'm2', text: 'Water the plants' }, { id: 'm3', text: 'Book the dentist' }],
  today_habits: [{ id: 'habit_s', name: 'Stretch' }, { id: 'habit_r', name: 'Read' }],
};
// Older base revisions name the capture loader differently.
const loadCaptureSource = `window.loadCapture = async () => { try {
  if (Today.has('styles')) await Today.use('styles').load('capture');
  else if (Today.has('capture-styles')) await Today.use('capture-styles').load();
} catch {} };`;
const sidebar = name => async page => { await page.evaluate(n => Today.use('sidebar').open(n), name); };
const VIEWS = [
  ['main', [DESKTOP, PHONE], null],
  ['connections', [DESKTOP, PHONE], async page => { await page.evaluate(() => Today.use('connections').toggleConfig()); }],
  ['memory', [DESKTOP, PHONE], sidebar('memory')],
  ['habits', [DESKTOP, PHONE], sidebar('habits')],
  ['explore', [DESKTOP, PHONE], sidebar('explore')],
  ['about', [DESKTOP, PHONE], sidebar('about')],
  ['capture-sheet', [DESKTOP, PHONE], async page => { await page.evaluate(async () => {
    await loadCapture();
    const ov = document.getElementById('meetingOverlay'); ov.hidden = false; ov.classList.remove('hidden'); ov.classList.add('visible');
  }); }],
  ['voice-pill', [PHONE], async page => { await page.evaluate(async () => {
    await loadCapture();
    const vp = document.getElementById('voicePill'); vp.hidden = false; vp.classList.add('show', 'visible');
  }); }],
  ['focus-task', [DESKTOP], async page => { await page.click('.task[data-taskid="m1"] .task-text'); }],
  ['focus-habit', [DESKTOP], async page => {
    await sidebar('habits')(page);
    await page.waitForSelector('.habit[data-habit-id="habit_s"] .habit-name', { timeout: 5000 });
    await page.click('.habit[data-habit-id="habit_s"] .habit-name');
  }],
  ['triage-bar', [DESKTOP, PHONE], async page => { await page.evaluate(() => Today.use('triage').checkTriageBar()); }, { hour: 21 }],
  ['triage-sheet', [DESKTOP, PHONE], async page => { await page.evaluate(() => { Today.use('triage').checkTriageBar(); Today.use('triage').triageExpand(); }); }, { hour: 21 }],
  ['reduced-motion', [DESKTOP, PHONE], sidebar('memory'), { reducedMotion: true }],
  // Habits in the states the seed does not reach: done today, edit mode with its daily
  // task links, the add row, drag states, and the daily-task editor.
  ['habits-states', [DESKTOP, PHONE], async page => {
    await sidebar('habits')(page);
    await page.waitForSelector('.habit[data-habit-id="habit_s"] .habit-check', { timeout: 8000 });
    await page.evaluate(() => {
      // Done state without the completion celebration (random particles).
      document.querySelector('.habit[data-habit-id="habit_s"]').classList.add('done-today');
      document.getElementById('habitAddRow')?.classList.add('open');
      const r = document.querySelector('.habit[data-habit-id="habit_r"]'); r?.classList.add('drag-over');
      document.getElementById('habitEmpty')?.classList.add('show');
    });
  }],
  ['habits-edit', [DESKTOP, PHONE], async page => {
    await sidebar('habits')(page);
    await page.waitForSelector('#habitEditBtn', { timeout: 8000 });
    await page.evaluate(() => Today.use('habits').toggleHabitEditMode?.() ?? document.getElementById('habitEditBtn').click());
  }],
  ['habit-editor', [DESKTOP, PHONE], async page => {
    await sidebar('habits')(page);
    await page.waitForSelector('.habit[data-habit-id="habit_s"]', { timeout: 8000 });
    await page.evaluate(async () => { await import('/assets/habit-task-policy.js'); await import('/assets/habit-tasks.js'); await import('/assets/habit-task-editor.js'); Today.use('habit-task-editor').open('habit_s'); });
    await page.waitForSelector('.ht-editor', { timeout: 8000 });
  }],
  // Focus-card pieces Gmail and the agent share (meta line, action row, small links),
  // and the week blocks, injected with the real classes.
  ['focus-cards', [DESKTOP, PHONE], async page => { await page.evaluate(() => {
    const host = document.getElementById('manualList') || document.body;
    host.insertAdjacentHTML('afterbegin',
      '<div class="focus-gmail-block"><div class="focus-gmail-meta">Gmail · 2h</div><div class="focus-gmail-actions"><a class="focus-gmail-open" href="#">open</a><button class="focus-gmail-draft-btn">draft</button></div></div>' +
      '<div class="focus-agent-block"><div class="focus-agent-meta">Agent · now</div><div class="focus-agent-actions"><a class="focus-agent-call" href="#">call</a></div></div>' +
      '<div id="todayNudgeBlock"><span class="week-label">Today</span></div><div id="noticedBlock"><span class="week-label">Noticed</span><div class="week-summary">a</div><div class="week-summary">b</div></div>');
  }); }],
  // The Connections panel mounted inside Explore (its connections view).
  ['explore-connections', [DESKTOP, PHONE], async page => {
    await sidebar('explore')(page);
    // With nothing connected Explore opens on this view by itself and has no plug button.
    await page.waitForSelector('#exConnections, #exConnectionsMount', { timeout: 8000 });
    if (!await page.$('#exConnectionsMount')) await page.click('#exConnections');
    await page.waitForSelector('#exConnectionsMount #configPanel', { timeout: 8000 });
  }],
  // Connections in every state the seed cannot reach: offline banner, privacy note,
  // connected and error rows, expanded card, install row, name chips, phone check mark.
  ['connections-states', [DESKTOP, PHONE], async page => {
    await page.evaluate(() => Today.use('connections').toggleConfig());
    await page.waitForFunction(() => document.getElementById('configPanel').classList.contains('open'), { timeout: 8000 });
    await page.evaluate(() => {
      document.getElementById('offlineBanner')?.classList.add('visible');
      const note = document.getElementById('connectionsPrivacyNote'); if (note) note.style.display = 'block';
      const row = (cls, status, actions) => `<div class="connection-row ${cls}"><div class="connection-row-info"><span class="connection-row-title ${cls}">Probe</span><span class="connection-row-status ${cls}">${status}</span></div><div class="connection-row-actions">${actions}</div></div>`;
      document.getElementById('connectionsContainer').insertAdjacentHTML('afterbegin',
        `<div class="connections-grid"><div class="connection-card"><div class="connection-card-header"><span class="connection-card-title">Card</span></div><div class="connection-card-hint">Hint</div><button class="btn-primary">Connect</button></div><div class="connection-card"><div class="connection-card-header"><span class="connection-card-title">Two</span></div></div></div>` +
        row('connected', 'connected', '<span class="conn-check">✓</span><button class="btn-sm">Refresh</button><button class="btn-sm primary">Save</button><button class="btn-sm btn-forget">Forget</button>') +
        row('error', 'failed', '<input class="ai-key-input" placeholder="key"><button class="btn-sm">Save</button>') +
        `<div class="connection-expanded"><div class="connection-expanded-header"><span class="connection-expanded-title">Board</span><span class="connection-expanded-status">ok</span></div><select><option>One</option></select><div class="connection-expanded-actions"><button class="btn-sm primary">Load</button><button class="btn-sm ghost">Cancel</button></div></div>`);
      const pwa = document.getElementById('pwaInstallSection'); pwa.style.display = ''; pwa.innerHTML = row('', 'Add to home screen', '<button class="btn-sm _pwa-revealed">Install</button>');
      const list = document.querySelector('.name-chip-list');
      if (list) list.insertAdjacentHTML('afterbegin', '<span class="name-chip">Maria<button class="name-chip-remove">×</button></span><span class="conn-default">default</span>');
    });
  }],
  // The finished triage sheet: decided rows, reason row, summary, undo, countdown and
  // the reflection prompt in each state, injected with the real classes.
  ['triage-done', [DESKTOP, PHONE], async page => {
    await page.evaluate(() => { Today.use('triage').checkTriageBar(); Today.use('triage').triageExpand(); });
    await page.waitForFunction(() => !document.getElementById('triageOverlay').classList.contains('hidden'), { timeout: 8000 });
    await page.evaluate(() => {
      document.getElementById('triagePanel').classList.remove('triage-morph-active', 'triage-morph-opening');
      document.getElementById('triageList').insertAdjacentHTML('afterbegin',
        '<div class="triage-task decided trello"><div class="triage-task-row"><span class="triage-task-text">Decided</span><span class="triage-task-badge soon">soon</span></div>' +
        '<div class="triage-actions"><div class="triage-reason-row"><button class="triage-reason-btn">no time</button></div></div></div>' +
        '<div class="triage-task"><div class="triage-task-row"><span class="triage-task-text">Open</span><span class="triage-task-meta focus">2 ⏱︎</span></div>' +
        '<div class="triage-actions"><button class="triage-btn keep">Keep</button><button class="triage-btn">Let go</button></div></div>');
      const done = document.getElementById('triageComplete'); done.classList.remove('hidden');
      document.getElementById('triageSummary').innerHTML = '<div class="triage-complete-sub">2 kept · 1 let go</div>';
      document.getElementById('triageUndoBtn').style.display = '';
      document.getElementById('triageReflection').innerHTML =
        '<div class="reflection-intro"><p class="reflection-intro-copy"><strong>Remember?</strong></p><div class="reflection-consent-actions"><button class="reflection-consent-btn accent">Remember</button><button class="reflection-consent-btn neutral">Not for me</button></div></div>' +
        '<div class="reflection-question">How did today feel?</div><div class="reflection-feelings"><button class="reflection-feeling-btn selected" aria-pressed="true">calm</button><button class="reflection-feeling-btn">tired</button></div>' +
        '<div class="reflection-confirmed">today felt <span class="reflection-confirmed-word">calm</span>.</div><div class="reflection-confirmed-hint">2 of 7</div>';
    });
  }, { hour: 21 }],
  // Every Memory row, action and reflection state, injected with the real classes so a
  // CSS move is checked even where the seed has no memories, dreams or reflections.
  ['memory-rows', [DESKTOP, PHONE], async page => { await sidebar('memory')(page);
    // Memory redraws as its lazy parts arrive; rows added before that would be wiped.
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 10000 });
    await page.evaluate(() => {
    const root = document.getElementById('memoryKept') || document.getElementById('memoryContent');
    const row = (inner, cls = '') => `<div class="memory-item ${cls}">${inner}</div>`;
    root.insertAdjacentHTML('afterbegin',
      `<div class="memory-type-block"><div class="memory-type-header"><span class="memory-type-name">Probe</span><button class="memory-item-btn">show all</button></div>` +
      row('<span class="memory-item-new"></span><span class="memory-item-text">A kept line</span><button class="memory-item-btn" data-today-click="memory.hypothesis-reject">not me</button>') +
      row('<span class="memory-item-text"><span class="dream-recurrence"><span class="dream-recurrence-label">twice this month</span></span></span><button class="memory-item-btn" data-today-click="dream.memory-open">read</button><button class="memory-item-btn" data-today-click="dream.memory-delete">delete</button>', 'memory-item--active') +
      row('<button class="memory-item-text reflection-reading">A reading</button>', 'memory-item--extra') +
      `<div class="nudge-react open reflection-reaction"><button class="nudge-react-btn on">yes</button><button class="nudge-react-btn">no</button></div>` +
      `<p class="memory-empty">Nothing yet</p><p class="memory-pending">Reading</p>` +
      `<details class="reflection-feedback-manage" open><summary>Manage</summary><span class="memory-item-text">long-long-long-long-long-long-long-long-long-long-long-long-long-long-word</span></details>` +
      `<details class="reflection-wording" open><summary>Wording</summary><div class="nudge-react reflection-reaction"><button class="nudge-react-btn">a</button></div></details>` +
      `<div class="memory-confirm-actions"><span class="memory-confirm-msg">Sure?</span><button class="memory-conn-link">Connections</button></div></div>` +
      `<div class="memory-footer"><button class="memory-clear-btn">Clear</button><button class="memory-clear-btn memory-clear-confirm">Confirm</button></div>`);
  }); }],
];

async function render(root, dir, browser, only = null) {
  const server = createServer(async (q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') p = '/index.html';
    try { const b = await readFile(join(root, p)); r.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(b); }
    catch { r.writeHead(404); r.end(); } });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`, styles = {};
  await mkdir(dir, { recursive: true });
  try {
    for (const [name, viewports, setup, opts = {}] of VIEWS) for (const vp of viewports) {
      const key = `${name}-${vp.width}`;
      if (only && !only.includes(key)) continue;
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      await page.setViewport(vp);
      if (opts.reducedMotion) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.evaluateOnNewDocument(({ seed, hour }) => {
        localStorage.clear(); localStorage.setItem('splash_shown_at', String(Date.now()));
        for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v));
        if (hour != null) Date.prototype.getHours = function() { return hour; };
        window.requestIdleCallback = () => 0; // idle warm-ups would differ between runs
      }, { seed: SEED, hour: opts.hour ?? 12 }); // noon unless a view asks for evening: the 8pm bar must not depend on when this runs
      await page.evaluateOnNewDocument(loadCaptureSource);
      await page.goto(origin, { waitUntil: 'networkidle0' });
      await page.waitForFunction(() => !document.body.hasAttribute('data-booting'), { timeout: 15000 });
      try { if (setup) await setup(page); } catch (error) { styles[key] = ['SETUP FAILED: ' + error.message]; }
      // Settle: no requests in flight, every stylesheet parsed, fonts ready, finite
      // animations finished, two frames painted (reduced motion has nothing to wait on,
      // so without the network wait a lazy stylesheet could still be loading).
      await page.waitForNetworkIdle({ idleTime: 300, timeout: 10000 }).catch(() => {});
      await page.waitForFunction(() => [...document.querySelectorAll('link[rel=stylesheet]')].every(l => l.sheet), { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity), { timeout: 8000 }).catch(() => {});
      // Freeze what is live by design so only CSS differences remain: looping animations
      // go to their start, the running focus timer's progress and digits are masked.
      await page.evaluate(() => {
        for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; }
        for (const el of document.querySelectorAll('#focusFill, #focusTime')) { el.style.setProperty('visibility', 'hidden', 'important'); el.style.setProperty('transform', 'none', 'important'); el.style.setProperty('opacity', '1', 'important'); el.textContent = el.id === 'focusTime' ? '00:00' : el.textContent; }
      });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.screenshot({ path: join(dir, key + '.png') });
      styles[key] ??= await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.getClientRects().length && !['focusFill', 'focusTime'].includes(e.id)).map(e => {
        const c = getComputedStyle(e);
        return [e.tagName, e.id, e.className?.baseVal ?? e.className, c.display, c.position, c.top, c.bottom, c.margin, c.padding,
          c.fontSize, c.color, c.backgroundColor, c.opacity, c.transform, c.filter, c.gridTemplateColumns, c.gap, c.zIndex,
          c.borderTopColor, c.borderTopWidth, c.borderRadius, c.boxShadow, c.fontWeight, c.lineHeight, c.letterSpacing, c.visibility, c.width, c.height].join('|');
      }));
      await context.close();
    }
  } finally { server.close(); }
  await writeFile(join(dir, 'styles.json'), JSON.stringify(styles));
  return styles;
}

const sha = execFileSync('git', ['-C', ROOT, 'rev-parse', base], { encoding: 'utf8' }).trim();
// One private base checkout per run, so concurrent runs never remove each other's.
const baseDir = join(tmpdir(), `today-css-base-${sha.slice(0, 8)}-${process.pid}-${Date.now()}`);
execFileSync('git', ['-C', ROOT, 'worktree', 'add', '--detach', baseDir, sha], { stdio: 'ignore' });
if (existsSync(join(ROOT, 'scripts/node_modules')))
  symlinkSync(join(ROOT, 'scripts/node_modules'), join(baseDir, 'scripts/node_modules'));
const puppeteer = (await import('puppeteer-core')).default;
const { PNG } = (await import('pngjs')).default;
// Computed styles are compared exactly; pixels tolerate 2 levels per channel, which
// blur/compositing of filtered backgrounds produce between identical stylesheets.
function pixelsMatch(bufA, bufB) {
  if (bufA.equals(bufB)) return true;
  const a = PNG.sync.read(bufA), b = PNG.sync.read(bufB);
  if (a.width !== b.width || a.height !== b.height) return false;
  for (let i = 0; i < a.data.length; i++) if (Math.abs(a.data[i] - b.data[i]) > 2) return false;
  return true;
}
const browser = await puppeteer.launch({ executablePath: await chromePath(), headless: 'new' });
let differences = 0;
try {
  const before = await render(baseDir, join(OUT, 'before'), browser, ONLY);
  const after = await render(ROOT, join(OUT, 'after'), browser, ONLY);
  const unknown = (ONLY || []).filter(key => !(key in before));
  if (unknown.length) throw new Error('Unknown view: ' + unknown.join(', '));
  const same = async (b, a, dirB, dirA, key) => JSON.stringify(b[key]) === JSON.stringify(a[key])
    && pixelsMatch(await readFile(join(dirB, key + '.png')), await readFile(join(dirA, key + '.png')));
  // Blur and compositing can vary by a few pixels between runs: a differing view is
  // rendered once more on both sides, and only a repeated difference counts.
  const retry = [];
  for (const key of Object.keys(before)) if (!await same(before, after, join(OUT, 'before'), join(OUT, 'after'), key)) retry.push(key);
  if (retry.length) {
    const b2 = await render(baseDir, join(OUT, 'before-retry'), browser, retry), a2 = await render(ROOT, join(OUT, 'after-retry'), browser, retry);
    for (const key of retry) if (await same(b2, a2, join(OUT, 'before-retry'), join(OUT, 'after-retry'), key)) {
      before[key] = b2[key]; after[key] = a2[key];
      for (const side of ['before', 'after']) await writeFile(join(OUT, side, key + '.png'), await readFile(join(OUT, side + '-retry', key + '.png')));
      console.log(`  ↻ ${key} matched on retry (render noise)`);
    }
  }
  for (const key of Object.keys(before)) {
    const sameStyle = JSON.stringify(before[key]) === JSON.stringify(after[key]);
    const samePixels = pixelsMatch(await readFile(join(OUT, 'before', key + '.png')), await readFile(join(OUT, 'after', key + '.png')));
    const setupFailed = String(before[key][0] || '').startsWith('SETUP FAILED') || String(after[key][0] || '').startsWith('SETUP FAILED');
    if (!sameStyle || !samePixels || setupFailed) differences++;
    console.log(`  ${sameStyle && samePixels && !setupFailed ? '✓' : '✗'} ${key.padEnd(22)} styles ${sameStyle ? 'same' : 'DIFF'}  pixels ${samePixels ? 'identical' : 'DIFF'}${setupFailed ? '  setup failed' : ''}`);
  }
} finally {
  await browser.close();
  try { execFileSync('git', ['-C', ROOT, 'worktree', 'remove', '--force', baseDir], { stdio: 'ignore' }); } catch { rmSync(baseDir, { recursive: true, force: true }); }
}
console.log(`\n${differences ? '✗ CSS COMPARE FOUND ' + differences + ' DIFFERENCE(S)' : '✓ CSS COMPARE: IDENTICAL'} vs ${base} (${sha.slice(0, 8)}) — screenshots in ${OUT}`);
process.exitCode = differences ? 1 : 0;
