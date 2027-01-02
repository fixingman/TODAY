import { waitForAppReady } from './browser-fixture.mjs';
import { chromePath, launchBrowser } from './test-browser.mjs';
// TODAY — Dropbox module regression test
//
// Tests: state-helper round-trips, doneTodayCount, setLastLocalChange,
// dropboxAutoSave no-op, dropboxBackup without token, mergeRemoteData task
// merge and renderManual call, module wiring.
//
// Run from repo root:
//   node scripts/dropbox-test.mjs --pre-extraction
//   node scripts/dropbox-test.mjs

import { createServer } from 'node:http';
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

async function openPage(extraSeed, owner = browser, beforeReady) {
  const page = await owner.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(
    ({ extra }) => {
      localStorage.clear();
      localStorage.setItem('splash_shown_at', String(Date.now()));
      localStorage.setItem('today_manual', JSON.stringify([
        { id: 'task_1', text: 'First task' },
        { id: 'task_2', text: 'Second task' },
      ]));
      localStorage.setItem('today_done', JSON.stringify([]));
      if (extra) {
        Object.entries(extra).forEach(([k, v]) => localStorage.setItem(k, v));
      }
    },
    { extra: extraSeed || null }
  );
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  if (beforeReady) await beforeReady(page);
  await waitForAppReady(page,{label:'Dropbox fixture',ready:()=>
    typeof dropboxBackup==='function'&&typeof mergeRemoteData==='function'&&
    typeof _doneTodayCount==='function'&&Today.use('nudge').memoryReady()});
  await page.evaluate(() => {
    window.loadTrelloBoards   = () => {};
    window._aiRenderConfig    = () => {};
    window.renderMeetingNames = () => {};
  });
  return { page, errors };
}

try {
  if (!PRE_EXTRACTION) {
    const sender = await browser.createBrowserContext();
    const receiver = await browser.createBrowserContext();
    try {
      const a = await openPage(null, sender);
      const b = await openPage({today_nudge_voice:'butler'}, receiver);
      await a.page.evaluate(() => {
        localStorage.setItem('dropbox_token', 'fictional-token');
        window.__voiceUploads = [];
        const fetchOther = window.fetch;
        window.fetch = (input, options) => {
          if (String(input).endsWith('/2/files/upload')) {
            __voiceUploads.push(JSON.parse(options.body));
            return Promise.resolve(new Response('{"rev":"voice-rev"}'));
          }
          return fetchOther(input, options);
        };
        window.__selectVoice = value => {
          const select = document.getElementById('nudgeVoice');
          select.value = value;
          select.dispatchEvent(new Event('change', {bubbles:true}));
        };
        __selectVoice('wizard');
      });
      await a.page.waitForFunction(() => __voiceUploads.length === 1);
      const wizardBackup = await a.page.evaluate(() => __voiceUploads[0].nudge_voice);
      const remoteApplied = await b.page.evaluate(preference => {
        mergeRemoteData({nudge_voice:preference});
        return Today.use('connections')._getNudgeVoice() === 'wizard' &&
          document.getElementById('nudgeVoice').value === 'wizard';
      }, wizardBackup);
      await a.page.evaluate(() => __selectVoice('quiet-friend'));
      await a.page.waitForFunction(() => __voiceUploads.length === 2);
      const buddieBackup = await a.page.evaluate(() => __voiceUploads[1].nudge_voice);
      const retained = await b.page.evaluate(({older,newer}) => {
        mergeRemoteData({nudge_voice:newer});
        mergeRemoteData({nudge_voice:older});
        mergeRemoteData({nudge_voice:{voice:'invalid',at:newer.at+1}});
        mergeRemoteData({});
        const connections = Today.use('connections');
        return connections._getNudgeVoice() === 'quiet-friend' &&
          connections._nudgeVoiceBackup().at === newer.at &&
          document.getElementById('nudgeVoice').value === 'quiet-friend';
      }, {older:wizardBackup,newer:buddieBackup});
      await expectAll('two-device nudge voice', {
        remoteApplied,
        retained,
        wizardUploaded:wizardBackup?.voice === 'wizard',
        buddieUploaded:buddieBackup?.voice === 'quiet-friend' && buddieBackup.at > wizardBackup.at,
        noErrors:!a.errors.length && !b.errors.length,
      });
      ok('nudge voice syncs between devices, including a return to Buddie');
    } finally {
      await sender.close();
      await receiver.close();
    }
  }
  // Hold real boot while suspending only the driver's animation-frame observer.
  {
    const owner = { newPage: async () => {
      const page = await browser.newPage();
      await page.evaluateOnNewDocument(() => {
        const Native = MessageChannel;
        window.MessageChannel = function() {
          const channel = new Native(), post = channel.port2.postMessage.bind(channel.port2);
          channel.port2.postMessage = (...args) => {
            let habits = false; try { habits = !!window.Today?.use('habits'); } catch {}
            if (habits && !window.__bootHeld) {
              window.__bootHeld = true; window.__releaseBoot = () => post(...args);
            } else post(...args);
          };
          return channel;
        };
      });
      return page;
    } };
    const { page, errors } = await openPage(null, owner, async page => {
      await page.waitForFunction(() => typeof window.__releaseBoot === 'function', { timeout: 15000 });
      // Pause the frame observer while the real model startup continues.
      await page.mainFrame().mainRealm().evaluate(() => { window.requestAnimationFrame = () => 0; });
      await page.evaluate(() => { setTimeout(() => window.__releaseBoot(), 100); });
    });
    await expectAll('startup without observer animation frames', {
      memoryReady: await page.evaluate(() => Today.use('nudge').memoryReady()),
      noErrors: errors.length === 0,
    });
    await page.close();
    ok('fixture observes real boot completion even when frame polling is suspended');
  }
  // 1. _addDeletedId + _getDeletedIds: adds tombstone with correct id.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      _addDeletedId('task_99');
      const deleted = _getDeletedIds();
      return { hasEntry: deleted.some(d => d.id === 'task_99') };
    });
    await expectAll('_addDeletedId + _getDeletedIds', { ...result, noErrors: errors.length === 0 });
    ok('_addDeletedId + _getDeletedIds: tombstone written and read back');
    await page.close();
  }

  // 2. _doneTodayCount: 0 when no checks.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      return { isZero: _doneTodayCount() === 0 };
    });
    await expectAll('_doneTodayCount zero', { ...result, noErrors: errors.length === 0 });
    ok('_doneTodayCount: 0 when today_checked_ids is empty');
    await page.close();
  }

  // 3. _doneTodayCount: counts today's checks.
  {
    const nowISO = new Date().toISOString();
    const { page, errors } = await openPage({
      today_checked_ids: JSON.stringify([{ id: 'task_1', at: nowISO }]),
    });
    const result = await page.evaluate(() => {
      return { isOne: _doneTodayCount() === 1 };
    });
    await expectAll('_doneTodayCount counts checks', { ...result, noErrors: errors.length === 0 });
    ok('_doneTodayCount: returns 1 for one check seeded today');
    await page.close();
  }

  // 4. _setLastLocalChange: writes ISO timestamp to localStorage.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      _setLastLocalChange();
      const val = localStorage.getItem('last_local_change') || '';
      return { hasTimestamp: val.length > 0 && !isNaN(Date.parse(val)) };
    });
    await expectAll('_setLastLocalChange writes timestamp', { ...result, noErrors: errors.length === 0 });
    ok('_setLastLocalChange: writes valid ISO timestamp to last_local_change');
    await page.close();
  }

  // 5. _addCheckedId + _removeCheckedId: round-trip clean.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      _addCheckedId('task_1');
      const afterAdd = _getCheckedIds().some(c => c.id === 'task_1');
      _removeCheckedId('task_1');
      const afterRemove = _getCheckedIds().some(c => c.id === 'task_1');
      return { addedOk: afterAdd, removedOk: !afterRemove };
    });
    await expectAll('_addCheckedId + _removeCheckedId', { ...result, noErrors: errors.length === 0 });
    ok('_addCheckedId + _removeCheckedId: round-trip clean');
    await page.close();
  }

  // 6. _addUncheckedId + _removeUncheckedId: round-trip clean.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      _addUncheckedId('task_2');
      const afterAdd = _getUncheckedIds().some(u => u.id === 'task_2');
      _removeUncheckedId('task_2');
      const afterRemove = _getUncheckedIds().some(u => u.id === 'task_2');
      return { addedOk: afterAdd, removedOk: !afterRemove };
    });
    await expectAll('_addUncheckedId + _removeUncheckedId', { ...result, noErrors: errors.length === 0 });
    ok('_addUncheckedId + _removeUncheckedId: round-trip clean');
    await page.close();
  }

  // 7. dropboxAutoSave: no-op when no token — no backup side effects.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      localStorage.removeItem('dropbox_token');
      const before = localStorage.getItem('last_successful_backup');
      dropboxAutoSave();
      await new Promise(r => setTimeout(r, 1100));
      const after = localStorage.getItem('last_successful_backup');
      return { noBackup: before === after };
    });
    await expectAll('dropboxAutoSave no-op without token', { ...result, noErrors: errors.length === 0 });
    ok('dropboxAutoSave: no-op when dropbox_token absent — last_successful_backup unchanged');
    await page.close();
  }

  // 8. dropboxBackup: returns false without token (silent mode).
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      localStorage.removeItem('dropbox_token');
      const ret = await dropboxBackup(true);
      return { returnedFalse: ret === false };
    });
    await expectAll('dropboxBackup false without token', { ...result, noErrors: errors.length === 0 });
    ok('dropboxBackup(true): returns false when no token');
    await page.close();
  }

  // 9. mergeRemoteData: remote-only task added to manualTasks.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      mergeRemoteData({
        manual_tasks: [{ id: 'remote_1', text: 'Remote task' }],
        done_ids: [],
        deleted_ids: [],
        unchecked_ids: [],
        checked_ids: [],
        soon_tasks: [],
        past_tasks: [],
        habits: [],
      });
      return { hasRemoteTask: manualTasks.some(t => t.id === 'remote_1') };
    });
    await expectAll('mergeRemoteData adds remote task', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: remote-only task appears in manualTasks after merge');
    await page.close();
  }

  // 9b. BUG-171: after this device rolls over, a device that has not yet rolled over still
  //     lists earlier days' done ids with no check history. They stay out of doneIds; a task
  //     checked today and moved to PAST by evening triage stays done; Trello ids are untouched.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const now = Date.now(), day = 86400000, iso = t => new Date(t).toISOString();
      const old = Array.from({ length: 5 }, (_, i) => ({ id: 'manual_old_' + i, text: 'Earlier ' + i, zone: 'past', status: 'done', zoneChangedAt: iso(now - (i + 1) * day) }));
      const triaged = { id: 'manual_triaged', text: 'Done tonight', zone: 'past', status: 'done', zoneChangedAt: iso(now) };
      pastTasks = [triaged, ...old]; localStorage.setItem('today_past', JSON.stringify(pastTasks));
      doneIds = new Set(['manual_triaged']); localStorage.setItem('today_done', JSON.stringify([...doneIds]));
      localStorage.setItem('today_checked_ids', JSON.stringify([{ id: 'manual_triaged', at: iso(now) }]));
      mergeRemoteData({ manual_tasks: [], done_ids: [...old.map(t => t.id), 'manual_triaged', 'trello_card_1'], deleted_ids: [],
        unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [triaged, ...old], habits: [] });
      return { oldStayOut: old.every(t => !doneIds.has(t.id)), triagedStays: doneIds.has('manual_triaged'),
        trelloKept: doneIds.has('trello_card_1'), saved: !JSON.parse(localStorage.getItem('today_done')).includes('manual_old_0') };
    });
    await expectAll('stale done ids for earlier PAST tasks', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: earlier days\' done ids from a not-yet-rolled-over device stay out; today\'s triaged and Trello ids stay');
    await page.close();
  }

  // 10. mergeRemoteData: renders the merged task when tasks change.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      mergeRemoteData({
        manual_tasks: [{ id: 'remote_2', text: 'Another remote task' }],
        done_ids: [],
        deleted_ids: [],
        unchecked_ids: [],
        checked_ids: [],
        soon_tasks: [],
        past_tasks: [],
        habits: [],
      });
      return { rendered: !!document.querySelector('.task[data-taskid="remote_2"]') };
    });
    await expectAll('mergeRemoteData renders merged task', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: renders merged task when task list changes');
    await page.close();
  }

  // Reorder ownership covers tasks not yet uploaded, without reviving deleted/zone-moved tasks.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const task = id => ({ id, text:'Fictional ' + id });
      const older = new Date(Date.now() - 2000).toISOString();
      const newer = new Date(Date.now() - 1000).toISOString();
      const base = { done_ids:[], deleted_ids:[], unchecked_ids:[], checked_ids:[], habits:[], soon_tasks:[], past_tasks:[] };
      const run = (localAt, remoteAt, extra = {}) => {
        manualTasks = ['new_head','shared_a','new_middle','shared_b','shared_c'].map(task);
        soonTasks = []; pastTasks = [];
        localStorage.setItem('today_manual_order_at', localAt);
        localStorage.setItem('today_deleted_ids', '[]');
        mergeRemoteData({ ...base, manual_tasks:['shared_c','shared_b','shared_a','remote_new'].map(task),
          manual_order_at:remoteAt, ...extra });
        const ids = manualTasks.map(t => t.id);
        return { ids, persisted:JSON.stringify(ids) === JSON.stringify(JSON.parse(localStorage.getItem('today_manual')).map(t => t.id)),
          rendered:JSON.stringify(ids) === JSON.stringify([...document.querySelectorAll('#manualList .task[data-taskid]:not(.removing)')].map(el => el.dataset.taskid)) };
      };
      const same = (actual, expected) => JSON.stringify(actual.ids) === JSON.stringify(expected) && actual.persisted && actual.rendered;
      const localExpected = ['new_head','shared_a','new_middle','shared_b','shared_c','remote_new'];
      const remoteExpected = ['shared_c','shared_b','shared_a','remote_new','new_head','new_middle'];
      const localWins = same(run(newer, older), localExpected);
      const oldBackup = same(run(newer, ''), localExpected);
      const remoteWins = same(run(older, newer), remoteExpected);
      const remoteStampAdopted = localStorage.getItem('today_manual_order_at') === newer;
      const tieRemote = same(run(newer, newer), remoteExpected);
      const legacyRemote = same(run('', ''), remoteExpected);
      const deletion = same(run(newer, older, { deleted_ids:[{ id:'new_head', at:newer }] }), localExpected.filter(id => id !== 'new_head'));
      const zones = same(run(newer, older, {
        soon_tasks:[{ ...task('new_head'), zoneChangedAt:newer }],
        past_tasks:[{ ...task('new_middle'), zoneChangedAt:newer }],
      }), localExpected.filter(id => !['new_head','new_middle'].includes(id)));
      return { localWins, oldBackup, remoteWins, remoteStampAdopted, tieRemote, legacyRemote, deletion, zones,
        oneSoon:soonTasks.filter(t => t.id === 'new_head').length === 1,
        onePast:pastTasks.filter(t => t.id === 'new_middle').length === 1 };
    });
    await expectAll('new manual task reorder ownership', { ...result, noErrors:errors.length === 0 });
    ok('reorder: new local tasks keep head/middle positions; remote additions append; recency, ties, deletes and zones retain their rules');
    await page.close();
  }

  // Completed task sessions survive stale snapshots, including a concurrent zone move.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const id = 'task_1';
      const base = { done_ids:[], deleted_ids:[], unchecked_ids:[], checked_ids:[], habits:[] };
      manualTasks = [{ id, text:'Choose a reading lamp', focusSessions:3, lastActive:3000 }];
      _saveManual();
      Today.use('connections').renderManual();
      const stale = { ...base, manual_tasks:[{ id, text:'Choose a reading lamp', focusSessions:1, lastActive:1000 }], soon_tasks:[], past_tasks:[] };
      const healsStale = mergeRemoteData(stale);
      const retained = manualTasks[0].focusSessions === 3 && manualTasks[0].lastActive === 3000;
      const badge = () => document.querySelector('[data-taskid="task_1"] .session-count')?.textContent;
      const retainedBadge = badge()?.includes('3');
      const fresh = { ...stale, manual_tasks:[{ ...stale.manual_tasks[0], focusSessions:5, lastActive:5000 }] };
      mergeRemoteData(fresh);
      const adopted = manualTasks[0].focusSessions === 5 && badge()?.includes('5');
      mergeRemoteData(stale);
      const persisted = JSON.parse(localStorage.getItem('today_manual'))[0].focusSessions === 5;
      const repeated = manualTasks[0].focusSessions === 5 && badge()?.includes('5');
      const convergedIsQuiet = !mergeRemoteData(fresh);
      const zoneCases = [];
      const now = Date.now();
      for (const localZone of ['today', 'soon', 'past']) {
        for (const remoteZone of ['today', 'soon', 'past']) {
          for (const [remoteWins, remoteHigher] of [[false, false], [false, true], [true, false], [true, true]]) {
            const local = { id, text:'Choose a reading lamp', focusSessions:remoteHigher ? 1 : 3, lastActive:remoteHigher ? 1000 : 3000,
              zoneChangedAt:new Date(now - (remoteWins ? 2000 : 1000)).toISOString() };
            const remote = { ...local, focusSessions:remoteHigher ? 3 : 1, lastActive:remoteHigher ? 3000 : 1000,
              zoneChangedAt:new Date(now - (remoteWins ? 1000 : 2000)).toISOString() };
            manualTasks = localZone === 'today' ? [local] : [];
            soonTasks = localZone === 'soon' ? [local] : [];
            pastTasks = localZone === 'past' ? [local] : [];
            _saveManual();
            localStorage.setItem('today_soon', JSON.stringify(soonTasks));
            localStorage.setItem('today_past', JSON.stringify(pastTasks));
            mergeRemoteData({ ...base, manual_tasks:remoteZone === 'today' ? [remote] : [],
              soon_tasks:remoteZone === 'soon' ? [remote] : [], past_tasks:remoteZone === 'past' ? [remote] : [] });
            const zones = { today:manualTasks, soon:soonTasks, past:pastTasks };
            const expected = remoteWins ? remoteZone : localZone;
            zoneCases.push(Object.values(zones).flat().filter(t => t.id === id).length === 1 &&
              zones[expected][0]?.focusSessions === 3 && zones[expected][0]?.lastActive === 3000);
          }
        }
      }
      return { healsStale, retained, retainedBadge, adopted, persisted, repeated, convergedIsQuiet,
        zonesPreserveProgress:zoneCases.every(Boolean) };
    });
    await expectAll('manual task session monotonicity and zone moves', { ...result, noErrors:errors.length === 0 });
    ok('manual sessions: stale snapshots cannot lower counts; remote progress renders; zone moves retain progress');
    await page.close();
  }

  // 10b. Triage completion is a same-day monotonic sync fact. A remote completion
  //      hides this device; a stale blank remote is reported as changed so the
  //      caller pushes the local completion back instead of silently losing it.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };
      const today = _getAppDay();

      localStorage.removeItem('triage_dismissed');
      triageDismissedToday = false;
      const adoptedRemote = mergeRemoteData({ ...base, triage_dismissed: today });
      const remoteApplied = localStorage.getItem('triage_dismissed') === today
        && triageDismissedToday === true;

      // Simulate a later stale snapshot from another device. The local completion
      // must survive and the true return value asks dropboxRestore to push it back.
      const healsStaleRemote = mergeRemoteData({ ...base, triage_dismissed: '' });
      const localPreserved = localStorage.getItem('triage_dismissed') === today
        && triageDismissedToday === true;

      return { adoptedRemote, remoteApplied, healsStaleRemote, localPreserved };
    });
    await expectAll('triage dismissal merge', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: triage dismissal applies remotely and heals a stale blank snapshot');
    await page.close();
  }

  // 10c. An undated per-day dismissal from yesterday's Dropbox snapshot must
  //      never become today's nudge dismissal. Same-day dismissal still syncs.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };
      const today = _localISO();
      const previous = new Date(); previous.setDate(previous.getDate() - 1);
      const yesterday = _localISO(previous);
      const nudgeKey = 'day_nudge_dismissed_' + today;
      const sundayKey = 'sunday_nudge_seen_' + today;
      localStorage.removeItem(nudgeKey);
      localStorage.removeItem(sundayKey);

      const stale = {
        ...base, day_nudge_dismissed: '1', trello_nudge_dismissed: '1',
        morning_nudge_dismissed: '1', sunday_nudge_seen: '1',
      };
      mergeRemoteData({ ...stale, per_day_dismiss_date: yesterday });
      const yesterdayIgnored = !localStorage.getItem(nudgeKey) && !localStorage.getItem(sundayKey);
      mergeRemoteData(stale); // legacy backup has no source day
      const undatedIgnored = !localStorage.getItem(nudgeKey) && !localStorage.getItem(sundayKey);
      mergeRemoteData({ ...stale, per_day_dismiss_date: today });
      const todayApplied = localStorage.getItem(nudgeKey) === '1'
        && localStorage.getItem(sundayKey) === '1';
      mergeRemoteData({ ...stale, per_day_dismiss_date: yesterday });
      const localTodayPreserved = localStorage.getItem(nudgeKey) === '1';
      localStorage.removeItem(nudgeKey);
      // The removed pre-2.19.0 alias is ignored even when dated today.
      mergeRemoteData({ ...base, per_day_dismiss_date: today, trello_nudge_dismissed: '1' });
      const retiredAliasIgnored = !localStorage.getItem(nudgeKey);
      localStorage.setItem(nudgeKey, '1'); // today's own dismissal, for the backup check below

      localStorage.setItem('dropbox_token', 'test-token');
      let uploaded = null;
      window.fetch = async (input, options) => {
        if (String(input).endsWith('/2/files/upload')) {
          uploaded = JSON.parse(options.body);
          return new Response('{}', { status: 200 });
        }
        return new Response(JSON.stringify({ rev: 'test-rev' }), { status: 200 });
      };
      const saved = await dropboxBackup(true);
      return {
        yesterdayIgnored,
        undatedIgnored,
        todayApplied,
        localTodayPreserved,
        retiredAliasIgnored,
        backupSaved: saved === true,
        backupDated: uploaded?.per_day_dismiss_date === today,
        backupKeepsFlag: uploaded?.day_nudge_dismissed === '1',
        backupDropsAliases: !('trello_nudge_dismissed' in (uploaded || {})) && !('morning_nudge_dismissed' in (uploaded || {})),
      };
    });
    await expectAll('per-day dismissal sync date', { ...result, noErrors: errors.length === 0 });
    ok('per-day dismissal sync ignores yesterday/undated flags and accepts today');
    await page.close();
  }

  // 11. Daily-history merge keeps plausible per-day counts at the boundary and
  //     sanitizes corrupt local, duplicate-date, and remote-only values.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      localStorage.setItem('today_daily_history', JSON.stringify([
        { date: '2026-08-20', tasksDone: 10, tasksAdded: 30, tasksAddedFixed: true },
        { date: '2026-08-21', tasksDone: 2, tasksAdded: 42, tasksAddedFixed: true },
      ]));
      mergeRemoteData({
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
        daily_history: [
          { date: '2026-08-20', tasksDone: 11, tasksAdded: 31, tasksAddedFixed: true },
          { date: '2026-08-22', tasksDone: 4, tasksAdded: 12, tasksAddedFixed: true },
          { date: '2026-08-23', tasksDone: 3, tasksAdded: 70, tasksAddedFixed: true },
        ],
      });
      const byDate = Object.fromEntries(
        safeJSON('today_daily_history', []).map(entry => [entry.date, entry])
      );
      return {
        boundaryKept: byDate['2026-08-20']?.tasksAdded === 30,
        duplicateCorruptionIgnored: byDate['2026-08-20']?.tasksDone === 11,
        localOnlyCorruptionCleared: byDate['2026-08-21']?.tasksAdded === 0,
        remoteOnlyValidKept: byDate['2026-08-22']?.tasksAdded === 12,
        remoteOnlyCorruptionCleared: byDate['2026-08-23']?.tasksAdded === 0,
      };
    });
    await expectAll('daily-history tasksAdded sanitization', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: daily tasksAdded ceiling covers boundary, duplicates, and one-sided dates');
    await page.close();
  }

  // 11b. appMemory relational-slot merges (12a/12c). These exist because
  //      obligationHistory shipped in v2.78.0 without a merge entry and was silently
  //      per-device for a week — _mergeAppMemory is hand-plumbed field by field, so an
  //      omitted slot fails invisibly rather than loudly. Every accumulated slot needs
  //      a test here; unlike returningTasks or taskAgeBuckets these cannot self-heal
  //      from current state.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };

      appMemory.taskOutcomes = [
        { id: 'local_1', date: iso(now), outcome: 'done', obligation: false, focusSessions: 2 },
      ];
      appMemory.kindVerdicts = { 'letgo-reason': { landed: 1, missed: 1, retired: null, updated: '2026-09-01T10:00:00.000Z' } };
      appMemory.spokenLines = [
        { surface: 'morning nudge', date: iso(now), text: 'local line', kind: 'letgo-reason', openedMin: 540 },
      ];
      appMemory.obligationHistory = [
        { text: 'call insurance', date: iso(now - 3 * D), done: false },
      ];
      appMemory.nudgeCompare = [{ date: iso(now), voice: 'butler', text: 'Local.', reaction: 'landed', at: iso(now) + 'T08:00:00.000Z' }];

      mergeRemoteData({
        ...base,
        memory: {
          nudgeCompare: [
            { date: iso(now), voice: 'butler', text: 'Local.', reaction: 'missed', reason: 'voice_off', at: iso(now) + 'T09:00:00.000Z' },
            { date: iso(now), voice: 'wizard', text: 'Remote.', reaction: 'landed', at: iso(now) + 'T08:30:00.000Z' },
            { date: '2026-12-22', voice: 'wizard', text: 'Before the rewrite.', reaction: 'missed' },
          ],
          taskOutcomes: [
            // exact duplicate of the local row — must not double
            { id: 'local_1', date: iso(now), outcome: 'done', obligation: false, focusSessions: 2 },
            // genuinely remote-only
            { id: 'remote_1', date: iso(now - 5 * D), outcome: 'letgo', obligation: null, focusSessions: 0, reason: 'no_energy' },
            // same task and day, different outcome — a distinct event, must survive
            { id: 'local_1', date: iso(now), outcome: 'revive', obligation: false, focusSessions: 0 },
            // outside the 90-day window
            { id: 'ancient', date: iso(now - 400 * D), outcome: 'done', obligation: false, focusSessions: 0 },
          ],
          spokenLines: [
            // same surface+day as local — one entry per surface per day
            // …but it carries a reaction the other device tapped, which must win (12e)
            { surface: 'morning nudge', date: iso(now), text: 'remote line', kind: 'focus-vs-obligation', reaction: 'missed', reactedAt: iso(now), openedMin: 780 },
            { surface: 'Sunday reflection', date: iso(now - 1 * D), text: 'sunday line', kind: 'obligation-completion' },
          ],
          obligationHistory: [
            // same entry, but the other device saw it completed — done must win
            { text: 'call insurance', date: iso(now - 3 * D), done: true },
            // same entry, but the other device let it go — letgo must also OR
            { text: 'call insurance', date: iso(now - 3 * D), done: false, letgo: true },
            { text: 'should email landlord', date: iso(now - 6 * D), done: false },
          ],
          // 12e: remote retired a kind more recently than our copy — newer `updated` wins;
          // a kind only remote knows is adopted
          kindVerdicts: {
            'letgo-reason':  { landed: 0, missed: 2, retired: iso(now), updated: '2026-09-07T10:00:00.000Z' },
            'soon-pullback': { landed: 1, missed: 0, retired: null,     updated: '2026-09-06T10:00:00.000Z' },
          },
        },
      });

      const o = appMemory.taskOutcomes;
      const ids = o.map(e => e.id + '|' + e.outcome);
      const oblig = appMemory.obligationHistory;
      const insurance = oblig.find(e => e.text === 'call insurance');
      return {
        outcomeDuplicateNotDoubled: ids.filter(k => k === 'local_1|done').length === 1,
        outcomeRemoteMerged: ids.includes('remote_1|letgo'),
        outcomeSameDayDifferentOutcomeKept: ids.includes('local_1|revive'),
        outcomeOldPruned: !o.some(e => e.id === 'ancient'),
        outcomeSortedAscending: o.every((e, i, a) => i === 0 || a[i - 1].date <= e.date),
        outcomeUnknownObligationPreserved: o.find(e => e.id === 'remote_1').obligation === null,
        spokenOnePerSurfacePerDay:
          appMemory.spokenLines.filter(l => l.surface === 'morning nudge' && l.date === iso(now)).length === 1,
        spokenRemoteSurfaceMerged: appMemory.spokenLines.some(l => l.surface === 'Sunday reflection'),
        spokenKindPreserved: appMemory.spokenLines.every(l => typeof l.kind === 'string'),
        verdictNewerRemoteWins: appMemory.kindVerdicts['letgo-reason'].retired === iso(now),
        verdictRemoteOnlyAdopted: appMemory.kindVerdicts['soon-pullback'].landed === 1,
        spokenReactionMergedIn:
          appMemory.spokenLines.find(l => l.surface === 'morning nudge' && l.date === iso(now))?.reaction === 'missed',
        spokenEarliestOpeningKept:
          appMemory.spokenLines.find(l => l.surface === 'morning nudge' && l.date === iso(now))?.openedMin === 540,
        compareVotesFromBothDevices: appMemory.nudgeCompare.map(v => [v.voice, v.reaction, v.reason || ''].join('|')).join() === 'wizard|landed|,butler|missed|voice_off',
        obligationDoneFlagOred: insurance && insurance.done === true,
        obligationLetgoFlagOred: insurance && insurance.letgo === true,
        obligationRemoteOnlyMerged: oblig.some(e => e.text === 'should email landlord'),
        obligationNotDoubled: oblig.filter(e => e.text === 'call insurance').length === 1,
      };
    });
    await expectAll('appMemory relational slot merges', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: taskOutcomes / spokenLines / obligationHistory union, dedup, done+letgo-flag OR');
    await page.close();
  }

  // A year of learning history survives a merge in both directions; older rows drop.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      // From noon: just after midnight, the summer-time change would put two days on one date.
      const ago = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
      const base = { manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [], habits: [] };
      const days = Array.from({ length: 400 }, (_, i) => 400 - i);
      const line = n => ({ surface: 'morning nudge', date: ago(n), text: 'line ' + n });
      const done = n => ({ id: 't' + n, date: ago(n), outcome: 'done', obligation: false, focusSessions: 0 });
      appMemory.spokenLines = days.filter(n => n % 2).map(line);
      appMemory.taskOutcomes = days.filter(n => n % 2).map(done);
      mergeRemoteData({ ...base, memory: {
        spokenLines: days.filter(n => n % 2 === 0 || n === 201).map(n => ({ ...line(n), ...(n === 201 ? { reaction: 'missed', reactedAt: ago(200) + 'T08:00:00.000Z' } : {}) })),
        taskOutcomes: days.filter(n => n % 2 === 0).map(done) } });
      const lines = appMemory.spokenLines, outcomes = appMemory.taskOutcomes;
      const year = rows => rows.length >= 363 && rows.length <= 366 && rows.every((r, i) => !i || rows[i - 1].date < r.date);
      return { linesKept: year(lines), outcomesKept: year(outcomes),
        oldVoteArrives: lines.find(l => l.text === 'line 201')?.reaction === 'missed' };
    });
    await expectAll('a year of history merges', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: a year of lines, votes and outcomes is kept across devices; older rows drop');
    await page.close();
  }

  // 12e vote sync: the device that changed a verdict last wins — a newer vote, and a
  // newer *clear* — while an older remote copy never overwrites a newer local vote.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const iso = new Date().toISOString().slice(0, 10);
      const base = { manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [], habits: [] };
      const line = (surface, extra) => ({ surface, date: iso, text: surface + ' line', kind: 'letgo-reason', ...extra });
      appMemory.spokenLines = [
        line('morning nudge'),                                                            // not voted here
        line('Sunday reflection', { reaction: 'landed', reactedAt: iso + 'T08:00:00.000Z' }), // voted here, later cleared there
        line('Monday intention',  { reaction: 'landed', reactedAt: iso + 'T09:00:00.000Z' }), // voted here after the other device
        line('focus question',    { reaction: 'missed', reactionReason: 'already_knew', reactedAt: iso + 'T08:00:00.000Z' }),
      ];
      mergeRemoteData({ ...base, memory: { spokenLines: [
        line('morning nudge',     { reaction: 'missed', reactionReason: 'not_true', reactedAt: iso + 'T07:30:00.000Z' }),
        line('Sunday reflection', { reactedAt: iso + 'T08:30:00.000Z' }),
        line('Monday intention',  { reaction: 'missed', reactionReason: 'wrong_moment', reactedAt: iso + 'T08:45:00.000Z' }),
        line('focus question',    { reaction: 'missed', reactedAt: iso + 'T08:30:00.000Z' }),
      ] } });
      const get = s => appMemory.spokenLines.find(l => l.surface === s);
      return {
        remoteVoteAdopted: get('morning nudge').reaction === 'missed',
        remoteReasonAdopted: get('morning nudge').reactionReason === 'not_true',
        newerRemoteClearAdopted: !get('Sunday reflection').reaction,
        olderRemoteVoteIgnored: get('Monday intention').reaction === 'landed',
        olderRemoteReasonIgnored: !get('Monday intention').reactionReason,
        newerReasonClearAdopted: !get('focus question').reactionReason,
      };
    });
    await expectAll('vote sync', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: the latest vote and optional reason win across devices, including clears');
    await page.close();
  }

  // Dated completion hours: per day, per hour MAX; pre-clear days drop; peak re-derived.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const iso = n => { const d = new Date(); d.setDate(d.getDate() - n); return _localISO(d); };
      const base = { manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [], habits: [] };
      appMemory.clearedAt = '';
      appMemory.patterns.completionsByHour = { '9': 100 };
      appMemory.patterns.completionHourDays = { [iso(2)]: { '15': 4 }, [iso(40)]: { '9': 1 } };
      mergeRemoteData({ ...base, memory: { clearedAt: iso(10) + 'T00:00:00.000Z', patterns: {
        completionsByHour: {}, completionHourDays: { [iso(2)]: { '15': 9 }, [iso(1)]: { '15': 12 }, [iso(30)]: { '9': 50 } },
      } } });
      const d = appMemory.patterns.completionHourDays;
      return {
        maxPerDayHour: d[iso(2)]['15'] === 9,
        remoteDayAdded: d[iso(1)]['15'] === 12,
        preClearRemoteDropped: !(iso(30) in d),
        preClearLocalDropped: !(iso(40) in d),
        peakFromWindow: appMemory.preferences.peakHour === 15,
      };
    });
    await expectAll('completion hour sync', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: dated completion hours merge per day/hour MAX, honour the clear watermark, re-derive the peak');
    await page.close();
  }

  // 11b-ext. AI inference merge: _lastAbstractDate max-wins; cross-slot dedup by full text.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };

      // Remote already ran abstraction today — local has not.
      appMemory.memory = {
        semantic: [{ id: 's1', text: 'works in short bursts', status: 'confirmed' }],
        episodic: [],
        procedural: [],
        _lastAbstractDate: null,
      };

      mergeRemoteData({ ...base, memory: {
        taskOutcomes: [], spokenLines: [], obligationHistory: [], recentCompletedTasks: [],
        moments: [], recentConversations: [],
        memory: {
          _lastAbstractDate: '2026-09-19',
          semantic: [
            // exact dup by id — must not double
            { id: 's1', text: 'works in short bursts', status: 'confirmed' },
            // near-dup by normalized text (same words, extra punctuation) — must not double
            { id: 's2', text: 'works in short bursts!', status: 'confirmed' },
            // genuinely new semantic item
            { id: 's3', text: 'prefers concrete tasks', status: 'pending' },
          ],
          episodic: [
            // text matches a semantic slot entry — cross-slot dedup must block it
            { id: 'e1', text: 'works in short bursts', status: 'pending' },
            // genuinely new episodic item
            { id: 'e2', text: 'heavy week for meetings', status: 'pending' },
          ],
          procedural: [],
        },
      }});

      return {
        lastAbstractDateMerged: appMemory.memory._lastAbstractDate === '2026-09-19',
        exactDupById: appMemory.memory.semantic.filter(i => i.id === 's1').length === 1,
        nearDupByTextBlocked: !appMemory.memory.semantic.some(i => i.id === 's2'),
        newSemanticMerged: appMemory.memory.semantic.some(i => i.id === 's3'),
        crossSlotDupBlocked: !appMemory.memory.episodic.some(i => i.id === 'e1'),
        newEpisodicMerged: appMemory.memory.episodic.some(i => i.id === 'e2'),
      };
    });
    await expectAll('AI inference merge: _lastAbstractDate max-wins; cross-slot dedup', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: _lastAbstractDate max-wins; inference dedup by full normalized text across slots');
    await page.close();
  }

  // 11c. Clear watermark + hypothesis tombstones (BUG-096). "Clear all memory"
  //      must survive sync in both directions: remote rows from before a local
  //      clear must not union back, and a clear made on the other device must
  //      apply here. Hypothesis items have no date and use id tombstones.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const D = 86400000, now = Date.now();
      const iso = d => new Date(d).toISOString().slice(0, 10);
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };

      // A. Local cleared yesterday. Remote still holds old rows plus one written today.
      const clearedAt = new Date(now - 1 * D).toISOString();
      appMemory.clearedAt = clearedAt;
      appMemory.clearedHypothesisIds = ['h_old'];
      appMemory.taskOutcomes = []; appMemory.spokenLines = []; appMemory.obligationHistory = [];
      appMemory.recentConversations = []; appMemory.moments = []; appMemory.recentCompletedTasks = [];
      appMemory.memory = { semantic: [], episodic: [], procedural: [] };
      mergeRemoteData({ ...base, memory: {
        taskOutcomes: [
          { id: 'old',     date: iso(now - 10 * D), outcome: 'done', obligation: false, focusSessions: 0 },
          { id: 'sameday', date: iso(now - 1 * D),  outcome: 'done', obligation: false, focusSessions: 0 },
          { id: 'new',     date: iso(now),          outcome: 'done', obligation: false, focusSessions: 0 },
        ],
        spokenLines: [
          { surface: 'morning nudge',     date: iso(now - 5 * D), text: 'old line', kind: 'letgo-reason' },
          { surface: 'Sunday reflection', date: iso(now),         text: 'new line', kind: 'bursts' },
        ],
        obligationHistory: [
          { text: 'should call the bank', date: iso(now - 20 * D), done: false },
          { text: 'must file receipts',   date: iso(now),          done: false },
        ],
        recentConversations:  [{ message: 'old question here', date: iso(now - 3 * D), time: 9 }],
        moments:              [{ type: 'big_clear', count: 6, date: iso(now - 4 * D) }],
        recentCompletedTasks: [{ text: 'old done task', date: iso(now - 2 * D) }],
        memory: { semantic: [
          { id: 'h_old', text: 'is a morning person', status: 'confirmed' },
          { id: 'h_new', text: 'prefers short tasks', status: 'confirmed' },
        ] },
      }});
      const A = {
        oldOutcomeDropped:      !appMemory.taskOutcomes.some(e => e.id === 'old'),
        newOutcomeKept:          appMemory.taskOutcomes.some(e => e.id === 'new'),
        // Rows carry a date only, so the compare is by day and a row from the clear's
        // own day is accepted. Pinned so a future "tighten to >" cannot silently start
        // dropping fresh rows written after the clear.
        sameDayRowAccepted:      appMemory.taskOutcomes.some(e => e.id === 'sameday'),
        oldSpokenDropped:       !appMemory.spokenLines.some(l => l.text === 'old line'),
        newSpokenKept:           appMemory.spokenLines.some(l => l.text === 'new line'),
        oldObligationDropped:   !appMemory.obligationHistory.some(e => e.text === 'should call the bank'),
        newObligationKept:       appMemory.obligationHistory.some(e => e.text === 'must file receipts'),
        oldConversationDropped:  appMemory.recentConversations.length === 0,
        oldMomentDropped:        appMemory.moments.length === 0,
        oldCompletedDropped:     appMemory.recentCompletedTasks.length === 0,
        tombstonedBlocked:      !appMemory.memory.semantic.some(i => i.id === 'h_old'),
        freshHypothesisMerged:   appMemory.memory.semantic.some(i => i.id === 'h_new'),
        watermarkUnchanged:      appMemory.clearedAt === clearedAt,
      };

      // B. The OTHER device cleared, after our rows were written. Its watermark must
      //    propagate and wipe our pre-clear rows; its tombstones must apply here.
      appMemory.clearedAt = '';
      appMemory.clearedHypothesisIds = [];
      appMemory.taskOutcomes = [{ id: 'mine_old', date: iso(now - 6 * D), outcome: 'letgo', obligation: null, focusSessions: 0 }];
      appMemory.spokenLines  = [{ surface: 'morning nudge', date: iso(now - 6 * D), text: 'mine', kind: 'soon-pullback' }];
      appMemory.memory = { semantic: [{ id: 'h_mine', text: 'works in bursts', status: 'confirmed' }], episodic: [], procedural: [] };
      const remoteClear = new Date(now - 2 * D).toISOString();
      mergeRemoteData({ ...base, memory: {
        clearedAt: remoteClear, clearedHypothesisIds: ['h_mine'],
        taskOutcomes: [], spokenLines: [], memory: { semantic: [] },
      }});
      const B = {
        remoteWatermarkAdopted:    appMemory.clearedAt === remoteClear,
        localPreClearOutcomeWiped: appMemory.taskOutcomes.length === 0,
        localPreClearSpokenWiped:  appMemory.spokenLines.length === 0,
        localHypothesisTombstoned: appMemory.memory.semantic.length === 0,
        tombstonesMerged:          appMemory.clearedHypothesisIds.includes('h_mine'),
      };

      // C. Hypothesis lifecycle across devices: the same item re-supported on the other
      //    device unions its weeks and takes the later sighting; "not me" rejections
      //    union by text and respect the clear watermark.
      appMemory.clearedAt = '';
      appMemory.clearedHypothesisIds = [];
      appMemory.rejectedHypotheses = [{ text: 'mine rejected', date: iso(now - 1 * D) }];
      appMemory.memory = { semantic: [
        { id: 'h_life', text: 'chosen work closes fast', status: 'pending', seenWeeks: ['2026-09-07'], lastSeen: '2026-09-08' },
      ], episodic: [], procedural: [] };
      mergeRemoteData({ ...base, memory: {
        clearedAt: new Date(now - 3 * D).toISOString(),
        rejectedHypotheses: [
          { text: 'MINE rejected', date: iso(now - 1 * D) },
          { text: 'theirs rejected', date: iso(now) },
          { text: 'pre-clear rejection', date: iso(now - 9 * D) },
        ],
        memory: { semantic: [
          { id: 'h_life', text: 'chosen work closes fast', status: 'confirmed', seenWeeks: ['2026-09-14', '2026-09-21'], lastSeen: '2026-09-22' },
        ] },
      }});
      const life = appMemory.memory.semantic.find(i => i.id === 'h_life');
      const C = {
        weeksUnioned:       JSON.stringify(life?.seenWeeks) === JSON.stringify(['2026-09-07', '2026-09-14', '2026-09-21']),
        laterSightingWins:  life?.lastSeen === '2026-09-22',
        confirmedCarried:   life?.status === 'confirmed',
        rejectionsUnioned:  appMemory.rejectedHypotheses.length === 2
          && appMemory.rejectedHypotheses.some(r => r.text === 'theirs rejected'),
        preClearRejectionDropped: !appMemory.rejectedHypotheses.some(r => r.text === 'pre-clear rejection'),
      };
      return { ...A, ...B, ...C };
    });
    await expectAll('clear watermark survives sync', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: clear watermark drops pre-clear rows both ways; hypothesis tombstones honoured; lifecycle weeks and rejections merge');
    await page.close();
  }

  // 12. Weekly reflection sync accepts only text generated under the current
  //     evidence policy, so an older backup cannot resurrect biography drift.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const today = _localISO();
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };
      mergeRemoteData({ ...base, week_reflection: "202 days in — that's just who you are now." });
      const rejectedOld = !localStorage.getItem('week_reflection_' + today);
      mergeRemoteData({
        ...base,
        week_reflection: 'Tuesday is becoming your unofficial cleanup crew.',
        week_reflection_policy: _weekReflectionPolicy,
      });
      return {
        rejectedOld,
        acceptedCurrent: localStorage.getItem('week_reflection_' + today) === 'Tuesday is becoming your unofficial cleanup crew.',
        policySynced: localStorage.getItem('week_policy_' + today) === _weekReflectionPolicy,
      };
    });
    await expectAll('weekly reflection policy sync', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: stale weekly copy rejected; current evidence policy syncs');
    await page.close();
  }

  // 13. Suggestion outcome merge preserves monotonic evidence by offer ID.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const offeredAt = '2026-08-20T09:00:00.000Z';
      appMemory.suggestionOutcomes = [{
        id: 'inline_shared', taskId: 'task_1', taskText: 'First task',
        pattern: 'break_down', reason: 'multiple_actions', offeredAt,
        appliedAt: '2026-08-20T09:01:00.000Z', updatedAt: '2026-08-20T09:01:00.000Z',
        outcome: 'applied', resultTaskIds: ['manual_step_1'],
      }];
      mergeRemoteData({
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
        memory: {
          suggestionOutcomes: [
            {
              id: 'inline_shared', taskId: 'task_1', taskText: 'First task',
              pattern: 'break_down', reason: 'multiple_actions', offeredAt,
              helpedAt: '2026-08-20T10:00:00.000Z', updatedAt: '2026-08-20T10:00:00.000Z',
              outcome: 'helped', resultTaskIds: ['manual_step_2'],
            },
            {
              id: 'inline_remote', taskId: 'task_2', taskText: 'Second task',
              pattern: 'break_down', reason: 'long_complex_task',
              offeredAt: '2026-08-21T09:00:00.000Z', updatedAt: '2026-08-21T09:00:00.000Z',
            },
          ],
        },
      });
      const shared = appMemory.suggestionOutcomes.find(entry => entry.id === 'inline_shared');
      return {
        unionById: appMemory.suggestionOutcomes.length === 2,
        appliedPreserved: !!shared?.appliedAt,
        helpedPreserved: !!shared?.helpedAt && shared?.outcome === 'helped',
        resultIdsUnited: shared?.resultTaskIds?.length === 2,
      };
    });
    await expectAll('suggestion outcome sync merge', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: suggestion outcomes union by ID without losing later evidence');
    await page.close();
  }

  // 14b. day_nudge_ai_date guard: stale cross-day nudge is NOT written to today's cache.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const today = _localISO();
      const yesterday = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return _localISO(d); })();
      const base = {
        manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
      };

      // Stale nudge with yesterday's date — should NOT be applied to today's cache.
      localStorage.removeItem('day_nudge_ai_' + today);
      mergeRemoteData({ ...base, day_nudge_ai: 'Stale Friday text.', day_nudge_ai_date: yesterday });
      const staleRejected = !localStorage.getItem('day_nudge_ai_' + today);

      // Old payload with no date field — should also be rejected.
      localStorage.removeItem('day_nudge_ai_' + today);
      mergeRemoteData({ ...base, day_nudge_ai: 'Undated text.' });
      const undatedRejected = !localStorage.getItem('day_nudge_ai_' + today);

      // Same-day nudge — should be accepted.
      localStorage.removeItem('day_nudge_ai_' + today);
      mergeRemoteData({ ...base, day_nudge_ai: "Today's real line.", day_nudge_ai_date: today });
      const sameDayAccepted = localStorage.getItem('day_nudge_ai_' + today) === "Today's real line.";

      return { staleRejected, undatedRejected, sameDayAccepted };
    });
    await expectAll('day_nudge_ai cross-day date guard', { ...result, noErrors: errors.length === 0 });
    ok('mergeRemoteData: stale day_nudge_ai (wrong date or no date) not written to today key');
    await page.close();
  }

  // 14. The seven-second sync path does not repaint Trello on an unchanged day.
  //     Day boundaries and wake are the two age-bucket reconciliation points.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const originalRenderTrello = window.renderTrello;
      let renderCount = 0;
      window.renderTrello = () => { renderCount++; };

      localStorage.setItem('stat_last_visit', _getAppDay());
      _dbxSyncNow();
      await new Promise(resolve => setTimeout(resolve, 200));
      const unchangedTickQuiet = renderCount === 0;

      localStorage.setItem('stat_last_visit', '1900-01-01');
      _dbxSyncNow();
      for (const s = Date.now(); renderCount < 1 && Date.now() - s < 2000; ) await new Promise(r => setTimeout(r, 20));
      const dayBoundaryRendered = renderCount === 1;

      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
      for (const s = Date.now(); renderCount < 2 && Date.now() - s < 2000; ) await new Promise(r => setTimeout(r, 20));
      const wakeRendered = renderCount === 2;

      window.renderTrello = originalRenderTrello;
      return { unchangedTickQuiet, dayBoundaryRendered, wakeRendered };
    });
    await expectAll('Trello age-render cadence', { ...result, noErrors: errors.length === 0 });
    ok('sync cadence: unchanged ticks are render-free; day and wake reconcile Trello age');
    await page.close();
  }

  // DreamBank I/O (v2.93.0). Regression: extracting the shared upload primitive leaves
  // the backup byte-for-byte on its path, mode, and 401 behaviour. Dream files use the
  // same primitive without backup side effects, and the dream index merges by id.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      const seen = [];
      let status = 200, bodyText = '{}';
      window.fetch = async (input, options) => {
        seen.push({ url: String(input), arg: options.headers?.['Dropbox-API-Arg'] ? JSON.parse(options.headers['Dropbox-API-Arg']) : null,
          json: options.headers?.['Content-Type'] === 'application/json' ? JSON.parse(options.body) : null, body: options.body });
        if (String(input).includes('get_metadata')) return new Response(JSON.stringify({ rev: 'r' }), { status: 200 });
        return new Response(bodyText, { status, headers: { 'Dropbox-API-Result': JSON.stringify({rev:'dream-rev-1'}) } });
      };
      localStorage.setItem('dropbox_token', 'tok');
      const env = location.hostname === 'today-here.netlify.app' ? '' : '-' + location.hostname.split('--')[0];
      await dropboxBackup(true);
      const backupArg = seen.find(x => x.url.endsWith('/2/files/upload')).arg;
      status = 401; seen.length = 0;
      const backup401 = await dropboxBackup(true);
      const backupExpired = backup401 === false && localStorage.getItem('dropbox_token_expired') === '1'
        && localStorage.getItem('dropbox_token') === 'tok';
      localStorage.removeItem('dropbox_token_expired');

      status = 200; seen.length = 0;
      localStorage.removeItem('last_successful_backup');
      const up = await Today.use('dropbox-files').upload(Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md', '---\nid: "dream_a"\n---\n');
      const dreamUp = seen[0] || {};
      seen.length = 0; bodyText = '---\nid: "dream_a"\n---\n\n## Retelling\n\nTold.\n\n## Reading\n\nA reading.\n';
      const down = await Today.use('dropbox-files').download(Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md');
      const dreamDown = seen[0] || {};
      bodyText = JSON.stringify({is_deleted:false,entries:[]}); seen.length = 0;
      const history = await Today.use('dropbox-files').revisions(Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md');
      const historyRequest = seen[0] || {};
      bodyText = JSON.stringify({rev:'created-rev'}); seen.length = 0;
      const created = await Today.use('dropbox-files').create('/new-dream.md', 'a dream');
      const createArg = seen[0]?.arg;
      seen.length = 0;
      const updated = await Today.use('dropbox-files').update(Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md', 'new reading', down.rev);
      const updateArg = seen[0]?.arg;
      seen.length = 0;
      const noRev = await Today.use('dropbox-files').update('/x.md', 'new reading', null);
      const noRevNoRequest = seen.length === 0;
      status = 409; bodyText = '{"error_summary":"path/conflict/"}';
      const conflict = await Today.use('dropbox-files').update('/x.md', 'new reading', 'old-rev');
      const createConflict = await Today.use('dropbox-files').create('/existing.md', 'a dream');
      status = 409; bodyText = '{"error_summary":"path_lookup/not_found/"}'; seen.length = 0;
      const missing = await Today.use('dropbox-files').download(Today.use('dropbox-files').dreamsDir + '/missing.md');
      seen.length = 0;
      const gone = await Today.use('dropbox-files').remove(Today.use('dropbox-files').dreamsDir + '/x.md');
      const move = await Today.use('dropbox-files').move('/a.md', '/b.md');
      status = 401; bodyText = '{}';
      const up401 = await Today.use('dropbox-files').upload(Today.use('dropbox-files').dreamsDir + '/y.md', 'y');
      const uploadExpired = up401.ok === false && localStorage.getItem('dropbox_token_expired') === '1';
      localStorage.removeItem('dropbox_token_expired');
      const down401 = await Today.use('dropbox-files').download(Today.use('dropbox-files').dreamsDir + '/y.md');

      appMemory.dreams = { index: [
        { id: 'a', recordedAt: '2026-09-20T07:00:00Z', updatedAt: '2026-09-20T07:01:00Z', images: ['door'] },
        { id: 'c', recordedAt: '2026-09-21T07:00:00Z', updatedAt: '2026-09-21T07:00:00Z', images: ['old'] },
      ] };
      mergeRemoteData({ manual_tasks: [], done_ids: [], deleted_ids: [], unchecked_ids: [], checked_ids: [],
        soon_tasks: [], past_tasks: [], habits: [],
        memory: { clearedAt: '2026-09-22T00:00:00Z', dreams: { index: [
          { id: 'a', deleted: true, recordedAt: '2026-09-23T07:00:00Z', updatedAt: '2026-09-23T07:00:00Z' },
          { id: 'b', night: '2026-09-01', recordedAt: '2026-09-25T07:00:00Z', updatedAt: '2026-09-25T07:00:00Z', images: ['bridge'] },
        ] } } });
      const byId = Object.fromEntries((appMemory.dreams.index || []).map(r => [r.id, r]));
      return {
        backupPath: backupArg.path === '/today-backup' + env + '.json' && backupArg.mode === 'overwrite',
        backupExpired,
        dreamDir: Today.use('dropbox-files').dreamsDir === '/Dreams' + env,
        dreamUpload: up.ok === true && dreamUp.arg?.path === Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md'
          && dreamUp.arg?.mode === 'overwrite' && dreamUp.body.startsWith('---\nid: "dream_a"'),
        dreamDownload: down.ok === true && down.text.includes('## Reading\n\nA reading.')
          && dreamDown.url.endsWith('/2/files/download')
          && dreamDown.arg?.path === Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md',
        dreamHistory: history.ok === true && JSON.parse(history.text).is_deleted === false
          && historyRequest.url.endsWith('/2/files/list_revisions') && historyRequest.json?.limit === 10
          && historyRequest.json?.path === Today.use('dropbox-files').dreamsDir + '/2026-09-29_dream_a.md',
        dreamConditionalUpdate: down.rev === 'dream-rev-1' && updated.ok && updateArg?.mode?.['.tag'] === 'update'
          && updateArg?.mode?.update === down.rev && updateArg?.strict_conflict === true
          && !noRev.ok && noRevNoRequest && !conflict.ok && conflict.conflict === true,
        dreamConditionalCreate: created.ok && created.rev === 'created-rev' && createArg?.mode === 'add'
          && createArg?.strict_conflict === true && !createConflict.ok && createConflict.conflict === true,
        downloadMissing: missing.ok === false && missing.notFound === true,
        noBackupSideEffect: !localStorage.getItem('last_successful_backup'),
        deleteNotFound: gone.ok === false && gone.notFound === true,
        moveArgs: move.notFound === true && seen.some(x => x.url.endsWith('/files/move_v2') && x.json?.from_path === '/a.md' && x.json?.to_path === '/b.md'),
        upload401: uploadExpired,
        download401: down401.ok === false && localStorage.getItem('dropbox_token_expired') === '1',
        tombstoneWins: byId.a?.deleted === true,
        preClearDropped: !byId.c,
        postClearKeptDespiteOldNight: byId.b?.images?.[0] === 'bridge',
      };
    });
    const dropboxSrc = await readFile(join(ROOT, 'assets/dropbox.js'), 'utf8');
    await expectAll('DreamBank I/O and backup regression', {
      ...result,
      flushOnTick: /function syncAll\(\) \{[\s\S]*?Today\.use\('dreambank'\)\.flush\(\)[\s\S]*?\n      \}/.test(dropboxSrc),
      noErrors: errors.length === 0,
    });
    ok('backup path/mode/401 unchanged; dream files upload, download, move, delete without backup side effects; index merges by id');
    await page.close();
  }

  // Same-zone timestamp reconciliation is not a conflicting destination.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const now = Date.now();
      const at = minutes => new Date(now - minutes * 60000).toISOString();
      const warnings = [];
      const warn = console.warn;
      console.warn = (...args) => {
        if (String(args[0]).startsWith('[merge-anomaly] zone')) warnings.push(args);
      };
      const cases = [
        ['past', 'past', at(10), at(20), 0, 'past', at(10)],
        ['past', 'past', at(20), at(10), 0, 'past', at(10)],
        ['soon', 'soon', at(20), at(10), 0, 'soon', at(10)],
        ['past', 'soon', at(10), at(20), 1, 'past', at(10)],
        ['soon', 'past', at(20), at(10), 1, 'past', at(10)],
        ['soon', 'past', at(10), at(20), 1, 'soon', at(10)],
        ['past', 'soon', at(20), at(10), 1, 'soon', at(10)],
        ['past', 'soon', at(10), at(70), 0, 'past', at(10)],
        ['past', 'past', at(10), at(10), 0, 'past', at(10)],
        ['soon', 'past', at(10), at(10), 0, 'soon', at(10)],
        ['past', 'soon', at(10), at(10), 0, 'past', at(10)],
        ['soon', 'past', '', '', 0, 'soon', ''],
        ['past', 'soon', '', '', 0, 'purged', ''],
        ['soon', 'past', at(10), '', 0, 'soon', at(10)],
        ['soon', 'past', '', at(10), 0, 'past', at(10)],
        ['past', 'soon', '', at(10), 0, 'soon', at(10)],
      ];
      try {
        return Object.fromEntries(cases.map(([localZone, remoteZone, localAt, remoteAt, count, winner, stamp], i) => {
          const task = { id:'fixture_zone_task', text:'Choose a reading lamp', status:'let_go' };
          const local = { ...task, zone:localZone, zoneChangedAt:localAt };
          const remote = { ...task, zone:remoteZone, zoneChangedAt:remoteAt };
          manualTasks = []; doneIds = new Set();
          soonTasks = localZone === 'soon' ? [local] : [];
          pastTasks = localZone === 'past' ? [local] : [];
          for (const key of ['today_deleted_ids', 'today_checked_ids', 'today_unchecked_ids']) localStorage.setItem(key, '[]');
          localStorage.setItem('last_sync_read', at(60));
          warnings.length = 0;
          mergeRemoteData({ manual_tasks:[], done_ids:[], deleted_ids:[], checked_ids:[], unchecked_ids:[],
            soon_tasks:remoteZone === 'soon' ? [remote] : [], past_tasks:remoteZone === 'past' ? [remote] : [] });
          const rows = winner === 'past' ? pastTasks : soonTasks;
          const other = winner === 'past' ? soonTasks : pastTasks;
          const resolved = winner === 'purged'
            ? soonTasks.length === 0 && pastTasks.length === 0 && _getDeletedIds().some(e => e.id === task.id)
            : rows.length === 1 && rows[0].id === task.id && rows[0].zoneChangedAt === stamp && other.length === 0;
          return [`zoneCase${i + 1}`, warnings.length === count && resolved];
        }));
      } finally { console.warn = warn; }
    });
    await expectAll('zone diagnostics and reconciliation', { ...result, noErrors:errors.length === 0 });
    ok('same-zone timestamps merge quietly; different-zone conflicts still warn and the newer move wins');
    await page.close();
  }

  // A metadata 504 leaves local data alone and does not stop the next sync check.
  {
    const { page, errors } = await openPage();
    await page.waitForFunction(() => typeof _dbxSyncNow === 'function');
    const result = await page.evaluate(async () => {
      const before = JSON.stringify([manualTasks, soonTasks, pastTasks]);
      const seen = [];
      localStorage.setItem('dropbox_token', 'fictional-offline-token');
      localStorage.setItem('stat_last_visit', _getAppDay());
      localStorage.setItem('last_sync_read', '2026-01-01T00:00:00.000Z');
      _dbxSetRev('unchanged-revision');
      window.fetch = async input => {
        seen.push(String(input));
        if (!String(input).endsWith('/2/files/get_metadata')) throw new Error('Unexpected fixture request');
        return seen.length === 1 ? new Response('Gateway Timeout', { status:504 })
          : new Response(JSON.stringify({ rev:'unchanged-revision' }), { status:200 });
      };
      _dbxSyncNow();
      await new Promise(resolve => setTimeout(resolve, 0));
      const unchangedAfter504 = JSON.stringify([manualTasks, soonTasks, pastTasks]) === before;
      _dbxSyncNow();
      await new Promise(resolve => setTimeout(resolve, 0));
      return { unchangedAfter504, nextCheckRetried:seen.length === 2,
        metadataOnly:seen.every(url => url.endsWith('/2/files/get_metadata')),
        unchangedAfterRecovery:JSON.stringify([manualTasks, soonTasks, pastTasks]) === before,
        lastReadUnchanged:localStorage.getItem('last_sync_read') === '2026-01-01T00:00:00.000Z',
        tokenKept:localStorage.getItem('dropbox_token') === 'fictional-offline-token' };
    });
    await expectAll('metadata 504 recovery', { ...result, noErrors:errors.length === 0 });
    ok('metadata 504 preserves local tasks and the next sync tick checks again without reconnecting');
    await page.close();
  }

  // An observed revision is not applied until its download and merge succeed.
  {
    const failures = [];
    for (const failure of ['503', 'network', 'json']) {
      const { page, errors } = await openPage();
      const result = await page.evaluate(async failure => {
        localStorage.setItem('dropbox_token', 'fictional-sync-token');
        localStorage.setItem('stat_last_visit', _getAppDay());
        localStorage.setItem('last_sync_read', '2026-01-01T00:00:00.000Z');
        _dbxSetRev('old-revision');
        let downloads = 0;
        const remote = { manual_tasks:manualTasks, done_ids:['task_1'],
          checked_ids:[{ id:'task_1', at:new Date().toISOString() }] };
        window.fetch = async input => {
          const url = String(input);
          if (url.endsWith('/2/files/get_metadata')) return new Response(JSON.stringify({ rev:'new-revision' }));
          if (!url.endsWith('/2/files/download')) throw new Error('Unexpected fixture request');
          downloads++;
          if (downloads === 1) {
            if (failure === 'network') throw new TypeError('Failed to fetch');
            return new Response(failure === 'json' ? '{' : 'Unavailable', { status:failure === '503' ? 503 : 200 });
          }
          return new Response(JSON.stringify(remote), { headers:{ 'Dropbox-API-Result':'{"rev":"new-revision"}' } });
        };
        _dbxSyncNow();
        await new Promise(resolve => setTimeout(resolve, 200));
        const failedReadNotAcknowledged = localStorage.getItem('last_sync_read') === '2026-01-01T00:00:00.000Z';
        const noCompletionAfterFailure = !doneIds.has('task_1');
        _dbxSyncNow();
        for (const s = Date.now(); !doneIds.has('task_1') && Date.now() - s < 2000; ) await new Promise(r => setTimeout(r, 20));
        return { failedReadNotAcknowledged, noCompletionAfterFailure,
          sameRevisionRetried:downloads === 2, completionApplied:doneIds.has('task_1'),
          completionPainted:document.querySelector('.task[data-taskid="task_1"]')?.classList.contains('done') === true };
      }, failure);
      if (!Object.values(result).every(Boolean) || errors.length) failures.push({ failure, result, errors });
      await page.close();
    }
    if (failures.length) await fail('failed downloads retain an unread revision', failures);
    ok('503/network/invalid JSON download: next tick retries the same revision and paints the completion');
  }

  // A later metadata sample must not acknowledge another device's intervening write.
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async () => {
      localStorage.setItem('dropbox_token', 'fictional-sync-token');
      localStorage.setItem('stat_last_visit', _getAppDay());
      _dbxSetRev('old-revision');
      let downloads = 0, samplesAfterWrite = 0, uploaded = false;
      window.fetch = async input => {
        const url = String(input);
        if (url.endsWith('/2/files/upload')) {
          uploaded = true;
          return new Response('{"rev":"own-upload-revision"}');
        }
        if (url.endsWith('/2/files/get_metadata')) {
          if (uploaded) samplesAfterWrite++;
          return new Response('{"rev":"other-device-revision"}');
        }
        if (url.endsWith('/2/files/download')) {
          downloads++;
          return new Response(JSON.stringify({ manual_tasks:manualTasks, done_ids:['task_1'],
            checked_ids:[{ id:'task_1', at:new Date().toISOString() }] }),
          { headers:{ 'Dropbox-API-Result':'{"rev":"other-device-revision"}' } });
        }
        throw new Error('Unexpected fixture request');
      };
      const saved = await dropboxBackup(true);
      const noMetadataRoundTrip = samplesAfterWrite === 0;
      _dbxSyncNow();
      await new Promise(resolve => setTimeout(resolve, 30));
      return { saved, noMetadataRoundTrip, interveningWriteDownloaded:downloads === 1,
        completionApplied:doneIds.has('task_1') };
    });
    await expectAll('upload revision race', { ...result, noErrors:errors.length === 0 });
    ok('upload acknowledges its own revision only; the next poll sees another device’s completion');
    await page.close();
  }

  // Manual restore uses only its content revision; missing metadata leaves the next poll eligible.
  for (const metadata of ['valid', 'missing', 'malformed']) {
    const { page, errors } = await openPage();
    const result = await page.evaluate(async metadata => {
      localStorage.setItem('dropbox_token', 'fictional-restore-token');
      let downloads = 0, samples = 0, seeded = 'not-set';
      const setRev = window._dbxSetRev;
      window._dbxSetRev = rev => { seeded = rev; setRev(rev); };
      window.fetch = async input => {
        const url = String(input);
        if (url.endsWith('/2/files/get_metadata')) { samples++; return new Response('{"rev":"later-revision"}'); }
        if (!url.endsWith('/2/files/download')) throw new Error('Unexpected fixture request');
        downloads++;
        if(downloads>1)await new Promise(resolve=>setTimeout(resolve,250)); // controlled asynchronous completion
        const headers = metadata === 'missing' ? {} : { 'Dropbox-API-Result':metadata === 'valid' ? '{"rev":"restored-revision"}' : '{' };
        return new Response(JSON.stringify({ manual_tasks:manualTasks, done_ids:downloads > 1 ? ['task_1'] : [],
          checked_ids:downloads > 1 ? [{ id:'task_1', at:new Date().toISOString() }] : [] }), { headers });
      };
      await dropboxRestore(false);
      const exactSeed = seeded === (metadata === 'valid' ? 'restored-revision' : null);
      const noExtraMetadata = samples === 0;
      _dbxSyncNow();
      for(const started=Date.now();!doneIds.has('task_1')&&Date.now()-started<2000;)await new Promise(resolve=>setTimeout(resolve,20));
      return { exactSeed, noExtraMetadata, nextRevisionApplied:downloads === 2 && doneIds.has('task_1') };
    }, metadata);
    await expectAll('manual restore metadata: ' + metadata, { ...result, noErrors:errors.length === 0 });
    await page.close();
  }
  ok('manual restore uses exact content metadata; missing/malformed metadata cannot silence later completions');

  // Independent device stores use actual check/uncheck, queued uploads and wake/poll pulls.
  {
    const contexts = await Promise.all([browser.createBrowserContext(), browser.createBrowserContext()]);
    let cloud = null, revision = 0;
    try {
      const devices = [];
      for (let idx = 0; idx < contexts.length; idx++) {
        const context = contexts[idx];
        const device = await openPage(null, context);
        // Only device B (idx 1) fails its first download; device A always succeeds so a
        // background sync on A cannot steal the 503 that the test needs device B to receive.
        let failNextDownload = idx === 1;
        await device.page.exposeFunction('__syncCloud', (url, body) => {
          if (url.endsWith('/2/files/upload')) {
            cloud = JSON.parse(body); revision++;
            return { body:JSON.stringify({ rev:'cloud-' + revision }) };
          }
          if (url.endsWith('/2/files/get_metadata')) return { body:JSON.stringify({ rev:'cloud-' + revision }) };
          if (url.endsWith('/2/files/download')) {
            if (failNextDownload) { failNextDownload = false; return { status:503, body:'Unavailable' }; }
            return { body:JSON.stringify(cloud), headers:{ 'Dropbox-API-Result':JSON.stringify({ rev:'cloud-' + revision }) } };
          }
          throw new Error('Unexpected fictional cloud request');
        });
        await device.page.evaluate(() => {
          localStorage.setItem('dropbox_token', 'fictional-device-token');
          localStorage.setItem('stat_last_visit', _getAppDay());
          _dbxSetRev('cloud-0');
          window.fetch = async (input, options = {}) => {
            const result = await window.__syncCloud(String(input), options.body);
            if (String(input).endsWith('/2/files/download') && result.status === 503) window.__failedDownloads = 1;
            return new Response(result.body, { status:result.status || 200, headers:result.headers });
          };
        });
        devices.push(device);
      }
      const [a, b] = devices;
      await a.page.evaluate(() => document.querySelector('.task-check[data-taskid="task_1"]').click());
      await a.page.waitForFunction(() => !!localStorage.getItem('last_successful_backup'));
      await b.page.evaluate(() => _dbxSyncNow());
      await b.page.waitForFunction(() => window.__failedDownloads === 1 && !doneIds.has('task_1'));
      await b.page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable:true, value:'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await b.page.waitForFunction(() => doneIds.has('task_1'));
      const checkPainted = await b.page.$eval('.task[data-taskid="task_1"]', el => el.classList.contains('done'));
      await b.page.evaluate(() => document.querySelector('.task-check[data-taskid="task_1"]').click());
      await b.page.waitForFunction(() => !!localStorage.getItem('last_successful_backup'));
      await a.page.evaluate(() => _dbxSyncNow());
      await a.page.waitForFunction(() => !doneIds.has('task_1'));
      await expectAll('two-device completion convergence', { checkPainted,
        remoteUncheck:cloud.done_ids.length === 0, allChecksQuiet:devices.every(device => device.errors.length === 0) });
      ok('two isolated devices: actual completion uploads, failed pull recovers on wake, newer uncheck converges back');
    } finally { await Promise.all(contexts.map(context => context.close())); }
  }

  // Cold start seeds the downloaded revision without sampling an unseen newer one.
  {
    const owner = { newPage:async () => {
      const page = await browser.newPage();
      await page.evaluateOnNewDocument(() => {
        window.__seededRevs = []; window.__metadataSamples = 0;
        let setter;
        Object.defineProperty(window, '_dbxSetRev', { configurable:true,
          get:() => setter, set:fn => { setter = rev => { window.__seededRevs.push(rev); fn(rev); }; } });
        window.fetch = async input => {
          const url = String(input);
          if (url.endsWith('/2/files/download')) return new Response(JSON.stringify({
            manual_tasks:[{ id:'task_1', text:'First task' }, { id:'task_2', text:'Second task' }], done_ids:[],
          }), { headers:{ 'Dropbox-API-Result':'{"rev":"downloaded-at-startup"}' } });
          if (url.endsWith('/2/files/upload')) return new Response('{"rev":"own-startup-upload"}');
          if (url.endsWith('/2/files/get_metadata')) {
            window.__metadataSamples++;
            return new Response('{"rev":"unread-newer-revision"}');
          }
          return new Response('{}', { status:400 });
        };
      });
      return page;
    } };
    const { page, errors } = await openPage({ dropbox_token:'fictional-startup-token' }, owner);
    await page.waitForFunction(() => window.__seededRevs.length > 0);
    const result = await page.evaluate(() => ({ exactFirstRevision:window.__seededRevs[0] === 'downloaded-at-startup',
      noUnseenRevision:!window.__seededRevs.includes('unread-newer-revision'), noExtraMetadata:window.__metadataSamples === 0 }));
    await expectAll('startup revision provenance', { ...result, noErrors:errors.length === 0 });
    ok('cold start uses its download response revision and performs no post-download metadata round trip');
    await page.close();
  }

  // 15. Static wiring checks.
  {
    const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
    const swSrc    = await readFile(join(ROOT, 'sw.js'), 'utf8');
    if (PRE_EXTRACTION) {
      await expectAll('inline dropbox baseline', {
        inlineBackupPresent:  indexSrc.includes('async function dropboxBackup('),
        inlineMergePresent:   indexSrc.includes('function mergeRemoteData('),
        noModuleLoad:         !indexSrc.includes('<script src="assets/dropbox.js"></script>'),
        noPrecache:           !swSrc.includes("'/assets/dropbox.js'"),
      });
      ok('inline dropbox baseline: dropboxBackup/mergeRemoteData present inline, no module tag yet');
    } else {
      const dropboxSrc = await readFile(join(ROOT, 'assets/dropbox.js'), 'utf8');
      const requiredExports = [
        '_setLastLocalChange', '_getTrelloFocus', '_setTrelloFocus',
        '_getTrelloFocusTotal', '_setTrelloFocusTotal',
        '_getTrelloFirstSeen', '_setTrelloFirstSeen',
        '_getTrelloLastActive', '_setTrelloLastActive',
        '_markTrelloActive', '_trelloAgeBasis',
        '_getDeletedIds', '_addDeletedId', '_cleanupDeletedIds', '_cleanupHabitEvents',
        '_getUncheckedIds', '_addUncheckedId', '_removeUncheckedId',
        '_getCheckedIds', '_addCheckedId', '_removeCheckedId',
        '_doneTodayCount',
        'dropboxAutoSave', 'dropboxBackup', 'dropboxRestore', 'dropboxAuth',
        'mergeRemoteData',
      ];
      const startupIdx    = indexSrc.indexOf('window._startDropbox();');
      const connectionsIdx = indexSrc.indexOf('window._startConnections();');
      const initIdx       = indexSrc.indexOf('\ninit();');
      await expectAll('extracted dropbox module wiring', {
        moduleLoad:         indexSrc.includes('<script src="assets/dropbox.js"></script>'),
        beforeTrello:       indexSrc.indexOf("assets/dropbox.js") < indexSrc.indexOf("assets/trello.js"),
        startDropboxFirst:  startupIdx !== -1 && startupIdx < connectionsIdx,
        beforeInit:         startupIdx !== -1 && startupIdx < initIdx,
        sectionRemoved:     !indexSrc.includes('async function dropboxBackup('),
        mergeRemoved:       !indexSrc.includes('function mergeRemoteData('),
        moduleInit:         dropboxSrc.includes('window._startDropbox = function()'),
        allExports:         requiredExports.every(n => dropboxSrc.includes(`window.${n} = ${n};`)),
        weekPolicySynced:   dropboxSrc.includes('week_reflection_policy:'),
        precached:          swSrc.includes("'/assets/dropbox.js'"),
      });
      ok('extracted dropbox module: 27 exports correct, load order and init order correct');
    }
  }

  console.log(`\nDropbox tests passed (${PRE_EXTRACTION ? 'inline baseline' : 'extracted module'}).`);
} finally {
  if (browser) await browser.close();
  server.close();
}
