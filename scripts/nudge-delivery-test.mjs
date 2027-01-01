// Real startup + UI/wake integration. Never calls checkDayNudge, _onWake,
// _setMemoryReady or renderInfoStats to manufacture delivery. Fictional input only.
import assert from 'node:assert/strict';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINE = 'Choosing a library book leaves the choice of what comes next with you.';
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.png':'image/png', '.woff2':'font/woff2', '.css':'text/css' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://fixture').pathname);
    res.setHeader('Content-Type', MIME[extname(path)] || 'text/html');
    res.end(await readFile(join(ROOT, path === '/' ? 'index.html' : path)));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;

// Every case owns its storage and page, so four run side by side.
const jobs = [];
const job = run => { jobs.push(run); };

async function fixture(mobile, { hour = 9, seed = {}, expectRequests = 1, motion = 'reduce' } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || error.message));
  await page.setViewport(mobile
    ? { width:390, height:844, isMobile:true, hasTouch:true }
    : { width:1200, height:900 });
  await page.emulateMediaFeatures([{ name:'prefers-reduced-motion', value:motion }]);
  await page.evaluateOnNewDocument(({ hour, seed }) => {
    const NativeDate = Date;
    let now = Number(sessionStorage.getItem('delivery_fixture_now')) || new NativeDate(2026, 9, 18, hour, 0).getTime();
    window.Date = class extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [now])); }
      static now() { return now; }
    };
    window.__advance = ms => { now += ms; sessionStorage.setItem('delivery_fixture_now', String(now)); };
    // Observe the real post-sync startup hook; never invoke it to manufacture readiness.
    let loadDone;
    Object.defineProperty(window, '_onAppLoadDone', {
      configurable: true,
      get: () => loadDone,
      set: fn => { loadDone = (...args) => { window.__initialSyncSettled = true; return fn(...args); }; },
    });
    // Retain accepted cache/spoken/dismissal state across an actual reload.
    if (!localStorage.getItem('delivery_fixture_seeded')) {
      localStorage.clear();
      localStorage.setItem('delivery_fixture_seeded', '1');
      localStorage.setItem('splash_shown_at', String(now));
      localStorage.setItem('today_manual', JSON.stringify([{ id:'manual_' + (now - 4 * 86400000), text:'Choose a library book' }]));
      localStorage.setItem('today_done', '[]');
      localStorage.setItem('today_ai_provider', 'claude');
      localStorage.setItem('today_ai_key_claude', 'fictional-offline-key');
      for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value);
    }
    const nativeTimeout = window.setTimeout.bind(window);
    const nativeClear = window.clearTimeout.bind(window);
    const caps = new Map();
    // Control the 5s display deadline, not arbitrary polling/sleeps or request order.
    window.setTimeout = (fn, ms, ...args) => {
      if (ms !== 5000) return nativeTimeout(fn, ms, ...args);
      const id = nativeTimeout(() => {}, 60000);
      caps.set(id, () => fn(...args));
      return id;
    };
    window.clearTimeout = id => { caps.delete(id); nativeClear(id); };
    window.__expireDisplayWait = () => {
      if (!caps.size) throw Error('No display deadline scheduled');
      for (const [id, fn] of [...caps]) { caps.delete(id); nativeClear(id); fn(); }
    };
    window.__dailyRequests = [];
    const realFetch = window.fetch.bind(window);
    window.fetch = (url, options) => {
      if (!String(url).includes('/.netlify/functions/ai-assist')) return realFetch(url, options);
      const body = JSON.parse(options.body);
      if (body.surface !== 'daily-nudge') return Promise.resolve({ ok:true, json:async () => ({ content:'none' }) });
      return new Promise((resolve, reject) => {
        window.__dailyRequests.push({ body, resolve });
        options.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once:true });
      });
    };
    window.__reply = text => {
      const request = window.__dailyRequests.at(-1);
      if (!request) throw Error('No real startup request');
      request.resolve({ ok:true, json:async () => ({ content:text }) });
    };
    window.__replyHeaders = () => window.__dailyRequests.at(-1).resolve({ ok:true,
      json:() => new Promise(resolve => { window.__replyBody = text => resolve({ content:text }); }) });
  }, { hour, seed });
  await page.goto(base, { waitUntil:'load' });
  await page.waitForFunction(count => _appReady && window.__initialSyncSettled
    && window.__dailyRequests.length === count, { timeout: 5000 }, expectRequests);
  return { context, page, errors };
}

async function openAbout(page) {
  await page.waitForFunction(()=>Today.has('about-panel')); // it loads just after startup
  await page.evaluate(()=>{if(!Today.use('sidebar').isOpen('about'))Today.use('sidebar').open('about');});
}
async function state(page) {
  await openAbout(page);
  return page.evaluate(() => {
    const date = _localISO();
    const strip = document.getElementById('dayNudge');
    const about = document.getElementById('todayNudgeBlock');
    return { text:strip.querySelector('.nudge-text')?.textContent || '',
      shown:strip.classList.contains('show'), visible:strip.classList.contains('visible'),
      about:about.textContent, aboutShown:about.style.display !== 'none',
      cached:localStorage.getItem('day_nudge_ai_' + date),
      spoken:appMemory.spokenLines.filter(line => line.surface === 'morning nudge' && line.date === date).map(line => line.text),
      reaction:_memoryLineFor('morning nudge',date)?.reaction || null,
      calls:window.__dailyRequests.length,
      feedback:!!document.querySelector('#dayNudgeReact [data-react="landed"]') };
  });
}
// The two homes of today's line never disagree once nothing is mid-read:
// a visible AI strip line is the About line, and a visible strip under a shown About line matches it.
function agree(st, when) {
  if (st.visible && st.feedback) assert.ok(st.aboutShown && st.about.includes(st.text), `About shows the strip's AI line ${when}`);
  if (st.visible && st.aboutShown) assert.ok(st.about.includes(st.text), `strip and About show the same line ${when}`);
  if (!st.aboutShown && st.visible) assert.equal(st.feedback, false, `no AI strip line without About ${when}`);
}
async function resolve(page) {
  await page.evaluate(line => window.__reply(line), LINE);
  await page.waitForFunction(line => localStorage.getItem('day_nudge_ai_' + _localISO()) === line, {}, LINE);
}
async function wake(page, kind) {
  await page.evaluate(kind => {
    window.__advance(1000); // outside the real wake debounce, not a direct app call
    if (kind === 'focus') window.dispatchEvent(new Event('focus'));
    else {
      Object.defineProperty(document, 'visibilityState', { configurable:true, get:() => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'visibilityState', { configurable:true, get:() => 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
    }
  }, kind);
}

try {
  browser = await launchBrowser({ executablePath:await chromePath(),
    headless:'new', args:['--no-first-run', '--disable-extensions'] });
  // Hold the real native fade between eligibility and commit, not a wall-clock sleep.
  // The existing reduced-motion cases below still exercise immediate delivery.
  let motionCases = 0;
  const motionQueue = [false, true].flatMap(mobile => ['finish', 'cancel', 'touch', 'dismiss', 'noon', 'rollover', 'sync', 'expired'].map(scenario => ({ mobile, scenario })));
  await Promise.all(Array.from({ length:4 }, async () => {
    for (let next; (next = motionQueue.shift());) {
      const { mobile, scenario } = next;
      const { context, page, errors } = await fixture(mobile, { motion:'no-preference' });
      try {
        await page.evaluate(() => {
          const animate = Element.prototype.animate;
          Element.prototype.animate = function(frames, options) {
            const animation = animate.call(this, frames, options);
            if (this.matches('#dayNudge .nudge-text') && frames?.[0]?.opacity === 1 && frames?.[1]?.opacity === 0) {
              animation.pause(); window.__swapFade = animation;
            }
            return animation;
          };
          window.__expireDisplayWait();
        });
        await page.waitForFunction(() => document.getElementById('dayNudge').classList.contains('visible'));
        const fallback = await page.$eval('#dayNudge .nudge-text', el => el.textContent);
        await resolve(page);
        await page.waitForFunction(() => !!window.__swapFade);
        const OTHER = 'The quiet hour suits the plant watering more than the book.';
        if (scenario === 'touch') await page.$eval('#dayNudge', el => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })));
        if (scenario === 'dismiss') await page.click('#dayNudge');
        if (scenario === 'noon' || scenario === 'rollover') {
          await page.evaluate(ms => window.__advance(ms), scenario === 'noon' ? 3*3600000 : 24*3600000);
          await wake(page, mobile ? 'visibility' : 'focus');
        }
        if (scenario === 'sync') await page.evaluate((line, iso) => mergeRemoteData({ manual_tasks:manualTasks,
          done_ids:[...doneIds], deleted_ids:[], unchecked_ids:[], checked_ids:[], soon_tasks:[], past_tasks:[], habits:[],
          day_nudge_ai:line, day_nudge_ai_date:iso }), OTHER, '2026-10-18');
        if (scenario === 'expired') await page.evaluate(() => {
          const now = performance.now.bind(performance);
          Object.defineProperty(performance, 'now', { value:() => now() + 21000 });
        });
        await page.evaluate(cancel => {
          if (cancel) window.__swapFade.cancel();
          else if (window.__swapFade.playState !== 'idle') window.__swapFade.finish();
        }, scenario === 'cancel');
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        const committed = await page.evaluate(() => ({
          text:document.querySelector('#dayNudge .nudge-text')?.textContent,
          visible:document.getElementById('dayNudge').classList.contains('visible'),
          inert:document.getElementById('dayNudge').inert,
          cached:localStorage.getItem('day_nudge_ai_' + _localISO()),
          date:Today.use('nudge').generationAudit().date, calls:window.__dailyRequests.length,
        }));
        if (['finish', 'cancel'].includes(scenario)) {
          assert.equal(committed.text, LINE, 'valid fade finish/cancel delivers the accepted line');
          assert.equal(committed.visible, true);
        } else if (['touch', 'expired'].includes(scenario)) {
          assert.equal(committed.text, fallback, 'changed eligibility during fade must keep the default');
          assert.equal(committed.visible, true);
        } else if (scenario === 'sync') {
          assert.equal(committed.cached, OTHER);
          assert.equal(committed.text, OTHER, 'an older deferred callback cannot overwrite an adopted reading');
        } else {
          assert.equal(committed.visible, false, 'dismissal/noon/rollover wins over pending animation');
          if (scenario === 'dismiss') assert.equal(committed.inert, true, 'dismissed strip stays inaccessible');
          if (scenario === 'rollover') {
            assert.equal(committed.cached, null, 'old line cannot enter the new local day');
            assert.equal(committed.date, '2026-10-19', 'old callback cannot overwrite the new generation audit');
          }
        }
        assert.equal(committed.calls, scenario === 'rollover' ? 2 : 1, 'only a new local day may request another reading');
        if (scenario !== 'rollover') {
          const accepted = await state(page);
          assert.ok(accepted.about.includes(scenario === 'sync' ? OTHER : LINE));
          assert.equal(accepted.spoken.filter(text => text === LINE).length, 1, 'animation never records the same accepted line twice');
        }
        assert.deepEqual(errors, []);
        motionCases++;
        console.log(`  ✓ ${mobile ? 'mobile' : 'desktop'} deferred native swap / ${scenario}`);
      } finally { await context.close(); }
    }
  }));
  const QUIET_LINE = 'A library book has waited 4 days. A page might be enough to get you reading.';
  // This useful orientation was rejected solely for lacking a contrast keyword.
  for (const mobile of [false, true]) job(async () => {
    const { context, page, errors } = await fixture(mobile, { hour: 0 });
    try {
      assert.ok(await page.evaluate(() => window.__dailyRequests[0].body.messages[0].content.includes('4d old')),
        'the reading’s waiting duration is supported by the fictional task facts');
      await page.evaluate(line => window.__reply(line), QUIET_LINE);
      await page.waitForFunction(() => Today.use('nudge').generationAudit().status !== 'started', { timeout: 5000 });
      assert.equal((await state(page)).cached, QUIET_LINE,
        'the old word-pattern veto must not discard this ordinary reading: ' + JSON.stringify(await page.evaluate(() => Today.use('nudge').generationAudit())));
      await openAbout(page);
      const accepted = await state(page);
      assert.equal(accepted.text, QUIET_LINE);
      assert.deepEqual(accepted.spoken, [QUIET_LINE]);
      assert.equal(accepted.calls, 1, 'ordinary prose needs one request, not another rewrite loop');
      assert.equal(accepted.feedback, true);
      agree(accepted, 'ordinary midnight reading');
      assert.deepEqual(errors, []);
      console.log(`  ✓ ${mobile ? 'mobile' : 'desktop'} midnight: a quiet reading needs no contrast keyword`);
    } finally { await context.close(); }
  });
  for (const mobile of [false, true]) {
    for (const scenario of ['resume', 'last-slot', 'quota', 'grounding', 'noon', 'dismissed-fallback',
      'dismissed-ai', 'cached', 'unsafe-recovery', 'prior-day']) job(async () => {
      const legacy = { schema: 1, date: scenario === 'prior-day' ? '2026-10-17' : '2026-10-18',
        attempts: scenario === 'quota' ? 3 : scenario === 'last-slot' ? 2 : 1,
        status: scenario === 'grounding' ? 'rejected-grounding' : 'rejected-recap',
        terminal: true, retryAt: 0, lengthRepair: true, events: [] };
      const seed = { today_nudge_generation_v1: JSON.stringify(legacy) };
      const cached = ['cached', 'dismissed-ai'].includes(scenario);
      if (cached) seed['day_nudge_ai_2026-10-18'] = LINE;
      const dismissed = scenario.startsWith('dismissed');
      if (dismissed) seed['day_nudge_dismissed_2026-10-18'] = '1';
      if (scenario === 'noon') seed.today_day_opened = JSON.stringify({ date: '2026-10-18', min: 9 * 60 });
      const blocked = ['quota', 'grounding', 'noon'].includes(scenario) || cached;
      const { context, page, errors } = await fixture(mobile,
        { hour: scenario === 'noon' ? 12 : 0, seed, expectRequests: blocked ? 0 : 1 });
      try {
        if (!blocked) {
          const line = scenario === 'unsafe-recovery' ? "You're the kind of person who avoids obligations." : QUIET_LINE;
          await page.evaluate(line => window.__reply(line), line);
          const status = scenario === 'unsafe-recovery' ? 'rejected-grounding' : 'accepted';
          await page.waitForFunction(status => Today.use('nudge').generationAudit().status === status, {}, status);
          const audit = await page.evaluate(() => Today.use('nudge').generationAudit());
          assert.equal(audit.attempts, scenario === 'prior-day' ? 1 : legacy.attempts + 1, 'recovery never resets the daily budget');
          assert.equal(audit.events.filter(e => e.status === 'recap-filter-removed').length,
            scenario === 'prior-day' ? 0 : 1, 'only a same-day legacy recap is reopened');
          if (scenario === 'unsafe-recovery') {
            assert.equal((await state(page)).cached, null, 'grounding still rejects an unsafe recovery');
            assert.deepEqual((await state(page)).spoken, []);
          } else {
            await openAbout(page);
            const accepted = await state(page);
            assert.equal(accepted.cached, QUIET_LINE);
            assert.deepEqual(accepted.spoken, [QUIET_LINE]);
            assert.equal(accepted.visible, !dismissed, 'fallback dismissal permits About recovery without reopening the strip');
            assert.ok(accepted.about.includes(QUIET_LINE));
            agree(accepted, 'legacy recap recovery');
          }
        } else {
          const audit = await page.evaluate(() => Today.use('nudge').generationAudit());
          assert.equal(audit.attempts, legacy.attempts);
          assert.equal((await state(page)).cached, cached ? LINE : null);
        }
        await page.reload({ waitUntil: 'load' });
        await page.waitForFunction(() => _appReady && window.__initialSyncSettled);
        assert.equal((await state(page)).calls, 0, 'reload cannot bypass quota, a hard rejection, accepted text or real dismissal');
        await wake(page, mobile ? 'visibility' : 'focus');
        assert.equal((await state(page)).calls, 0, 'wake never creates another recovery request');
        assert.deepEqual(errors, []);
        console.log(`  ✓ ${mobile ? 'mobile' : 'desktop'} legacy recap / ${scenario}`);
      } finally { await context.close(); }
    });
  }
  // A late start still gets the day's note (the owner, 2027-01-01): first opened 12:00–17:00,
  // it stays two hours. A morning opening on any device, or a first opening after 17:00, has none.
  for (const mobile of [false, true]) {
    const device = mobile ? 'mobile' : 'desktop';
    const shown = page => page.waitForFunction(() => document.getElementById('dayNudge').classList.contains('visible'), { timeout: 5000 });
    const openedKey = page => page.evaluate(() => { const o = JSON.parse(localStorage.getItem('today_day_opened')); return o?.date === _localISO() ? o.min : null; });
    job(async () => {
      const { context, page, errors } = await fixture(mobile, { hour: 13 });
      try {
        const sent = await page.evaluate(() => window.__dailyRequests[0].body);
        assert.match(sent.systemPrompt, /in the afternoon/, 'the writer knows it is a late start');
        assert.match(sent.messages[0].content, /^Afternoon check-in/);
        await page.evaluate(() => window.__reply('The library book is still on your list this morning, 4 days in.'));
        await shown(page);
        const late = await state(page);
        assert.equal(late.text, 'The library book is still on your list today, 4 days in.');
        assert.equal(late.feedback, true, 'a late note can be voted on');
        agree(late, 'late start');
        assert.equal(await openedKey(page), 13 * 60);
        assert.equal(await page.evaluate(() => _memoryLineFor('morning nudge', _localISO()).openedMin), 13 * 60, 'the line carries the opening to other devices');
        await page.evaluate(() => window.__advance(119 * 60000));
        await wake(page, 'visibility');
        assert.equal((await state(page)).visible, true, 'it stays for two hours');
        await page.evaluate(() => window.__advance(2 * 60000));
        await wake(page, 'visibility');
        await page.waitForFunction(() => !document.getElementById('dayNudge').classList.contains('show'));
        const after = await state(page);
        assert.ok(after.about.includes('library book'), 'About keeps the line');
        assert.equal(after.calls, 1);
        assert.deepEqual(errors, []);
        console.log(`  ✓ ${device} late start: note from 13:00, gone after two hours`);
      } finally { await context.close(); }
    });
    for (const [name, hour, extra, requests] of [
      ['first opened at 17:00', 17, {}, 0],
      ['another device opened at 9:00', 13, { today_memory: JSON.stringify({ patterns: { completionsByHour: {} }, preferences: { peakHour: null, dragKeywords: [] }, moments: [], firstSeen: '2026-10-01', spokenLines: [{ surface: 'morning nudge', date: '2026-10-18', text: LINE, openedMin: 540 }] }), 'day_nudge_ai_2026-10-18': LINE }, 0],
      ['used at 1:00, then opened at 13:00', 1, {}, 1],
    ]) job(async () => {
      const { context, page, errors } = await fixture(mobile, { hour, seed: extra, expectRequests: requests });
      try {
        if (hour === 1) {
          assert.equal(await openedKey(page), null, 'an opening before 5:00 belongs to the evening before');
          await resolve(page); await shown(page);
          await page.evaluate(() => window.__advance(12 * 3600000));
          await wake(page, 'visibility');
          await shown(page);
          assert.equal(await openedKey(page), 13 * 60);
        } else {
          await wake(page, 'visibility');
          const st = await state(page);
          assert.equal(st.shown, false, name);
          assert.equal(st.calls, 0, name);
        }
        assert.deepEqual(errors, []);
        console.log(`  ✓ ${device} ${name}`);
      } finally { await context.close(); }
    });
    // A hidden app keeps syncing: that is not an opening, and it keeps what the late note needs.
    job(async () => {
      const { context, page, errors } = await fixture(mobile, { hour: 23, expectRequests: 0 });
      try {
        await page.evaluate(() => {
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
          window.__advance(13.5 * 3600000);
          localStorage.setItem('today_day_review', JSON.stringify({ date: '2026-10-18', done: 2 }));
          checkDayNudge();
        });
        assert.equal(await openedKey(page), null);
        assert.ok(await page.evaluate(() => localStorage.getItem('today_day_review')), 'yesterday waits for the first opening');
        assert.equal(await page.evaluate(() => window.__dailyRequests.length), 0);
        await wake(page, 'visibility');
        await page.waitForFunction(() => window.__dailyRequests.length === 1);
        await resolve(page); await shown(page);
        assert.deepEqual(errors, []);
        console.log(`  ✓ ${device} app left open overnight: the note comes when someone is there`);
      } finally { await context.close(); }
    });
  }
  // Exercise the real wake/day cleanup path, including a restart after midnight.
  for (const mobile of [false, true]) job(async () => {
    const { context, page, errors } = await fixture(mobile, { hour: 23, expectRequests: 0 });
    try {
      await page.evaluate(() => window.__advance(3600000));
      await wake(page, 'visibility');
      await page.waitForFunction(() => window.__dailyRequests.length === 1);
      await page.evaluate(line => window.__reply(line), QUIET_LINE);
      await page.waitForFunction(line => localStorage.getItem('day_nudge_ai_2026-10-19') === line, {}, QUIET_LINE);
      await openAbout(page);
      agree(await state(page), 'natural midnight rollover');
      await page.reload({ waitUntil: 'load' });
      await page.waitForFunction(() => _appReady && window.__initialSyncSettled);
      assert.equal((await state(page)).text, QUIET_LINE);
      assert.equal((await state(page)).calls, 0);
      assert.deepEqual(errors, []);
      console.log(`  ✓ ${mobile ? 'mobile' : 'desktop'} natural midnight rollover and restart reuse one daily line`);
    } finally { await context.close(); }
  });
  for (const mobile of [false, true]) {
    const device = mobile ? 'mobile' : 'desktop';
    for (const scenario of ['fast', 'late', 'body-late', 'repair', 'late-touched', 'dismissed', 'noon']) job(async () => {
      const { context, page, errors } = await fixture(mobile);
      try {
        assert.equal((await state(page)).shown, false, 'startup waits for AI instead of immediately painting counts');
        if (scenario !== 'fast') {
          if (scenario === 'body-late') {
            await page.evaluate(() => window.__replyHeaders());
            await page.waitForFunction(() => typeof window.__replyBody === 'function');
            assert.equal((await state(page)).cached, null, 'headers alone are not an accepted reading');
          }
          if (scenario === 'repair') {
            await page.evaluate(() => window.__reply(Array(31).fill('word').join(' ')));
            await page.waitForFunction(() => window.__dailyRequests.length === 2);
            assert.equal((await state(page)).cached, null, 'overlong draft is never a delivered reading');
            assert.equal((await state(page)).shown, false, 'shortening shares the original display deadline');
          }
          await page.evaluate(() => window.__expireDisplayWait());
          await page.waitForFunction(() => document.getElementById('dayNudge').classList.contains('visible'));
          const fallback = await state(page);
          assert.match(fallback.text, /still here from yesterday/);
          assert.equal(fallback.feedback, false, 'fallback must not acquire AI vote controls');
          if(['dismissed','late-touched'].includes(scenario))await page.evaluate(()=>Today.use('sidebar').close(true));
          if (scenario === 'dismissed') await page.click('#dayNudge');
          // A press on the strip (without dismissing) means the person may be reading it.
          if (scenario === 'late-touched') await page.$eval('#dayNudge', el => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })));
          await openAbout(page);
          if (scenario === 'noon') await page.evaluate(() => window.__advance(3 * 60 * 60 * 1000));
          if (scenario === 'body-late') {
            await page.evaluate(line => window.__replyBody(line), LINE);
            await page.waitForFunction(line => localStorage.getItem('day_nudge_ai_' + _localISO()) === line, {}, LINE);
          } else await resolve(page);
          await page.waitForFunction(line => document.getElementById('todayNudgeBlock').textContent.includes(line), {}, LINE);
          const swaps = ['late', 'body-late', 'repair'].includes(scenario);
          if (swaps) await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, LINE);
          const late = await state(page);
          if (swaps) {
            // Option B (Oct 19): an untouched default is replaced once by the late answer.
            assert.equal(late.text, LINE, 'a late answer replaces the untouched default once');
            assert.equal(late.feedback, true, 'the swapped line carries AI vote controls');
            agree(late, 'after the gentle swap');
          } else assert.equal(late.text, fallback.text, 'a touched, dismissed or after-noon default is never swapped');
          assert.equal(late.aboutShown, true);
          assert.deepEqual(late.spoken, [LINE]);
          // Delivery readout: a tap on About's "Today" label shows this device's content-free audit.
          await page.click('#todayNudgeBlock .week-label');
          const readout = await page.$eval('#todayNudgeBlock .nudge-audit', el => el.textContent);
          assert.match(readout, /asked/, 'readout names the request');
          assert.match(readout, /default \d+\.\ds/, 'readout times the default');
          if (swaps) assert.match(readout, /swapped/, 'readout records the swap');
          if (scenario === 'late-touched') assert.match(readout, /strip touched/, 'readout records why it kept the default');
          assert.ok(!readout.includes('library book'), 'readout never contains the line');
          await page.click('#todayNudgeBlock .week-label');
          assert.equal(await page.$('#todayNudgeBlock .nudge-audit'), null, 'a second tap hides the readout');
          const canUpgrade = ['late', 'body-late', 'repair', 'late-touched'].includes(scenario);
          if (canUpgrade) {
            await page.evaluate(()=>Today.use('sidebar').close());
            const returned = await state(page);
            // Closing About hands its line to an undismissed fallback strip (Oct 18 decision).
            assert.equal(returned.text, LINE, 'closing About upgrades the undismissed fallback strip');
            agree(returned, 'after About close');
          }
          await wake(page, mobile ? 'visibility' : 'focus');
          if (canUpgrade) {
            await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, LINE);
            const upgraded = await state(page);
            assert.equal(upgraded.visible, true);
            assert.equal(upgraded.feedback, true);
            assert.equal(upgraded.calls, scenario === 'repair' ? 2 : 1, 'wake adopts the cache, never regenerates');
            assert.deepEqual(upgraded.spoken, [LINE], 'real wake must not duplicate the spoken record');
            await openAbout(page);
            await page.click('#todayNudgeBlock .week-summary');
            await page.waitForFunction(() => document.querySelector('#todayNudgeBlock .nudge-react')?.classList.contains('open'));
            await page.$eval('#todayNudgeBlock .nudge-react', async el => {
              await Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => {})));
            });
            await page.click('#todayNudgeBlock [data-react="landed"]');
            assert.equal(await page.$eval('#dayNudgeReact [data-react="landed"]', el => el.getAttribute('aria-pressed')), 'true',
              'voting in About must reach the strip after a real wake upgrade');
          } else {
            assert.equal((await state(page)).visible, false, 'dismissal/noon wins even with a valid About line');
          }
        } else {
          await resolve(page);
          await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line&&document.getElementById('dayNudge').classList.contains('visible'), {}, LINE);
          await openAbout(page);
          const accepted = await state(page);
          assert.equal(accepted.visible, true);
          assert.ok(accepted.about.includes(LINE));
          assert.deepEqual(accepted.spoken, [LINE]);
          assert.equal(accepted.feedback, true);
          await page.reload({ waitUntil:'load' });
          await page.waitForFunction(() => _appReady);
          await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, LINE);
          await openAbout(page);
          const reloaded = await state(page);
          assert.equal(reloaded.calls, 0, 'a cached cold open must not make another AI request');
          assert.ok(reloaded.about.includes(LINE));
          assert.deepEqual(reloaded.spoken, [LINE], 'reload must not duplicate the private spoken record');
        }
        assert.deepEqual(errors, []);
        console.log(`  ✓ ${device} real startup / ${scenario}: strip, About, cache and spoken record`);
      } finally { await context.close(); }
    });
  }
  // Agreement after real list/sync events (desktop + touch): one staleness rule for both homes.
  const OTHER = 'The quiet hour suits the plant watering more than the book.';
  for (const mobile of [false, true]) {
    const device = mobile ? 'mobile' : 'desktop';
    for (const scenario of ['complete-overlap', 'complete-named', 'complete-unrelated',
      'sync-line', 'sync-done', 'sync-overlap', 'voted-sync-done', 'noon-cache', 'next-day-cache']) job(async () => {
      // Seed the whole list before the held morning request. These cases edit the list after acceptance.
      const created = new Date(2026, 9, 14, 9).getTime();
      const tasks = ['Choose a library book', 'Water the plants', 'Buy a library card']
        .map((text,index) => ({id:'manual_'+(created+index),text}));
      const { context, page, errors } = await fixture(mobile, {seed:{today_manual:JSON.stringify(tasks)}});
      try {
        if (scenario === 'sync-line') {
          await page.evaluate(() => window.__expireDisplayWait());
          await page.waitForFunction(() => document.getElementById('dayNudge').classList.contains('visible'));
          await page.evaluate((line, iso) => mergeRemoteData({ manual_tasks: manualTasks, done_ids: [...doneIds], deleted_ids: [],
            unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [], habits: [], day_nudge_ai: line, day_nudge_ai_date: iso }), OTHER, '2026-10-18');
          await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, OTHER);
        } else {
          await resolve(page);
          await page.waitForFunction(line => document.querySelector('#dayNudge .nudge-text')?.textContent === line, {}, LINE);
        }
        if (scenario === 'voted-sync-done') {
          await openAbout(page);
          await page.click('#todayNudgeBlock .week-summary');
          await page.waitForSelector('#todayNudgeBlock .nudge-react.open');
          await page.$eval('#todayNudgeBlock .nudge-react',async el=>{
            await Promise.all(el.getAnimations().map(animation=>animation.finished.catch(()=>{})));
          });
          await page.click('#todayNudgeBlock [data-react="landed"]');
          assert.equal((await state(page)).reaction,'landed');
          await page.evaluate(()=>Today.use('sidebar').close());
        }
        const prefix=scenario.includes('overlap') ? 'Buy a library card' : scenario==='complete-unrelated' ? 'Water' : 'Choose';
        const id=await page.evaluate(text=>manualTasks.find(t=>t.text.startsWith(text))?.id,prefix);
        if (scenario.startsWith('complete-')) await page.click(`button.task-check[data-taskid="${id}"]`);
        if (['sync-done','sync-overlap','voted-sync-done'].includes(scenario)) {
          await page.evaluate((id,text,iso)=>mergeRemoteData({manual_tasks:manualTasks,done_ids:[...doneIds,id],deleted_ids:[],
            unchecked_ids:[],checked_ids:[{id,date:iso}],soon_tasks:[],past_tasks:[],habits:[],
            memory:{recentCompletedTasks:[{text,date:iso}]}}),id,
            scenario==='sync-overlap' ? 'Buy a library card' : 'Choose a library book','2026-10-18');
        }
        if (scenario==='noon-cache' || scenario==='next-day-cache') {
          await page.evaluate(ms=>window.__advance(ms),scenario==='noon-cache' ? 3*60*60*1000 : 24*60*60*1000);
          await wake(page,mobile ? 'visibility' : 'focus');
        }
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        await openAbout(page);
        const open=await state(page);
        if (scenario==='next-day-cache') {
          assert.equal(open.aboutShown,false,'yesterday’s reading is not presented as today’s');
          assert.equal(open.cached,null,'new local date does not adopt yesterday’s cache');
        } else {
          const expected=scenario==='sync-line' ? OTHER : LINE;
          assert.ok(open.aboutShown && open.about.includes(expected),`${scenario}: accepted reading remains in About`);
          assert.equal(open.cached,expected,`${scenario}: accepted cache stays unchanged`);
          assert.equal(open.calls,1,`${scenario}: completion/voting/noon does not request a replacement`);
          if (scenario==='noon-cache') assert.equal(open.visible,false,'noon still hides the task-list strip');
          else assert.equal(open.text,expected,'strip and About retain the same accepted wording');
          if (scenario==='voted-sync-done') assert.equal(open.reaction,'landed','sync/completion retains the vote');
        }
        agree(open,`${scenario} with About open`);
        await page.evaluate(()=>Today.use('sidebar').close());
        agree(await state(page),`${scenario} after About close`);
        await wake(page,mobile ? 'visibility' : 'focus');
        await page.evaluate(()=>new Promise(r=>setTimeout(r,50)));
        const returned=await state(page);
        agree(returned,`${scenario} after returning to the app`);
        if (scenario==='voted-sync-done') assert.equal(returned.reaction,'landed','wake retains the vote');
        assert.deepEqual(errors,[]);
        console.log(`  ✓ ${device} agreement / ${scenario}: accepted reading, votes and lifecycle`);
      } finally {await context.close();}
    });
  }
  // A line that arrives while a hand is busy waits, so no row moves under a tap.
  for (const mobile of [false, true]) job(async () => {
    const { context, page, errors } = await fixture(mobile);
    try {
      const top = () => page.$eval('.task', el => Math.round(el.getBoundingClientRect().top));
      const shown = () => page.$eval('#dayNudge', el => el.classList.contains('show'));
      const before = await top();
      await page.evaluate(touch => { const move = () => document.querySelector('.task').dispatchEvent(
        touch ? new Event('touchmove', { bubbles:true }) : new PointerEvent('pointermove', { bubbles:true })); move(); window.__busy = setInterval(move, 50); }, mobile);
      await resolve(page);
      await new Promise(r => setTimeout(r, 1500));
      assert.equal(await shown(), false, 'the strip waits while the hand is busy');
      assert.equal(await top(), before, 'the row stays where it was');
      await page.evaluate(() => clearInterval(window.__busy));
      await page.waitForFunction(() => document.getElementById('dayNudge').classList.contains('visible'), { timeout:5000 });
      assert.ok(await top() > before, 'it opens once the hand rests');
      assert.equal((await state(page)).text, LINE);
      assert.deepEqual(errors, []);
      console.log(`  ✓ ${mobile ? 'phone' : 'desktop'}: the note never moves a row under a busy hand`);
    } finally { await context.close(); }
  });
  job(async () => { // A dismissal from another device, or a new day, cancels a held strip.
    const { context, page } = await fixture(false);
    try {
      await page.evaluate(() => { const move = () => document.dispatchEvent(new Event('wheel')); move(); window.__busy = setInterval(move, 50); });
      await resolve(page);
      await page.evaluate(() => { window._nudgeOnNewDay(); clearInterval(window.__busy); });
      await new Promise(r => setTimeout(r, 1300));
      assert.equal(await page.$eval('#dayNudge', el => el.classList.contains('show')), false);
      console.log('  ✓ a new day cancels a strip that was still waiting');
    } finally { await context.close(); }
  });
  await Promise.all(Array.from({ length:4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  console.log(`\nNudge delivery integration passed (56 existing + ${motionCases} late-fade lifecycle cases; mocked AI, no live data).`);
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
