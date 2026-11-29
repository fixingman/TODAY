// One browser for every suite, locally and in CI: the Chrome for Testing build pinned
// by the locked Puppeteer version (the same one CI installs). CHROME_PATH still wins.
import { install, computeExecutablePath, Browser } from '@puppeteer/browsers';
import { PUPPETEER_REVISIONS } from 'puppeteer-core';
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
