// Design lint must cover assets/*.css, not only inline <style> (CSS architecture
// review R1, 2026-11-30: a raw colour added to capture.css used to pass).
import { mkdtempSync, cpSync, appendFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lint = root => spawnSync(process.execPath, [join(ROOT, 'scripts/design-lint.mjs')],
  { encoding: 'utf8', env: { ...process.env, TODAY_LINT_ROOT: root } });
const fixture = mkdtempSync(join(tmpdir(), 'today-lint-'));
try {
  cpSync(join(ROOT, 'index.html'), join(fixture, 'index.html'));
  cpSync(join(ROOT, 'assets'), join(fixture, 'assets'), { recursive: true });
  assert.equal(lint(fixture).status, 0, 'the unchanged copy lints clean');
  appendFileSync(join(fixture, 'assets/capture.css'), '\n.lint-probe { color: #ff00ff; }\n');
  let result = lint(fixture);
  assert.notEqual(result.status, 0, 'a raw colour in a CSS file fails');
  assert.match(result.stderr + result.stdout, /assets\/capture\.css:\d+: #ff00ff/, 'the failure names the CSS file and line');
  cpSync(join(ROOT, 'assets/capture.css'), join(fixture, 'assets/capture.css'));
  appendFileSync(join(fixture, 'assets/exploration.css'), '\n.lint-probe { transition: opacity 300ms ease-out; }\n');
  result = lint(fixture);
  assert.notEqual(result.status, 0, 'a raw motion value in a CSS file fails');
  assert.match(result.stderr + result.stdout, /assets\/exploration\.css:\d+/);
  console.log('  ✓ design lint checks assets/*.css: raw colours and motion values fail with file:line');
} finally { rmSync(fixture, { recursive: true, force: true }); }
console.log('\n✓ DESIGN LINT CSS TEST PASSED');
