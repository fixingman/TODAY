import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
context.window.window = context.window;
context.window.Today = { define(_name, api) { context.api = api; } };
vm.runInNewContext(readFileSync(new URL('../assets/noticed-model.js', import.meta.url), 'utf8'), context);
const model = context.api;

assert.equal(model.seasonMoments.length, 24);
assert.match(model.seasonMomentForDate('2026-06-21', false).term, /Summer Solstice/);
assert.match(model.seasonMomentForDate('2026-06-21', true).term, /Winter Solstice/);
assert.equal(model.seasonMomentForDate('2026-06-20', false), null);
assert.match(model.seasonMomentForDate('2026-12-21', false).ko, /^乃東生 · Self-heal sprouts$/);
assert.equal(model.microSeasons.length, 72);
assert.equal(new Set(model.microSeasons.map(micro => micro.date)).size, 72);
for (const micro of model.microSeasons) assert.match(micro.ko, /^\S+ · [A-Z][^.]*$/, micro.date + ' micro-season label');
const later = model.seasonMomentForDate('2026-12-27', false);
assert.equal(later.term, '冬至 · Winter Solstice');
assert.match(later.ko, /Deer shed their antlers/);
assert.equal(later.line, null);
assert.match(model.seasonMomentForDate('2026-12-27', true).term, /Summer Solstice/);
assert.equal(model.seasonMomentForDate('2026-12-22', false), null);
assert.equal(model.habitMilestone(14), 14);
assert.equal(model.habitMilestone(127), 100);
assert.equal(model.focusMilestone(250), 200);
assert.equal(model.formatHour(14), '2pm');

console.log('  ✓ 24 solar terms map to local hemispheres');
console.log('  ✓ 72 micro-seasons, one start date each; later ones show without the term line');
console.log('  ✓ habit/focus thresholds and hour labels are deterministic');
console.log('✓ NOTICED MODEL UNIT TEST PASSED');
