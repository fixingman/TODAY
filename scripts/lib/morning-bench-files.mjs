// Keeps private fixtures and reports out of a checkout, including symlinked paths.
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, realpathSync, mkdirSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';

export function privateDir(path, root, create = false) {
  path = resolve(path);
  const existing = [];
  let ancestor = path;
  while (!existsSync(ancestor)) {
    if (dirname(ancestor) === ancestor) throw new Error('Invalid bench directory');
    existing.unshift(ancestor);
    ancestor = dirname(ancestor);
  }
  const rel = relative(realpathSync(root), realpathSync(ancestor));
  if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..')) throw new Error('Bench directory must be outside the checkout');
  try {
    execFileSync('git', ['-C', ancestor, 'rev-parse', '--git-dir'], { stdio: 'ignore' });
    throw new Error('Bench directory must be outside any Git checkout');
  } catch (error) {
    if (error.status !== 128) throw error;
  }
  if (create) for (const dir of existing) mkdirSync(dir, { mode: 0o700 });
  if (!lstatSync(path).isDirectory() || (lstatSync(path).mode & 0o077)) throw new Error('Bench directory must be a private directory (mode 0700)');
  return path;
}

export function writePrivate(dir, filename, data) {
  if (!/^[\w.-]+\.(?:json|md)$/.test(filename)) throw new Error('Invalid bench filename');
  const temp = join(dir, '.write-' + randomUUID());
  try {
    writeFileSync(temp, data, { mode: 0o600, flag: 'wx' });
    renameSync(temp, join(dir, filename));
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
  }
}
