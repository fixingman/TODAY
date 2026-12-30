// TODAY — Memory Panel regression test
//
// Exercises toggleMemory, clear flow, Connections handoff, and AI abstraction
// with throttle — against the real app DOM with fetch stubbed.
//
// Run from repo root:
//   node scripts/memory-panel-test.mjs --pre-extraction
//   node scripts/memory-panel-test.mjs

import { createServer } from 'node:http';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = await chromePath();
const PRE_EXTRACTION = process.argv.includes('--pre-extraction');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };


const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/') path = '/index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, resolve));
const URL_BASE = `http://localhost:${server.address().port}`;

let browser;
const ok = message => console.log('  ✓ ' + message);
const fail = async (message, detail) => {
  console.error('✗ FAIL — ' + message);
  if (detail !== undefined) console.error(JSON.stringify(detail, null, 2));
  if (browser) await browser.close();
  server.close();
  process.exit(1);
};
const expectAll = async (label, result) => {
  const failed = Object.entries(result).filter(([, value]) => !value);
  if (failed.length) await fail(label, result);
};

browser = await launchBrowser({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--disable-extensions'],
});

const SEEDED_MEMORY = {
  totalTasksCompleted: 10,
  totalDaysActive: 5,
  firstSeen: '2026-01-01',
  aiName: 'Aria',
  preferences: { peakHour: 9, dragKeywords: [] },
  patterns: {
    completionsByHour: { '9': 5, '10': 3 },
    completionHourDays: { [new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10)]: { '9': 15, '10': 9 } },
    taskKeywords: {},
    focusMinutesTotal: 60,
    bestStreak: 5,
    taskLifespanSamples: [1, 2, 1, 1.5, 2],
    lateAdditions: [10, 9, 10, 9, 9],
    dayStartCount: 5,
    dayStartDate: null,
    dayShapeState: null,
    letgoReasons: {},
    triageUndos: 0,
    soonPulls: 0,
    reviveReasons: {},
    inlineSuggestions: { offered: 2, applied: 1, dismissed: 1, autoDismissed: 0 },
  },
  memory: {
    semantic: [
      { id: '0', text: 'pending semantic item', type: 'semantic', status: 'pending', addedAt: '2026-01-01' },
      { id: '1', text: 'confirmed semantic item', type: 'semantic', status: 'confirmed', addedAt: '2026-01-01' },
    ],
    episodic: [],
    procedural: [],
  },
  recentCompletedTasks: [
    { text: 'write quarterly report', date: '2026-09-10' },
    { text: 'send project update email', date: '2026-09-11' },
    { text: 'review pull request', date: '2026-09-12' },
    { text: 'prepare meeting agenda', date: '2026-09-13' },
    { text: 'fix login bug', date: '2026-09-14' },
  ],
  obligationHistory: [
    { text: 'need to call dentist', date: '2026-09-01', done: false, letgo: true },
    { text: 'should update resume', date: '2026-09-02', done: false, letgo: true },
    { text: 'must finish taxes', date: '2026-09-03', done: true, letgo: false },
    { text: 'need to reply to landlord', date: '2026-09-05', done: false, letgo: true },
    { text: 'should call mom', date: '2026-09-06', done: true, letgo: false },
  ],
  returningTasks: {
    'rt1': { text: 'reorganize workspace', dayCount: 8, focusSessions: 1 },
    'rt2': { text: 'read design patterns book', dayCount: 12, focusSessions: 0 },
  },
  taskOutcomes: [],
  moments: [],
  suggestionHistory: [{ taskId: 'manual_old', taskText: 'Old', suggested: '2026-08-20', action: 'break_down' }],
  mailMatches: [{ taskId: 'manual_old', task: 'Fictional', date: '2026-08-20', at: '2026-08-20T09:00:00.000Z' }],
  nudgeCompare: [{ date: '2026-12-27', voice: 'butler', text: 'Fictional line.', reaction: 'landed', at: '2026-12-27T09:00:00.000Z' }],
  suggestionOutcomes: [{ id: 'inline_old', taskId: 'manual_old', reason: 'multiple_actions', offeredAt: '2026-08-20T09:00:00.000Z' }],
  recentConversations: [],
  suggestionCooldowns: { manual_old: '2026-08-20' },
  meetingAttribution: { mineShown: 0, mineKept: 0, othersShown: 0, othersSelected: 0 },
};

async function openPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(seededMemory => {
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    localStorage.setItem('today_ai_key_claude', 'test-claude-key');
    localStorage.setItem('today_memory', JSON.stringify(seededMemory));

    const state = window.__memoryTest = {
      saveCalls: 0,
      abstractRequests: 0,
      abstractResponses: [],
    };

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (url, opts) => {
      if (String(url).includes('/.netlify/functions/ai-assist')) {
        state.abstractRequests++;
        state.lastBody = opts && opts.body;
        const response = state.abstractResponses.shift();
        if (!response) return { ok: false, status: 500, json: async () => ({}) };
        return { ok: true, status: 200, json: async () => response };
      }
      return originalFetch(url, opts);
    };
  }, SEEDED_MEMORY);

  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForFunction(
    () => typeof Today?.use('memory').toggle === 'function' && document.getElementById('memoryPanel'),
    { timeout: 15000 }
  );
  // Panels open once their stylesheets are in, as they are shortly after start (idle warm-up).
  await page.waitForFunction(() => Today.use('styles').ready('connections') && Today.use('styles').ready('habits'), { timeout: 15000 });
  await page.evaluate(() => {
    _saveMemory = () => { window.__memoryTest.saveCalls++; };
  });
  await page.evaluate(()=>Today.use('memory').prepare());
  return { page, errors };
}

try {
  // Morning snapshots: off until switched on, then one file in the person's own Dropbox.
  for (const width of [1200, 390]) {
    const { page, errors } = await openPage();
    await page.setViewport({ width, height: 900 });
    await page.evaluate(() => {
      localStorage.setItem('dropbox_token', 'test-token');
      const send = window.fetch, sent = window.__snapshotUploads = [];
      window.fetch = async (url, opts) => {
        if (!String(url).startsWith('https://content.dropboxapi.com/2/files/upload')) return send(url, opts);
        const path = JSON.parse(opts.headers['Dropbox-API-Arg']).path;
        if (path.startsWith('/Morning Snapshots')) sent.push({ path, body: JSON.parse(opts.body) });
        return new Response('{}', { status: 200 });
      };
      Today.use('connections').toggleConfig();
    });
    const toggle = '#snapshotRow [role="switch"]';
    await page.waitForSelector(toggle, { timeout: 15000 });
    const before = await page.evaluate(async toggle => {
      Today.use('morning-snapshot').shown({ text: 'Must not be kept', isAI: true });
      return { off: document.querySelector(toggle).getAttribute('aria-checked') === 'false',
        nothingKept: !localStorage.getItem('today_morning_snapshots_v1') };
    }, toggle);
    await page.focus(toggle); await page.keyboard.press('Enter');
    const after = await page.evaluate(async toggle => {
      const el = document.querySelector(toggle), snapshots = Today.use('morning-snapshot');
      await snapshots.shown({ text: 'A fictional morning', isAI: true });
      const uploaded = await snapshots.upload(), sent = window.__snapshotUploads;
      const block = document.getElementById('snapshotRow'), box = document.querySelector(toggle).getBoundingClientRect(), row = block.getBoundingClientRect();
      const saysBoth = block.textContent.includes('1 morning kept here and in your Dropbox');
      const inside = box.right <= row.right + 1 && box.left >= row.left && block.scrollWidth <= block.clientWidth + 1;
      document.querySelector('[data-today-click="snapshot.clear-request"]').click();
      document.querySelector('[data-today-click="snapshot.clear-confirm"]').click();
      const cleared = await snapshots.upload();
      return { on: el.getAttribute('aria-checked') === 'true', focusKept: document.activeElement?.closest('#snapshotRow') !== null,
        uploaded, saysBoth, inside, ownFile: /^\/Morning Snapshots.*\/[a-z0-9]{8}\.json$/.test(sent[0]?.path || ''),
        line: sent[0]?.body.entries[0]?.line.text === 'A fictional morning',
        cleared, emptied: sent[1]?.path === sent[0]?.path && sent[1]?.body.entries.length === 0 };
    }, toggle);
    if (process.env.SNAPSHOT_SHOT) {
      await page.evaluate(() => { const b = document.getElementById('snapshotRow'); b.scrollIntoView({ block: 'center' }); });
      await page.screenshot({ path: `${process.env.SNAPSHOT_SHOT}-${width}.png` });
    }
    await expectAll('morning snapshots switch ' + width, { ...before, ...after, noErrors: errors.length === 0 });
    await page.close();
  }
  ok('morning snapshots stay off until switched on, save to their own Dropbox file, and clear it (desktop and phone width)');

  // Quiet row actions remain visible and usable when reached by keyboard.
  {
    const { page, errors } = await openPage();
    await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:'reduce' }]);
    await page.evaluate(() => {
      appMemory.memory.semantic = [{ id: 'K1', text: 'short errands get done first', type: 'semantic', status: 'confirmed', lastSeen: _localISO(), seenWeeks: ['a', 'b', 'c'] }];
      Today.use('memory').toggle();
    });
    const selector = '#memoryContent [data-today-click="memory.hypothesis-reject"]';
    await page.waitForSelector(selector);
    await page.focus(selector);
    await page.waitForFunction(selector => getComputedStyle(document.querySelector(selector)).opacity === '1', {}, selector);
    await page.keyboard.press('Enter');
    const result = await page.evaluate(selector => ({
      rejected: appMemory.memory.semantic.length === 0 && appMemory.rejectedHypotheses.length === 1,
      removed: !document.querySelector(selector),
      focusKept: document.activeElement?.id === 'memoryNoticedTitle',
    }), selector);
    await expectAll('keyboard Memory dismiss', { ...result, noErrors:errors.length === 0 });
    await page.close();
    ok('quiet Memory actions reveal on keyboard focus and Enter rejects the intended reading');
  }

  // Panel toggle: open and close via toggleMemory().
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const panel = document.getElementById('memoryPanel');
      Today.use('memory').toggle();
      const opened = Today.use('sidebar').isOpen('memory');
      Today.use('memory').toggle();
      const closed = !Today.use('sidebar').isOpen('memory');
      return { opened, closed };
    });
    await expectAll('panel toggle', { ...result, noErrors: errors.length === 0 });
    ok('toggleMemory opens and closes the memory panel');
    await page.close();
  }

  // Clear request + cancel: footer shows confirm prompt, then reverts.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      Today.use('memory').requestClear();
      const footer = document.getElementById('memoryFooter');
      const confirmShown = footer?.innerHTML.includes('erase app records? Dropbox files stay.');
      Today.use('memory').cancelClear();
      const normalRestored = !footer?.innerHTML.includes('erase app records? Dropbox files stay.')
        && footer?.innerHTML.includes('clear all memory');
      return { confirmShown, normalRestored };
    });
    await expectAll('clear request and cancel', { ...result, noErrors: errors.length === 0 });
    ok('_memoryClearRequest shows confirm footer; _memoryClearCancel restores normal footer');
    await page.close();
  }

  // Clear confirm: appMemory.memory wiped, _saveMemory called.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      window.__memoryTest.saveCalls = 0;
      // BUG-096: seed everything "clear all memory" must actually clear — the
      // 12a/12c companion slots were left untouched until v2.82.1.
      const iso = new Date().toISOString().slice(0, 10);
      appMemory.memory.semantic.push({ id: 'h1', text: 'is a morning person', status: 'confirmed' });
      appMemory.memory.procedural.push({ id: 'h2', text: 'breaks things down', status: 'proposed' });
      appMemory.returningTasks = { manual_1: { text: 'call insurance', firstSeen: iso, dayCount: 9, focusSessions: 0 } };
      appMemory.taskAgeBuckets = { d1to3: 1, d4to6: 0, d7to13: 1, d14plus: 0 };
      appMemory.obligationLanguageTally = { week: iso, count: 2, completed: 0, tasks: ['should call'] };
      appMemory.obligationHistory = [{ text: 'should call the bank', date: iso, done: false }];
      appMemory.spokenLines = [{ surface: 'morning nudge', date: iso, text: 'a line', kind: 'letgo-reason' }];
      appMemory.taskOutcomes = [{ id: 'x', date: iso, outcome: 'done', obligation: false, focusSessions: 1 }];
      appMemory.recentConversations = [{ message: 'what should I do first', date: iso, time: 9 }];
      appMemory.taskOutcomesBackfilled = true;
      appMemory.kindVerdicts = { 'letgo-reason': { landed: 0, missed: 2, retired: iso, updated: 'x' } };
      Today.use('memory').requestClear();
      Today.use('memory').confirmClear();
      const mem = appMemory.memory;
      return {
        // BUG-096
        returningEmpty:        Object.keys(appMemory.returningTasks).length === 0,
        bucketsZero:           Object.values(appMemory.taskAgeBuckets).every(n => n === 0),
        tallyReset:            appMemory.obligationLanguageTally.count === 0 && appMemory.obligationLanguageTally.tasks.length === 0,
        obligationHistoryEmpty: appMemory.obligationHistory.length === 0,
        spokenEmpty:           appMemory.spokenLines.length === 0,
        verdictsEmpty:         Object.keys(appMemory.kindVerdicts).length === 0,
        outcomesLogEmpty:      appMemory.taskOutcomes.length === 0,
        conversationsEmpty:    appMemory.recentConversations.length === 0,
        backfillFlagKept:      appMemory.taskOutcomesBackfilled === true,
        tombstonesRecorded:    appMemory.clearedHypothesisIds.includes('h1') && appMemory.clearedHypothesisIds.includes('h2'),
        watermarkSet:          typeof appMemory.clearedAt === 'string' && appMemory.clearedAt.slice(0, 10) === iso,
        semanticEmpty: mem.semantic.length === 0,
        episodicEmpty: mem.episodic.length === 0,
        proceduralEmpty: mem.procedural.length === 0,
        outcomesEmpty: appMemory.suggestionOutcomes.length === 0,
        mailMatchesEmpty: appMemory.mailMatches.length === 0,
        compareVotesEmpty: appMemory.nudgeCompare.length === 0,
        historyEmpty: appMemory.suggestionHistory.length === 0,
        cooldownsEmpty: Object.keys(appMemory.suggestionCooldowns).length === 0,
        countersReset: appMemory.patterns.inlineSuggestions.offered === 0,
        saved: window.__memoryTest.saveCalls >= 1,
      };
    });
    await expectAll('clear confirm', { ...result, noErrors: errors.length === 0 });
    ok('_memoryClearConfirm wipes memory, the companion slots, tombstones hypotheses, sets the watermark, and saves');
    await page.close();
  }

  // The plug in Memory's header opens Connections in the same side panel, as in Explore,
  // and "Memory" leads back to it.
  for (const width of [1200, 390]) {
    const { page, errors } = await openPage();
    await page.setViewport({ width, height: 900 });
    await page.evaluate(() => Today.use('memory').toggle());
    await page.waitForSelector('#memoryPatternsTitle');
    const plug = await page.evaluate(() => {
      const r = document.getElementById('memoryConnections').getBoundingClientRect(), hide = document.querySelector('#sidebarRoot [data-sidebar-close]').getBoundingClientRect();
      return r.width === 44 && r.height === 44 && r.right <= hide.left && Math.abs(r.top - hide.top) < 1;
    });
    await page.click('#memoryConnections');
    await page.waitForSelector('#sidebarRoot #configPanel', { visible: true });
    const opened = await page.evaluate(() => ({
      inSidePanel: Today.use('sidebar').isOpen('connections') && !document.querySelector('#main-app #configPanel'),
      titled: document.querySelector('#sidebarRoot h2').textContent.includes('Connections'),
      backNamed: document.querySelector('.connections-back').textContent === 'Memory',
    }));
    await page.click('.connections-back');
    await page.waitForSelector('#memoryPatternsTitle');
    const back = await page.evaluate(() => ({
      memoryBack: Today.use('sidebar').isOpen('memory'), focusBack: document.activeElement.id === 'memoryConnections',
      settingsHome: document.getElementById('configPanel').hidden && !document.querySelector('#sidebarRoot #configPanel'),
    }));
    await page.click('#memoryConnections'); await page.waitForSelector('#sidebarRoot #configPanel', { visible: true });
    await page.click('#sidebarRoot [data-sidebar-close]');
    await page.waitForFunction(() => document.getElementById('sidebarRoot').hidden);
    const closed = await page.evaluate(() => !!document.getElementById('configPanel') && document.getElementById('configPanel').hidden);
    await expectAll('Connections from Memory ' + width, { plug, ...opened, ...back, closed, noErrors: errors.length === 0 });
    await page.close();
  }
  ok('Memory opens Connections in the side panel from its header, and "Memory" leads back (desktop and phone width)');

  // Abstraction: items added as pending; array response parsed directly; second call throttled.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      // Real server response shape: ai-assist.js returns the parsed array directly.
      window.__memoryTest.abstractResponses.push(
        [{ type: 'semantic', text: 'test productivity pattern' }]
      );
      await Today.use('memory').abstract();
      const afterFirst = appMemory.memory.semantic.filter(i => Array.isArray(i.seenWeeks)).length;
      const throttleDateSet = !!appMemory.memory._lastAbstractDate;
      const requestsAfterFirst = window.__memoryTest.abstractRequests;
      const newItem = appMemory.memory.semantic.find(i => i.source === 'ai_abstract');
      const isPending = newItem?.status === 'pending';

      // Second call same day — should be throttled (no new request).
      window.__memoryTest.abstractResponses.push(
        [{ type: 'semantic', text: 'should not appear' }]
      );
      await Today.use('memory').abstract();
      const requestsAfterSecond = window.__memoryTest.abstractRequests;

      return {
        itemAdded: afterFirst === 1,
        isPending,
        throttleDateSet,
        throttled: requestsAfterSecond === requestsAfterFirst,
      };
    });
    await expectAll('abstraction and throttle', { ...result, noErrors: errors.length === 0 });
    ok('_memoryAbstract adds pending items via array response and throttles to once per day');
    await page.close();
  }

  // Abstraction quality: long lines kept whole up to the cap and cut on a word beyond
  // it; a rewording of a current item keeps that item; prompt asks for contrasts, not topics.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const today = _localISO();
      const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const wk = _localISO(d);
      appMemory.memory.episodic = [{ id: 'x1', text: 'some ui/ux feedback tasks are repeated, indicating persistent issues', type: 'episodic', status: 'pending', seenWeeks: [wk], lastSeen: today }];
      delete appMemory.memory._lastAbstractDate;
      const longText = 'obligation-framed errands stay open for weeks while chosen work on the app closes the same day it is added, even when both are marked today';
      const tooLong = 'word '.repeat(50).trim();
      window.__memoryTest.abstractResponses.push({ still: [], new: [
        { type: 'episodic', text: 'repeated ui/ux feedback tasks indicate persistent issues with suggestions' },
        { type: 'semantic', text: longText },
        { type: 'procedural', text: tooLong },
      ] });
      await Today.use('memory').abstract();
      const all = ['semantic', 'episodic', 'procedural'].flatMap(t => appMemory.memory[t].map(i => i.text));
      const clipped = all.find(t => t.startsWith('word word'));
      const body = JSON.parse(window.__memoryTest.lastBody || '{}');
      const msg = body.messages?.[0]?.content || '';
      return {
        rewordingKeepsOriginal: appMemory.memory.episodic.length === 1 && appMemory.memory.episodic[0].id === 'x1',
        longLineKeptWhole: all.includes(longText),
        overCapCutOnWord: !!clipped && clipped.length <= 161 && clipped.endsWith('…') && !/wor…$/.test(clipped),
        promptAsksForContrast: msg.includes('must contrast outcomes') && !msg.includes('what themes appear'),
      };
    });
    await expectAll('abstraction quality', { ...result, noErrors: errors.length === 0 });
    ok('_memoryAbstract keeps long lines whole, cuts only past the cap on a word, treats rewordings as recurrence, asks for contrasts');
    await page.close();
  }

  // Hypothesis lifecycle: episodic replaced each run; stable items confirm after three
  // separate weeks of support and fade after four weeks without; old-schema records
  // are dropped; "not me" removes, tombstones and teaches the prompt.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const today = _localISO();
      const back = n => { const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() - n); return _localISO(d); };
      const monday = iso => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return _localISO(d); };
      appMemory.clearedHypothesisIds = [];
      appMemory.rejectedHypotheses = [{ text: 'avoids phone calls until the last possible moment', date: back(3) }];
      appMemory.memory = {
        semantic: [
          { id: 'A', text: 'chosen work closes fast while errands for others linger', type: 'semantic', status: 'pending', seenWeeks: [monday(back(14)), monday(back(7))], lastSeen: back(7) },
          { id: 'OLD', text: 'pre-lifecycle record without weeks', type: 'semantic', status: 'pending' },
        ],
        episodic: [
          { id: 'E1', text: 'this week admin tasks got let go while design work finished', type: 'episodic', status: 'pending', seenWeeks: [monday(back(1))], lastSeen: back(1) },
        ],
        procedural: [
          { id: 'B', text: 'starts focus sessions on tasks already carried several days', type: 'procedural', status: 'confirmed', seenWeeks: [monday(back(40))], lastSeen: back(30) },
        ],
      };
      window.__memoryTest.abstractResponses.push({
        still: ['s0'],
        new: [
          { type: 'episodic', text: 'health errands wait while invoices get paid within a day of arriving' },
          { type: 'semantic', text: 'avoids phone calls until the very last possible moment' },
          { type: 'procedural', text: 'releases obligation tasks at triage but revives chosen ones within a week' },
        ],
      });
      await Today.use('memory').abstract();
      const body = JSON.parse(window.__memoryTest.lastBody || '{}');
      const msg = body.messages?.[0]?.content || '';
      const A = appMemory.memory.semantic.find(i => i.id === 'A');
      const tomb = new Set(appMemory.clearedHypothesisIds);
      const all = ['semantic', 'episodic', 'procedural'].flatMap(t => appMemory.memory[t]);

      if(!Today.use('sidebar').isOpen('memory'))Today.use('sidebar').open('memory');
      Today.use('memory').render();
      const panel = document.getElementById('memoryContent');
      const text = panel.textContent;
      const btn = [...panel.querySelectorAll('[data-today-click="memory.hypothesis-reject"]')]
        .find(b => b.dataset.hypothesis === 'semantic:A');
      const shown = {
        confirmedShown: text.includes('Chosen work closes fast'),
        newEpisodicShown: text.includes('Health errands wait'),
        pendingStableHidden: !/releases obligation tasks at triage/i.test(text),
      };
      btn?.click();
      return {
        stableConfirmedOnThirdWeek: A?.status === 'confirmed' && A.seenWeeks.length === 3 && A.lastSeen === today,
        fadedStableRemoved: !all.some(i => i.id === 'B') && tomb.has('B'),
        oldSchemaRemoved: !all.some(i => i.id === 'OLD') && tomb.has('OLD'),
        episodicReplaced: !all.some(i => i.id === 'E1') && tomb.has('E1') && appMemory.memory.episodic.length === 1,
        rejectedRewordingSkipped: !all.some(i => /phone calls/.test(i.text)),
        newStablePending: appMemory.memory.procedural.some(i => i.status === 'pending' && i.seenWeeks.length === 1),
        promptCarriesStableRefs: msg.includes('"ref":"s0"') && msg.includes('chosen work closes fast'),
        promptCarriesRejections: msg.includes('wrong about them') && msg.includes('avoids phone calls'),
        ...shown,
        rejectButtonPresent: !!btn,
        rejectRemoves: !appMemory.memory.semantic.some(i => i.id === 'A'),
        rejectTombstones: appMemory.clearedHypothesisIds.includes('A'),
        rejectRecorded: appMemory.rejectedHypotheses.some(r => r.text.startsWith('chosen work closes fast')),
        rerendered: !/chosen work closes fast/i.test(document.getElementById('memoryContent').textContent),
      };
    });
    await expectAll('hypothesis lifecycle', { ...result, noErrors: errors.length === 0 });
    ok('_memoryAbstract lifecycle: episodic replaced, stable confirm at 3 weeks and fade at 4, old records dropped, "not me" rejects and teaches the prompt');
    await page.close();
  }

  // Memory avoids productivity-score outputs and identity claims. Peak-hour
  // evidence remains available as a neutral observed pattern.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      localStorage.setItem('today_tasksAdded_v2', '1');
      localStorage.setItem('today_daily_history', JSON.stringify([
        { date: '2026-08-20', tasksDone: 1, tasksAdded: 2, tasksAddedFixed: true },
        { date: '2026-08-21', tasksDone: 1, tasksAdded: 2, tasksAddedFixed: true },
        { date: '2026-08-22', tasksDone: 1, tasksAdded: 2, tasksAddedFixed: true },
        { date: '2026-08-23', tasksDone: 1, tasksAdded: 2, tasksAddedFixed: true },
        { date: '2026-08-24', tasksDone: 1, tasksAdded: 2, tasksAddedFixed: true },
        { date: '2026-08-25', tasksDone: 31, tasksAdded: 31, tasksAddedFixed: true },
      ]));
      if(!Today.use('sidebar').isOpen('memory'))Today.use('sidebar').open('memory');
      Today.use('memory').render();
      const text = document.getElementById('memoryContent')?.textContent || '';
      return {
        completionRateRemoved: !text.includes('completes 50% of tasks added')
          && !text.includes('5 done of 10 added'),
        peakEvidenceKept: text.includes('tasks get done between 9 and 11am.') && document.querySelector('.memory-tiles .info-stat-val').textContent === '9–11am',
        identityClaimRemoved: !text.includes('a morning person'),
        semanticFramingUpdated: text.includes('Your patterns') && !text.includes('counted from your tasks') && !text.includes('SEMANTIC'),
      };
    });
    await expectAll('Memory output-stat cleanup', { ...result, noErrors: errors.length === 0 });
    ok('renderMemoryPanel keeps neutral evidence without productivity scores or identity claims');
    await page.close();
  }

  // 12d Phase A: task records left the screen (2026-12-29) and still
  // reach Explore as plain facts. Dreams closes the panel.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      appMemory.returningTasks = {
        manual_1: { text: 'work: call insurance', firstSeen: iso(now - 9 * D), dayCount: 9, focusSessions: 0 },
        manual_2: { text: 'finish the deck',      firstSeen: iso(now - 6 * D), dayCount: 6, focusSessions: 2 },
      };
      appMemory.obligationHistory = [
        { text: 'should call the bank',   date: iso(now - 3 * D), done: false },
        { text: 'must file the receipts', date: iso(now - 8 * D), done: true },
        { text: 'have to renew permit',   date: iso(now - 5 * D), done: false, letgo: true },
      ];
      appMemory.taskOutcomes = [
        { id: 'a', date: iso(now - 2 * D),  outcome: 'done',      obligation: false, focusSessions: 1 },
        { id: 'b', date: iso(now - 4 * D),  outcome: 'done',      obligation: false, focusSessions: 0, backfilled: true },
        { id: 'c', date: iso(now - 6 * D),  outcome: 'letgo',     obligation: null,  focusSessions: 0, reason: 'no_energy' },
        { id: 'd', date: iso(now - 7 * D),  outcome: 'soon_pull', obligation: false, focusSessions: 0 },
        { id: 'e', date: iso(now - 9 * D),  outcome: 'revive',    obligation: null,  focusSessions: 0 },
        { id: 'z', date: iso(now - 60 * D), outcome: 'done',      obligation: false, focusSessions: 0 },
      ];
      const ago = d => new Date(now - d * D).toISOString();
      soonTasks = [
        { id: 'manual_s1', text: 'home: book blood test', zone: 'soon', zoneChangedAt: ago(12) },
        { id: 'manual_s2', text: 'fresh soon item',       zone: 'soon', zoneChangedAt: ago(3) },
        { id: 'manual_s3', text: 'dismissed soon item',   zone: 'soon', zoneChangedAt: ago(20) },
      ];
      appMemory.revokedKnownItems = { 'sn:manual_s3': new Date().toISOString() };
      Today.use('memory').toggle();
      const screen = document.getElementById('memoryContent').textContent;
      const rows = (await Today.use('memory').records()).filter(row => row.id.startsWith('known:')).map(row => row.text), text = rows.join('\n');
      const dreamsLast = document.getElementById('memoryKept').lastElementChild?.id === 'dreamMemoryBlock';
      return {
        notOnScreen: !/call insurance|call the bank|book blood test/.test(screen),
        returningNamedWithDays: text.includes('"call insurance" — on the list 9 days, no focus sessions recorded'),
        focusBackedReturningFirst: text.indexOf('finish the deck') < text.indexOf('call insurance'),
        missingFocusDoesNotMeanUnstarted: !text.includes('not started'),
        tagStrippedFromReturning: !text.includes('work: call insurance'),
        returningWithSessions: text.includes('"finish the deck" — on the list 6 days, 2 focus sessions'),
        waitingListed: text.includes('"book blood test" — kept here 12 days'), dreamsLast,
        freshSoonNotListed: !text.includes('fresh soon item'),
        revokedSoonNotListed: !text.includes('dismissed soon item'),
        openObligationListed: text.includes('"should call the bank"') && text.includes('still open'),
        doneObligationNotListed: !text.includes('file the receipts'),
        letgoObligationNotListed: !text.includes('renew permit'),
      };
    });
    await expectAll('12d KNOWN block', { ...result, noErrors: errors.length === 0 });
    ok('Memory: task records feed Explore without a place on the screen, Dreams is last');
    await page.close();
  }

  // Retirement remains a feedback policy, with no visible ledger or empty block.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      appMemory.kindVerdicts = {
        'letgo-reason': { landed: 0, missed: 2, retired: '2026-09-07', updated: 'x' },
      };
      if(!Today.use('sidebar').isOpen('memory'))Today.use('sidebar').open('memory');
      Today.use('memory').render();
      const content = () => document.getElementById('memoryContent');
      const absentWithRecord = !content().textContent.includes('RETIRED') &&
        !content().querySelector('[data-today-click="memory.kind-restore"]');
      const preserved = appMemory.kindVerdicts['letgo-reason'].missed === 2 &&
        appMemory.kindVerdicts['letgo-reason'].retired === '2026-09-07';
      appMemory.kindVerdicts = {};
      if(!Today.use('sidebar').isOpen('memory'))Today.use('sidebar').open('memory');
      Today.use('memory').render();
      return { absentWithRecord, preserved, absentWhenEmpty: !/RETIRED|nothing retired/.test(content().textContent) };
    });
    await expectAll('retirement hidden, feedback preserved', { ...result, noErrors: errors.length === 0 });
    ok('Memory omits RETIRED with or without records, preserving the retirement policy');
    await page.close();
  }

  // PATTERNS absorbs HOW YOU WORK: like-for-like outcome contrasts open from the
  // pattern tiles; both confirmed AI types sit in What TODAY noticed, without restatements.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const today = _localISO();
      const back = n => { const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() - n); return _localISO(d); };
      const monday = iso => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return _localISO(d); };
      const live = { seenWeeks: [monday(back(14)), monday(back(7)), monday(today)], lastSeen: today, status: 'confirmed' };
      appMemory.patterns.letgoReasons = { not_relevant: 4, no_energy: 4, replaced: 2 };
      appMemory.patterns.taskKeywords = { invoice: { days: { [today]: 5 } }, design: { days: { [today]: 4 } } };
      appMemory.preferences.dragKeywords = Array(6).fill(['dentist', 'taxes']).flat();
      appMemory.patterns.lateAdditions = Array(10).fill({ h: 15, date: today });
      const rows = [];
      // 10 obligation tasks (9 done), 10 other tasks (5 done). An obligation let go then
      // done counts once, as done; a framing-unknown row counts on neither side.
      for (let i = 0; i < 10; i++) rows.push({ id: 'o' + i, key: 'ko' + i, date: back(5), outcome: i < 9 ? 'done' : 'letgo', obligation: true });
      rows.push({ id: 'o0', key: 'ko0', date: back(8), outcome: 'letgo', obligation: true });
      for (let i = 0; i < 10; i++) rows.push({ id: 'c' + i, key: 'kc' + i, date: back(5), outcome: i < 5 ? 'done' : 'letgo', obligation: false, ...(i >= 5 && { reason: ['not_relevant', 'no_energy', 'not_relevant', 'no_energy', 'replaced'][i - 5] }) });
      rows.push({ id: 'bf_x', date: back(5), outcome: 'done', obligation: null });
      // 12 let-gos 40 days ago; 3 brought back within 30 days, 1 after 30 days, 1 unlinked revive.
      for (let i = 0; i < 12; i++) rows.push({ id: 'l' + i, key: 'kl' + i, date: back(40), outcome: 'letgo', obligation: null });
      for (let i = 0; i < 3; i++) rows.push({ id: 'l' + i, key: 'kl' + i, date: back(30), outcome: 'revive', obligation: null });
      rows.push({ id: 'l5', key: 'kl5', date: back(2), outcome: 'revive', obligation: null });
      rows.push({ id: 'zz', key: 'kzz', date: back(30), outcome: 'revive', obligation: null });
      // From Soon to Today: 9 of 10 done; one moved twice counts once, one from last week is too fresh.
      for (let i = 0; i < 10; i++) { rows.push({ id: 's' + i, key: 'ks' + i, date: back(35), outcome: 'soon_pull', obligation: null }); if (i < 9) rows.push({ id: 's' + i, key: 'ks' + i, date: back(33), outcome: 'done', obligation: null }); }
      rows.push({ id: 's0', key: 'ks0', date: back(60), outcome: 'soon_pull', obligation: null }, { id: 'sn', key: 'ksn', date: back(6), outcome: 'soon_pull', obligation: null });
      appMemory.taskOutcomes = rows;
      appMemory.memory = {
        semantic: [{ id: 'S1', text: 'chosen work closes fast while errands for others linger', type: 'semantic', ...live }],
        episodic: [],
        procedural: [
          { id: 'P1', text: 'brings back released work only after a long pause', type: 'procedural', ...live },
          { id: 'P2', text: 'obligation tasks done more often than other tasks', type: 'procedural', ...live },
        ],
      };
      Today.use('memory').toggle();
      const content = () => document.getElementById('memoryContent');
      const all = (await Today.use('memory').records()).map(row => row.text);
      const tab = id => content().querySelector(`[data-pattern="${id}"]`);
      const pane = () => document.getElementById('memoryPattern').textContent;
      const text = content().textContent, first = pane();
      const starts = tab('when').getAttribute('aria-selected') === 'true' && first.includes('between 9 and 11am');
      tab('letgo').click();
      const soonTip = !!document.querySelector('.memory-bar[data-tip="From Soon: 1"]');
      const letgo = pane(), tile = tab('letgo').querySelector('.info-stat-val').textContent;
      const focusKept = document.activeElement === tab('letgo');
      tab('letgo').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const arrowWraps = tab('when').getAttribute('aria-selected') === 'true' && document.activeElement === tab('when');
      Today.use('memory').render();
      const noticed = document.getElementById('memoryNoticed'), line = document.getElementById('memoryNoticedLine');
      const openLine = line.textContent; noticed.open = false; const shutLine = line.textContent; noticed.open = true;
      const procBtn = content().querySelector('[data-hypothesis="procedural:P1"]');
      const out = {
        noHowYouWork: !text.includes('HOW YOU WORK') && !text.includes('habits in how you plan'),
        droppedLines: !/often works on|tends to defer|adds most tasks|sets most tasks/.test(text),
        reasonTie: all.includes('most common let-go reason: not relevant and no energy (40% each)')
          && letgo.includes('because it stopped being relevant or you had no energy for it.'),
        obligationLikeForLike: all.includes('obligation tasks: 90% done vs 50% of other tasks')
          && letgo.includes('Things you have to do get done more often: 90%, against 50% for the rest.'),
        returnLinked: all.includes('1 in 4 let-go tasks comes back within a month') && letgo.includes('1 in 4 tasks you let go comes back within a month.'),
        starts, focusKept, arrowWraps,
        soonLine: letgo.includes('When you move a task from Soon to Today, it almost always gets done: 9 of 10.') && letgo.includes('Moved two weeks to three months ago'),
        soonBar: soonTip, noWeekday: !/fullest day/.test(text + first + letgo),
        onePeriod: text.split('Last 30 days').length === 2 && !/Last (90|20)|Since you started/.test(text + letgo), longerLookSaysSo: letgo.includes('Tasks let go one to three months ago'),
        tileMatchesSentence: letgo.includes(`let ${tile} go.`),
        lineSameOpenOrClosed: openLine === shutLine && openLine === '2 guesses so far',
        bothAiTypes: text.includes('Chosen work closes fast while errands for others linger.') && text.includes('Brings back released work only after a long pause.'),
        restatementSuppressed: !/obligation tasks done more often than other tasks/i.test(text),
        procRejectButton: !!procBtn,
      };
      procBtn?.click();
      out.procRejectRemoves = !appMemory.memory.procedural.some(i => i.id === 'P1') && appMemory.clearedHypothesisIds.includes('P1');
      // The abstraction sees the computed lines and drops a restatement of one.
      delete appMemory.memory._lastAbstractDate;
      appMemory.memory.procedural = [];
      window.__memoryTest.abstractResponses.push({ still: [], new: [
        { type: 'procedural', text: 'obligation tasks done far more often than other tasks' },
      ] });
      await Today.use('memory').abstract();
      const msg = JSON.parse(window.__memoryTest.lastBody || '{}').messages?.[0]?.content || '';
      out.promptCarriesComputed = msg.includes('computed_on_record') && msg.includes('obligation tasks: 90% done vs 50% of other tasks');
      out.restatementNotStored = !appMemory.memory.procedural.some(i => /obligation tasks done/.test(i.text));
      return out;
    });
    await expectAll('merged PATTERNS', { ...result, noErrors: errors.length === 0 });
    ok('PATTERNS absorbs HOW YOU WORK: like-for-like contrasts, linked returns, tiles open by click and arrow keys, both AI types, restatements suppressed');
    await page.close();
  }

  // Days of the week: the typical day, not the average; none is marked; hidden until four of each.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const back = n => { const d = new Date(); d.setDate(d.getDate() - n); return _localISO(d); };
      const fill = days => { const all = {}; for (let n = 1; n <= days; n++) { const dow = new Date(back(n) + 'T12:00:00').getDay(); if (dow !== 6) all[back(n)] = { '9': dow === 2 ? 5 : 2 }; } all[back(days)] ||= { '9': 1 }; return all; };
      const days = fill(63), sunday = Object.keys(days).find(d => new Date(d + 'T12:00:00').getDay() === 0);
      days[sunday] = { '9': 40 }; days[_localISO()] = { '9': 30 };
      appMemory.patterns.completionHourDays = days;
      Today.use('memory').toggle();
      const more = () => document.querySelector('.memory-more'), tips = [...more().querySelectorAll('.memory-bar')].map(el => el.dataset.tip).join(' ');
      const marked = more().querySelectorAll('.memory-bar.hot').length, says = more().textContent.includes('Last 90 days');
      appMemory.patterns.completionHourDays = fill(20); Today.use('memory').render();
      return { typical: tips === 'Mon: 2 Tue: 5 Wed: 2 Thu: 2 Fri: 2 Sat: 0 Sun: 2', noneMarked: marked === 0, says, hiddenWhenFew: !more() && !!document.querySelector('[data-pattern="when"]') };
    });
    await expectAll('days of the week', { ...result, noErrors: errors.length === 0 });
    ok('days of the week: the typical day, one huge day changes nothing, hidden until there are four of each');
    await page.close();
  }

  // Pace uses the middle task, and too little data shows a plain line instead of empty tiles.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const DAY = 86400000, noon = new Date(); noon.setHours(12, 0, 0, 0);
      const took = (days, i, ago = 3) => ({ id: 'manual_' + (noon - (ago + days) * DAY + i), date: _localISO(new Date(noon - ago * DAY)), outcome: 'done', obligation: false });
      appMemory.taskOutcomes = [0, 0, 0, 0, 0, 0, 1, 2, 30, 40].map((days, i) => took(days, i));
      // Out of the 30 days, or not typed here: neither may change the pace.
      for (let i = 0; i < 20; i++) appMemory.taskOutcomes.push(took(9, 100 + i, 45), { id: 'trello_' + i, date: _localISO(), outcome: 'done', obligation: false });
      Today.use('memory').toggle();
      document.querySelector('[data-pattern="speed"]').click();
      const tile = document.querySelector('[data-pattern="speed"] .info-stat-val').textContent, pane = document.getElementById('memoryPattern').textContent;
      appMemory.patterns.completionsByHour = {}; appMemory.patterns.completionHourDays = {}; appMemory.taskOutcomes = [];
      Today.use('memory').render();
      const text = document.getElementById('memoryContent').textContent;
      return { middleNotAverage: tile === '<1d', share: pane.includes('done the same day.'), wait: pane.includes('The rest often wait: 2 took a week or more.'),
        noTiles: !document.querySelector('.memory-tiles'), plainLine: text.includes('show up here after a few days of tasks'), nothingNoticed: text.includes('Nothing yet') };
    });
    await expectAll('pace and empty state', { ...result, noErrors: errors.length === 0 });
    ok('pace is the middle task, and Memory says so plainly when there is too little to show');
    await page.close();
  }

  // PATTERNS shows at most three confirmed inferences, newest support first.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const today = _localISO();
      const back = n => { const d = new Date(today + 'T12:00:00'); d.setDate(d.getDate() - n); return _localISO(d); };
      const monday = iso => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return _localISO(d); };
      const item = (id, type, text, seen) => ({ id, type, text, status: 'confirmed', lastSeen: back(seen), seenWeeks: [monday(back(21)), monday(back(14)), monday(back(seen))] });
      appMemory.memory = {
        semantic: [item('A', 'semantic', 'chosen work closes fast while errands for others linger', 9), item('B', 'semantic', 'admin waits until a deadline is named in the task', 1)],
        episodic: [],
        procedural: [item('C', 'procedural', 'reopens released work after a quiet weekend', 2), item('D', 'procedural', 'starts long sessions on tasks carried several days', 4),
          { ...item('E', 'procedural', 'pending inference never shown anywhere', 0), status: 'pending' }],
      };
      const shown = Today.use('memory').shownInferences();
      Today.use('memory').toggle();
      const text = document.getElementById('memoryContent').textContent;
      return {
        capAtThree: shown.length === 3,
        newestFirst: shown[0].startsWith('admin waits') && shown[1].startsWith('reopens released') && shown[2].startsWith('starts long sessions'),
        oldestOmitted: !shown.some(t => t.startsWith('chosen work')) && !/chosen work closes fast/i.test(text),
        pendingOmitted: !shown.some(t => t.startsWith('pending')),
        panelMatches: shown.every(t => text.toLowerCase().includes(t)),
      };
    });
    await expectAll('capped inferences', { ...result, noErrors: errors.length === 0 });
    ok('confirmed inferences: at most three, newest support first, one selection for PATTERNS');
    await page.close();
  }

  // Static ownership checks.
  {
    const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
    const swSrc = await readFile(join(ROOT, 'sw.js'), 'utf8');
    if (PRE_EXTRACTION) {
      await expectAll('inline Memory Panel baseline wiring', {
        inlineSection: indexSrc.includes('// ── Memory Panel ──'),
        noModuleLoad: !indexSrc.includes('<script src="assets/memory-panel.js"></script>'),
        noPrecache: !swSrc.includes("'/assets/memory-panel.js'"),
      });
      ok('inline Memory Panel baseline');
    } else {
      const moduleSrc = await readFile(join(ROOT, 'assets/memory-panel.js'), 'utf8');
      await expectAll('extracted Memory Panel module wiring', {
        moduleLoad: indexSrc.includes('<script src="assets/memory-panel.js"></script>'),
        initializer: indexSrc.includes('window._startMemoryPanel();'),
        inlineRemoved: !indexSrc.includes('// ── Memory Panel ──'),
        moduleInitializer: moduleSrc.includes('window._startMemoryPanel = function()'),
        api: moduleSrc.includes("Today.define('memory'"),
        privateState: !indexSrc.includes('let _memoryClearPending') && !indexSrc.includes('let _memoryAbstracting'),
        precached: swSrc.includes("'/assets/memory-panel.js'"),
      });
      ok('extracted Memory Panel wiring, globals, private state, and precache');
    }
  }

  console.log(`\nMemory Panel tests passed (${PRE_EXTRACTION ? 'inline baseline' : 'extracted module'}).`);
} finally {
  if (browser) await browser.close();
  server.close();
}
