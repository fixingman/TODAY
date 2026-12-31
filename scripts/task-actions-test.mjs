// TODAY — task-actions module regression test
//
// Tests: addManual, toggleDone check/uncheck, delegated copy/check/delete controls,
// focus interception, deleteManual (undo toast), _undoDelete restore,
// updateStats/favicon, static wiring.
//
// Run from repo root:
//   node scripts/task-actions-test.mjs --pre-extraction   # pre-extraction baseline
//   node scripts/task-actions-test.mjs                    # post-extraction (12 tests)

import { createServer } from 'node:http';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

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

// CI's headless Linux Chrome reports no pointing device at all — (hover: hover) false,
// (pointer: fine) false, (pointer: coarse) false — so @media (hover: hover) never matches
// there and the copy button and hover shimmer never render. Media emulation cannot
// change hover/pointer (Puppeteer rejects the names; CDP ignores them), but Blink's
// launch-time input settings can. Declare the desktop these assertions assume:
// hover=2 (hover), pointer=4 (fine). Verified both directions on macOS 2026-09-06.
const DESKTOP_INPUT = '--blink-settings=availableHoverTypes=2,primaryHoverType=2,availablePointerTypes=4,primaryPointerType=4';
browser = await launchBrowser({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--disable-extensions', DESKTOP_INPUT],
});

async function openPage(extraSeed) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(
    ({ extra }) => {
      localStorage.clear();
      localStorage.setItem('splash_shown_at', String(Date.now()));
      localStorage.setItem('today_manual', JSON.stringify([
        { id: 'task_1', text: 'Write tests for the module' },
        { id: 'task_2', text: 'Second task' },
      ]));
      localStorage.setItem('today_done', JSON.stringify([]));
      localStorage.setItem('today_habits', JSON.stringify([
        { id: 'habit_1', name: 'Exercise', archived: false },
      ]));
      if (extra) {
        Object.entries(extra).forEach(([k, v]) => localStorage.setItem(k, v));
      }
    },
    { extra: extraSeed || null }
  );
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForFunction(
    () => typeof addManual === 'function' &&
          typeof toggleDone === 'function' &&
          typeof Today?.use('task-actions').deleteManual === 'function' &&
          !!document.getElementById('undoToast') &&
          document.querySelectorAll('.task').length >= 2,
    { timeout: 15000 }
  );
  await page.evaluate(() => {
    window.dropboxAutoSave    = () => {};
    window.dropboxBackup      = () => {};
    window._haptic            = () => {};
    window._breathe           = () => {};
    window._aiAnalyzeTask     = () => {};
    window._saveMemory        = () => {};
    window.playCompleteSound  = () => {};
    window.fireEmberDrift     = () => {};
    window._flashAccentGlow   = () => {};
    window.renderMeetingNames = () => {};
  });
  return { page, errors };
}

try {
  if (PRE_EXTRACTION) {
    const indexSrc = await readFile(join(ROOT, 'index.html'), 'utf8');
    await expectAll('pre-extraction baseline', {
      addManualInline:       indexSrc.includes('function addManual()'),
      toggleDoneInline:      indexSrc.includes('function toggleDone('),
      deleteManualInline:    indexSrc.includes('function deleteManual('),
      noTaskActionsModule:   !existsSync(join(ROOT, 'assets/task-actions.js')),
    });
    ok('pre-extraction: addManual/toggleDone/deleteManual inline; assets/task-actions.js not yet created');
    console.log('\nTask-actions tests passed (pre-extraction baseline, 1 check).');
  } else {
    // 1. The input mirror and addManual preserve full Unicode graphemes.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        const text = 'Email José 👩🏽‍💻 about 🇸🇪';
        const prevCount = manualTasks.length;
        const input = document.getElementById('newTask');
        input.value = text;
        const mirrorSpans = Array.from(
          document.querySelectorAll('#newTaskMirrorContent span'),
          span => span.textContent === '\u00a0' ? ' ' : span.textContent
        );
        const mirrorText = mirrorSpans.join('');
        addManual();
        return {
          taskAdded:   manualTasks.length === prevCount + 1,
          taskPresent: manualTasks.some(t => t.text === text),
          mirrorTextPreserved: mirrorText === text,
          zwjEmojiIsOneSpan: mirrorSpans.includes('👩🏽‍💻'),
          flagIsOneSpan: mirrorSpans.includes('🇸🇪'),
          noReplacementGlyph: !mirrorText.includes('\uFFFD'),
          inputCleared: input.value === '',
        };
      });
      await expectAll('Unicode task input and addManual', { ...result, noErrors: errors.length === 0 });
      ok('task input: emoji graphemes render intact and persist through addManual');
      await page.close();
    }

    // Long edits must show the beginning when the native input scrolls back there,
    // even while the caret remains at the end (e.g. horizontal scrolling).
    {
      const text = 'Beginning of the task: ' + 'review the detailed arrangements and confirm the delivery '.repeat(7).trim();
      const { page, errors } = await openPage({
        today_manual: JSON.stringify([{ id: 'task_1', text }, { id: 'task_2', text: 'Second task' }]),
      });
      await page.click('.task[data-taskid="task_1"] .task-delete');
      await page.waitForSelector('#undoToast.show');
      await page.click('#undoEditBtn');
      await page.keyboard.press('End');
      const result = await page.evaluate(async () => {
        const input = document.getElementById('newTask');
        input.setSelectionRange(input.value.length, input.value.length);
        input.scrollLeft = input.scrollWidth;
        input.dispatchEvent(new Event('scroll'));
        const endOffset = new DOMMatrix(getComputedStyle(document.getElementById('newTaskMirrorContent')).transform).m41;
        input.scrollLeft = 0;
        input.dispatchEvent(new Event('scroll'));
        await new Promise(requestAnimationFrame);
        const mirror = document.getElementById('newTaskMirrorContent');
        return {
          longEnoughToScroll: input.scrollWidth > input.clientWidth,
          endWasVisible: endOffset < 0,
          nativeAtBeginning: input.scrollLeft === 0,
          mirrorAtBeginning: new DOMMatrix(getComputedStyle(mirror).transform).m41 === 0,
          caretStillAtEnd: input.selectionEnd === input.value.length,
        };
      });
      await expectAll('long desktop edit scroll', { ...result, noErrors: errors.length === 0 });
      await page.evaluate(() => document.getElementById('newTask').setSelectionRange(0, 0));
      await page.keyboard.type('Updated: ');
      await expectAll('long edit caret reaches beginning', await page.evaluate(expected => ({
        leadingEdit: document.getElementById('newTask').value === 'Updated: ' + expected,
      }), text));
      await page.keyboard.press('Enter');
      await expectAll('long edit saves beginning', await page.evaluate(expected => ({
        saved: manualTasks.some(task => task.text === 'Updated: ' + expected),
        cleared: document.getElementById('newTask').value === '',
      }), text));
      ok('long edit: native horizontal scroll reaches the beginning and leading changes save');
      await page.close();
    }

    // 2. toggleDone — check: the original low-noise fade and accessible state coexist.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        toggleDone('task_1');
        const el = document.querySelector('.task[data-taskid="task_1"]');
        return {
          inDoneIds:   doneIds.has('task_1'),
          hasDoneClass: !!(el && el.classList.contains('done')),
          dimmedToQuarter: el?.style.opacity === '0.25',
          pressedState: el?.querySelector('.task-check')?.getAttribute('aria-pressed') === 'true',
          namedControl: !!el?.querySelector('.task-check')?.getAttribute('aria-label'),
        };
      });
      await expectAll('toggleDone — check', { ...result, noErrors: errors.length === 0 });
      ok('toggleDone check: task_1 in doneIds, element has .done class');
      await page.close();
    }

    // 3. toggleDone — uncheck: doneIds loses taskId, .done class removed.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        toggleDone('task_1'); // check
        toggleDone('task_1'); // uncheck
        const el = document.querySelector('.task[data-taskid="task_1"]');
        return {
          notInDoneIds:    !doneIds.has('task_1'),
          noDoneClass:     !!(el && !el.classList.contains('done')),
          notDimmed:       !!(el && (el.style.opacity === '' || parseFloat(el.style.opacity) >= 1)),
        };
      });
      await expectAll('toggleDone — uncheck', { ...result, noErrors: errors.length === 0 });
      ok('toggleDone uncheck: task_1 removed from doneIds, .done class gone');
      await page.close();
    }

    // 4. Focus interception: _focusOnCheck gate is in the document click delegation.
    //    When _focusOnCheck returns true, toggleDone is NOT called.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        window.__focusCheckedId = null;
        window._focusOnCheck = id => { window.__focusCheckedId = id; return true; }; // intercept
        const checkEl = document.querySelector('.task[data-taskid="task_1"] .task-check');
        if (checkEl) checkEl.click();
        return {
          focusHookCalled: window.__focusCheckedId === 'task_1',
          notDone:         !doneIds.has('task_1'), // toggleDone skipped because _focusOnCheck returned true
        };
      });
      await expectAll('focus interception', { ...result, noErrors: errors.length === 0 });
      ok('focus interception: _focusOnCheck called; toggleDone skipped when hook returns true');
      await page.close();
    }

    // 5. Delegated copy strips visual metadata and owns feedback state.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        window.__copiedTaskText = null;
        window._copyToClipboard = (text, onCopied) => {
          window.__copiedTaskText = text;
          onCopied();
        };
        const copy = document.querySelector('.task[data-taskid="task_1"] .task-copy');
        copy?.click();
        return {
          copiedText: window.__copiedTaskText === 'Write tests for the module',
          feedbackText: copy?.textContent === 'copied',
          feedbackClass: copy?.classList.contains('copied') === true,
          timerOwnedByButton: !!copy?._copyFeedbackTimer,
        };
      });
      await expectAll('delegated task copy', { ...result, noErrors: errors.length === 0 });
      ok('delegated copy: clean task text copied and feedback attached to its button');
      await page.close();
    }

    // 6. Delegated delete routes through the shared mutation path and haptic.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(async () => {
        window.__deleteHaptic = null;
        window._haptic = type => { window.__deleteHaptic = type; };
        document.querySelector('.task[data-taskid="task_1"] .task-delete')?.click();
        const gone = () => !manualTasks.some(task => task.id === 'task_1');
        for (let i = 0; i < 100 && !gone(); i++) await new Promise(resolve => setTimeout(resolve, 50)); // row exit, then state update
        return {
          taskRemoved: gone(),
          warningHaptic: window.__deleteHaptic === 'warning',
        };
      });
      await expectAll('delegated task delete', { ...result, noErrors: errors.length === 0 });
      ok('delegated delete: shared delete path removes task and requests warning haptic');
      await page.close();
    }

    // 7+8. deleteManual + undo toast + _undoDelete restore.
    //   deleteManual removes the task when its row exit finishes (--dur-slow); the toast shows then.
    //   _undoDelete restores the task to manualTasks.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(async () => {
        Today.use('connections').renderManual(); // ensure DOM has .task[data-taskid="task_1"]
        Today.use('task-actions').deleteManual('task_1');
        // Wait for the outcome, not a fixed time: the row exit runs on animation
        // frames, which a slow CI machine can deliver late (v3.18.0 dev CI).
        const toast = document.getElementById('undoToast');
        for (let waited = 0; waited < 3000 && !(toast.classList.contains('show') && !manualTasks.find(t => t.id === 'task_1')); waited += 20) await new Promise(r => setTimeout(r, 20));
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); // toast laid out before measuring
        const toastShows  = toast.classList.contains('show');
        const taskGone    = !manualTasks.find(t => t.id === 'task_1');
        const toastRect = document.getElementById('undoToast').getBoundingClientRect();
        const toastCentred = Math.abs(toastRect.x + toastRect.width / 2 - document.documentElement.clientWidth / 2) <= 1;
        Today.use('task-actions')._undoDelete();
        await new Promise(r => setTimeout(r, 100));
        const taskRestored = !!manualTasks.find(t => t.id === 'task_1');
        return { toastShows, taskGone, taskRestored, toastCentred };
      });
      await expectAll('deleteManual + undo toast + _undoDelete', { ...result, noErrors: errors.length === 0 });
      ok('deleteManual: task removed from manualTasks, #undoToast shows; _undoDelete: task restored');
      await page.close();
    }

    // 9b. The undo toast counts down 5 s, pauses while the pointer is on it, and
    //     resumes with the time that was left. Page timers run 10x faster here.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(async () => {
        const realTimeout = window.setTimeout;
        const wait = ms => new Promise(r => realTimeout(r, ms));
        window.setTimeout = (fn, ms = 0, ...a) => realTimeout(fn, ms / 10, ...a);
        const toast = document.getElementById('undoToast'), countdown = document.getElementById('undoCountdown');
        const showing = () => toast.classList.contains('show') && !toast.hidden;
        const removeAndWait = async id => {
          Today.use('connections').renderManual();
          Today.use('task-actions').deleteManual(id);
          for (let t = 0; t < 3000 && !showing(); t += 20) await wait(20);
          return showing();
        };
        // No hover: gone after the 5 s countdown (500 ms here).
        const shownAfterDelete = await removeAndWait('task_1');
        await wait(700);
        const goneAfterCountdown = !showing();
        // Hover: stays past the countdown while hovered, then resumes on leave.
        const shownAgain = await removeAndWait('task_2');
        toast.dispatchEvent(new MouseEvent('mouseenter'));
        const countdownPaused = countdown.style.animationPlayState === 'paused';
        await wait(800);
        const stillShownWhileHovered = showing();
        toast.dispatchEvent(new MouseEvent('mouseleave'));
        const resumed = countdown.style.animationPlayState === 'running';
        await wait(700);
        const goneAfterLeave = !showing();
        window.setTimeout = realTimeout;
        return { shownAfterDelete, goneAfterCountdown, shownAgain, countdownPaused, stillShownWhileHovered, resumed, goneAfterLeave };
      });
      await expectAll('undo toast countdown pauses on hover', { ...result, noErrors: errors.length === 0 });
      ok('undo toast: hides after its 5 s countdown; hover pauses it and the countdown bar; leaving resumes it');
      await page.close();
    }

    // 10. updateStats reflects correct counts in the DOM and refreshes the favicon.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        toggleDone('task_1'); // 1 done of 2
        updateStats();
        const statTotal = document.getElementById('statTotal');
        const statDone  = document.getElementById('statDone');
        return {
          totalShows2: !!(statTotal && statTotal.textContent === '2'),
          doneShows1:  !!(statDone  && statDone.textContent  === '1'),
          faviconData: document.getElementById('favicon')?.href.startsWith('data:image/png') === true,
        };
      });
      await expectAll('updateStats DOM', { ...result, noErrors: errors.length === 0 });
      ok('updateStats: statTotal=2, statDone=1, favicon refreshed after one check');
      await page.close();
    }

    // 10b. PAST counts only today's work: a task done today and moved to PAST by evening triage
    //      still counts; tasks finished on earlier days whose ids a not-yet-rolled-over device
    //      synced back into doneIds do not.
    {
      const { page, errors } = await openPage();
      const result = await page.evaluate(() => {
        const now = new Date().toISOString(), day = 86400000;
        toggleDone('task_1');
        const triaged = manualTasks.find(t => t.id === 'task_1');
        manualTasks = manualTasks.filter(t => t.id !== 'task_1');
        pastTasks = [{ ...triaged, zone: 'past', status: 'done', zoneChangedAt: now },
          ...Array.from({ length: 20 }, (_, i) => ({ id: 'manual_old_' + i, text: 'Earlier ' + i, zone: 'past', status: 'done',
            zoneChangedAt: new Date(Date.now() - ((i % 6) + 1) * day).toISOString() }))];
        pastTasks.slice(1).forEach(t => doneIds.add(t.id));
        updateStats();
        return { text: document.getElementById('statDone').textContent + ' of ' + document.getElementById('statTotal').textContent };
      });
      await expectAll('PAST counts only today', { todayOnly: result.text === '1 of 2', noErrors: errors.length === 0 });
      ok('updateStats: a task triaged to PAST today counts; earlier days\' done tasks synced back do not');
      await page.close();
    }

    // 10c. One meaning of "done today": the top bar's done number always equals the tick-log
    //      count About and the weekly graph use (_doneTodayCount), through checking, unchecking,
    //      evening triage to PAST and a sync from a device that has not rolled over (BUG-171).
    {
      const { page, errors } = await openPage();
      const result10c = await page.evaluate(() => {
        const read = label => { updateStats(); return { label, top: Number(document.getElementById('statDone').textContent), log: _doneTodayCount() }; };
        const out = [];
        toggleDone('task_1'); toggleDone('task_2'); out.push(read('two checked'));
        toggleDone('task_2'); out.push(read('one unchecked'));
        toggleDone('task_2');
        const t = manualTasks.find(x => x.id === 'task_1');
        manualTasks = manualTasks.filter(x => x.id !== 'task_1');
        pastTasks.unshift({ ...t, zone: 'past', status: 'done', zoneChangedAt: new Date().toISOString() });
        out.push(read('triaged to PAST'));
        const day = 86400000, old = Array.from({ length: 5 }, (_, i) => ({ id: 'manual_old_' + i, text: 'Earlier ' + i, zone: 'past', status: 'done', zoneChangedAt: new Date(Date.now() - (i + 1) * day).toISOString() }));
        mergeRemoteData({ manual_tasks: manualTasks, done_ids: [...doneIds, ...old.map(x => x.id)], deleted_ids: [], unchecked_ids: [], checked_ids: [], soon_tasks: [], past_tasks: [...pastTasks, ...old], habits: [] });
        out.push(read('stale-device sync'));
        toggleDone('task_2'); toggleDone('task_2'); // ensure today's check is the winning op
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'D', shiftKey: true, bubbles: true }));
        out.push(read('Shift+D tidy'));
        const tidy = { inPast: pastTasks.some(t => t.id === 'task_2' && t.status === 'done'), offList: !manualTasks.some(t => t.id === 'task_2'),
          notDeleted: !_getDeletedIds().some(d => d.id === 'task_2') };
        return { out, tidy };
      });
      const { out: steps, tidy } = result10c;
      const disagree = steps.filter(s => s.top !== s.log);
      await expectAll('top bar and tick log agree', { agree: disagree.length === 0, nonZero: steps[0].top === 2, noErrors: errors.length === 0 });
      await expectAll('Shift+D moves finished tasks to Past', tidy);
      if (disagree.length) console.error(JSON.stringify(disagree));
      ok('updateStats: top bar done matches the tick-log count through check, uncheck, triage, a stale-device sync and Shift+D; Shift+D moves to Past, never deletes');
      await page.close();
    }

    // 11. Static wiring: action controls and favicon are module-owned; public exports unchanged.
    {
      const indexSrc      = await readFile(join(ROOT, 'index.html'), 'utf8');
      const swSrc         = await readFile(join(ROOT, 'sw.js'), 'utf8');
      const taskActionsSrc = await readFile(join(ROOT, 'assets/task-actions.js'), 'utf8');
      const requiredExports = [
        'addManual', 'toggleDone', 'toggleClearBtn', 'clearTaskInput',
        'updateStats',
        'updateManualEmptyState', '_archiveHabitUndo', '_applyDoneStyles',
      ];
      const startupIdx     = indexSrc.indexOf('window._startTaskActions();');
      const startAssistIdx = indexSrc.indexOf('window._startAssistant();');
      await expectAll('task-actions module wiring', {
        moduleLoad:         indexSrc.includes('<script src="/assets/task-actions.js"></script>'),
        startupCall:        startupIdx !== -1,
        beforeAssistant:    startupIdx !== -1 && startAssistIdx !== -1 && startupIdx < startAssistIdx,
        addManualRemoved:   !indexSrc.includes('function addManual()'),
        toggleDoneRemoved:  !indexSrc.includes('function toggleDone('),
        deleteManualRemoved:!indexSrc.includes('function deleteManual('),
        delegationRemoved:  !indexSrc.includes("e.target.closest('.task-copy')"),
        faviconRemoved:     !indexSrc.includes('function drawFavicon('),
        moduleInit:         taskActionsSrc.includes('window._startTaskActions = '),
        delegationOwned:    taskActionsSrc.includes("e.target.closest('.task-copy')") &&
                            taskActionsSrc.includes("e.target.closest('.task-check')") &&
                            taskActionsSrc.includes("e.target.closest('.task-delete')"),
        faviconOwned:       taskActionsSrc.includes('function drawFavicon('),
        allExports:         requiredExports.every(n => taskActionsSrc.includes(`window.${n} = ${n};`)),
        api:                taskActionsSrc.includes("Today.define('task-actions'"),
        precached:          swSrc.includes("'/assets/task-actions.js'"),
      });
      ok('task-actions module: row controls + favicon private, 13 exports unchanged, precached');
    }

    console.log('\nTask-actions tests passed (post-extraction, 12 tests).');
  }
  // A finger leaves :hover behind on the box it tapped. No checkbox may show it once unchecked.
  {
    const { page, errors } = await openPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    // Turning touch on reloads the page: wait for the app again before using it.
    await page.waitForFunction(() => {
      try { return ['connections', 'task-actions', 'sidebar', 'habits'].every(name => Today.use(name)) && document.querySelectorAll('.task').length >= 2; }
      catch { return false; }
    }, { timeout: 15000 });
    await page.evaluate(() => {
      manualTasks = [{ id: 'manual_touch', text: 'Fix the garden gate' }]; doneIds.clear(); Today.use('connections').renderManual();
      habitsList = [{ id: 'habit_touch', name: 'Read ten pages', createdAt: '2026-01-01' }]; habitCompletions = {};
      document.getElementById('habitsBtn').click();
    });
    await page.waitForSelector('#habitList .habit-check', { visible: true });
    const look = selector => page.$eval(selector, el => { const css = getComputedStyle(el); return [css.borderColor, css.backgroundColor, css.boxShadow, css.outlineStyle].join(' '); });
    for (const selector of ['#habitList .habit-check', '#manualList .task-check']) {
      const before = await look(selector);
      await page.tap(selector); await new Promise(resolve => setTimeout(resolve, 700));
      const checked = await look(selector);
      await page.tap(selector); await new Promise(resolve => setTimeout(resolve, 700));
      const after = { held: await page.$eval(selector, el => el.matches(':hover')), look: await look(selector) };
      if (!after.held || checked === before || after.look !== before) await fail(selector + ' stays lit after a finger unchecks it', { before, checked, after });
    }
    // The same for the three buttons at the top, once the panel they open is closed again.
    await page.evaluate(() => Today.use('sidebar').close());
    await new Promise(resolve => setTimeout(resolve, 700));
    const color = selector => page.$eval(selector, el => { const css = getComputedStyle(el); return [css.color, css.borderColor].join(' '); });
    for (const selector of ['#habitsBtn', '#trelloBtn', '#infoBtn']) {
      const before = await color(selector);
      await page.tap(selector); await new Promise(resolve => setTimeout(resolve, 700));
      await page.evaluate(() => Today.use('sidebar').close()); await new Promise(resolve => setTimeout(resolve, 700));
      const after = { held: await page.$eval(selector, el => el.matches(':hover')), look: await color(selector) };
      if (!after.held || after.look !== before) await fail(selector + ' stays lit after a finger taps it', { before, after });
    }
    if (errors.length) await fail('touch checkbox errors', errors);
    ok('a finger leaves the task and habit boxes and the top buttons as they were');
    await page.close();
  }

} finally {
  if (browser) await browser.close();
  server.close();
}
