// Fails when an app function is defined but nothing in the app calls it, or only
// tests do (the owner, 2026-11-29: dead code kept piling up). Static, name-based:
// a function counts as used when its name appears elsewhere in assets/ or
// index.html, including as a string or property (delegated handlers, Today.define).
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Reviewed exceptions: name → reason. Keep this short.
const ALLOWED = new Map([]);

const app = readdirSync(join(ROOT, 'assets')).filter(f => f.endsWith('.js'))
  .map(f => ['assets/' + f, readFileSync(join(ROOT, 'assets', f), 'utf8')]);
app.push(['index.html', readFileSync(join(ROOT, 'index.html'), 'utf8')]);
const tests = readdirSync(join(ROOT, 'scripts')).filter(f => f.endsWith('.mjs'))
  .map(f => readFileSync(join(ROOT, 'scripts', f), 'utf8')).join('\n');

const word = name => new RegExp('(?<![\\w$.])' + name.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
const defs = [];
for (const [file, src] of app)
  for (const m of src.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g)) defs.push([m[1], file]);

const dead = [];
for (const [name, file] of defs) {
  if (ALLOWED.has(name)) continue;
  const uses = app.reduce((n, [, src]) => n + (src.match(word(name)) || []).length, 0);
  const indirect = app.some(([, src]) => src.includes(`'${name}'`) || src.includes(`"${name}"`) || src.includes('.' + name));
  if (uses > 1 || indirect) continue;
  dead.push(`${name} (${file})${word(name).test(tests) ? ' — only tests call it' : ''}`);
}
assert.deepEqual(dead, [], 'app functions nothing in the app calls; remove them (and point tests at the real code), or add a reviewed ALLOWED entry');
console.log(`  ✓ ${defs.length} app functions are all called from the app`);
console.log('\n✓ DEAD CODE TEST PASSED');
