// One browser for every suite, locally and in CI: the Chrome for Testing build pinned
// by the locked Puppeteer version (the same one CI installs). CHROME_PATH still wins.
import { install, computeExecutablePath, Browser } from '@puppeteer/browsers';
import puppeteer, { PUPPETEER_REVISIONS } from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const buildId = PUPPETEER_REVISIONS.chrome;
// The repo cache is what CI uses; a shared user cache saves a download per worktree.
const CACHES = [join(ROOT, '.context/ci-browser'), join(homedir(), '.cache/today-ci-browser')];

export async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const cacheDir of CACHES) {
    const path = computeExecutablePath({ browser: Browser.CHROME, buildId, cacheDir });
    if (existsSync(path)) return path;
  }
  console.error(`Installing the pinned test Chrome ${buildId} (one time)…`);
  return (await install({ browser: Browser.CHROME, buildId, cacheDir: CACHES[1] })).executablePath;
}

// What a stuck page was doing. No frames means clicks, animations and frame-polled waits can never finish.
export async function pageState(page) {
  const probe = page.evaluate(() => new Promise(done => {
    let frames = 0;
    const count = () => { frames++; requestAnimationFrame(count); };
    requestAnimationFrame(count);
    setTimeout(() => done({ frames, visibility: document.visibilityState, focused: document.hasFocus(), ready: document.readyState }), 500);
  })).catch(error => 'gone: ' + error.message);
  const state = await Promise.race([probe, new Promise(done => setTimeout(() => done('not answering'), 2000))]);
  const seen = trouble.get(page) || [];
  return 'page state: ' + (typeof state === 'string' ? state : JSON.stringify(state)) +
    '\npage trouble: ' + (seen.length ? '\n  ' + seen.join('\n  ') : 'none');
}

// Startup catches its own errors and one missing script stops it, so listening only once a
// wait begins is too late. Each page keeps its last failed files and errors from the moment it opens.
const trouble = new WeakMap();
function recordTrouble(page) {
  const seen = [], opened = performance.now();
  const add = text => { seen.push(`+${Math.round(performance.now() - opened)}ms ${text}`.slice(0, 400)); if (seen.length > 12) seen.shift(); };
  const path = url => { try { return new URL(url).pathname; } catch { return url; } };
  const file = request => ['document', 'script', 'stylesheet'].includes(request.resourceType());
  trouble.set(page, seen);
  page.on('requestfailed', request => { if (file(request)) add(`file failed ${path(request.url())}: ${request.failure()?.errorText}`); });
  page.on('response', response => { if (response.status() >= 400 && file(response.request())) add(`file ${response.status()} ${path(response.url())}${response.fromServiceWorker() ? ' (service worker)' : ''}`); });
  page.on('pageerror', error => add('error ' + (error?.message ?? error)));
  page.on('console', message => { if (message.type() === 'error') add('console ' + message.text()); });
}

// puppeteer reads where a target is, then presses there. A header sliding back as a panel closes
// moves the button in between, and the press lands beside it. Wait until the target holds still for
// three frames; one that never does (a looping animation) is pressed after a second, as before.
async function holdStill(page, selector) {
  if (typeof selector !== 'string') return;
  await page.$eval(selector, node => new Promise(done => {
    const end = performance.now() + 1000;
    let last = '', same = 0;
    const look = () => {
      const r = node.getBoundingClientRect(), now = [r.x, r.y, r.width, r.height].join();
      same = now === last ? same + 1 : 0; last = now;
      if (same >= 3 || performance.now() > end) done(); else requestAnimationFrame(look);
    };
    look();
    setTimeout(done, 1500);
  })).catch(() => {}); // A missing target is reported by the click itself.
}

// Chrome stops drawing a page it takes to be out of view. Focus emulation keeps every page
// drawing, whatever tab or window is in front.
export async function keepDrawing(page) {
  recordTrouble(page);
  await page.emulateFocusedPage(true);
  for (const name of ['click', 'tap', 'waitForFunction', 'waitForSelector']) {
    const original = page[name].bind(page);
    page[name] = async (...args) => {
      try {
        if (name === 'click' || name === 'tap') await holdStill(page, args[0]);
        return await original(...args);
      }
      catch (error) {
        if (error?.name === 'TimeoutError' || /timed out/i.test(error?.message)) error.message += '\n' + await pageState(page);
        throw error;
      }
    };
  }
  return page;
}

// Every browser suite opens its browser here. A call Chrome never answers fails after 45s
// and names its line, instead of being cut off by the 2-minute suite limit.
export async function launchBrowser(options = {}) {
  const browser = await puppeteer.launch({ protocolTimeout: 45000, executablePath: await chromePath(), ...options });
  const prepare = context => {
    const open = context.newPage.bind(context);
    context.newPage = async (...args) => keepDrawing(await open(...args));
    return context;
  };
  prepare(browser.defaultBrowserContext());
  const create = browser.createBrowserContext.bind(browser);
  browser.createBrowserContext = async (...args) => prepare(await create(...args));
  return browser;
}
