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
  return 'page state: ' + (typeof state === 'string' ? state : JSON.stringify(state));
}

// Chrome stops drawing a page it takes to be out of view. Focus emulation keeps every page
// drawing, whatever tab or window is in front.
export async function keepDrawing(page) {
  await page.emulateFocusedPage(true);
  for (const name of ['click', 'tap', 'waitForFunction', 'waitForSelector']) {
    const original = page[name].bind(page);
    page[name] = async (...args) => {
      try { return await original(...args); }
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
