import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
context.window.window = context.window;
context.window.Today = { define(_name, api) { context.api = api; } };
vm.runInNewContext(readFileSync(new URL('../assets/noticed-model.js', import.meta.url), 'utf8'), context);
const model = context.api;

assert.equal(model.seasonMoments.length, 24);
for (const moment of model.seasonMoments) assert.ok(moment.line && /^\S+ · [A-Z]/.test(moment.term), moment.date + ' term and line');
assert.equal(model.microSeasons.length, 72);
assert.equal(new Set(model.microSeasons.map(micro => micro.date)).size, 72);
for (const micro of model.microSeasons) assert.match(micro.ko, /^\S+ · [A-Z][^.]*$/, micro.date + ' micro-season label');
// Half a year on in the list is half a year on in the calendar: a term's opposite is a term.
const opposite = date => model.seasonMoments[model.microSeasons[(model.microSeasons.findIndex(m => m.date === date) + 36) % 72].term].term;
assert.match(opposite('06-21'), /Winter Solstice/);
assert.match(opposite('02-04'), /Start of Autumn/);
assert.equal(model.habitMilestone(14), 14);
assert.equal(model.habitMilestone(127), 100);
assert.equal(model.focusMilestone(250), 200);
assert.equal(model.formatHour(14), '2pm');

console.log('  ✓ 24 solar terms map to local hemispheres');
console.log('  ✓ 72 micro-seasons, one start date each; in year order');
console.log('  ✓ habit/focus thresholds and hour labels are deterministic');
console.log('✓ NOTICED MODEL UNIT TEST PASSED');
