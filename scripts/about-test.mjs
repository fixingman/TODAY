import { installFixtureClock, waitForAppReady } from './browser-fixture.mjs';
import { chromePath, launchBrowser } from './test-browser.mjs';
// TODAY — About/Info panel regression test
//
// Flow: toggleInfo opens panel, _poemOfTheDay, renderDailyPoem via toggleInfo,
// _onPoemTap reveal + outside-click collapse, _copyToClipboard callback,
// _shareDailyPoem clipboard path, renderInfoStats week grid, Noticed block,
// Sunday earned-insight gate/prompt/cache, Monday intention silence (day=1),
// _fetchWeekThemeAI contract and retired Monday cache behavior, module wiring.
//
// Run from repo root:
//   node scripts/about-test.mjs --pre-extraction
//   node scripts/about-test.mjs

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXTURE_NOW = new Date(2026,9,28,12).getTime();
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

const localISO = (d = new Date()) => {
  const Y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  return `${Y}-${M}-${D}`;
};
const DAY_MS   = 24 * 60 * 60 * 1000;
const TODAY    = localISO(new Date(FIXTURE_NOW));
const YESTERDAY = localISO(new Date(FIXTURE_NOW - DAY_MS));

async function openPage(context = browser, { desktopFocus = false } = {}) {
  const page = await context.newPage();
  await installFixtureClock(page,FIXTURE_NOW);
  if (desktopFocus) {
    await page.evaluateOnNewDocument(() => {
      // Headless Chromium on Linux may report no pointer. Focus requires desktop input.
      const nativeMatchMedia = window.matchMedia.bind(window);
      const desktop = {
        '(hover: hover)': true, '(hover: none)': false,
        '(pointer: fine)': true, '(pointer: coarse)': false, '(pointer: none)': false,
      };
      window.matchMedia = query => {
        const media = nativeMatchMedia(query);
        if (Object.hasOwn(desktop, query)) Object.defineProperty(media, 'matches', { value: desktop[query] });
        return media;
      };
    });
  }
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(
    ({ today, yesterday }) => {
      localStorage.clear();
      localStorage.setItem('splash_shown_at', String(Date.now()));
      // Daily history — needed for week grid and Sunday reflection trigger
      localStorage.setItem('today_daily_history', JSON.stringify([
        { date: yesterday, tasksDone: 3, focusMins: 25, habitsKept: 1, habitsTotal: 2 },
      ]));
      // Noticed cache — pre-seeded so renderInfoStats shows the Noticed block
      localStorage.setItem('noticed_lines_' + today, JSON.stringify(['noticed something interesting']));
      // Stub AI key — truthy so the key check passes; fetch proceeds but 404s on
      // the test server, which the code handles gracefully (no real API hit).
      localStorage.setItem('today_ai_key_claude', 'stub');
    },
    { today: TODAY, yesterday: YESTERDAY }
  );
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  // init() populates $ before the yielded bootstrap registers platform. About
  // mounts platform-owned controls, so wait for the successful startup seal too.
  await waitForAppReady(page,{label:'About fixture',
    ready:()=>Today.has('about-panel')&&!!$.infoPanel});
  await page.evaluate(() => {
    Today.use('sidebar').open('about');
    window.dropboxBackup   = () => {};
    window.dropboxAutoSave = () => {};
    // Stub clipboard so sharing tests don't require real clipboard permission
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.resolve() },
      configurable: true, writable: true,
    });
  });
  return { page, errors };
}

try {
  // 1. toggleInfo: opens panel — infoPanel gains 'open' class.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      if(!Today.use('sidebar').isOpen('about'))Today.use('sidebar').open('about');
      const panel = document.getElementById('infoPanel');
      return { panelOpen: Today.use('sidebar').isOpen('about')&&!document.getElementById('sidebarRoot').hidden };
    });
    await expectAll('toggleInfo opens panel', { ...result, noErrors: errors.length === 0 });
    ok('toggleInfo: infoPanel gains "open" class');
    await page.close();
  }

  // 2. _poemOfTheDay: returns object with truthy text and author.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const poem = Today.use('about')._poemOfTheDay();
      return {
        isObject:  typeof poem === 'object' && poem !== null,
        hasText:   !!(poem && poem.text),
        hasAuthor: !!(poem && poem.author),
      };
    });
    await expectAll('_poemOfTheDay', { ...result, noErrors: errors.length === 0 });
    ok('_poemOfTheDay: returns object with text and author');
    await page.close();
  }

  // 3. renderDailyPoem (via toggleInfo): #dailyPoem has non-empty innerHTML.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      if(!Today.use('sidebar').isOpen('about'))Today.use('sidebar').open('about'); // internally calls renderDailyPoem()
      const el = document.getElementById('dailyPoem');
      return { hasContent: !!(el && el.innerHTML.length > 0) };
    });
    await expectAll('renderDailyPoem content', { ...result, noErrors: errors.length === 0 });
    ok('renderDailyPoem (via toggleInfo): #dailyPoem has non-empty content');
    await page.close();
  }

  // 4. _onPoemTap: adds "revealed" on first tap; document click outside collapses it.
  //    Headless Chrome reports (hover: hover) = true, so we mock matchMedia to force
  //    the touch path where the first tap reveals rather than immediately shares.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      // Force touch/no-hover mode
      const origMM = window.matchMedia.bind(window);
      window.matchMedia = (q) => {
        if (q === '(hover: hover)') return { matches: false, media: q,
          addEventListener: () => {}, removeEventListener: () => {} };
        return origMM(q);
      };
      // Null share so second tap (share path) uses clipboard, not native sheet
      Object.defineProperty(navigator, 'share', { value: null, configurable: true, writable: true });

      const block = document.getElementById('poemBlock');
      const beforeTap     = !(block && block.classList.contains('revealed'));
      Today.use('about')._onPoemTap(); // first tap → adds 'revealed'
      const afterFirstTap = !!(block && block.classList.contains('revealed'));
      // Simulate outside click — dispatch from body so e.target is an Element
      // (other click listeners call e.target.closest(), which Document lacks).
      // Event bubbles: body → document, hitting the collapse listener.
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const afterOutside  = !(block && block.classList.contains('revealed'));

      window.matchMedia = origMM;
      return { beforeTap, afterFirstTap, afterOutside };
    });
    await expectAll('_onPoemTap reveal + collapse', { ...result, noErrors: errors.length === 0 });
    ok('_onPoemTap: adds "revealed" on tap; outside document click collapses it');
    await page.close();
  }

  // 5. _copyToClipboard: onCopied callback is called after writeText resolves.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      let copied = false;
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.resolve() },
        configurable: true, writable: true,
      });
      Today.use('about')._copyToClipboard('hello world', () => { copied = true; });
      await new Promise(r => setTimeout(r, 50));
      return { copied };
    });
    await expectAll('_copyToClipboard callback', { ...result, noErrors: errors.length === 0 });
    ok('_copyToClipboard: onCopied callback fired after writeText resolves');
    await page.close();
  }

  // 6. _shareDailyPoem: clipboard receives poem URL when navigator.share is null.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      let clipboardText = '';
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (t) => { clipboardText = t; return Promise.resolve(); } },
        configurable: true, writable: true,
      });
      Object.defineProperty(navigator, 'share', { value: null, configurable: true, writable: true });
      Today.use('about')._shareDailyPoem();
      await new Promise(r => setTimeout(r, 50));
      return {
        clipboardInvoked: clipboardText.length > 0,
        hasPoemUrl:       clipboardText.includes('poem.html'),
      };
    });
    await expectAll('_shareDailyPoem clipboard path', { ...result, noErrors: errors.length === 0 });
    ok('_shareDailyPoem: clipboard receives poem.html URL when navigator.share is null');
    await page.close();
  }

  // 7. renderInfoStats: week grid shows 7 day columns, stats section rendered.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      Today.use('about').renderInfoStats();
      const grid  = document.getElementById('weekGrid');
      const cols  = grid ? grid.querySelectorAll('.week-col').length : 0;
      const stats = document.getElementById('infoStats');
      return {
        sevenCols: cols === 7,
        statsHtml: !!(stats && stats.innerHTML.length > 0),
      };
    });
    await expectAll('renderInfoStats week grid', { ...result, noErrors: errors.length === 0 });
    ok('renderInfoStats: week grid shows 7 day columns, stats section rendered');
    await page.close();
  }

  // An open About panel follows recorded focus and task changes without remounting.
  if (!PRE_EXTRACTION) {
    const { page, errors } = await openPage(browser, { desktopFocus: true });
    const task = '.task[data-taskid="manual_about_live"]';
    await page.evaluate(() => {
      manualTasks.push({ id: 'manual_about_live', text: 'Fictional About task' });
      Today.use('connections').renderManual();
      window.__aboutSection = document.getElementById('infoContent');
      window.__aboutPoem = document.getElementById('dailyPoem');
      window.__aboutNoticed = document.querySelector('#noticedBlock .week-summary');
      window.__readAboutStats = () => ({
        focus: document.querySelector('#infoStats .info-stat:last-child .info-stat-val').textContent,
        flow: document.querySelector('#infoStats .info-stat:nth-child(2) .info-stat-val').textContent,
        weekFocus: document.querySelector('#weekGrid .week-col:last-child .week-col-focus').textContent,
        weekDone: document.querySelector('#weekGrid .week-col:last-child .week-col-tasks').textContent,
      });
    });
    await page.click(task + ' .task-text');
    await page.waitForSelector('.focus-timer.open', { visible: true });
    const completed = await page.evaluate(() => {
      const clock = Date.now;
      const end = clock() + 1501000;
      Date.now = () => end;
      try { document.dispatchEvent(new Event('visibilitychange')); }
      finally { Date.now = clock; }
      return manualTasks.find(t => t.id === 'manual_about_live').focusSessions === 1;
    });
    const afterFocus = await page.evaluate(() => __readAboutStats());
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.focus-timer.open'));
    await page.click(task + ' .task-check');
    const afterCheck = await page.evaluate(() => __readAboutStats());
    await page.click(task + ' .task-check');
    const afterUncheck = await page.evaluate(() => __readAboutStats());
    const retained = await page.evaluate(() => Today.use('sidebar').isOpen('about') &&
      __aboutSection === document.getElementById('infoContent') &&
      __aboutPoem === document.getElementById('dailyPoem') &&
      !!__aboutNoticed && __aboutNoticed === document.querySelector('#noticedBlock .week-summary'));
    const synced = await page.evaluate(async () => {
      const id = 'manual_about_live';
      const snapshot = {
        done_ids: [id],
        checked_ids: [{ id, at: new Date(Date.now() + 1000).toISOString() }],
        stat_focus_mins_date: _getAppDay(),
        stat_focus_mins_today: '45',
      };
      mergeRemoteData(snapshot);
      await Promise.resolve();
      const updated = __readAboutStats();
      mergeRemoteData({ ...snapshot, stat_focus_mins_today: '25' });
      await Promise.resolve();
      const replayed = __readAboutStats();
      return updated.focus === '45m' && updated.weekFocus === '45m' &&
        updated.flow === '20%' && updated.weekDone === '1' &&
        JSON.stringify(replayed) === JSON.stringify(updated);
    });
    const rollover = await page.evaluate(async () => {
      const Clock = Date;
      const next = new Clock();
      next.setDate(next.getDate() + 1);
      window.Date = class extends Clock {
        constructor(...args) { super(...(args.length ? args : [next.getTime()])); }
        static now() { return next.getTime(); }
      };
      try {
        applyNewDayCleanup();
        await Promise.resolve();
        const stats = __readAboutStats();
        const yesterday = document.querySelectorAll('#weekGrid .week-col')[5];
        return Today.use('sidebar').isOpen('about') &&
          __aboutSection === document.getElementById('infoContent') &&
          stats.focus === '0m' && stats.flow === '0%' && stats.weekDone === '0' && stats.weekFocus === '' &&
          yesterday.querySelector('.week-col-focus').textContent === '45m' &&
          yesterday.querySelector('.week-col-tasks').textContent === '1';
      } finally {
        window.Date = Clock;
      }
    });
    await expectAll('open About stats follow recorded activity', {
      completed,
      focus: afterFocus.focus === '25m' && afterFocus.weekFocus === '25m',
      checked: afterCheck.flow === '20%' && afterCheck.weekDone === '1',
      unchecked: afterUncheck.flow === '0%' && afterUncheck.weekDone === '0',
      retained,
      synced,
      rollover,
      noErrors: errors.length === 0,
    });
    ok('open About updates focus, Flow and weekly counts after local actions, sync replay and rollover');
    await page.close();
  }

  // 8. renderInfoStats: Noticed block renders with pre-seeded content.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      Today.use('about').renderInfoStats();
      const el = document.getElementById('noticedBlock');
      return {
        visible: !!(el && el.style.display !== 'none'),
        hasText: !!(el && el.textContent.includes('noticed something interesting')),
      };
    });
    await expectAll('renderInfoStats Noticed block', { ...result, noErrors: errors.length === 0 });
    ok('renderInfoStats: Noticed block visible with seeded content');
    await page.close();
  }

  // 8b. Season block: a solar-term day gets its own block (term label, first
  // micro-season, line); Noticed keeps its own lines instead of being replaced.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const realLocalISO = _localISO;
      const today = '2026-12-21';
      window._localISO = d => d ? realLocalISO(d) : today;
      // A day cache written before the Season block existed held the season object.
      localStorage.setItem('noticed_lines_' + today, JSON.stringify([
        { _season: true, term: 'old', line: 'old season entry' }, 'noticed something interesting',
      ]));
      const south = _isSouthernTimezone();
      Today.use('about').renderInfoStats();
      await Today.use('season-files').load();
      const season = document.getElementById('seasonBlock');
      const noticed = document.getElementById('noticedBlock');
      const label = season?.querySelector('.week-label')?.textContent || '';
      const line = season?.querySelector('.week-summary')?.textContent || '';
      window._localISO = realLocalISO;
      return {
        seasonVisible: !!(season && season.style.display !== 'none'),
        termIsLabel: label.includes(south ? 'Summer Solstice' : 'Winter Solstice'),
        termHasTheDay: line.includes(south ? 'longest day' : 'shortest day') && !season.textContent.includes('Self-heal'),
        noNoticedLabelOnSeason: !season.textContent.includes('Noticed'),
        noticedKeepsItsLine: noticed.style.display !== 'none' && noticed.textContent.includes('noticed something interesting'),
        oldSeasonEntryDropped: !noticed.textContent.includes('old season entry'),
        seasonBeforeNoticed: !!(season.compareDocumentPosition(noticed) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    });
    await expectAll('renderInfoStats Season block', { ...result, noErrors: errors.length === 0 });
    ok('renderInfoStats: solar-term day shows its own Season block and Noticed keeps its lines');
    await page.close();
  }

  // 8b2. A micro-season day, also the day after a term: term label, micro-season as the line.
  for (const [day, north, southern] of [['2026-12-22', 'Self-heal sprouts', 'Self-heal withers'], ['2026-12-27', 'Deer shed', 'Irises bloom']]) {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async (day, north, southern) => {
      const realLocalISO = _localISO;
      window._localISO = d => d ? realLocalISO(d) : day;
      const south = _isSouthernTimezone();
      Today.use('about').renderInfoStats();
      await Today.use('season-files').load();
      window._localISO = realLocalISO;
      const season = document.getElementById('seasonBlock');
      return {
        visible: season.style.display !== 'none',
        termLabel: season.querySelector('.week-label').textContent.includes(south ? 'Summer Solstice' : 'Winter Solstice'),
        microSeasonIsLine: season.querySelector('.week-summary').textContent.includes(south ? southern : north),
      };
    }, day, north, southern);
    await expectAll('renderInfoStats micro-season ' + day, { ...result, noErrors: errors.length === 0 });
    ok('renderInfoStats: ' + day + ' shows the term label and the micro-season as its line');
    await page.close();
  }

  // 8c. Ordinary day: Season block stays hidden.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const realLocalISO = _localISO;
      window._localISO = d => d ? realLocalISO(d) : '2026-12-23';
      Today.use('about').renderInfoStats();
      await Today.use('season-files').load();
      window._localISO = realLocalISO;
      const season = document.getElementById('seasonBlock');
      return { hidden: !!season && season.style.display === 'none' };
    });
    await expectAll('renderInfoStats Season block hidden', { ...result, noErrors: errors.length === 0 });
    ok('renderInfoStats: Season block hidden on an ordinary day');
    await page.close();
  }

  // 9. Sunday reflection block: visible when getDay() returns 0 and history exists.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      // Pre-cache so block shows without waiting for async AI call
      const today = _localISO();
      localStorage.setItem('week_reflection_' + today, 'A productive week.');
      localStorage.setItem('week_policy_' + today, _weekReflectionPolicy);
      const orig = Date.prototype.getDay;
      Date.prototype.getDay = () => 0; // Sunday
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = orig;
      const el = document.getElementById('sundayBlock');
      return {
        visible:   !!(el && el.style.display !== 'none'),
        hasLabel:  !!(el && el.querySelector('.week-label')),
      };
    });
    await expectAll('Sunday reflection block', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: block visible when getDay()=0 and history exists');
    await page.close();
  }

  // 10. A legacy Monday cache cannot bring back the retired weekly line.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      // Pre-cache so block shows without waiting for async AI call
      const today = _localISO();
      localStorage.setItem('monday_intention_' + today, 'Finish Water the plants around noon.');
      localStorage.setItem('day_nudge_ai_' + today, 'Water the plants is waiting today.');
      const orig = Date.prototype.getDay;
      Date.prototype.getDay = () => 1; // Monday
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = orig;
      const el = document.getElementById('sundayBlock');
      const todayEl = document.getElementById('todayNudgeBlock');
      return {
        weekLineHidden:   el?.style.display === 'none',
        todayLineVisible: !!(todayEl && todayEl.style.display !== 'none'),
        todayStillSpoken: todayEl?.textContent?.includes('Water the plants is waiting today.'),
      };
    });
    await expectAll('Monday intention silence', { ...result, noErrors: errors.length === 0 });
    ok('Monday: old New week cache hidden; Today line remains');
    await page.close();
  }

  // 11. Sunday evidence gate (v2.85.0): a week that only supplies completion
  //     statistics — even a striking focus/completion split — yields no candidate.
  //     That was the focus-leverage line the owner rejected on 2026-09-07 as a
  //     productivity stat. The output guards still hold.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const focusPattern = _buildObservationCandidates({
        outcomes: [], todayISO: _localISO(),
        days: [
          { iso:'2026-08-17', tasks:5, focus:25, habitsKept:1, habitsTotal:1 },
          { iso:'2026-08-18', tasks:4, focus:25, habitsKept:1, habitsTotal:1 },
          { iso:'2026-08-19', tasks:1, focus:0, habitsKept:0, habitsTotal:1 },
          { iso:'2026-08-20', tasks:1, focus:0, habitsKept:0, habitsTotal:1 },
          { iso:'2026-08-21', tasks:0, focus:0, habitsKept:0, habitsTotal:0 },
          { iso:'2026-08-22', tasks:1, focus:0, habitsKept:0, habitsTotal:0 },
          { iso:'2026-08-23', tasks:0, focus:0, habitsKept:0, habitsTotal:0 },
        ],
        history: [],
      });
      const flatWeek = _buildObservationCandidates({
        outcomes: [], todayISO: _localISO(),
        days: [0,1,2,3,4,5,6].map(i => ({ iso:'2026-08-' + String(17 + i).padStart(2, '0'), tasks:1, focus:0, habitsKept:0, habitsTotal:0 })),
        history: [],
      });
      return {
        statWeekAbstains: focusPattern.length === 0,
        flatAbstains: flatWeek.length === 0,
        rejectsIdentity: !_weekReflectionTextIsGrounded("That's just who you are now."),
        rejectsCausation: !_weekReflectionTextIsGrounded('Focus caused you to finish more.'),
        rejectsReportedLine: !_weekReflectionTextIsGrounded('You closed out 41 of 206 threads; 17 expired.'),
        acceptsVoice: _weekReflectionTextIsGrounded('You gave your focus to chosen work, while obligations received none.'),
      };
    });
    await expectAll('Sunday earned-insight gate', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: statistic-only weeks abstain; overclaims are rejected');
    await page.close();
  }

  // 12. Sunday reads the observation pool (12c). With no week data and outcomes
  //      that fire an outcome kind, the chosen insight must be that kind, the prompt
  //      must name it, and _fetchWeekReflection must record it to spokenLines WITH
  //      its kind — the cross-surface cooldown depends on that field. Until this
  //      test, nothing proved an outcome kind could reach Sunday at all.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      appMemory.spokenLines = [];
      appMemory.taskOutcomes = [
        { id: 'a', date: iso(now - 4 * D), outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'b', date: iso(now - 6 * D), outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'c', date: iso(now - 8 * D), outcome: 'done',  obligation: false, focusSessions: 1 },
        { id: 'd', date: iso(now - 5 * D), outcome: 'letgo', obligation: true,  focusSessions: 0 },
        { id: 'e', date: iso(now - 7 * D), outcome: 'letgo', obligation: true,  focusSessions: 0 },
      ];
      const insight = Today.use('about')._pickSundayInsight({ days: [], history: [] });
      const realFetch = window.fetch;
      let body = null;
      window.fetch = async (_u, o) => {
        body = JSON.parse(o.body);
        return { ok: true, json: async () => ({ content: 'You gave your focus to chosen work, while obligations received none.' }) };
      };
      const text = await Today.use('about')._fetchWeekReflection({ insight, days: [], history: [] });
      const prompt = body?.messages?.[0]?.content || '';
      const accepted = appMemory.spokenLines;
      // A reply that drops the finding is replaced by the app's own true sentence.
      appMemory.spokenLines = [];
      window.fetch = async () => ({ ok: true, json: async () => ({ content: 'You had a thoughtful week.' }) });
      const ownWords = await Today.use('about')._fetchWeekReflection({ insight, days: [], history: [] });
      const ownStatus = JSON.parse(localStorage.getItem('sunday_observation_audit_' + _localISO())).generation.status;
      const ownKept = appMemory.spokenLines[0]?.text === insight.insight;
      window.fetch = realFetch;
      appMemory.spokenLines = accepted;
      const spoken = (appMemory.spokenLines || []).find(l => l.surface === 'Sunday reflection');
      const audit = JSON.parse(localStorage.getItem('sunday_observation_audit_' + _localISO()) || 'null');
      return {
        pickedOutcomeKind:     insight?.kind === 'focus-vs-obligation',
        promptNamesKind:       prompt.includes('Verified observation type: focus-vs-obligation'),
        promptCarriesInsight:  prompt.includes('Your attention has followed work you chose'),
        promptOmitsEvidence:   !prompt.includes('5 focus sessions went to things you chose'),
        returnedLine:          !!text,
        kindRecorded:          spoken?.kind === 'focus-vs-obligation',
        policyRecorded:        spoken?.policy === window._weekReflectionPolicy,
        generationRecorded:    accepted[0]?.text === text && audit?.generation?.kind === 'focus-vs-obligation',
        ownWordsShown:         ownWords === insight.insight && ownKept && ownStatus === 'accepted-own-words',
      };
    });
    await expectAll('Sunday reads the pool', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: an outcome kind reaches the prompt and is recorded to spokenLines with its kind');
    await page.close();
  }

  // 12c. A same-day Sunday line from an older wording policy must not block its
  //      replacement; once tagged with the current policy, normal cooldown resumes.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      appMemory.taskOutcomes = [
        { id: 'a', date: iso(now - 4 * D), outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'b', date: iso(now - 6 * D), outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'c', date: iso(now - 8 * D), outcome: 'done',  obligation: false, focusSessions: 1 },
        { id: 'd', date: iso(now - 5 * D), outcome: 'letgo', obligation: true,  focusSessions: 0 },
        { id: 'e', date: iso(now - 7 * D), outcome: 'letgo', obligation: true,  focusSessions: 0 },
      ];
      appMemory.spokenLines = [{
        date: _localISO(), surface: 'Sunday reflection', kind: 'focus-vs-obligation', text: 'old wording',
      }];
      const staleIgnored = Today.use('about')._pickSundayInsight({ days: [], history: [] });
      appMemory.spokenLines[0].policy = window._weekReflectionPolicy;
      const currentBlocks = Today.use('about')._pickSundayInsight({ days: [], history: [] });
      return {
        staleIgnored: staleIgnored?.kind === 'focus-vs-obligation',
        currentBlocks: currentBlocks === null,
      };
    });
    await expectAll('Sunday wording-policy replacement', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: stale same-day wording can be replaced once; current policy then cools down normally');
    await page.close();
  }

  // 12b. The local Sunday audit remains callable for an explicit past date, stores
  //      aggregates only, and never retains task ids or spoken-line text.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const date = '2026-09-20';
      appMemory.taskOutcomes = [
        { id: 'PRIVATE-a', date: '2026-09-16', outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'PRIVATE-b', date: '2026-09-15', outcome: 'done',  obligation: false, focusSessions: 2 },
        { id: 'PRIVATE-c', date: '2026-09-14', outcome: 'done',  obligation: false, focusSessions: 1 },
        { id: 'PRIVATE-d', date: '2026-09-13', outcome: 'letgo', obligation: true,  focusSessions: 0 },
        { id: 'PRIVATE-e', date: '2026-09-12', outcome: 'letgo', obligation: true,  focusSessions: 0 },
      ];
      appMemory.spokenLines = [{
        date: '2026-09-10', surface: 'Focus companion', kind: 'other', text: 'PRIVATE SPOKEN TEXT',
      }];
      const audit = Today.use('about')._debugSundayAudit(date);
      const stored = localStorage.getItem('sunday_observation_audit_' + date) || '';
      return {
        explicitDate: audit?.date === date,
        selected: audit?.selectedKind === 'focus-vs-obligation',
        stored: !!stored,
        aggregateOnly: !stored.includes('PRIVATE') && !stored.includes('focus sessions went'),
        apiExposed: typeof Today.use('about')._debugSundayAudit === 'function',
      };
    });
    await expectAll('Sunday local diagnostic', { ...result, noErrors: errors.length === 0 });
    ok('Sunday diagnostic: explicit-date audit stores aggregate evidence only');
    await page.close();
  }

  // 13. Sunday fallback: if the pool throws, _pickSundayInsight must return null
  //      without propagating — the block hides. Since v2.85.0 there is no
  //      statistical week insight to fall back to; silence is the floor.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const realBuild = window._buildObservationCandidates;
      window._buildObservationCandidates = () => { throw new Error('pool exploded'); };
      let insight = null, threw = false;
      try {
        insight = Today.use('about')._pickSundayInsight({
          days: [
            { iso: '2026-08-17', tasks: 5, focus: 25, habitsKept: 1, habitsTotal: 1 },
            { iso: '2026-08-18', tasks: 4, focus: 25, habitsKept: 1, habitsTotal: 1 },
            { iso: '2026-08-19', tasks: 1, focus: 0,  habitsKept: 0, habitsTotal: 1 },
            { iso: '2026-08-20', tasks: 1, focus: 0,  habitsKept: 0, habitsTotal: 1 },
          ],
          history: [],
        });
      } catch (e) { threw = true; }
      window._buildObservationCandidates = realBuild;
      return { didNotThrow: !threw, silent: insight === null };
    });
    await expectAll('Sunday pool fallback', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: a throwing pool is caught and Sunday holds space');
    await page.close();
  }

  // A reason tie cannot win Sunday selection; incomplete reason records stay scoped
  // in the actual writer payload without changing retirement or request frequency.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const today = _localISO(), about = Today.use('about');
      const rows = reasons => reasons.map((reason,i) => ({
        id:'fictional-reason-'+i, date:today, outcome:'letgo', obligation:null, focusSessions:0,
        ...(reason ? {reason} : {}),
      }));
      appMemory.spokenLines = []; appMemory.kindVerdicts = {};
      appMemory.taskOutcomes = rows([
        'not_relevant','not_relevant','not_relevant','no_energy','no_energy','no_energy',
      ]);
      const tied = about._pickSundayInsight({});
      const tiedAudit = about._debugSundayAudit(today);
      appMemory.kindVerdicts['week-shape'] = {retired:today,missed:2};
      const retiredSilence = about._pickSundayInsight({}) === null;
      appMemory.kindVerdicts = {};
      appMemory.taskOutcomes.push(...Array.from({length:3},(_,i) => ({
        id:'fictional-pull-'+i,date:today,outcome:'soon_pull',obligation:null,focusSessions:0,
      })));
      const otherQualified = about._pickSundayInsight({})?.kind === 'soon-pullback';
      appMemory.taskOutcomes = rows(['no_energy','no_energy','no_energy','not_relevant',...Array(20).fill(null)]);
      const selected = about._pickSundayInsight({});
      const realFetch = window.fetch;
      let body = null, calls = 0;
      const answer = 'Your stated reasons for letting go have mostly reflected limited energy rather than changing relevance.';
      window.fetch = (url,options) => {
        const request = options?.body && JSON.parse(options.body);
        if (request?.messages?.[0]?.content.startsWith('Verified observation type: letgo-reason\n')) {
          body = request; calls++;
          return Promise.resolve({ok:true,json:async () => ({content:answer})});
        }
        return realFetch(url,options);
      };
      const text = await about._fetchWeekReflection({insight:selected});
      window.fetch = realFetch;
      const prompt = body?.messages?.[0]?.content || '';
      return {
        tieUsesExistingFallback:tied?.kind === 'week-shape',
        auditAgrees:tiedAudit.selectedKind === tied?.kind
          && tiedAudit.thresholds.find(row => row.kind === 'letgo-reason').met === false,
        retiredSilence, otherQualified,
        scopedInsight:selected?.kind === 'letgo-reason' && /stated reasons/i.test(selected.insight),
        scopedWriterInput:/stated reasons/i.test(prompt) && !/What leaves your list/i.test(prompt),
        noRawRecords:!prompt.includes('fictional-') && !prompt.includes('24') && !prompt.includes('reasonedLetgos'),
        oneExistingCall:calls === 1,
        returnedSupportedLine:text === answer,
        kindPreserved:appMemory.spokenLines.some(line => line.kind === 'letgo-reason' && line.policy === window._weekReflectionPolicy),
      };
    });
    await expectAll('Sunday reason majority and incomplete evidence', { ...result, noErrors:errors.length === 0 });
    ok('Sunday reason selection: strict majority, truthful scoped writer input, audit parity and existing retirement/fallback behavior');
    await page.close();
  }

  // 14. Sunday prompt receives one verified observation, not lifetime memory or
  //     a bag of unrelated completed-task titles.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const realFetch = window.fetch;
      let requestBody = null;
      appMemory.recentCompletedTasks = [
        { text: 'fix avios video', date: '2026-08-22' },
        { text: 'book manicure', date: '2026-08-23' },
      ];
      window.fetch = async (_url, options) => {
        requestBody = JSON.parse(options.body);
        return { ok: true, json: async () => ({ content: 'Work you chose was more likely to finish than work framed as an obligation.' }) };
      };
      const insight = {
        kind: 'obligation-completion',
        evidence: 'Over 30 days, 3 of 9 obligation-framed tasks were finished; 14 of 20 chosen ones were.',
        insight: 'Chosen and "have to" commitments have not held equally; work you chose has been more likely to finish.',
      };
      const text = await Today.use('about')._fetchWeekReflection({ insight, days: [], history: [] });
      window.fetch = realFetch;
      const prompt = requestBody?.messages?.[0]?.content || '';
      return {
        returnedLine: text?.startsWith('Work you chose was more likely'),
        hasSupportedInsight: prompt.includes('Chosen and "have to" commitments have not held equally'),
        noEvidenceCounts: !prompt.includes('3 of 9 obligation-framed tasks'),
        noLifetimeProfile: !prompt.includes('About this person'),
        noTaskNouns: !prompt.includes('avios') && !prompt.includes('manicure'),
        supportedReadingContract: prompt.includes('Supported insight:')
          && prompt.includes('instead of summarizing the evidence')
          && requestBody?.systemPrompt?.includes('not totals, ratios, percentages')
          && requestBody?.systemPrompt?.includes('one light metaphor'),
      };
    });
    await expectAll('Sunday evidence-only prompt', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: AI writes from one verified observation, without lifetime/task-title leakage');
    await page.close();
  }

  // 14b. This week's own findings come from the app's real lists, reach the writer by
  //      name, are kept with their kind, and never enter the morning's pool.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const at = n => Date.now() - n * 86400000, day = n => _localISO(new Date(at(n)));
      const shed = 'manual_' + at(3), bank = 'manual_' + at(30), open = 'manual_' + at(40);
      manualTasks = [{ id: shed, text: 'home: Sort the shed', focusSessions: 9 }, { id: bank, text: 'Call the bank' }, { id: open, text: 'Unfinished thing' }];
      doneIds.clear(); doneIds.add(shed); doneIds.add(bank);
      habitsList = [{ id: 'habit_a', name: 'Stretch' }];
      habitCompletions = { habit_a: [0, 1, 2, 3, 20, 36].map(day) };
      localStorage.setItem('today_daily_history', JSON.stringify(Array.from({ length: 30 }, (_, i) => ({ date: day(i + 1), tasksDone: 2, focusMins: i < 6 ? 240 : 100 }))));
      appMemory.spokenLines = []; appMemory.kindVerdicts = {};
      appMemory.taskOutcomes = [[shed, 'home: Sort the shed', 9], [bank, 'Call the bank', 0], [open, 'Unfinished thing', 0]]
        .map(([id, text, focusSessions]) => ({ id, date: day(1), outcome: 'done', obligation: false, focusSessions, key: _memoryTextKey(text) }));
      const about = Today.use('about'), order = [];
      for (let i = 0; i < 4; i++) {
        const pick = about._pickSundayInsight({ days: [], history: [] });
        order.push(pick?.kind + ':' + (pick?.signal.name || ''));
        appMemory.spokenLines.push({ date: day(7 - i % 2), surface: 'Sunday reflection', kind: pick?.kind, text: pick?.insight });
      }
      appMemory.spokenLines = [];
      const insight = about._pickSundayInsight({ days: [], history: [] }), realFetch = window.fetch;
      let prompt = '';
      window.fetch = async (_u, o) => { prompt = JSON.parse(o.body).messages[0].content; return { ok: true, json: async () => ({ content: 'Stretch picked up this week: 4 days, more than usual.' }) }; };
      const text = await about._fetchWeekReflection({ insight, days: [], history: [] });
      window.fetch = realFetch;
      const audit = JSON.stringify(about._debugSundayAudit(_localISO()));
      const morning = _buildObservationCandidates({ outcomes: appMemory.taskOutcomes, todayISO: _localISO(), habits: [] }).map(c => c.kind);
      return {
        ownersOrder: order.join() === 'habit-up:Stretch,big-week:,main-task:Sort the shed,long-finished:Call the bank' || order,
        writerGetsName: prompt.includes('"Stretch" on 4 days') && prompt.includes('no others'),
        shown: text?.startsWith('Stretch picked up'), kept: appMemory.spokenLines.at(-1)?.kind === 'habit-up',
        auditHasNoNames: audit.includes('habit-up') && !/Stretch|the shed|the bank/.test(audit),
        morningUntouched: !morning.some(k => ['habit-up', 'big-week', 'main-task', 'long-finished'].includes(k)),
      };
    });
    await expectAll('Sunday week findings', { ...result, ownersOrder: result.ownersOrder === true, noErrors: errors.length === 0 });
    ok('Sunday reflection: this week\'s findings come in the owner\'s order, by name, and stay out of the morning');
    await page.close();
  }

  // 15. _fetchWeekThemeAI reaches the AI endpoint and passes the key from
  //      Today.use('connections')._aiGetKey(), not the removed window._aiGetKey global.
  //      Before the v2.90.20 fix, the bare _aiGetKey guard evaluated to undefined →
  //      falsy → the function returned null before ever calling fetch.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      // Provide two behavioral signals so the function doesn't bail on insufficient data.
      // peakHour → "Peak completion hour: 9am"
      // lateAdditions (≥5 entries) → "X% of additions happen after 2pm"
      appMemory.preferences = { ...appMemory.preferences, peakHour: 9 };
      appMemory.patterns    = { ...appMemory.patterns, lateAdditions: [15, 16, 9, 17, 10, 14] };

      const today = _localISO();
      const weekKey = today.slice(0, 8) + Math.ceil(new Date().getDate() / 7);
      localStorage.removeItem('week_theme_ai_' + weekKey);
      localStorage.removeItem('week_theme_tried_' + weekKey);

      const realFetch = window.fetch;
      let body = null;
      window.fetch = async (_u, o) => {
        body = JSON.parse(o.body);
        return { ok: true, json: async () => ({ content: 'You wrap up most things by noon.' }) };
      };

      // Use Wednesday so the Sunday block does not co-fire
      const origGetDay = Date.prototype.getDay;
      Date.prototype.getDay = () => 3;
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = origGetDay;
      const deadline = Date.now() + 1000;
      while (body === null && Date.now() < deadline) {
        await new Promise(r => setTimeout(r, 20));
      }

      window.fetch = realFetch;
      // Poll for the cache write — the .then() callback runs after fetch resolves
      const cacheKey = 'week_theme_ai_' + weekKey;
      const cacheDeadline = Date.now() + 500;
      while (!localStorage.getItem(cacheKey) && Date.now() < cacheDeadline) {
        await new Promise(r => setTimeout(r, 20));
      }
      return {
        fetchCalled:          body !== null,
        keyPassedFromModule:  body?.apiKey === 'stub',
        behavioralDataSent:   (body?.messages?.[0]?.content || '').includes('Behavioral data'),
        peakHourInPrompt:     (body?.messages?.[0]?.content || '').includes('Peak completion hour'),
        resultCached:         localStorage.getItem(cacheKey) === 'You wrap up most things by noon.',
      };
    });
    await expectAll('_fetchWeekThemeAI reaches AI', { ...result, noErrors: errors.length === 0 });
    ok('_fetchWeekThemeAI: key from Today.use(connections) reaches AI endpoint with behavioral data');
    await page.close();
  }

  // 16. New week no longer generates a second task-list nudge on Monday.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const today = _localISO();
      localStorage.removeItem('monday_intention_' + today);
      localStorage.setItem('week_theme_tried_' + _aiWeekKey(), '1');

      const realFetch = window.fetch;
      const requests = [];
      window.fetch = async (_u, o) => {
        requests.push(JSON.parse(o.body));
        return { ok: true, json: async () => ({ content: 'Finish Water the plants around noon.' }) };
      };

      const origGetDay = Date.prototype.getDay;
      Date.prototype.getDay = () => 1; // Monday
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = origGetDay;
      await new Promise(r => setTimeout(r, 50));
      window.fetch = realFetch;
      return {
        noAIRequest: requests.length === 0,
        noMondayCache: !localStorage.getItem('monday_intention_' + today),
        noMondayLine: document.getElementById('sundayBlock')?.style.display === 'none',
      };
    });
    await expectAll('Monday does not generate weekly line', { ...result, noErrors: errors.length === 0 });
    ok('Monday: no second task-list AI line generated');
    await page.close();
  }

  // 17. A pre-policy cached line is invalidated instead of surviving the new
  //     evidence contract. With no qualifying pattern, show the recorded week.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const today = _localISO();
      localStorage.setItem('week_reflection_' + today, "202 days in — that's just who you are now.");
      localStorage.removeItem('week_policy_' + today);
      const orig = Date.prototype.getDay;
      Date.prototype.getDay = () => 0;
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = orig;
      const el = document.getElementById('sundayBlock');
      return {
        cacheRemoved: !localStorage.getItem('week_reflection_' + today),
        policyStamped: localStorage.getItem('week_policy_' + today) === _weekReflectionPolicy,
        recapVisible: el?.style.display !== 'none' && !!el?.querySelector('.week-summary')?.textContent,
        noReactionForRecap: !el?.querySelector('[data-react]'),
        oldTextGone: !(el && el.textContent.includes('202 days in')),
      };
    });
    await expectAll('Sunday old-cache invalidation', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: old ungrounded cache is removed and a flat week shows the recorded recap');
    await page.close();
  }

  // 18. Reaction on a spoken Sunday line: collapsed until the sentence is
  //      tapped, a state records to the spokenLines entry, a repeat clears it. The
  //      Today block, with no spoken line behind it, gets no control at all.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const today = _localISO();
      const said = 'The things you call musts are the ones that stay open.';
      localStorage.setItem('week_reflection_' + today, said);
      localStorage.setItem('week_policy_' + today, _weekReflectionPolicy);
      localStorage.setItem('day_nudge_ai_' + today, 'A rule line nobody recorded.');
      appMemory.spokenLines = [{ surface: 'Sunday reflection', date: today, text: said, kind: 'obligation-completion' }];
      const orig = Date.prototype.getDay;
      Date.prototype.getDay = () => 0;
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = orig;
      const block = document.getElementById('sundayBlock');
      const group = block.querySelector('.nudge-react');
      const collapsedAtFirst = !!group && !group.classList.contains('open');
      const reasonHiddenAtFirst = block.querySelector('.nudge-reason')?.hidden === true;
      block.querySelector('.week-summary').click();
      const revealed = !!group && group.classList.contains('open');
      block.querySelector('[data-react="missed"]').click();
      const line = () => appMemory.spokenLines[0];
      const recorded = line().reaction === 'missed'
        && block.querySelector('[data-react="missed"]').getAttribute('aria-pressed') === 'true'
        && block.querySelector('[data-react="landed"]').getAttribute('aria-pressed') === 'false';
      const reasonOffered = block.querySelector('.nudge-reason')?.hidden === false
        && block.querySelectorAll('.nudge-reason-btn').length === 4;
      block.querySelector('[data-reason="not_useful"]').click();
      // Choosing a reason saves it and closes the reason row; the vote stays.
      const reasonSaved = line().reactionReason === 'not_useful'
        && block.querySelector('[data-reason="not_useful"]')?.getAttribute('aria-pressed') === 'true'
        && block.querySelector('.nudge-reason')?.hidden === true && line().reaction === 'missed';
      // Collapsing and re-expanding restores the reason row with the saved choice.
      const summary = () => block.querySelector('.week-summary');
      summary().click();
      const collapsedKeepsVote = !group.classList.contains('open') && block.querySelector('.nudge-reason')?.hidden === true
        && line().reaction === 'missed';
      summary().click();
      const reasonRestored = group.classList.contains('open') && block.querySelector('.nudge-reason')?.hidden === false
        && block.querySelector('[data-reason="not_useful"]')?.getAttribute('aria-pressed') === 'true';
      block.querySelector('[data-reason="not_useful"]').click();
      const reasonRevised = !line().reactionReason
        && block.querySelector('[data-reason="not_useful"]')?.getAttribute('aria-pressed') === 'false';
      // A voted reading renders collapsed on the next About visit.
      line().reaction = 'missed';
      Date.prototype.getDay = () => 0;
      Today.use('about').renderInfoStats();
      Date.prototype.getDay = orig;
      const block2 = document.getElementById('sundayBlock');
      const votedStartsCollapsed = !!block2.querySelector('.nudge-react') && !block2.querySelector('.nudge-react').classList.contains('open');
      block2.querySelector('.week-summary').click();
      block2.querySelector('[data-react="missed"]').click();
      const cleared = !line().reaction && !line().reactionReason;
      const todayBlock = document.getElementById('todayNudgeBlock');
      const noControlWithoutSpokenLine = !!todayBlock.querySelector('.week-summary') && !todayBlock.querySelector('.nudge-react');
      appMemory.spokenLines.push({ surface: 'morning nudge', date: today, text: 'A spoken Today line.' });
      Today.use('about').renderInfoStats();
      const todayWithLine = document.getElementById('todayNudgeBlock');
      todayWithLine.querySelector('.week-summary').click();
      todayWithLine.querySelector('[data-react="missed"]').click();
      todayWithLine.querySelector('[data-reason="wrong_moment"]').click();
      const todayReasonWorks = appMemory.spokenLines.find(l => l.surface === 'morning nudge')?.reactionReason === 'wrong_moment';
      return {
        collapsedAtFirst, reasonHiddenAtFirst, revealed, recorded, reasonOffered, reasonSaved,
        collapsedKeepsVote, reasonRestored, reasonRevised, votedStartsCollapsed, cleared,
        noControlWithoutSpokenLine, todayReasonWorks,
      };
    });
    await expectAll('Sunday reaction', { ...result, noErrors: errors.length === 0 });
    ok('About Today and Sunday: a reason saves and closes its row; re-expanding restores it; voted lines start collapsed; repeat clears');
    await page.close();
  }

  // 20. Sunday week-shape fallback: when all pool candidates are gated (e.g. a kind
  //     is retired after two misses), _pickSundayInsight falls back to a week-shape
  //     insight derived from the 7-day outcome window.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      // 8 soon_pull outcomes in 7 days — qualifies for soon-pullback pool kind (threshold: 3).
      // Retire soon-pullback so the pool has no survivors.
      appMemory.taskOutcomes = [
        ...Array.from({ length: 5 }, (_, i) => ({ id: 'sp' + i, date: iso(now - (i + 1) * D), outcome: 'soon_pull' })),
        ...Array.from({ length: 2 }, (_, i) => ({ id: 'dn' + i, date: iso(now - (i + 1) * D), outcome: 'done', obligation: false })),
      ];
      appMemory.spokenLines = [];
      if (!appMemory.kindVerdicts) appMemory.kindVerdicts = {};
      appMemory.kindVerdicts['soon-pullback'] = { retired: iso(now) };

      const insight = Today.use('about')._pickSundayInsight({ days: [], history: [] });
      return {
        gotFallback:   insight?.kind === 'week-shape',
        hasInsight:    typeof insight?.insight === 'string' && insight.insight.length > 0,
        hasEvidence:   typeof insight?.evidence === 'string' && insight.evidence.length > 0,
        scoreNegative: insight?.score === -1,
      };
    });
    await expectAll('Sunday week-shape fallback', { ...result, noErrors: errors.length === 0 });
    ok('Sunday reflection: week-shape fallback fires when pool is all-gated and 7-day outcome data exists');
    await page.close();
  }

  // A rejected Sunday sentence must not silence the next week's qualified fallback.
  // Exercise the actual mounted block, writer, cache and audit for both feedback stores.
  for (const feedbackSource of ['spoken-line', 'retained-verdict']) {
    const {page,errors}=await openPage();
    const expected='You finished more commitments than you let go or brought back from Soon.';
    const before=await page.evaluate(({feedbackSource,expected})=>{
      const today=_localISO(),prior=new Date();prior.setDate(prior.getDate()-7);
      const previous=_localISO(prior);
      appMemory.taskOutcomes=Array.from({length:3},(_,i)=>({id:'fresh-week-'+i,date:today,outcome:'done',obligation:null}));
      appMemory.spokenLines=[{surface:'Sunday reflection',date:previous,kind:'week-shape',
        text:'A fictional rejected earlier sentence.',policy:window._weekReflectionPolicy,
        ...(feedbackSource==='spoken-line'?{reaction:'missed'}:{})}];
      appMemory.kindVerdicts=feedbackSource==='retained-verdict'?{'week-shape':{missed:1,retired:null}}:{};
      localStorage.removeItem('week_reflection_'+today);
      localStorage.setItem('week_policy_'+today,window._weekReflectionPolicy);
      window.__sundayRequests=[];
      const realFetch=window.fetch;
      window.fetch=async(url,options)=>{
        if(url!=='/.netlify/functions/ai-assist')return realFetch(url,options);
        window.__sundayRequests.push(JSON.parse(options.body));
        return {ok:true,json:async()=>({content:expected})};
      };
      const about=Today.use('about'),audit=about._debugSundayAudit(today);
      const originalDay=Date.prototype.getDay;
      try {Date.prototype.getDay=()=>0;about.renderInfoStats();}
      finally {Date.prototype.getDay=originalDay;}
      return {selected:audit.selectedKind==='week-shape',previous};
    },{feedbackSource,expected});
    await expectAll('Sunday next-week eligibility ('+feedbackSource+')',{selected:before.selected});
    await page.waitForFunction(expected=>localStorage.getItem('week_reflection_'+_localISO())===expected,
      {timeout:5000,polling:50},expected);
    const result=await page.evaluate(({expected,previous})=>{
      const today=_localISO(),about=Today.use('about'),block=document.getElementById('sundayBlock');
      const audit=JSON.parse(localStorage.getItem('sunday_observation_audit_'+today));
      const calls=window.__sundayRequests;
      const originalDay=Date.prototype.getDay;
      try {Date.prototype.getDay=()=>0;about.renderInfoStats();}
      finally {Date.prototype.getDay=originalDay;}
      return {visible:block.style.display!=='none'&&block.querySelector('.week-summary')?.textContent===expected,
        oneRequest:calls.length===1,kindInPrompt:calls[0]?.messages?.[0]?.content.includes('Verified observation type: week-shape'),
        priorSentenceNotSent:!JSON.stringify(calls).includes('A fictional rejected earlier sentence.'),
        accepted:audit.generation.status==='accepted',
        spoken:appMemory.spokenLines.some(row=>row.date===today&&row.kind==='week-shape'&&row.text===expected),
        previousRetained:appMemory.spokenLines.some(row=>row.date===previous),
        cachedReopen:calls.length===1&&localStorage.getItem('week_reflection_'+today)===expected,
        noSecondSameDay:about._pickSundayInsight({})===null};
    },{expected,previous:before.previous});
    await expectAll('Sunday next-week delivery ('+feedbackSource+')',{...result,noErrors:errors.length===0});
    ok('Sunday after one miss: fresh weekly evidence reaches the existing block once ('+feedbackSource+')');
    await page.close();
  }

  for (const blocked of [true, false]) {
    const {page,errors} = await openPage();
    const result = await page.evaluate(async blocked => {
      const today = _localISO(), about = Today.use('about');
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const prior = _localISO(yesterday);
      localStorage.setItem('today_daily_history',JSON.stringify([{date:prior,tasksDone:3,focusMins:20}]));
      appMemory.taskOutcomes = Array.from({length:3},(_,i)=>({id:'sunday-recovery-'+i,date:prior,outcome:'done'}));
      appMemory.spokenLines = [];
      appMemory.kindVerdicts = blocked ? {'week-shape':{retired:today,missed:2}} : {};
      localStorage.removeItem('week_reflection_'+today);
      let calls = 0;
      const realFetch=window.fetch;
      window.fetch = (url,options) => {
        if (url !== '/.netlify/functions/ai-assist') return realFetch(url,options);
        calls++;
        return Promise.resolve({ok:false,status:503});
      };
      const getDay = Date.prototype.getDay;
      try {
        Date.prototype.getDay = () => 0;
        about.renderInfoStats();
        await new Promise(resolve=>setTimeout(resolve,150));
      } finally { Date.prototype.getDay = getDay; }
      const block = document.getElementById('sundayBlock');
      return {
        recapStaysVisible: block.style.display !== 'none' && block.textContent.includes('3 done'),
        rightRequestCount: calls === (blocked ? 0 : 1),
        recapHasNoVote: !block.querySelector('[data-react]'),
        noCachedProse: !localStorage.getItem('week_reflection_'+today),
      };
    },blocked);
    await expectAll('Sunday recap survives '+(blocked ? 'retired topics' : 'writer failure'),
      {...result,noErrors:errors.length===0});
    await page.close();
  }

  // Phase 3: fallback selection, audit and existing feedback have one meaning.
  {
    const {page,errors}=await openPage();
    const result=await page.evaluate(()=>{
      const today=_localISO(), about=Today.use('about');
      appMemory.taskOutcomes=Array.from({length:3},(_,i)=>({id:'fictional-'+i,date:today,outcome:'done',obligation:null}));
      appMemory.spokenLines=[];appMemory.kindVerdicts={};
      const selected=about._pickSundayInsight({});
      const audit=about._debugSundayAudit(today);
      appMemory.kindVerdicts['week-shape']={retired:today,missed:2};
      const retired=about._pickSundayInsight({}) === null;
      const retiredAudit=about._debugSundayAudit(today);
      appMemory.kindVerdicts={};
      appMemory.spokenLines=[{surface:'Sunday reflection',date:today,kind:'week-shape',policy:'earned-v4',reaction:'missed'}];
      const votedOldPolicy=about._pickSundayInsight({}) === null;
      appMemory.spokenLines[0].reaction=null;
      const unvotedOldPolicy=about._pickSundayInsight({})?.kind === 'week-shape';
      appMemory.spokenLines[0].policy=window._weekReflectionPolicy;
      const sameDay=about._pickSundayInsight({}) === null;
      return {selected:selected?.kind === 'week-shape',audit: audit?.selectedKind === 'week-shape',
        retired,retiredAudit:retiredAudit.selectedKind === null,votedOldPolicy,unvotedOldPolicy,sameDay};
    });
    await expectAll('Sunday fallback feedback and policy migration',{...result,noErrors:errors.length===0});
    ok('Sunday fallback respects retirement/voted old wording; audit agrees with the actual selection');
    await page.close();
  }

  // Hold the actual response body; changes during the request cannot create a stale spoken line.
  {
    const {page,errors}=await openPage();
    const result=await page.evaluate(async()=>{
      const RealDate=Date, originalKey=localStorage.getItem('today_ai_key_claude');
      const about=Today.use('about'), realFetch=window.fetch, base=JSON.parse(JSON.stringify(appMemory));
      const answer='Most movement this week was things reaching done.';
      const results={};
      try {
        for(const change of ['outcomes','retirement','clear','day','key','synced-cache','not-ready','body-error','reorder','unrelated-focus']) {
          window.Date=RealDate; appMemory=JSON.parse(JSON.stringify(base));
          localStorage.setItem('today_ai_key_claude',originalKey);
          const today=_localISO(); localStorage.removeItem('week_reflection_'+today);
          checkDayNudge._setMemoryReady(true);
          appMemory.taskOutcomes=Array.from({length:3},(_,i)=>({id:'held-'+i,date:today,outcome:'done',obligation:null}));
          appMemory.spokenLines=[];appMemory.kindVerdicts={};
          const insight=about._pickSundayInsight({});
          let finish,fail;
          const body=new Promise((resolve,reject)=>{finish=resolve;fail=reject;});
          window.fetch=async()=>({ok:true,json:()=>body});
          const pending=about._fetchWeekReflection({insight});
          await new Promise(resolve=>setTimeout(resolve,0));
          if(change==='outcomes')appMemory.taskOutcomes=[];
          if(change==='retirement')appMemory.kindVerdicts['week-shape']={retired:today,missed:2};
          if(change==='clear'||change==='body-error')appMemory.clearedAt=new RealDate().toISOString();
          if(change==='day') { const future=RealDate.now()+86400000;
            window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[future]));}static now(){return future;}}; }
          if(change==='key')localStorage.setItem('today_ai_key_claude','another-fictional-key');
          if(change==='synced-cache')localStorage.setItem('week_reflection_'+today,'A synced accepted line.');
          if(change==='not-ready')checkDayNudge._setMemoryReady(false);
          if(change==='reorder')appMemory.taskOutcomes.reverse();
          if(change==='unrelated-focus')appMemory.spokenLines.push({date:today,surface:'focus question',text:'Other help'});
          if(change==='body-error')fail(new Error('Fictional late failure'));else finish({content:answer});
          const text=await pending;
          const recorded=appMemory.spokenLines.some(row=>row.surface==='Sunday reflection');
          const accepted=change==='reorder'||change==='unrelated-focus';
          results[change]=accepted ? text===answer&&recorded : text===null&&!recorded;
        }
        window.Date=RealDate;appMemory=JSON.parse(JSON.stringify(base));
        localStorage.setItem('today_ai_key_claude',originalKey);
        checkDayNudge._setMemoryReady(false);
        let calls=0;window.fetch=async()=>{calls++;return{ok:true,json:async()=>({content:answer})};};
        const text=await about._fetchWeekReflection({insight:{kind:'week-shape',insight:answer}});
        results.initialSync=text===null&&calls===0;
      } finally {
        window.Date=RealDate;window.fetch=realFetch;localStorage.setItem('today_ai_key_claude',originalKey);
        checkDayNudge._setMemoryReady(true);
      }
      return results;
    });
    await expectAll('Sunday held-response fences',{...result,noErrors:errors.length===0});
    ok('Sunday guards late bodies after source/vote/clear/day/key/cache/readiness changes; irrelevant changes stay valid');
    await page.close();
  }

  // Actual sync into an isolated second browser store carries feedback and enforces policy compatibility.
  {
    const contextA=await browser.createBrowserContext(),contextB=await browser.createBrowserContext();
    try {
      const {page:a,errors:errorsA}=await openPage(contextA);
      const {page:b,errors:errorsB}=await openPage(contextB);
      const snapshot=await a.evaluate(()=>{
        const today=_localISO();
        appMemory.taskOutcomes=Array.from({length:3},(_,i)=>({id:'sync-'+i,date:today,outcome:'done',obligation:null}));
        appMemory.spokenLines=[];appMemory.kindVerdicts={'week-shape':{retired:today,missed:2,landed:0,updated:new Date().toISOString()}};
        return {memory:JSON.parse(JSON.stringify(appMemory))};
      });
      const result=await b.evaluate(data=>{
        mergeRemoteData(data);
        const about=Today.use('about'),today=_localISO(),cache='week_reflection_'+today;
        const retired=about._pickSundayInsight({})===null;
        const audit=about._debugSundayAudit(today);
        localStorage.removeItem(cache);
        mergeRemoteData({...data,week_reflection:'Old policy text.',week_reflection_policy:'earned-v4'});
        const rejectsOldPolicy=!localStorage.getItem(cache);
        mergeRemoteData({...data,week_reflection:'Current policy text.',week_reflection_policy:window._weekReflectionPolicy});
        return {retired,audit: audit.selectedKind===null,rejectsOldPolicy,
          acceptsCurrentPolicy:localStorage.getItem(cache)==='Current policy text.'};
      },snapshot);
      await expectAll('Sunday two-store feedback/policy',{...result,noErrors:errorsA.length===0&&errorsB.length===0});
      ok('Sunday retirement and policy compatibility hold after the real two-store sync merge');
    } finally {await contextA.close();await contextB.close();}
  }

  // 22. BUG-161: opening About after an update breathes the CURRENT badge.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      Today.use('sidebar').close();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('infoBtn').classList.add('btn-icon-version');
      Today.use('sidebar').open('about');
      const badge = await new Promise(resolve => { const t0 = performance.now(); (function poll() {
        const b = document.querySelector('#changelogPanel .version-badge');
        if (b || performance.now() - t0 > 3000) resolve(b); else requestAnimationFrame(poll); })(); });
      badge?.scrollIntoView({ block: 'center' });
      const t0 = performance.now();
      while (performance.now() - t0 < 2000 && !badge?.getAnimations().length) await new Promise(r => setTimeout(r, 50));
      return { badge: !!badge, breathing: !!badge?.getAnimations().length,
        flagCleared: !document.getElementById('infoBtn').classList.contains('btn-icon-version') };
    });
    await expectAll('CURRENT badge breathes after an update', { ...result, noErrors: errors.length === 0 });
    ok('BUG-161: About opened after an update breathes the CURRENT badge');
    await page.close();
  }

  // 23. About opened before its panel file arrived: title at once, the rest when it lands,
  // nothing drawn over another panel, and a failed download is tried again at the next open.
  {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setBypassServiceWorker(true);
    await page.evaluateOnNewDocument(() => localStorage.setItem('splash_shown_at', String(Date.now())));
    await page.setRequestInterception(true);
    const held = [];
    page.on('request', request => new URL(request.url()).pathname === '/assets/about-panel.js' ? held.push(request) : request.continue());
    await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await waitForAppReady(page, { label: 'About before its panel', aboutPanel: false, ready: () => !Today.has('about-panel') });
    const early = await page.evaluate(() => {
      document.getElementById('infoBtn').click();
      const shown = { open: Today.use('sidebar').isOpen('about'), focused: document.activeElement?.id === 'aboutTitle',
        close: !!document.querySelector('#sidebarRoot [data-sidebar-close] svg'), notDrawn: !document.getElementById('infoStats'),
        poemReady: !!Today.use('about')._poemOfTheDay()?.text };
      Today.use('about').renderInfoStats(); Today.use('about').renderDailyPoem(); // sync may ask before the panel exists
      Today.use('sidebar').open('habits');
      return shown;
    });
    while (!held.length) await new Promise(r => setTimeout(r, 20));
    await held[0].continue();
    await page.waitForFunction(() => Today.has('about-panel'));
    const later = await page.evaluate(async () => {
      await new Promise(r => setTimeout(r, 100));
      const habitsKept = Today.use('sidebar').isOpen('habits') && !document.getElementById('infoStats');
      Today.use('sidebar').open('about');
      return { habitsKept, drawnAtOnce: !!document.querySelector('#infoStats .info-stat') && !!document.querySelector('#changelogPanel .changelog-entry') };
    });
    await expectAll('About opened before its panel arrived', { ...early, ...later, noErrors: errors.length === 0 });
    await page.close();

    const offline = await browser.newPage();
    await offline.setBypassServiceWorker(true);
    await offline.evaluateOnNewDocument(() => localStorage.setItem('splash_shown_at', String(Date.now())));
    await offline.setRequestInterception(true);
    let down = true;
    offline.on('request', request => down && new URL(request.url()).pathname === '/assets/about-panel.js' ? request.abort() : request.continue());
    await offline.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await waitForAppReady(offline, { label: 'About without its panel', aboutPanel: false, ready: () => !Today.has('about-panel') });
    await offline.click('#infoBtn');
    await offline.waitForFunction(() => /could not load/.test(document.getElementById('sidebarRoot').textContent));
    down = false;
    await offline.evaluate(() => Today.use('sidebar').close(true));
    await offline.click('#infoBtn');
    await offline.waitForFunction(() => document.querySelector('#infoStats .info-stat'));
    await offline.close();
    ok('About opens at once before its panel arrives, never draws over another panel, and recovers from a failed download');
  }

  // 21. An About panel left open across midnight refreshes its poem at the day change.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const before = document.querySelector('#dailyPoem .poem-author')?.textContent;
      window._poemForDate = () => ({ text: 'A new morning line', author: 'Next Day Poet' });
      localStorage.setItem('stat_last_visit', '2000-01-01');
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise(r => setTimeout(r, 100));
      return { hadPoem: !!before, refreshed: document.querySelector('#dailyPoem .poem-author')?.textContent === 'Next Day Poet',
        stillOpen: Today.use('sidebar').isOpen('about') };
    });
    await expectAll('About poem refreshes at the day change', { ...result, noErrors: errors.length === 0 });
    ok('open About panel shows the new day\'s poem after midnight');
    await page.close();
  }

  // 19. Static wiring checks.
  {
    const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
    const swSrc    = await readFile(join(ROOT, 'sw.js'), 'utf8');
    if (PRE_EXTRACTION) {
      await expectAll('inline about baseline', {
        inlineFnPresent: indexSrc.includes('function toggleInfo()'),
        noModuleLoad:    !indexSrc.includes('<script src="assets/about.js"></script>'),
        noPrecache:      !swSrc.includes("'/assets/about.js'"),
      });
      ok('inline about baseline: function toggleInfo present, no module tag yet');
    } else {
      const aboutSrc = await readFile(join(ROOT, 'assets/about.js'), 'utf8');
      const policySrc = await readFile(join(ROOT, 'assets/week-reflection-policy.js'), 'utf8');
      await expectAll('extracted about module wiring', {
        moduleLoad:              indexSrc.includes('<script src="assets/about.js"></script>'),
        policyLoad:              indexSrc.includes('<script src="assets/week-reflection-policy.js"></script>'),
        policyBeforeAbout:       indexSrc.indexOf('assets/week-reflection-policy.js') < indexSrc.indexOf('assets/about.js'),
        initializer:             indexSrc.includes('window._startAbout();'),
        sectionRemoved:          !indexSrc.includes('function toggleInfo()'),
        moduleInit:              aboutSrc.includes('window._startAbout = function()'),
        api:                     aboutSrc.includes("Today.define('about'"),
        policyExports:           ['_buildObservationCandidates', '_weekReflectionTextIsGrounded', '_observationPoolAudit', '_buildWeekShapeFallback']
          .every(n => policySrc.includes(`root.${n} = policy.${n};`)),
        precached:               swSrc.includes("'/assets/about.js'") && swSrc.includes("'/assets/about-panel.js'"),
        panelNotAtStart:         !indexSrc.includes('about-panel.js'),
        policyPrecached:         swSrc.includes("'/assets/week-reflection-policy.js'"),
        changelogInModule:       (await readFile(join(ROOT, 'assets/about-panel.js'), 'utf8')).includes('changelogPanel'),
        changelogRemovedFromIdx: !indexSrc.includes('const clPanel'),
      });
      ok('About + weekly policy wiring, exports, load order, precache, and changelog renderer correct');
    }
  }

  console.log(`\nAbout tests passed (${PRE_EXTRACTION ? 'inline baseline' : 'extracted module'}).`);
} finally {
  if (browser) await browser.close();
  server.close();
}
