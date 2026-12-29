// TODAY — post-triage reflections regression test
//
// Covers consent lifecycle, timer delegation, response validation,
// memory panel & deletion, Dropbox sync invariants, relationship thresholds,
// AI reflection privacy, and static wiring.
//
// Run from repo root:
//   node scripts/reflections-test.mjs

import { createServer } from 'node:http';
import { chromePath, launchBrowser } from './test-browser.mjs';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = await chromePath();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.woff2': 'font/woff2', '.css': 'text/css' };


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
const ok = msg => console.log('  ✓ ' + msg);
const fail = async (label, detail) => {
  console.error('✗ FAIL — ' + label);
  if (detail !== undefined) console.error(JSON.stringify(detail, null, 2));
  if (browser) await browser.close();
  server.close();
  process.exit(1);
};
const expectAll = async (label, result) => {
  const bad = Object.entries(result).filter(([, v]) => !v);
  if (bad.length) await fail(label, result);
};

const TODAY = new Date().getFullYear() + '-' +
  String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
  String(new Date().getDate()).padStart(2, '0');
const _yesterday = new Date(); _yesterday.setDate(_yesterday.getDate() - 1);
const YESTERDAY = _yesterday.getFullYear() + '-' +
  String(_yesterday.getMonth() + 1).padStart(2, '0') + '-' +
  String(_yesterday.getDate()).padStart(2, '0');

browser = await launchBrowser({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-first-run', '--disable-extensions'],
});

async function openPage(extraSeed) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.evaluateOnNewDocument(({ extra }) => {
    // Test fetch stubs see only reflection requests. Startup AI (the morning reading) can land after a stub is
    // installed on a slow runner and would otherwise overwrite the captured request or count as a reflection call.
    const realFetch = window.fetch.bind(window);
    let stub = null;
    const isReflection = options => { try { return JSON.parse(options.body).systemPrompt.includes('evening reflections'); } catch { return false; } };
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      get: () => (url, options) => (stub && isReflection(options) ? stub(url, options) : realFetch(url, options)),
      set: fn => { stub = fn; },
    });
    localStorage.clear();
    localStorage.setItem('splash_shown_at', String(Date.now()));
    localStorage.setItem('today_manual', JSON.stringify([{ id: 'task_1', text: 'Test task' }]));
    localStorage.setItem('today_done', JSON.stringify([]));
    if (extra) Object.entries(extra).forEach(([k, v]) => localStorage.setItem(k, v));
  }, { extra: extraSeed || null });
  await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForFunction(
    () => typeof window._startReflections === 'function' &&
          typeof Today?.use('reflections')._reflectionShowAfterTriage === 'function' &&
          !!document.getElementById('triageReflection'),
    { timeout: 15000 }
  );
  // Await observable completion rather than assuming lazy loads/digests fit 50ms.
  await page.evaluate(() => {
    window.__waitForReflection = async predicate => {
      const deadline = performance.now() + 3000;
      while (!predicate()) {
        if (performance.now() > deadline) throw new Error('Reflection result did not settle');
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    };
  });
  // Stub all side-effects
  await page.evaluate(() => {
    window.dropboxAutoSave = () => {};
    window.dropboxBackup = () => {};
    window._haptic = () => {};
    window._setLastLocalChange = () => {};
    window._triageResetAutoClose = () => {};
    window.renderManual = () => {};
    window.renderMemoryPanel = () => {};
  });
  return { page, errors };
}

try {
  // ── 1. Consent lifecycle ─────────────────────────────────────────────────

  // 1.1 No policy, cooldown permits → visible with timeoutMs
  {
    const { page, errors } = await openPage();
    const result = await page.evaluate(() => {
      const res = Today.use('reflections')._reflectionShowAfterTriage();
      return { visible: res.visible, hasTimeout: typeof res.timeoutMs === 'number' && res.timeoutMs > 0 };
    });
    await expectAll('no policy → visible with timeoutMs', { ...result, noErrors: !errors.length });
    ok('no policy → _reflectionShowAfterTriage() visible with timeoutMs');
    await page.close();
  }

  // 1.2 No policy, cooldown not elapsed → not visible
  {
    const { page } = await openPage({
      today_reflection_intro_seen_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    });
    const result = await page.evaluate(() => {
      const res = Today.use('reflections')._reflectionShowAfterTriage();
      return { notVisible: !res.visible };
    });
    await expectAll('cooldown not elapsed → not visible', result);
    ok('cooldown not elapsed (2 days ago) → not visible');
    await page.close();
  }

  // 1.3 Policy = not_for_me → not visible
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'not_for_me', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const res = Today.use('reflections')._reflectionShowAfterTriage();
      return { notVisible: !res.visible };
    });
    await expectAll('not_for_me → not visible', result);
    ok('policy=not_for_me → not visible');
    await page.close();
  }

  // 1.4 Policy = remember, no today response → visible at 6s
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const res = Today.use('reflections')._reflectionShowAfterTriage();
      return { visible: res.visible, time6s: res.timeoutMs === 6000 };
    });
    await expectAll('policy=remember, no response → visible 6s', result);
    ok('policy=remember, no today response → visible with 6s timeout');
    await page.close();
  }

  // 1.5 Policy = remember, today response exists → not visible
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_reflections: JSON.stringify([{ date: TODAY, feeling: 'calm', updatedAt: new Date().toISOString() }]),
    });
    const result = await page.evaluate(() => {
      const res = Today.use('reflections')._reflectionShowAfterTriage();
      return { notVisible: !res.visible };
    });
    await expectAll('policy=remember, today exists → not visible', result);
    ok('policy=remember, today response exists → not visible');
    await page.close();
  }

  // 1.6 reflectionRemember saves policy and shows question
  {
    const { page } = await openPage();
    // The prompt shows inside the evening review sheet, whose styles live in triage.css.
    await page.evaluate(() => Today.use('styles').load('triage'));
    const result = await page.evaluate(() => {
      Today.use('reflections').reflectionRemember();
      const policy = JSON.parse(localStorage.getItem('today_reflection_policy') || 'null');
      const el = document.getElementById('triageReflection');
      const words = [...(el ? el.querySelectorAll('.reflection-feeling-btn') : [])].map(b => b.dataset.feeling);
      const column = start => words.filter((_, i) => i % 2 === start).join(',');
      // A past evening marked with the retired 'off' must survive a reload and a sync merge.
      localStorage.setItem('today_reflections', JSON.stringify([{ date: _localISO(), feeling: 'off', updatedAt: new Date().toISOString() }]));
      Today.use('reflections')._reflectionMergeRemote({ reflections: [] });
      const kept = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      return {
        policyRemember: policy?.choice === 'remember',
        tenWords: words.length === 10,
        lighterColumn: column(0) === 'joyful,alive,content,calm,present',
        heavierColumn: column(1) === 'scattered,tense,frustrated,drained,sad',
        offNotOffered: !words.includes('off'),
        twoColumnGrid: getComputedStyle(el.querySelector('.reflection-feelings')).gridTemplateColumns.split(' ').length === 2,
        pastOffKept: kept.length === 1 && kept[0].feeling === 'off',
      };
    });
    await expectAll('reflectionRemember saves policy + shows question', result);
    ok('reflectionRemember: ten feelings in two columns (lighter · heavier, lightest on top); past "off" kept');
    await page.close();
  }

  // 1.7 reflectionDecline saves not_for_me
  {
    const { page } = await openPage();
    const result = await page.evaluate(() => {
      Today.use('reflections').reflectionDecline();
      const policy = JSON.parse(localStorage.getItem('today_reflection_policy') || 'null');
      return { policyDeclined: policy?.choice === 'not_for_me' };
    });
    await expectAll('reflectionDecline saves not_for_me', result);
    ok('reflectionDecline: policy=not_for_me');
    await page.close();
  }

  // ── 2. Response validation ───────────────────────────────────────────────

  // 2.1 reflectionSelect stores entry for today
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const today = TODAY;
    const result = await page.evaluate(date => {
      Today.use('reflections').reflectionSelect('present');
      const list = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      const entry = list.find(r => r.date === date);
      return {
        entryExists: !!entry,
        feelingCorrect: entry?.feeling === 'present',
        hasUpdatedAt: typeof entry?.updatedAt === 'string',
      };
    }, today);
    await expectAll('reflectionSelect stores entry', result);
    ok('reflectionSelect("present"): entry saved with correct date and feeling');
    await page.close();
  }

  // 2.2 Selected feeling becomes the confirmation with a whole-word transition
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(async () => {
      const api = Today.use('reflections');
      api._reflectionMountInTriage({ visible: true });
      api.reflectionSelect('calm');
      const selectedFirst = document.querySelector('.reflection-feeling-btn.selected')?.dataset.feeling === 'calm';
      const storedImmediately = JSON.parse(localStorage.getItem('today_reflections') || '[]')
        .some(entry => entry.feeling === 'calm');

      const waitFor = (predicate, timeout) => new Promise((resolve, reject) => {
        const started = performance.now();
        const check = () => {
          if (predicate()) return resolve();
          if (performance.now() - started >= timeout) return reject(new Error('reflection animation state timed out'));
          requestAnimationFrame(check);
        };
        check();
      });
      await waitFor(
        () => document.querySelector('.reflection-choice-flight'),
        _motionDuration('--dur-base') + 500,
      );
      const flight = document.querySelector('.reflection-choice-flight');
      const timing = flight?.getAnimations()[0]?.effect?.getTiming?.();
      const inFlight = {
        wholeWordFlight: flight?.textContent === 'calm',
        confirmationMounted: !!document.querySelector('.reflection-confirmed-word'),
        usesBaseToken: timing?.duration === _motionDuration('--dur-base'),
        usesOutToken: timing?.easing === _motionEasing('--ease-out'),
      };

      await waitFor(
        () => !document.querySelector('.reflection-choice-flight'),
        _motionDuration('--dur-base') + 500,
      );
      return {
        selectedFirst,
        storedImmediately,
        ...inFlight,
        flightRemoved: !document.querySelector('.reflection-choice-flight'),
        confirmationVisible: getComputedStyle(document.querySelector('.reflection-confirmed-word')).opacity === '1',
      };
    });
    await expectAll('feeling choice becomes confirmation', { ...result, noErrors: !errors.length });
    ok('feeling choice: selected whole word settles into confirmation on existing motion tokens');
    await page.close();
  }

  // 2.3 Reduced motion swaps directly to the confirmation
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const api = Today.use('reflections');
      api._reflectionMountInTriage({ visible: true });
      const original = window.matchMedia;
      window.matchMedia = query => query === '(prefers-reduced-motion: reduce)'
        ? { matches: true, media: query }
        : original.call(window, query);
      api.reflectionSelect('alive');
      return {
        confirmationImmediate: document.querySelector('.reflection-confirmed-word')?.textContent === 'alive',
        noFlight: !document.querySelector('.reflection-choice-flight'),
      };
    });
    await expectAll('feeling choice reduced motion', { ...result, noErrors: !errors.length });
    ok('feeling choice: reduced motion swaps directly to confirmation');
    await page.close();
  }

  // 2.4 Second reflectionSelect same day replaces entry
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const today = TODAY;
    const result = await page.evaluate(date => {
      Today.use('reflections').reflectionSelect('calm');
      Today.use('reflections').reflectionSelect('alive');
      const list = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      const todayEntries = list.filter(r => r.date === date);
      return {
        onlyOne: todayEntries.length === 1,
        isAlive: todayEntries[0]?.feeling === 'alive',
      };
    }, today);
    await expectAll('second select replaces entry', result);
    ok('reflectionSelect x2 same day: only one entry, latest wins');
    await page.close();
  }

  // 2.5 Invalid feeling ignored
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const before = localStorage.getItem('today_reflections');
      Today.use('reflections').reflectionSelect('anxious'); // not in allowed list
      const after = localStorage.getItem('today_reflections');
      return { noWrite: before === after };
    });
    await expectAll('invalid feeling silently ignored', result);
    ok('reflectionSelect("anxious"): silently ignored, no write');
    await page.close();
  }

  // 2.6 Pruning to a year
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      // Build 366 reflections spanning 366 days
      const list = [];
      for (let i = 365; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const iso = d.getFullYear() + '-' +
          String(d.getMonth() + 1).padStart(2, '0') + '-' +
          String(d.getDate()).padStart(2, '0');
        list.push({ date: iso, feeling: 'calm', updatedAt: new Date(Date.now() - i * 86400000).toISOString() });
      }
      localStorage.setItem('today_reflections', JSON.stringify(list));
      // Trigger a selection to force a prune via save path
      Today.use('reflections').reflectionSelect('tense');
      const saved = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      return { oneYear: saved.length === 365 };
    });
    await expectAll('pruning to a year', result);
    ok('366-entry list pruned to 365 entries after select');
    await page.close();
  }

  // ── 3. Memory panel & deletion ───────────────────────────────────────────

  // 3.1 _reflectionRenderMemory appends a block
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const container = document.createElement('div');
      Today.use('reflections')._reflectionRenderMemory(container);
      return {
        hiddenWithoutEvidence: !container.querySelector('.reflection-memory-block'),
      };
    });
    await expectAll('_reflectionRenderMemory hides unqualified opted-in block', result);
    ok('_reflectionRenderMemory: opted-in record hidden without qualifying evidence');
    await page.close();
  }

  // 3.2 removed: the Forget flow itself was removed in v2.77.12 ("reflections panel
  // auto-reflects on open, removes Forget flow"). `reflectionForgetConfirm` no longer
  // exists, and this test had been failing since — a stale test for a deleted feature.
  // The decline path that still exists is covered above by the reflectionDecline case.

  // 3.3 reflectionRememberAgain restores policy
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'not_for_me', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      Today.use('reflections').reflectionRememberAgain();
      const policy = JSON.parse(localStorage.getItem('today_reflection_policy') || 'null');
      return { policyRemember: policy?.choice === 'remember' };
    });
    await expectAll('reflectionRememberAgain restores policy', result);
    ok('reflectionRememberAgain: policy=remember');
    await page.close();
  }

  // ── 4. Dropbox sync invariants ───────────────────────────────────────────

  // 4.1 Policy LWW — remote newer → adopted
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: '2026-08-10T12:00:00.000Z' }),
    });
    const result = await page.evaluate(() => {
      const remoteData = {
        reflection_policy: { choice: 'not_for_me', updatedAt: '2026-08-11T12:00:00.000Z' },
      };
      const changed = Today.use('reflections')._reflectionMergeRemote(remoteData);
      const policy = JSON.parse(localStorage.getItem('today_reflection_policy') || 'null');
      return { changed: changed, policyUpdated: policy?.choice === 'not_for_me' };
    });
    await expectAll('policy LWW — remote newer adopted', result);
    ok('_reflectionMergeRemote: remote policy (newer updatedAt) wins');
    await page.close();
  }

  // 4.2 Policy LWW — local newer → kept
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: '2026-08-12T12:00:00.000Z' }),
    });
    const result = await page.evaluate(() => {
      const remoteData = {
        reflection_policy: { choice: 'not_for_me', updatedAt: '2026-08-10T12:00:00.000Z' },
      };
      Today.use('reflections')._reflectionMergeRemote(remoteData);
      const policy = JSON.parse(localStorage.getItem('today_reflection_policy') || 'null');
      return { localKept: policy?.choice === 'remember' };
    });
    await expectAll('policy LWW — local newer kept', result);
    ok('_reflectionMergeRemote: local policy (newer updatedAt) kept');
    await page.close();
  }

  // 4.3 Response union — remote entry for new date merged in
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_reflections: JSON.stringify([{ date: YESTERDAY, feeling: 'calm', updatedAt: '2026-08-15T22:00:00.000Z' }]),
    });
    const result = await page.evaluate(() => {
      const remoteData = {
        reflections: [{ date: _localISO(), feeling: 'alive', updatedAt: '2026-08-16T22:00:00.000Z' }],
      };
      const changed = Today.use('reflections')._reflectionMergeRemote(remoteData);
      const list = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      return {
        changed: changed,
        hasBoth: list.length >= 2,
        remoteEntryPresent: list.some(r => r.feeling === 'alive'),
      };
    });
    await expectAll('response union — remote entry merged', result);
    ok('_reflectionMergeRemote: remote-only date merged into local list');
    await page.close();
  }

  // 4.4 Clear watermark — entries ≤ watermark discarded
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: '2026-08-10T12:00:00.000Z' }),
      today_reflections: JSON.stringify([
        { date: YESTERDAY, feeling: 'tense', updatedAt: '2026-08-14T22:00:00.000Z' },
        { date: TODAY,     feeling: 'calm',  updatedAt: '2026-08-15T22:00:00.000Z' },
      ]),
    });
    const result = await page.evaluate(() => {
      const remoteData = { reflections_cleared_at: '2026-08-14T23:00:00.000Z' };
      Today.use('reflections')._reflectionMergeRemote(remoteData);
      const list = JSON.parse(localStorage.getItem('today_reflections') || '[]');
      return {
        oldEntryDiscarded: !list.some(r => r.feeling === 'tense'),
        newEntryKept: list.some(r => r.feeling === 'calm'),
      };
    });
    await expectAll('watermark discards old entries', result);
    ok('_reflectionMergeRemote: entries ≤ watermark discarded, newer entries kept');
    await page.close();
  }

  // 4.5 Backup fields present / intro key absent
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_reflections: JSON.stringify([{ date: TODAY, feeling: 'alive', updatedAt: new Date().toISOString() }]),
      today_reflection_intro_seen_at: new Date().toISOString(),
    });
    const result = await page.evaluate(() => {
      const fields = Today.use('reflections')._reflectionBackupFields();
      return {
        hasPolicyField: 'reflection_policy' in fields,
        hasReflections: 'reflections' in fields,
        hasClearedAt: 'reflections_cleared_at' in fields,
        introAbsent: !('today_reflection_intro_seen_at' in fields),
      };
    });
    await expectAll('backup fields — intro key excluded', result);
    ok('_reflectionBackupFields: 3 fields present; today_reflection_intro_seen_at absent');
    await page.close();
  }

  // ── 5. Relationship thresholds ───────────────────────────────────────────

  // 5.1 A small reflection record stays a record, without faux insight
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
    });
    const result = await page.evaluate(() => {
      const list = Array.from({ length: 13 }, (_, i) => ({
        date: `2026-08-${String(i + 1).padStart(2, '0')}`,
        feeling: 'calm',
        updatedAt: new Date().toISOString(),
      }));
      localStorage.setItem('today_reflections', JSON.stringify(list));
      const container = document.createElement('div');
      Today.use('reflections')._reflectionRenderMemory(container);
      const text = container.textContent;
      return { hidden: !text && !container.querySelector('#reflectionMemoryBlock') };
    });
    await expectAll('unqualified reflection record → hidden', result);
    ok('unqualified reflection record → hidden');
    await page.close();
  }

  // 5.2 A dominant feeling alone is still a frequency table, so stay silent
  {
    const { page } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      // 14 reflections: 8 'calm' (57%), 6 others
      const list = Array.from({ length: 14 }, (_, i) => ({
        date: `2026-08-${String(i + 1).padStart(2, '0')}`,
        feeling: i < 8 ? 'calm' : ['drained', 'tense', 'present', 'alive', 'drained', 'tense'][i - 8],
        updatedAt: new Date().toISOString(),
      }));
      localStorage.setItem('today_reflections', JSON.stringify(list));
      let fetches = 0;
      window.fetch = async () => { fetches++; return { ok: true, json: async () => ({ message: 'unused' }) }; };
      const container = document.createElement('div');
      Today.use('reflections')._reflectionRenderMemory(container);
      await new Promise(resolve => setTimeout(resolve, 20));
      return {
        hidden: !container.querySelector('#reflectionMemoryBlock'),
        noFrequencyInference: !container.textContent.includes('On evenings you reflected'),
        noAIRequest: fetches === 0,
      };
    });
    await expectAll('dominant feeling without commitment contrast → silence', result);
    ok('dominant feeling alone → hidden, no frequency-table inference');
    await page.close();
  }

  // 5.3 Configured AI + a code-qualified commitment relationship → one line
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - i);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const chosenFeelings = ['joyful', 'present', 'off', 'calm', 'alive', 'tense', 'present', 'off'];
        return {
          date,
          feeling: i < 8 ? 'drained' : chosenFeelings[i - 8],
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'outcome_' + i,
        date: r.date,
        outcome: 'done',
        obligation: i < 8,
        focusSessions: 0,
      }));

      let request = null;
      window.fetch = async (_url, options) => {
        request = JSON.parse(options.body);
        return {
          ok: true,
          json: async () => ({
            message: 'On evenings you reflected, drained appeared more often after finishing a “have to” than after finishing something you chose.',
          }),
        };
      };

      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      const started = container.textContent.includes('reflecting…');

      await window.__waitForReflection(() => document.querySelector('.reflection-reading'));
      const text = document.getElementById('reflectionMemoryBlock')?.textContent || '';
      return {
        started,
        resultShown: text.includes('drained appeared more often'),
        requestSent: request?.provider === 'claude' && request?.apiKey === 'test-key',
        aggregateOnly: request?.messages?.[0]?.content?.includes('"reflected_evenings_count":16') &&
          request.messages[0].content.includes('"kind":"feeling-vs-obligation"') &&
          !request.messages[0].content.includes('outcome_') &&
          !request.messages[0].content.includes(list[0].date) &&
          !request.messages[0].content.includes('feeling_counts'),
        insightPrompt: request?.systemPrompt?.includes('exactly one complete sentence of at most 40 words') &&
          request.systemPrompt.includes('Phrase only that relationship') &&
          request.systemPrompt.includes('Copy more_context and less_context verbatim') &&
          request.systemPrompt.includes('Reply only as valid JSON'),
      };
    });
    await expectAll('configured AI + 16 reflections → reflection shown', {
      ...result,
      noErrors: !errors.length,
    });
    ok('qualified commitment relationship → selected aggregate is phrased, raw records stay local');
    await page.close();
  }

  // 5.4 Letting go vs finishing is the second commitment-shaped candidate
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, n) => {
        const i = n >> 1, d = new Date(); d.setDate(d.getDate() - n);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return {
          date,
          feeling: i < 4 ? 'calm' : ['present', 'off', 'alive', 'tense'][i - 4],
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'release_' + i,
        date: r.date,
        outcome: i < 8 ? 'letgo' : 'done',
        obligation: false,
        focusSessions: 0,
      }));
      let request = null;
      window.fetch = async (_url, options) => {
        request = JSON.parse(options.body);
        return {
          ok: true,
          json: async () => ({
            message: 'On evenings you reflected, calm appeared more often when you let a task go than when you finished tasks without letting one go.',
          }),
        };
      };

      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      await window.__waitForReflection(() => document.querySelector('.reflection-reading'));
      const text = document.getElementById('reflectionMemoryBlock')?.textContent || '';
      return {
        releaseSelected: request?.messages?.[0]?.content?.includes('"kind":"feeling-vs-release"'),
        resultShown: text.includes('calm appeared more often when you let a task go'),
      };
    });
    await expectAll('letting go vs finishing → relationship shown', { ...result, noErrors: !errors.length });
    ok('letting go vs finishing → second commitment relationship is selected and phrased');
    await page.close();
  }

  // 5.4b Focus sessions vs no-focus evenings is a third commitment axis
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, n) => {
        const i = n >> 1, d = new Date(); d.setDate(d.getDate() - n);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return {
          date,
          feeling: i < 4 ? 'alive' : ['tense', 'present', 'calm', 'drained'][i - 4],
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'focus_' + i,
        date: r.date,
        outcome: 'done',
        obligation: false,
        focusSessions: i < 8 ? 2 : 0,
        backfilled: false,
      }));
      let request = null;
      window.fetch = async (_url, options) => {
        request = JSON.parse(options.body);
        return {
          ok: true,
          json: async () => ({
            message: 'On evenings you reflected, alive appeared more often after handling a task with recorded focus than after handling tasks without recorded focus.',
          }),
        };
      };
      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      await window.__waitForReflection(() => document.querySelector('.reflection-reading'));
      const text = document.getElementById('reflectionMemoryBlock')?.textContent || '';
      return {
        focusSelected: request?.messages?.[0]?.content?.includes('"kind":"feeling-vs-focus"'),
        resultShown: text.includes('alive appeared more often after handling a task with recorded focus'),
      };
    });
    await expectAll('focus sessions vs no-focus → relationship shown', { ...result, noErrors: !errors.length });
    ok('focus vs no-focus → third commitment relationship is selected and phrased');
    await page.close();
  }

  // 5.4b-backfill Backfilled rows are excluded from focus partitions
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, n) => {
        const i = n >> 1, d = new Date(); d.setDate(d.getDate() - n);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return { date, feeling: i < 4 ? 'alive' : 'tense', updatedAt: new Date().toISOString() };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      // All rows backfilled — focusSessions: 0 is unknown, so no focus candidate
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'bf_' + i,
        date: r.date,
        outcome: 'done',
        obligation: false,
        focusSessions: 0,
        backfilled: true,
      }));
      let request = null;
      window.fetch = async (_url, options) => { request = JSON.parse(options.body); return { ok: true, json: async () => ({ message: '' }) }; };
      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      await new Promise(resolve => setTimeout(resolve, 50));
      return {
        focusNotSelected: !request?.messages?.[0]?.content?.includes('"kind":"feeling-vs-focus"'),
      };
    });
    await expectAll('backfilled rows excluded from focus partition', { ...result, noErrors: !errors.length });
    ok('backfilled focusSessions: 0 → focus axis is silent');
    await page.close();
  }

  // 5.4c Reviving a task vs finishing-only is a fourth commitment axis
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, n) => {
        const i = n >> 1, d = new Date(); d.setDate(d.getDate() - n);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return {
          date,
          feeling: i < 4 ? 'present' : ['tense', 'drained', 'alive', 'calm'][i - 4],
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'revive_' + i,
        date: r.date,
        outcome: i < 8 ? 'revive' : 'done',
        obligation: null,
        focusSessions: 0,
        backfilled: true,
      }));
      let request = null;
      window.fetch = async (_url, options) => {
        request = JSON.parse(options.body);
        return {
          ok: true,
          json: async () => ({
            message: 'On evenings you reflected, present appeared more often when you brought a task back from Past than when you finished tasks without bringing one back.',
          }),
        };
      };
      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      await window.__waitForReflection(() => document.querySelector('.reflection-reading'));
      const text = document.getElementById('reflectionMemoryBlock')?.textContent || '';
      return {
        reviveSelected: request?.messages?.[0]?.content?.includes('"kind":"feeling-vs-revive"'),
        resultShown: text.includes('present appeared more often when you brought a task back from Past'),
      };
    });
    await expectAll('reviving vs finishing-only → relationship shown', { ...result, noErrors: !errors.length });
    ok('revive vs finish-only → fourth commitment relationship is selected and phrased');
    await page.close();
  }

  // 5.5 A truncated response is withheld instead of shown mid-sentence
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude',
      today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const list = Array.from({ length: 16 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - i);
        const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return {
          date,
          feeling: i < 8 ? 'drained' : ['joyful', 'present', 'off', 'calm', 'alive', 'tense', 'present', 'off'][i - 8],
          updatedAt: new Date().toISOString(),
        };
      });
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = list.map((r, i) => ({
        id: 'outcome_' + i,
        date: r.date,
        outcome: 'done',
        obligation: i < 8,
        focusSessions: 0,
      }));
      window.fetch = async () => ({
        ok: true,
        json: async () => ({ message: 'Looking at evenings you reflected, drained and present appear most often, followed by calm and' }),
      });

      const container = document.createElement('div');
      document.body.appendChild(container);
      Today.use('reflections')._reflectionRenderMemory(container);
      await window.__waitForReflection(() => !document.getElementById('reflectionMemoryBlock'));
      const text = document.getElementById('reflectionMemoryBlock')?.textContent || '';
      return {
        partialHidden: !text.includes('followed by calm and'),
        pendingCleared: !text.includes('reflecting…'),
        blockHidden: !document.getElementById('reflectionMemoryBlock'),
      };
    });
    await expectAll('truncated reflection → withheld', { ...result, noErrors: !errors.length });
    ok('truncated reflection → incomplete sentence withheld, block hidden');
    await page.close();
  }

  // Freshness is a source-data contract, including overlapping requests and deletion.
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() }),
      today_ai_provider: 'claude', today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const api = Today.use('reflections');
      const digest = crypto.subtle.digest.bind(crypto.subtle);
      let delayDigest = true;
      crypto.subtle.digest = async (...args) => {
        if (delayDigest) { delayDigest = false; await new Promise(resolve => setTimeout(resolve, 80)); }
        return digest(...args);
      };
      const sleep = () => new Promise(resolve => setTimeout(resolve, 30));
      const requests = [];
      const waitFor = async predicate => {
        const deadline = performance.now() + 5000;
        while (!predicate()) {
          if (performance.now() > deadline) throw new Error('Reflection fixture did not reach the expected state');
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      };
      const readingReady = () => !!document.querySelector('.reflection-reading');
      const nextRequest = async action => {
        const count = requests.length; action();
        await waitFor(() => requests.length > count);
        return requests.at(-1);
      };
      let held = false;
      const line = relationship => `On evenings you reflected, ${relationship.feeling} appeared more often ${relationship.more_context} than ${relationship.less_context}.`;
      window.fetch = async (_url, options) => {
        const body = JSON.parse(options.body);
        const relationship = JSON.parse(body.messages[0].content).relationship;
        let release;
        const response = held ? new Promise(resolve => { release = resolve; }) : Promise.resolve();
        requests.push({ body, relationship, release });
        await response;
        return { ok: true, json: async () => ({ message: line(relationship) }) };
      };
      const now = new Date();
      const iso = date => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
      const fixture = (firstAge = 0) => Array.from({ length: 10 }, (_, i) => {
        const d = new Date(now); d.setDate(d.getDate() - (i < 4 ? firstAge + i : i));
        return { date: iso(d), feeling: i < 4 ? 'calm' : ['alive', 'present', 'tense', 'drained', 'sad', 'joyful'][i - 4], updatedAt: now.toISOString() };
      });
      let list = fixture();
      const outcomes = kind => list.map((r, i) => ({ id: 'fresh_' + i, date: r.date, outcome: i < 4 ? kind : 'done', obligation: null, focusSessions: 0 }));
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = outcomes('revive');
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      await waitFor(readingReady);
      const text = () => document.getElementById('reflectionMemoryBlock')?.textContent || '';
      const initial = text().includes('brought a task back from Past') &&
        !/evenings —|sensitive record/.test(text());
      const calls = requests.length;
      Today.use('memory').render(); api._reflectionMergeRemote({});
      // Unrelated outcomes and storage ordering do not invalidate supporting evidence.
      appMemory.taskOutcomes.reverse();
      appMemory.taskOutcomes.push({ id: 'unrelated', date: '2000-01-01', outcome: 'done' });
      api._reflectionMergeRemote({}); await sleep();
      const stable = requests.length === calls && text().includes('brought a task back from Past');

      // This reproduced the original defect: the same records now support release.
      appMemory.taskOutcomes = outcomes('letgo');
      api._reflectionMergeRemote({});
      const oldRemovedImmediately = !text().includes('brought a task back from Past');
      await waitFor(readingReady);
      const changedOutcomes = text().includes('you let a task go') && requests.length === calls + 1;

      // A real sync merge changes the reflected feeling, rather than just the UI.
      const remote = list.slice(0, 4).map(r => ({ ...r, feeling: 'content', updatedAt: new Date(now.getTime() + 1000).toISOString() }));
      api._reflectionMergeRemote({ reflections: remote });
      await waitFor(readingReady);
      const changedReflections = text().includes('content appeared more often') && !text().includes('calm appeared');
      localStorage.setItem('today_reflections', JSON.stringify(list.slice(4)));
      api._reflectionMergeRemote({});
      const withdrawn = !document.getElementById('reflectionMemoryBlock');

      // In-flight A must neither replace B nor clear B's loading state.
      held = true;
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = outcomes('revive');
      const requestA = await nextRequest(() => api._reflectionMergeRemote({}));
      appMemory.taskOutcomes = outcomes('letgo');
      const requestB = await nextRequest(() => api._reflectionMergeRemote({}));
      requestA.release(); await sleep();
      const pendingB = text().includes('reflecting…') && !text().includes('brought a task back');
      requestB.release(); await waitFor(readingReady);
      const currentB = text().includes('you let a task go');

      // Delete while generating, opt back in, then deliver the old response.
      appMemory.taskOutcomes = outcomes('revive');
      const deletedRequest = await nextRequest(() => api._reflectionMergeRemote({}));
      api._reflectionClearFromAllMemory(); api.reflectionRememberAgain();
      deletedRequest.release(); await sleep();
      const deletedLateResponse = !document.getElementById('reflectionMemoryBlock') &&
        localStorage.getItem('today_reflections') === null;

      // Remote consent withdrawal also fences a pending response without deletion.
      localStorage.removeItem('today_reflections_cleared_at');
      localStorage.setItem('today_reflections', JSON.stringify(list));
      const consentRequest = await nextRequest(() => api._reflectionMergeRemote({}));
      api._reflectionMergeRemote({ reflection_policy: { choice: 'not_for_me', updatedAt: new Date(now.getTime() + 5000).toISOString() } });
      consentRequest.release(); await sleep();
      const consentWithdrawn = text().includes('TODAY doesn’t keep reflections.') && !text().includes('appeared more often');

      // Window rollover removes the fourth supporting evening without a storage write.
      held = false;
      localStorage.setItem('today_reflection_policy', JSON.stringify({ choice: 'remember', updatedAt: now.toISOString() }));
      list = fixture(361);
      localStorage.setItem('today_reflections', JSON.stringify(list));
      appMemory.taskOutcomes = outcomes('revive'); api._reflectionMergeRemote({});
      await waitFor(readingReady);
      const beforeRollover = text().includes('brought a task back from Past');
      const RealDate = window.Date;
      window.Date = class extends RealDate {
        constructor(...args) { super(...(args.length ? args : [now.getTime() + 86400000])); }
        static now() { return now.getTime() + 86400000; }
      };
      document.dispatchEvent(new Event('today:reflection-evidence-change'));
      const rollover = !document.getElementById('reflectionMemoryBlock');
      window.Date = RealDate; crypto.subtle.digest = digest;
      return { initial, stable, oldRemovedImmediately, changedOutcomes, changedReflections, withdrawn,
        pendingB, currentB, deletedLateResponse, consentWithdrawn, beforeRollover, rollover,
        clearWording: line(requestA.relationship).split(/\s+/).length > 24 && line(requestA.relationship).split(/\s+/).length <= 40,
        privateSources: requests.every(r => !r.body.messages[0].content.includes('fresh_') && !r.body.messages[0].content.includes(list[0].date)) };
    });
    await expectAll('evidence freshness and response fences', { ...result, noErrors: !errors.length });
    ok('feeling evidence: stable results, changed outcomes/reflections, withdrawal, rollover, consent, and overlapping/deleted response fences');
    await page.close();
  }

  // The writing policy changes presentation, preserving all four relationships and directions.
  {
    const { page, errors } = await openPage({
      today_reflection_policy:JSON.stringify({choice:'remember',updatedAt:new Date(Date.now()-86400000).toISOString() }),
      today_ai_provider:'claude',today_ai_key_claude:'fictional-writing-key',
    });
    const results=await page.evaluate(async()=>{
      const results=[],api=Today.use('reflections');
      const waitFor=async predicate=>{const end=performance.now()+3000;while(!predicate()){if(performance.now()>end)throw new Error('Writing fixture not ready');await new Promise(r=>setTimeout(r,10));}};
      let response,request;
      window.fetch=async (_url,options)=>{
        const body=JSON.parse(options.body),r=JSON.parse(body.messages[0].content).relationship;
        if(!r)return{ok:true,json:async()=>({content:'none'})};
        request={body,r};
        return{ok:true,json:async()=>({message:response==='swapped'
          ? `In your evening reflections, you marked ${r.feeling} more often ${r.less_context} than ${r.more_context}.`
          : `In your evening reflections, you marked ${r.feeling} more often ${r.more_context} than ${r.less_context}.`})};
      };
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      for(const kind of ['obligation','release','focus','revive'])for(const reverse of [false,true]){
        const list=Array.from({length:8},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return{date:_localISO(d),updatedAt:new Date().toISOString(),feeling:(i<4)!==reverse?'calm':['alive','present','tense','drained'][i%4]};});
        localStorage.setItem('today_reflections',JSON.stringify(list));
        appMemory.taskOutcomes=list.map((r,i)=>({id:'WORDING_PRIVATE_'+i,date:r.date,
          outcome:i<4?(kind==='release'?'letgo':kind==='revive'?'revive':'done'):'done',
          obligation:kind==='obligation'?i<4:null,
          backfilled:kind!=='focus',focusSessions:kind==='focus'&&i<4?1:0}));
        request=null;response='valid';api._reflectionMergeRemote({});
        await waitFor(()=>request&&document.querySelector('.reflection-reading'));
        const text=document.querySelector('.reflection-reading').textContent;
        results.push({kind,reverse,text,wordCount:text.split(/\s+/).length,
          selected:request.r.kind==='feeling-vs-'+kind,
          contexts:[request.r.more_context,request.r.less_context],
          private:!/WORDING_PRIVATE_|\d{4}-\d\d-\d\d/.test(request.body.messages[0].content)});
      }
      response='swapped';request=null;
      appMemory.taskOutcomes.push({...appMemory.taskOutcomes[0],id:'WORDING_PRIVATE_extra',outcome:'letgo'});
      api._reflectionMergeRemote({});await waitFor(()=>request&&!document.querySelector('.memory-abstracting'));
      return{results,swappedHidden:!document.querySelector('.reflection-reading')};
    });
    for(const row of results.results)await expectAll('clearer feeling wording: '+row.kind+' / '+row.reverse,{
      correctAxis:row.selected,recordPopulation:row.text.startsWith('In your evening reflections,'),
      daytimeContexts:row.contexts.every(c=>c.startsWith('on days you ')),bounded:row.wordCount<=40,private:row.private,
    });
    await expectAll('clearer comparison direction still enforced',{swappedHidden:results.swappedHidden,noErrors:!errors.length});
    console.log('  Writing controls: '+JSON.stringify(results.results));
    ok('clearer feeling writing: all four comparisons in both directions; swapped answer withheld');
    await page.close();
  }

  // ── 5.9 A year of evenings ───────────────────────────────────────────────
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date(Date.now() - 86400000).toISOString() }),
      today_ai_provider: 'claude', today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const api = Today.use('reflections'), iso = n => { const d = new Date(); d.setDate(d.getDate() - n); return _localISO(d); };
      const stored = () => JSON.parse(localStorage.getItem('today_reflections') || '[]');
      const policy = () => JSON.parse(localStorage.getItem('today_reflection_policy'));
      const evening = (n, feeling, day) => ({ date: iso(n), feeling, updatedAt: new Date().toISOString(), ...(day ? { day } : {}) });
      const waitFor = async test => { const end = performance.now() + 3000; while (!test()) { if (performance.now() > end) return false; await new Promise(r => setTimeout(r, 10)); } return true; };
      const requests = [];
      window.fetch = async (_url, options) => {
        const r = JSON.parse(JSON.parse(options.body).messages[0].content).relationship; if (r) requests.push(options.body);
        return { ok: true, json: async () => (r ? { message: `In your evening reflections, you marked ${r.feeling} more often ${r.more_context} than ${r.less_context}.` } : { content: 'none' }) };
      };
      appMemory.taskOutcomes = [];
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true; api._reflectionMergeRemote({});
      const out = {};
      // A yes to remembering means a year, whenever it was given, and nothing asks again.
      const consentDate = policy().updatedAt;
      api._reflectionMergeRemote({ reflections: [evening(40, 'calm'), evening(2, 'calm')] });
      out.earlierYes = stored().length === 2 && policy().updatedAt === consentDate;
      out.noQuestion = !document.getElementById('reflectionMemoryBlock');
      api._reflectionMergeRemote({ reflection_policy: { choice: 'remember', updatedAt: consentDate }, reflections: [evening(364, 'calm'), evening(365, 'calm'), evening(40, 'calm')] });
      out.year = stored().map(r => r.date).sort().join() === [iso(364), iso(40), iso(2)].sort().join();
      // Day facts stay after the task log has moved on, and hold no task details.
      const row = (n, outcome, more) => ({ id: 'PRIVATE_TASK', key: 'PRIVATE_KEY', date: iso(n), outcome, obligation: false, focusSessions: 0, ...more });
      appMemory.taskOutcomes = [row(41, 'done'), row(40, 'letgo'), row(40, 'done', { focusSessions: 2 }), row(2, 'revive')];
      api._reflectionMergeRemote({});
      const facts = n => JSON.stringify(stored().find(r => r.date === iso(n))?.day);
      const kept = facts(40);
      out.facts = kept === '{"done":true,"chosen":true,"letgo":true,"focus":true}' && !JSON.stringify(stored()).includes('PRIVATE');
      appMemory.taskOutcomes = [row(3, 'done'), row(2, 'revive')]; api._reflectionMergeRemote({});
      out.factsStay = facts(40) === kept;
      // A device without the facts cannot erase them.
      api._reflectionMergeRemote({ reflections: [{ ...evening(40, 'tense'), updatedAt: new Date(Date.now() + 1000).toISOString() }] });
      out.factsMerge = stored().find(r => r.date === iso(40)).feeling === 'tense' && facts(40) === kept;
      // 21 evenings with a 30-point gap can be a coincidence: silence. The same habit over 120 evenings is not.
      const fill = (count, lift) => { appMemory.taskOutcomes = [];
        const others = ['alive', 'present', 'tense', 'drained', 'sad', 'joyful'];
        localStorage.setItem('today_reflections', JSON.stringify(Array.from({ length: count }, (_, i) => { const letgo = i % 2 === 0, k = i >> 1;
          return evening(i, k % 10 < (letgo ? lift : 2) ? 'calm' : others[(k * 5 + i) % 6], letgo ? { done: true, letgo: true } : { done: true }); })));
        api._reflectionMergeRemote({}); };
      requests.length = 0; fill(21, 5); await new Promise(r => setTimeout(r, 100));
      out.coincidenceSilent = !requests.length && !document.getElementById('reflectionMemoryBlock');
      const began = performance.now(); fill(120, 6); const spent = performance.now() - began;
      out.realShown = await waitFor(() => document.querySelector('.reflection-reading')?.textContent.includes('calm')) && requests.length === 1;
      out.longSupportKept = !!document.querySelector('[data-today-click="reflections.feedback-vote"][data-reaction="landed"]');
      document.querySelector('.reflection-reading').click();
      document.querySelector('[data-today-click="reflections.feedback-vote"][data-reaction="landed"]').click(); api._reflectionMergeRemote({});
      const votes = JSON.parse(localStorage.getItem('today_reflection_feedback')).records;
      out.voteSaved = votes.length === 1 && votes[0].reaction === 'landed' && !votes[0].expired;
      out.factsNotSent = !/"day"|haveTo|\d{4}-\d\d-\d\d/.test(requests[0]);
      out.quick = spent < 1000;
      api._reflectionClearFromAllMemory();
      out.cleared = !stored().length;
      // Without a yes, evenings still leave after 30 days.
      localStorage.setItem('today_reflection_policy', JSON.stringify({ choice: 'not_for_me', updatedAt: new Date(Date.now() + 2000).toISOString() }));
      api._reflectionMergeRemote({ reflections: [29, 30].map(n => ({ ...evening(n, 'calm'), updatedAt: new Date(Date.now() + 5000).toISOString() })) });
      out.noYesThirty = !stored().some(r => r.date === iso(30));
      return { ...out, spent: Math.round(spent) };
    });
    const { spent, ...checks } = result;
    console.log('  chance check over 120 evenings: ' + spent + 'ms');
    await expectAll('a year of evenings', { ...checks, noErrors: !errors.length });
    ok('a yes keeps a year without a second question; day facts outlive the task log; coincidences stay silent');
    await page.close();
  }

  // ── 5.10 Weekends, finished tasks, focus time; a shown finding makes room ──
  {
    const { page, errors } = await openPage({
      today_reflection_policy: JSON.stringify({ choice: 'remember', updatedAt: new Date(Date.now() - 86400000).toISOString() }),
      today_ai_provider: 'claude', today_ai_key_claude: 'test-key',
    });
    const result = await page.evaluate(async () => {
      const api = Today.use('reflections'), iso = n => { const d = new Date(); d.setDate(d.getDate() - n); return _localISO(d); };
      const stored = () => JSON.parse(localStorage.getItem('today_reflections') || '[]');
      const waitFor = async test => { const end = performance.now() + 3000; while (!test()) { if (performance.now() > end) return false; await new Promise(r => setTimeout(r, 10)); } return true; };
      const requests = [], reading = () => document.querySelector('.reflection-reading')?.textContent || '';
      window.fetch = async (_url, options) => {
        const r = JSON.parse(JSON.parse(options.body).messages[0].content).relationship; if (r) requests.push(r);
        return { ok: true, json: async () => (r ? { message: `In your evening reflections, ${r.feeling} appeared more often ${r.more_context} than ${r.less_context}.` } : { content: 'none' }) };
      };
      appMemory.taskOutcomes = [];
      const weekend = date => [0, 6].includes(new Date(date + 'T12:00:00').getDay()), others = ['alive', 'present', 'tense', 'drained', 'sad'];
      const evening = (n, feeling, usual) => ({ date: iso(n), feeling, updatedAt: new Date(Date.now() - n * 60000).toISOString(), day: {}, ...(usual ? { usual } : {}) });
      const show = async list => { localStorage.setItem('today_reflections', JSON.stringify(list)); requests.length = 0; api._reflectionMergeRemote({}); await waitFor(reading); return requests.at(-1); };
      const out = {};
      await Today.use('memory').prepare(); Today.use('memory').toggle(); document.getElementById('memoryDreams').open = true;
      const first = await show(Array.from({ length: 60 }, (_, i) => evening(i, weekend(iso(i)) ? 'calm' : others[i % 5])));
      out.weekend = first?.kind === 'feeling-vs-weekend' && reading().includes('more often on weekends than on weekdays');
      for (const [fact, kind, more, less] of [['done', 'feeling-vs-finished', 'on days you finished many tasks', 'on days you finished few tasks'],
        ['focus', 'feeling-vs-focus-time', 'on days with more focus time', 'on days with less focus time']]) {
        const asked = await show(Array.from({ length: 60 }, (_, i) => evening(i, i % 2 ? 'joyful' : others[(i >> 1) % 5], { [fact]: i % 2 === 1 })));
        out[fact] = asked?.kind === kind && reading().includes(`more often ${more} than ${less}`);
        out[fact + 'Aggregate'] = !/"usual"|\d{4}-\d\d-\d\d/.test(JSON.stringify(asked));
      }
      // Folded away in Memory, a reading is not counted as shown; opening the section counts it.
      const fold = document.getElementById('memoryDreams');
      fold.open = false; localStorage.removeItem('today_reflection_seen'); api._reflectionMergeRemote({}); api.refreshMemory();
      await new Promise(r => setTimeout(r, 40));
      out.foldedNotSeen = !!document.querySelector('.reflection-reading') && !localStorage.getItem('today_reflection_seen');
      fold.open = true; await waitFor(() => localStorage.getItem('today_reflection_seen'));
      out.openedSeen = !!localStorage.getItem('today_reflection_seen');
      // Two findings hold at once: the stronger is shown today, the other tomorrow, then silence until new evenings.
      localStorage.removeItem('today_reflection_seen');
      const both = extra => Array.from({ length: 80 + extra }, (_, i) => { const n = i - extra; return evening(n, i % 2 ? 'joyful' : (i >> 1) % 2 ? 'calm' : others[(i >> 2) % 5], { done: i % 2 === 1, focus: (i >> 1) % 2 === 1 }); });
      const today = await show(both(0)); await waitFor(() => localStorage.getItem('today_reflection_seen'));
      const top = reading();
      api._reflectionMergeRemote({}); await new Promise(r => setTimeout(r, 40));
      out.staysToday = reading() === top && requests.length === 1;
      const RealDate = window.Date; let ahead = 0;
      window.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [RealDate.now() + ahead])); } static now() { return RealDate.now() + ahead; } };
      ahead = 86400000; requests.length = 0; document.dispatchEvent(new Event('today:reflection-evidence-change'));
      await waitFor(() => reading() && reading() !== top);
      out.nextTomorrow = !!requests[0] && JSON.stringify([requests[0].kind, requests[0].feeling]) !== JSON.stringify([today.kind, today.feeling]);
      const claims = () => JSON.parse(localStorage.getItem('today_reflection_seen') || '{"rows":[]}').rows.length;
      for (let i = 2; i < 12 && document.getElementById('reflectionMemoryBlock'); i++) { ahead = i * 86400000; document.dispatchEvent(new Event('today:reflection-evidence-change')); await new Promise(r => setTimeout(r, 60)); }
      out.thenQuiet = !document.getElementById('reflectionMemoryBlock') && claims() >= 2;
      // Sixteen new evenings bring the strongest one back.
      ahead = 0; const base = both(0); ahead = 16 * 86400000;
      const later = Array.from({ length: 16 }, (_, i) => ({ ...evening(i, i % 2 ? 'joyful' : 'sad', { done: i % 2 === 1, focus: (i >> 1) % 2 === 1 }) }));
      const back = await show([...later, ...base]);
      out.returns = !!back;
      window.Date = RealDate;
      // Usual: settled two days later, set once, and kept when the history moves on or another device lacks it.
      localStorage.setItem('today_daily_history', JSON.stringify(Array.from({ length: 12 }, (_, i) => ({ date: iso(i + 1), tasksDone: i === 4 ? 9 : 3, focusMins: i === 4 ? 0 : 50 }))));
      localStorage.setItem('today_reflections', JSON.stringify([5, 1].map(n => evening(n, 'calm')))); api._reflectionMergeRemote({});
      const usual = n => JSON.stringify(stored().find(r => r.date === iso(n))?.usual);
      out.usual = usual(5) === '{"done":true,"focus":false}' && usual(1) === undefined;
      localStorage.setItem('today_daily_history', '[]');
      api._reflectionMergeRemote({ reflections: [{ date: iso(5), feeling: 'tense', updatedAt: new Date(Date.now() + 1000).toISOString() }] });
      out.usualStays = usual(5) === '{"done":true,"focus":false}' && stored().find(r => r.date === iso(5)).feeling === 'tense';
      out.seenLocal = !JSON.stringify(api._reflectionBackupFields()).includes('today_reflection_seen');
      api._reflectionClearFromAllMemory(); out.seenCleared = localStorage.getItem('today_reflection_seen') === null;
      const began = performance.now(); localStorage.setItem('today_reflection_policy', JSON.stringify({ choice: 'remember', updatedAt: new Date().toISOString() })); localStorage.removeItem('today_reflections_cleared_at');
      localStorage.setItem('today_reflections', JSON.stringify(Array.from({ length: 365 }, (_, i) => evening(i, i % 2 ? 'joyful' : others[(i * 7) % 5], { done: i % 3 === 1, focus: i % 2 === 1 })))); api._reflectionMergeRemote({});
      out.yearQuick = performance.now() - began < 1500; out.ms = Math.round(performance.now() - began);
      return out;
    });
    const { ms, ...checks } = result;
    console.log('  chance check over 365 evenings: ' + ms + 'ms');
    await expectAll('varied comparisons', { ...checks, noErrors: !errors.length });
    ok('weekends, finished tasks and focus time compare against the usual; a shown finding makes room and returns with new evenings');
    await page.close();
  }

  // ── 6. Static wiring ────────────────────────────────────────────────────

  {
    const indexSrc      = await readFile(join(ROOT, 'index.html'), 'utf8');
    const swSrc         = await readFile(join(ROOT, 'sw.js'), 'utf8');
    const reflectionsSrc = await readFile(join(ROOT, 'assets/reflections.js'), 'utf8');

    const reflIdx = indexSrc.indexOf("assets/reflections.js");
    const dropIdx = indexSrc.indexOf("assets/dropbox.js");
    const triaIdx = indexSrc.indexOf("assets/triage.js");
    const appVerMatch = indexSrc.match(/const CHANGELOG\s*=\s*\{\s*(?:'([^']+)'|"([^"]+)")/);
    const appVer = appVerMatch?.[1] ?? appVerMatch?.[2];

    await expectAll('static wiring', {
      modulePresent:   reflIdx !== -1,
      afterDropbox:    dropIdx !== -1 && reflIdx > dropIdx,
      beforeTriage:    triaIdx !== -1 && reflIdx < triaIdx,
      startCall:       indexSrc.includes('window._startReflections();'),
      domElement:      indexSrc.includes('id="triageReflection"'),
      precached:       swSrc.includes("'/assets/reflections.js'"),
      cacheVersion:    !!appVer && swSrc.includes(`'today-v${appVer}'`),
      iife:            reflectionsSrc.includes('window._startReflections = function()'),
      componentApi:    reflectionsSrc.includes("Today.define('reflections'"),
    });
    ok('static wiring: script order, DOM element, start call, precache, CACHE_VERSION, component API');
  }

  console.log('\nReflections tests passed (31 tests).');
} finally {
  if (browser) await browser.close();
  server.close();
}
