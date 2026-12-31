// Design lint must cover assets/*.css, not only inline <style> (CSS architecture
// review R1, 2026-11-30: a raw colour added to capture.css used to pass), and the
// T5 ownership map and ceilings hold.
import { mkdtempSync, cpSync, appendFileSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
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
  cpSync(join(ROOT, 'assets/exploration.css'), join(fixture, 'assets/exploration.css'));
  // A hover style needs a real mouse: outside the media query it fails, inside it passes.
  appendFileSync(join(fixture, 'assets/capture.css'), '\n.lint-probe:hover { opacity: 1; }\n');
  result = lint(fixture);
  assert.notEqual(result.status, 0, 'an unguarded hover style fails');
  assert.match(result.stderr, /assets\/capture\.css:\d+: \.lint-probe:hover/);
  cpSync(join(ROOT, 'assets/capture.css'), join(fixture, 'assets/capture.css'));
  appendFileSync(join(fixture, 'assets/capture.css'), '\n@media (hover: hover) { .lint-probe:hover { opacity: 1; } }\n');
  assert.equal(lint(fixture).status, 0, 'a guarded hover style passes');
  cpSync(join(ROOT, 'assets/capture.css'), join(fixture, 'assets/capture.css'));
  console.log('  ✓ a hover style outside @media (hover: hover) fails with file:line');
  // T5: a screen's rule outside its own file fails, naming the owner.
  appendFileSync(join(fixture, 'assets/exploration.css'), '\n.meeting-item { gap: var(--space-2); }\n');
  result = lint(fixture);
  assert.notEqual(result.status, 0, 'a capture rule in exploration.css fails');
  assert.match(result.stderr, /assets\/exploration\.css:\d+: \.meeting-item belongs in assets\/capture\.css/);
  cpSync(join(ROOT, 'assets/exploration.css'), join(fixture, 'assets/exploration.css'));
  // An owner whose rules stay inline: the same rule in a feature file fails.
  appendFileSync(join(fixture, 'assets/exploration.css'), '\n.morning-nudge { gap: var(--space-2); }\n');
  result = lint(fixture);
  assert.match(result.stderr, /assets\/exploration\.css:\d+: \.morning-nudge belongs in index\.html#nudge/);
  cpSync(join(ROOT, 'assets/exploration.css'), join(fixture, 'assets/exploration.css'));
  // T5: ceilings fail both ways — a new #id rule, and a removed one not yet ratcheted.
  appendFileSync(join(fixture, 'assets/capture.css'), '\n#voicePill .lint-probe { opacity: 1; }\n');
  result = lint(fixture);
  assert.match(result.stderr, /CSS ceiling: idRules \d+ > \d+/, 'a new #id rule breaks the ceiling');
  cpSync(join(ROOT, 'assets/capture.css'), join(fixture, 'assets/capture.css'));
  const css = readFileSync(join(ROOT, 'assets/connections.css'), 'utf8');
  writeFileSync(join(fixture, 'assets/connections.css'), css.replace(/#pwaInstallSection\s*\{[^}]*\}/, ''));
  result = lint(fixture);
  assert.match(result.stderr, /CSS ceiling: idRules fell to \d+ — lower CEILINGS\.idRules/, 'a fall asks for the ceiling to be lowered');
  console.log('  ✓ ownership: an owned selector outside its file fails; ceilings fail on a rise and ask to ratchet on a fall');
} finally { rmSync(fixture, { recursive: true, force: true }); }
console.log('\n✓ DESIGN LINT CSS TEST PASSED');
