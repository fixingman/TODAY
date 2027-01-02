import { STYLE_SCOPES, STYLE_SUITES } from './css-owners.mjs';
import { readFileSync as readPage } from 'node:fs';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { SUITE, GROUPS, DOC_BASE, BASE } from './ci-policy.mjs';
import { auditPolicy, auditConsumers, trackedPaths, classifyPath, metadata, planChanges, collectChanges, createRepoPlan } from './ci-plan.mjs';
import { executionPolicy } from './ci-execution.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
assert.deepEqual(auditPolicy(trackedPaths(ROOT)), [], 'every tracked path and suite has a reviewed classification');
assert.deepEqual(auditPolicy(), []);
assert.equal(classifyPath('assets/seasons/01-wide.webp').group, 'seasons', 'a replaced season picture runs the season suites');
assert.equal(classifyPath('assets/seasons/t01-tall.webp').group, 'seasons', 'so does a solar term picture');
assert.equal(classifyPath('assets/share/t01.jpg').group, 'seasons', 'and a chat preview');
assert.equal(classifyPath('assets/seasons/01b-wide.webp').group, 'seasons', 'and the picture for a season\'s later days');
assert.equal(classifyPath('assets/share/01b.jpg').group, 'seasons', 'with its own chat preview');
assert.equal(classifyPath('assets/seasons/notes.txt').kind, 'unknown');
execFileSync(process.execPath, ['--input-type=module', '-'], { input: `await import(${JSON.stringify(new URL('./ci-plan.mjs', import.meta.url).href)}); await import(${JSON.stringify(new URL('./ci-execution.mjs', import.meta.url).href)});`, stdio: ['pipe', 'pipe', 'pipe'] });
assert.deepEqual(auditConsumers(ROOT), [], 'every literal module consumer has reviewed suite coverage');
const change = path => ({ path });
assert.equal(classifyPath('output/habits-layout/hybrid.html').kind,'prototype');
assert.equal(planChanges([{path:'output/habits-layout/hybrid.html'}]).docsOnly,true);
for (const group of Object.values(GROUPS)) for (const path of group.files) {
  const plan = planChanges([change(path)]);
  for (const suite of group.suites) assert.ok(plan.suites.includes(suite), path + ': own suite ' + suite);
  assert.ok(plan.suites.length > 0); assert.equal(new Set(plan.suites).size,plan.suites.length);
  if (group.full && !STYLE_SCOPES[path]) assert.equal(plan.mode,'full',path);
}
for (const path of ['assets/new-module.js','scripts/unregistered-test.mjs','netlify/functions/new.js']) assert.equal(planChanges([change(path)]).mode,'full',path);
for (const path of ['assets/dropbox.js','assets/util.js','assets/runtime.js','sw.js','index.html','scripts/package-lock.json','.github/workflows/test.yml']) assert.deepEqual(planChanges([change(path)]).suites,SUITE,path);
// Contextual style selection: a screen's stylesheet, or index.html lines a screen owns,
// run that screen's suites and the style checks; everything else in index.html stays full.
{
  const conn = planChanges([change('assets/connections.css')]);
  assert.equal(conn.mode, 'selected');
  for (const suite of ['connections-test', 'exploration-test', ...STYLE_SUITES]) assert.ok(conn.suites.includes(suite), 'connections.css runs ' + suite);
  assert.ok(conn.suites.length < 25, 'connections.css runs a small set: ' + conn.suites.length);
  const page = readPage(new URL('../index.html', import.meta.url), 'utf8');
  const edit = (from, to) => { assert.ok(page.includes(from), 'fixture anchor: ' + from); return planChanges([{ path: 'index.html', before: page, after: page.replace(from, to) }]); };
  // Markup inside the Connections panel.
  const markup = edit('<option value="wizard">Wizard</option>', '<option value="wizard">Wizard</option>\n          <option value="poet">The Poet</option>');
  assert.equal(markup.mode, 'selected', 'markup inside #configPanel');
  assert.ok(markup.suites.includes('connections-test') && markup.suites.includes('exploration-test'));
  // An inline rule whose selectors all belong to one screen (memory rows shared with Explore are not owned: full).
  // A rule that names only one screen's tokens (inserted at the end of the inline styles).
  const ownedRule = edit('</style>', '  .ht-probe .habit-check { opacity: 1; }\n</style>');
  assert.equal(ownedRule.mode, 'selected', 'an inline rule naming only habit tokens');
  assert.ok(ownedRule.suites.includes('habits-test') && ownedRule.suites.includes('focus-test'));
  // The nudge's rules stay inline (first screen) but have an owner: every suite that shows them, not all suites.
  const nudge = edit('.morning-nudge.show { display: flex; }', '.morning-nudge.show { display: grid; }');
  assert.equal(nudge.mode, 'selected', 'an inline nudge rule');
  const showsNudge = SUITE.filter(suite => { try { return /morning-nudge|nudge-(star|text|react|reason|explore)|_nudge-|update-nudge|dayNudge|todayNudgeBlock|pool-wording/.test(readPage(new URL(`./${suite}.mjs`, import.meta.url), 'utf8')); } catch { return false; } });
  assert.ok(showsNudge.length >= 8, 'the scan finds the nudge suites');
  for (const suite of [...showsNudge, 'focus-test', 'visual-test', ...STYLE_SUITES]) assert.ok(nudge.suites.includes(suite), 'a nudge rule runs ' + suite);
  assert.ok(nudge.suites.length < 40, 'a nudge rule runs part of the suites: ' + nudge.suites.length);
  assert.equal(edit('body.focus-locked #triageBar {', 'body.focus-locked #triageBar, .probe {').mode, 'full', 'the focus rule shared with the triage bar stays full');
  // Markup inside the evening review sheet.
  const sheet = edit('<div class="triage-complete-msg">All sorted</div>', '<div class="triage-complete-msg">All sorted.</div>');
  assert.equal(sheet.mode, 'selected', 'markup inside #triageOverlay');
  assert.ok(sheet.suites.includes('triage-test') && sheet.suites.includes('reflections-test'));
  // The element's own opening line is not inside it (its attributes can affect the page).
  assert.equal(edit('<section class="config-panel" id="configPanel"', '<section class="config-panel open" id="configPanel"').mode, 'full');
  const spanning = edit('.add-task-input, .habit-input, .habit-edit-input, .ai-key-input,', '.add-task-input, .habit-input, .habit-edit-input, .ai-key-input, .probe-input,');
  assert.equal(spanning.mode, 'full', 'a rule spanning screens stays full');
  assert.equal(planChanges([{ path: 'index.html', before: page, after: page.replace('</body>', '<script>window.probe=1</script>\n</body>') }]).mode, 'full', 'a script change stays full');
  const outside = planChanges([{ path: 'index.html', before: page, after: page.replace('<title>TODAY</title>', '<title>TODAY!</title>') }]);
  assert.equal(outside.mode, 'full', 'head changes stay full');
  assert.equal(planChanges([change('index.html')]).mode, 'full', 'without before/after text index.html stays full');
}
const assistant=planChanges([change('assets/suggestion-policy.js')]);
const dreamFixture = planChanges([change('scripts/dream-dropbox-fixture-test.mjs')]);
assert.ok(dreamFixture.suites.includes('dream-dropbox-fixture-check-test'), 'fixture changes run the no-network safety check');
assert.ok(!dreamFixture.suites.includes('dream-dropbox-fixture-test'), 'the live Dropbox fixture never runs automatically');
for(const suite of ['assistant-test','suggestion-outcomes-test','focus-test','dropbox-test','gmail-feedback-test','drag-test']) assert.ok(assistant.suites.includes(suite),suite);
for (const path of ['assets/focus.js', 'assets/habits.js', 'assets/task-actions.js', 'assets/dropbox.js', 'assets/day-lifecycle.js']) {
  assert.ok(planChanges([change(path)]).suites.includes('about-test'), path + ': live About stats coverage');
}
const calendar=planChanges([change('assets/calendar-nudge-policy.js')]);
for(const suite of ['calendar-test','calendar-nudge-policy-unit-test','nudge-test','nudge-feedback-test','nudge-delivery-test','about-test','connections-test']) assert.ok(calendar.suites.includes(suite),suite);
assert.ok(calendar.suites.length < SUITE.length);
// Test and tool changes run the suites that load them; the test runner and selector stay full.
{
  const own = planChanges([change('scripts/gmail-test.mjs')]);
  assert.equal(own.mode, 'selected'); assert.ok(own.suites.includes('gmail-test'));
  assert.ok(!own.suites.includes('gmail-feedback-test'), 'a test edit runs that test, not its group');
  const tool = planChanges([change('scripts/release-cut.mjs')]);
  for (const suite of ['release-cut-test', 'release-publish-test']) assert.ok(tool.suites.includes(suite), 'release-cut.mjs runs ' + suite);
  assert.ok(tool.suites.length < 20, 'a tool runs the suites that load it: ' + tool.suites.length);
  const lint = planChanges([change('scripts/design-lint.mjs')]);
  assert.ok(lint.suites.includes('design-lint-css-test') && lint.suites.includes('design-lint'));
  assert.deepEqual([...planChanges([change('scripts/css-compare.mjs')]).suites].sort(), [...BASE].sort(), 'a manual tool runs only the base checks');
  for (const core of ['scripts/ci-plan.mjs', 'scripts/ci-policy.mjs', 'scripts/css-owners.mjs', 'scripts/test-all.mjs', 'scripts/test-browser.mjs',
    'scripts/browser-fixture.mjs', 'scripts/ci-shards.mjs', 'scripts/release-evidence.mjs', 'scripts/package.json'])
    assert.equal(planChanges([change(core)]).mode, 'full', core + ' stays full');
  assert.equal(planChanges([change('scripts/not-a-real-tool.mjs')]).mode, 'full', 'a missing or new script stays full');
  assert.equal(planChanges([{ path: 'scripts/gmail-test.mjs', oldPath: 'scripts/old-gmail-test.mjs' }]).mode, 'full', 'renames stay full');
  assert.equal(planChanges([change('assets/triage.js')]).mode, 'full', 'app JavaScript boundaries are unchanged');
}
assert.deepEqual(planChanges([change('docs/ci-efficiency-plan.md')]).suites,DOC_BASE);
for (const path of trackedPaths(ROOT).filter(path => path.startsWith('life-skill/'))) {
  const plan = planChanges([change(path)]);
  assert.equal(plan.docsOnly, true, path);
  assert.deepEqual(plan.suites, DOC_BASE, path);
}
for (const path of ['life-skill/runtime.js', 'life-skill/templates/private-state.json', 'life-skill/new-guide.md']) {
  const plan = planChanges([change(path)]);
  assert.equal(plan.mode, 'full', path);
  assert.equal(plan.performance, true, path);
}
assert.equal(planChanges([change('assets/poems.js')]).performance,true);
assert.equal(planChanges([], {fallback:['missing base']}).mode,'full');

const index=version=>`<style>body{color:white}</style>\n<script>\nconst DEV_HOURS     = '377h';\nconst CHANGELOG = {\n  '${version}': 'Safe \\'literal\\' text.',\n};\n</script>\n`;
const sw=version=>`const CACHE_VERSION  = 'today-v${version}';\nconst files = ['/'];\n`;
const before=index('2.104.0'),after=index('2.104.2');
assert.equal(metadata(after,'index.html')?.version,'2.104.2');
// Double-quoted keys and values (written by release-cut) parse the same way.
assert.equal(metadata(`<script>\nconst DEV_HOURS     = '377h';\nconst CHANGELOG = {\n  "2.104.3": "The day’s line.",\n  '2.104.2': 'Older.',\n};\n</script>\n`,'index.html')?.version,'2.104.3');
assert.equal(metadata(`<script>\nconst DEV_HOURS     = '377h';\nconst CHANGELOG = {\n  "2.104.3': 'Mixed.',\n};\n</script>\n`,'index.html'),null,'a key must open and close with the same quote');
const metadataChanges=[{path:'index.html',before,after},{path:'sw.js',before:sw('2.104.0'),after:sw('2.104.2')}];
const sources={'index.html':after,'sw.js':sw('2.104.2')};
let plan=planChanges(metadataChanges,{sources});
assert.equal(plan.mode,'selected'); assert.equal(plan.performance,false);
assert.ok(plan.changes.every(c=>c.kind==='release-metadata'));
assert.ok(plan.suites.includes('about-test')&&plan.suites.includes('service-worker-test'));
for(const bad of [after.replace('color:white','color:red'),after.replace("'Safe \\'literal\\' text.'","window.evil()"),after+"const CHANGELOG = {\n'1.0.0': 'duplicate',\n};\n",after.replace("'Safe \\'literal\\' text.'","`template ${evil()}`")]) {
 assert.equal(planChanges([{path:'index.html',before,after:bad}],{sources:{...sources,'index.html':bad}}).mode,'full');
}
assert.equal(planChanges(metadataChanges,{sources:{...sources,'sw.js':sw('0.0.0')}}).mode,'full','version disagreement cannot use metadata exemption');
assert.equal(planChanges([{path:'sw.js',before:sw('2.104.0'),after:sw('2.104.2').replace("['/']","['/','/evil.js']")}],{sources}).mode,'full');
assert.equal(planChanges([{path:'index.html',before:null,after}],{sources}).mode,'full','new metadata files are not exempt');
for(const bad of [
 after.replace("const CHANGELOG = {", "let CHANGELOG = {"),
 after.replace("'377h'", "calculateHours()"),
 after+"const DEV_HOURS='12h';\n",
 after+"const CHANGELOG={};\n",
 after.replace("'Safe \\'literal\\' text.'", "'text' + execute()"),
 after.replace("'Safe \\'literal\\' text.'", "{text:'nested'}"),
]) assert.equal(planChanges([{path:'index.html',before,after:bad}],{sources:{...sources,'index.html':bad}}).mode,'full');
assert.equal(metadata(sw('2.104.2')+"let CACHE_VERSION='today-v2.104.2';\n",'sw.js'),null);
for(const path of ['scripts/performance-budgets.json','scripts/ci-policy.mjs','.github/workflows/test.yml']) {
 const result=planChanges([change(path)]);assert.equal(result.mode,'full');assert.equal(result.performance,true);
}
const renamed=planChanges([{path:'README.md',oldPath:'assets/gmail.js'}]);
assert.ok(renamed.suites.includes('gmail-test'),'rename cannot disguise a runtime deletion as prose');
// Dependents describe code: a group's code change runs its consumers' suites. (A test
// edit runs that test only; it cannot break a consumer.)
for(const [name,group] of Object.entries(GROUPS)) for(const path of group.files.filter(path=>!STYLE_SCOPES[path])) {
 const result=planChanges([change(path)]);
 for(const dependent of group.dependents||[]) for(const dependentSuite of GROUPS[dependent].suites)
   assert.ok(result.suites.includes(dependentSuite),`${path}: reviewed dependent ${dependentSuite}`);
}
console.log('  ✓ full inventory/dependencies and literal-only metadata guards');

// Event boundaries must keep selected passes distinct from full release evidence.
const lightPlan = planChanges([change('docs/ci-efficiency-plan.md')]);
const devEnv = { CI_ROUTINE_SELECTION: 'true', GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/dev' };
assert.deepEqual(executionPolicy(lightPlan, devEnv).runnerArgs, ['--changed']);
assert.equal(executionPolicy(lightPlan, devEnv).performance, false);
assert.equal(executionPolicy(planChanges([change('assets/sound.js')]), devEnv).performance, true);
assert.equal(executionPolicy(planChanges([], { fallback: ['unsafe history'] }), devEnv).performance, true);
assert.deepEqual(executionPolicy(lightPlan, { ...devEnv, GITHUB_EVENT_NAME: 'pull_request' }, { pull_request: { base: { ref: 'dev' } } }).runnerArgs, ['--changed']);
for (const [env, event] of [
  [{ ...devEnv, GITHUB_REF: 'refs/heads/master' }, {}],
  [{ ...devEnv, GITHUB_EVENT_NAME: 'pull_request' }, { pull_request: { base: { ref: 'master' } } }],
  [{ ...devEnv, GITHUB_EVENT_NAME: 'pull_request' }, {}],
  [{ ...devEnv, GITHUB_EVENT_NAME: 'workflow_dispatch' }, { inputs: { mode: 'release' } }],
  [{ ...devEnv, GITHUB_EVENT_NAME: 'workflow_dispatch' }, {}],
  [{ ...devEnv, GITHUB_EVENT_NAME: 'schedule' }, {}],
  [{ ...devEnv, CI_ROUTINE_SELECTION: 'false' }, {}],
  [{ ...devEnv, CI_ROUTINE_SELECTION: undefined }, {}],
  [{}, {}],
]) {
  const policy = executionPolicy(lightPlan, env, event);
  assert.equal(policy.mode, 'full'); assert.deepEqual(policy.runnerArgs, []); assert.equal(policy.performance, true);
}
const shadowPolicy = executionPolicy(lightPlan, { ...devEnv, GITHUB_EVENT_NAME: 'workflow_dispatch' }, { inputs: { mode: 'shadow' } });
assert.deepEqual(shadowPolicy.runnerArgs, ['--shadow']); assert.equal(shadowPolicy.performance, true);
assert.throws(() => executionPolicy(lightPlan, { ...devEnv, GITHUB_EVENT_NAME: 'workflow_dispatch' }, { inputs: { mode: 'typo' } }), /Unknown/);
console.log('  ✓ routine selection, master/PR/release full gates, performance triggers, rollback and shadow dispatch');

const root=mkdtempSync(join(tmpdir(),'today-ci-plan-'));
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const write=(path,text)=>{mkdirSync(dirname(join(root,path)),{recursive:true});writeFileSync(join(root,path),text);};
const commit=message=>{git('add','.');git('-c','user.name=CI fixture','-c','user.email=fixture@example.invalid','commit','--no-gpg-sign','-m',message);return git('rev-parse','HEAD');};
try {
 git('init');write('index.html',before);write('sw.js',sw('2.104.0'));write('assets/calendar.js','initial');const base=commit('base');
 write('assets/calendar.js','first commit');commit('one');write('assets/poems.js','second commit');const head=commit('two');
 const eventPath=join(root,'event.json');
 const env={GITHUB_EVENT_PATH:eventPath,GITHUB_EVENT_NAME:'push',GITHUB_SHA:head};
 writeFileSync(eventPath,JSON.stringify({before:base}));
 let changes=collectChanges(root,env);assert.equal(changes.base,base);assert.deepEqual(changes.changes.map(c=>c.path).sort(),['assets/calendar.js','assets/poems.js']);
 assert.equal(createRepoPlan(root,env).mode,'selected','complete multi-commit push is considered');
 writeFileSync(eventPath,JSON.stringify({before:'0'.repeat(40)}));assert.equal(createRepoPlan(root,env).mode,'full');
 writeFileSync(eventPath,JSON.stringify({before:base,forced:true}));assert.equal(createRepoPlan(root,env).mode,'full');
 writeFileSync(eventPath,JSON.stringify({before:'b'.repeat(40)}));assert.equal(createRepoPlan(root,env).mode,'full');
 writeFileSync(eventPath,JSON.stringify({before:base}));assert.equal(createRepoPlan(root,{...env,GITHUB_SHA:base}).mode,'full');
 writeFileSync(eventPath,JSON.stringify({pull_request:{base:{sha:base},head:{sha:head}}}));
 changes=collectChanges(root,{...env,GITHUB_EVENT_NAME:'pull_request'});assert.equal(changes.base,base);assert.equal(changes.source,'pull_request');
 assert.equal(createRepoPlan(root,{...env,GITHUB_EVENT_NAME:'workflow_dispatch'}).mode,'full');
 rmSync(eventPath);
 write('assets/calendar.js','staged');git('add','assets/calendar.js');write('assets/calendar.js','unstaged too');write('assets/unknown-new.js','untracked');write('.context/generated.json','artifact');
 changes=collectChanges(root,{});assert.ok(changes.changes.some(c=>c.path==='assets/calendar.js'));assert.ok(changes.changes.some(c=>c.path==='assets/unknown-new.js'));assert.ok(!changes.changes.some(c=>c.path.startsWith('.context/')));
 assert.equal(createRepoPlan(root,{}).mode,'full','unknown untracked sources broaden local checks');
 rmSync(join(root,'assets/unknown-new.js'));git('reset','--hard','HEAD');
 // Net HEAD/worktree equality must not hide an intermediate staged runtime edit.
 write('assets/calendar.js','staged runtime');git('add','assets/calendar.js');write('assets/calendar.js','first commit');
 changes=collectChanges(root,{});assert.equal(changes.changes.filter(c=>c.path==='assets/calendar.js').length,2);
 assert.ok(createRepoPlan(root,{}).suites.includes('calendar-test'));
 git('reset','--hard','HEAD');
 // Literal-only release metadata may be staged, unstaged, or split between them.
 write('index.html',after);git('add','index.html');write('sw.js',sw('2.104.2'));
 plan=createRepoPlan(root,{});assert.equal(plan.mode,'selected');assert.ok(plan.changes.every(c=>c.kind==='release-metadata'));
 git('reset','--hard','HEAD');

 git('mv','assets/calendar.js','assets/nudge.js');changes=collectChanges(root,{});
 assert.ok(changes.changes.some(c=>c.oldPath==='assets/calendar.js'&&c.path==='assets/nudge.js'));
 plan=createRepoPlan(root,{});assert.ok(plan.groups.includes('calendar')&&plan.groups.includes('nudge'));
 git('reset','--hard','HEAD');git('rm','assets/calendar.js');assert.ok(createRepoPlan(root,{}).groups.includes('calendar'));
 assert.equal(createRepoPlan(root,{},'missing-ref').mode,'full');
 // Divergent history: a PR diff starts at the merge base, not the base tip.
 git('reset','--hard',base);git('checkout','-b','feature');write('assets/calendar.js','feature');const feature=commit('feature');
 git('checkout','-b','base-advanced',base);write('assets/about.js','base-only');const advanced=commit('base advanced');
 git('-c','user.name=CI fixture','-c','user.email=fixture@example.invalid','merge','--no-gpg-sign','--no-edit','feature');const merged=git('rev-parse','HEAD');
 writeFileSync(eventPath,JSON.stringify({pull_request:{base:{sha:advanced},head:{sha:feature}}}));
 changes=collectChanges(root,{...env,GITHUB_SHA:merged,GITHUB_EVENT_NAME:'pull_request'});
 assert.equal(changes.base,base);assert.ok(changes.changes.some(c=>c.path==='assets/calendar.js'));
 console.log('  ✓ real Git ranges: multi-commit/PR merge base, missing/forced bases, rename/delete, staged/unstaged/untracked');
} finally {rmSync(root,{recursive:true,force:true});}
console.log('✓ CI PLAN TEST PASSED');
