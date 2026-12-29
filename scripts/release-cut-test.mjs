// Release cut: notes become one release (version, About CHANGELOG, sw.js, technical changelog,
// bug numbers). Pure checks plus real Git in disposable repositories with a local bare origin.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseNote, nextVersion, highestBug, currentVersion, cut, main, NOTES } from './release-cut.mjs';
import { lines, measure as measureHours } from './dev-hours.mjs';

const index = (entries = [["3.10.3", "Newest."], ["3.10.2", "Middle."], ["3.10.1", "Oldest."]]) =>
  `<script>\nconst DEV_HOURS     = '501h';\nconst CHANGELOG = {\n${entries.map(([k, v]) => `  "${k}": "${v}",`).join('\n')}\n};\n</script>\n`;
const sw = v => `// header\nconst CACHE_VERSION  = 'today-v${v}';\nconst files = ['/'];\n`;
const changelog = '# TODAY — Changelog\n\n> intro\n\n## Older release (app v3.10.3)\n\nOld body.\n';
const bugs = '# Bugs\n\n| # | Status | Description | Reference |\n|---|---|---|---|\n| 166 | ✅ Verified | Old. | v3.10.2 |\n\n---\n\n## BUG-166 — Old\n\nOld detail.\n';
const archive = '# Archive\n\n| # | Description | Status |\n|---|---|---|\n| 120 | Older. | ✅ Verified (v2.0.0) |\n\n---\n\n## BUG-120 — x\n';
const date = '2026-12-24';
const note = (file, head, body = 'Detail.') => parseNote(file, `---\n${head}\n---\n${body}\n`);

// ── Parsing ──────────────────────────────────────────────────────────────────
const fix = note('timer-fix.md', 'bump: patch\ntitle: Habit focus timer survives (BUG-{timer})\nabout: The focus timer no longer disappears.', 'Root cause: BUG-{timer}.');
assert.equal(fix.kind, 'change'); assert.equal(fix.slug, 'timer-fix');
const bug = note('timer.md', 'bug: Habit focus loses its timer\nstatus: ✅ Verified\nsummary: The timer disappears on re-render.');
assert.equal(bug.kind, 'bug');
for (const [file, head] of [
  ['Bad_Name.md', 'bump: patch\ntitle: t\nabout: a'],
  ['x.md', 'bump: tiny\ntitle: t\nabout: a'],
  ['x.md', 'bump: patch\ntitle: t'],
  ['x.md', 'bump: patch\ntitle: t\nabout: Fixed BUG-12'],
  ['x.md', 'bump: patch\ntitle: t\nabout: Fixed `x`'],
  ['x.md', 'bump: none\ntitle: t\nabout: users never see this'],
  ['x.md', 'bump: patch\ntitle: t\nabout: a\nversion: 9.9.9'],
  ['x.md', 'bug: t\nstatus: fixed\nsummary: s'],
]) assert.throws(() => note(file, head), undefined, file + ' ' + head);
assert.throws(() => parseNote('x.md', 'no front matter'));
assert.throws(() => parseNote('x.md', '---\nbump: patch\ntitle: t\nabout: a\n---\n'), /detail/);
console.log('  ✓ notes: required fields, plain-language about line, known statuses, no stray fields');

// ── Versions and bug numbers ─────────────────────────────────────────────────
assert.equal(nextVersion('3.10.3', 'patch'), '3.10.4'); assert.equal(nextVersion('3.10.3', 'minor'), '3.11.0');
assert.equal(nextVersion('3.10.3', 'major'), '4.0.0'); assert.equal(nextVersion('3.10.3', 'none'), '3.10.3');
assert.equal(highestBug('BUG-091 BUG-166', 'fix (BUG-170)', 'nothing'), 170);
assert.equal(currentVersion(index()), '3.10.3');
assert.equal(currentVersion(index([["3.10.3", "a"]]).replace(/"/g, "'")), '3.10.3', 'single-quoted entries still read');
console.log('  ✓ versions follow the Rules table; bug numbers continue after the highest anywhere');

// ── Cut ──────────────────────────────────────────────────────────────────────
{
  const feature = note('daily.md', 'bump: minor\ntitle: Daily tasks\nabout: A new daily task.');
  const out = cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [feature, fix, bug], maxBug: 166 });
  assert.equal(out.version, '3.11.0', 'the largest bump wins');
  assert.deepEqual(out.assigned, { timer: 167 });
  const rows = out.index.match(/^ {2}".*$/gm);
  assert.equal(rows.length, 3, 'Rule 31: exactly three entries');
  assert.equal(rows[0], '  "3.11.0": "A new daily task. The focus timer no longer disappears.",');
  assert.ok(!out.index.includes('3.10.1'), 'the oldest entry drops');
  assert.ok(!/[‘’]/.test(out.index.match(/const CHANGELOG[\s\S]*?\};/)[0].replace(/"[^"]*"/g, '')), 'no curly delimiters');
  new Function(out.index.match(/<script>([\s\S]*)<\/script>/)[1]);
  assert.match(out.sw, /const CACHE_VERSION {2}= 'today-v3\.11\.0';/);
  assert.match(out.changelog, /> intro\n\n## Daily tasks \(app v3\.11\.0\)\n\nDetail\.\n\n## Habit focus timer survives \(BUG-167\) \(app v3\.11\.0\)\n\nRoot cause: BUG-167\.\n\n## Older release/);
  // Verified bugs are finished: archive only, and Bugs.md stays as it was.
  assert.equal(out.bugs, bugs);
  assert.match(out.archive, /\|---\|---\|---\|\n\| 167 \| The timer disappears on re-render\. \| ✅ Verified by its test, 2026-12-24 \(v3\.11\.0\) \|\n\| 120 /);
  assert.match(out.archive, /\n## BUG-167 — Habit focus loses its timer\n\nDetail\.\n\n---\n\n## BUG-120 — x/);
  // A bug that still needs work stays in Bugs.md, also when a verified one ships beside it.
  const open = note('open.md', 'bug: Still broken\nstatus: 🔍 Open\nsummary: Not found yet.');
  const mixed = cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [fix, bug, open], maxBug: 166 });
  assert.match(mixed.bugs, /\|---\|---\|---\|---\|\n\| 168 \| 🔍 Open \| Not found yet\. \| — \|\n\| 166 /);
  assert.match(mixed.bugs, /\n## BUG-168 — Still broken\n\nDetail\.\n\n---\n\n## BUG-166 — Old/);
  assert.ok(!mixed.bugs.includes('167') && !mixed.archive.includes('168'), 'each bug is filed in exactly one place');
}
{
  // Engineering-only: no app version, CHANGELOG or SW change.
  const docs = note('ci.md', 'bump: none\ntitle: Faster CI', 'Body.');
  const out = cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [docs], maxBug: 166 });
  assert.equal(out.appChanged, false); assert.equal(out.index, index()); assert.equal(out.sw, sw('3.10.3'));
  assert.match(out.changelog, /## Faster CI \(engineering, app v3\.10\.3 unchanged\)/);
  // A rejected bug shipped with an engineering note has no version reference.
  const rejected = note('no-fix.md', 'bug: Not fixing\nstatus: 🚫 Rejected\nsummary: Decided against.');
  assert.match(cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [docs, rejected], maxBug: 166 }).bugs, /\| 167 \| 🚫 Rejected \| Decided against\. \| — \|/);
  // A fix in an engineering cut still records which release carried it.
  const ciFix = note('ci-fix.md', 'bug: CI combiner\nstatus: ✅ Verified\nsummary: Combiner misses flat downloads.');
  assert.match(cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [docs, ciFix], maxBug: 166 }).archive, /\| 167 \| Combiner misses flat downloads\. \| ✅ Verified by its test, 2026-12-24 \(v3\.10\.3 \(engineering\)\) \|/);
}
assert.throws(() => cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [], maxBug: 1 }), /Nothing to release/);
assert.throws(() => cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [bug], maxBug: 1 }), /change note/);
assert.throws(() => cut({ index: index(), sw: sw('3.10.2'), changelog, bugs, archive, date, notes: [fix, bug], maxBug: 1 }), /sw\.js/);
assert.throws(() => cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [note('a.md', 'bump: patch\ntitle: BUG-{missing}\nabout: a')], maxBug: 1 }), /BUG-\{missing\} names no bug note/);
assert.match(cut({ index: index(), sw: sw('3.10.3'), changelog, bugs, archive, date, notes: [note('a.md', 'bump: none\ntitle: Docs', 'Write `BUG-{slug}` for a new bug.')], maxBug: 1 }).changelog, /Write `BUG-\{slug\}` for a new bug\./, 'code spans are documentation');
console.log('  ✓ cut writes three double-quoted entries, SW, changelog and bug rows/details; engineering notes leave the app version alone');

// ── Real Git: two sessions cut in parallel; the second re-cuts after dev moves ──
const temp = mkdtempSync(join(tmpdir(), 'today-cut-'));
try {
  const run = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const origin = join(temp, 'origin.git'), seed = join(temp, 'seed');
  run(temp, 'init', '-q', '--bare', '-b', 'dev', origin);
  mkdirSync(join(seed, 'memory/archive'), { recursive: true }); mkdirSync(join(seed, NOTES), { recursive: true });
  writeFileSync(join(seed, 'index.html'), index()); writeFileSync(join(seed, 'sw.js'), sw('3.10.3'));
  writeFileSync(join(seed, 'memory/Changelog.md'), changelog); writeFileSync(join(seed, 'memory/Bugs.md'), bugs);
  writeFileSync(join(seed, 'memory/archive/Bugs-archive.md'), archive);
  writeFileSync(join(seed, `${NOTES}/README.md`), 'How to write notes.\n');
  run(seed, 'init', '-q', '-b', 'dev'); run(seed, 'config', 'user.name', 'Fixture'); run(seed, 'config', 'user.email', 'f@example.invalid');
  run(seed, 'add', '.'); run(seed, 'commit', '-q', '-m', 'base'); run(seed, 'remote', 'add', 'origin', origin); run(seed, 'push', '-q', 'origin', 'dev');
  const session = name => {
    const dir = join(temp, name); run(temp, 'clone', '-q', '-b', 'dev', origin, dir);
    run(dir, 'config', 'user.name', name); run(dir, 'config', 'user.email', `${name}@example.invalid`); run(dir, 'checkout', '-q', '--detach');
    return dir;
  };
  const work = (dir, slug, head, extra = {}) => {
    writeFileSync(join(dir, `${NOTES}/${slug}.md`), `---\n${head}\n---\nDetail for ${slug}.\n`);
    for (const [path, text] of Object.entries(extra)) writeFileSync(join(dir, path), text);
    run(dir, 'add', '-A'); run(dir, 'commit', '-q', '-m', 'work: ' + slug);
  };
  const logs = [], quiet = { log: m => logs.push(m) };
  const a = session('a'), b = session('b');
  work(a, 'poem', 'bump: patch\ntitle: Poem fix\nabout: The poem stays.', { 'poem.js': 'a' });
  work(a, 'poem-bug', 'bug: Poem shows the wrong day\nstatus: ✅ Verified\nsummary: Wrong poem.');
  work(b, 'keyboard', 'bump: patch\ntitle: Keyboard fix\nabout: The input follows the keyboard.', { 'keyboard.js': 'b' });
  work(b, 'keyboard-bug', 'bug: Input hides behind the keyboard\nstatus: ✅ Verified\nsummary: Hidden input.');

  // Both cut against the same dev and claim the same number and version.
  assert.equal(main(['--dry-run'], a, quiet), 0); assert.match(logs.at(-1), /Would release v3\.10\.4/);
  assert.equal(run(a, 'status', '--porcelain'), '', 'a dry run writes nothing');
  assert.equal(main([], a, quiet), 0); assert.equal(main([], b, quiet), 0);
  assert.equal(main([], a, quiet), 0); assert.match(logs.at(-1), /already a current cut/);
  run(a, 'push', '-q', 'origin', 'HEAD:dev');
  assert.throws(() => run(b, 'push', '-q', 'origin', 'HEAD:dev'), 'git refuses the second, stale cut');

  // B cuts again: its stale cut is dropped, its work rebased, and it gets the next numbers.
  assert.equal(main([], b, quiet), 0); assert.match(logs.join('\n'), /Dropped an earlier unpublished cut/);
  run(b, 'push', '-q', 'origin', 'HEAD:dev');
  const final = join(temp, 'final'); run(temp, 'clone', '-q', '-b', 'dev', origin, final);
  const read = p => readFileSync(join(final, p), 'utf8');
  assert.deepEqual(read('index.html').match(/^ {2}"[\d.]+"/gm), ['  "3.10.5"', '  "3.10.4"', '  "3.10.3"']);
  assert.match(read('sw.js'), /today-v3\.10\.5/);
  assert.match(read('memory/archive/Bugs-archive.md'), /\| 168 \| Hidden input\. \| ✅ Verified by its test, [\d-]{10} \(v3\.10\.5\) \|\n\| 167 \| Wrong poem\. \| ✅ Verified by its test, [\d-]{10} \(v3\.10\.4\) \|/);
  assert.equal(read('memory/Bugs.md'), bugs, 'verified bugs never enter the active list');
  assert.match(read('memory/Changelog.md'), /## Keyboard fix \(app v3\.10\.5\)[\s\S]*## Poem fix \(app v3\.10\.4\)/);
  assert.ok(existsSync(join(final, 'poem.js')) && existsSync(join(final, 'keyboard.js')), 'both sessions\' work arrives');
  assert.deepEqual(execFileSync('ls', [join(final, NOTES)], { encoding: 'utf8' }).trim().split('\n'), ['README.md'], 'notes are consumed');
  assert.match(run(final, 'log', '-1', '--format=%B'), /^release: v3\.10\.5 — Keyboard fix\n\nBugs: BUG-168 \(keyboard-bug\)\n\nRelease-Cut: v3\.10\.5$/);

  // --full marks the cut for full CI (the master proof); unknown options are refused.
  const c = session('c'); work(c, 'docs', 'bump: none\ntitle: Docs only');
  assert.throws(() => main(['--fast'], c, quiet), /Unknown option/);
  assert.equal(main(['--full'], c, quiet), 0);
  assert.match(run(c, 'log', '-1', '--format=%B'), /\nRelease-Cut: v3\.10\.5\nCI-Validation: full$/);

  // Promotion: --full on the published dev head with no notes writes its own note;
  // a second --full on that cut is a no-op; an unpublished plain cut is re-cut with --full.
  {
    const p = session('p');
    assert.equal(main([], p, quiet), 0); assert.match(logs.at(-1), /already a current cut/, 'plain cut on dev: nothing to do');
    assert.equal(main(['--full'], p, quiet), 0);
    const message = run(p, 'log', '-1', '--format=%B');
    assert.match(message, /^release: v3\.10\.5 \(engineering\) — Full validation for the master promotion of v3\.10\.5\n\nRelease-Cut: v3\.10\.5\nCI-Validation: full$/);
    assert.equal(run(p, 'rev-parse', 'HEAD~1'), run(p, 'rev-parse', 'origin/dev'), 'one commit on top of dev');
    assert.equal(main(['--full'], p, quiet), 0); assert.match(logs.at(-1), /already a current cut/);
    const q = session('q'); work(q, 'tidy', 'bump: none\ntitle: Tidy');
    assert.equal(main([], q, quiet), 0); assert.doesNotMatch(run(q, 'log', '-1', '--format=%B'), /CI-Validation/);
    assert.equal(main(['--full'], q, quiet), 0); assert.match(logs.join('\n'), /cut it again with --full/);
    assert.match(run(q, 'log', '-1', '--format=%B'), /^release: v3\.10\.5 \(engineering\) — Tidy\n[\s\S]*CI-Validation: full$/);
    console.log('  ✓ --full promotes the published dev head with its own note, and re-cuts an unpublished plain cut with full validation');
  }

  // --check: reads notes only; the two problems a cut would hit late are reported now.
  {
    const chk = session('chk'); const before = run(chk, 'rev-parse', 'HEAD');
    writeFileSync(join(chk, `${NOTES}/lone-bug.md`), '---\nbug: Lone\nstatus: ✅ Verified\nsummary: s\n---\n');
    assert.throws(() => main(['--check'], chk, quiet), /add the detail below the front matter/);
    writeFileSync(join(chk, `${NOTES}/lone-bug.md`), '---\nbug: Lone\nstatus: ✅ Verified\nsummary: s\n---\nDetail.\n');
    assert.throws(() => main(['--check'], chk, quiet), /Bug notes need a change note/);
    writeFileSync(join(chk, `${NOTES}/lone-fix.md`), '---\nbump: patch\ntitle: Fix (BUG-{lone-bugg})\nabout: Fixed.\n---\nShips it.\n');
    assert.throws(() => main(['--check'], chk, quiet), /BUG-\{lone-bugg\} names no bug note/);
    writeFileSync(join(chk, `${NOTES}/lone-fix.md`), '---\nbump: patch\ntitle: Fix (BUG-{lone-bug})\nabout: Fixed.\n---\nShips it.\n');
    assert.equal(main(['--check'], chk, quiet), 0); assert.match(logs.at(-1), /Notes OK: 1 change note\(s\), 1 bug note\(s\)/);
    assert.throws(() => main(['--check', '--full'], chk, quiet), /Unknown option/);
    assert.equal(run(chk, 'rev-parse', 'HEAD'), before, '--check commits nothing');
    console.log('  ✓ --check reports a missing body, a bug without its change note and a mistyped BUG reference, without fetching or committing');
  }

  // Dev hours: each cut adds agent-active time since the ledger's `through` and updates About.
  {
    const h = session('h');
    writeFileSync(join(h, 'index.html'), readFileSync(join(h, 'index.html'), 'utf8') + "\nconst DEV_HOURS     = '533h';\n");
    writeFileSync(join(h, 'memory/dev-hours.json'), JSON.stringify({ hours: 533, through: '2026-11-29T10:00:00.000Z', method: 'fixture' }) + '\n');
    run(h, 'add', '-A'); run(h, 'commit', '-q', '-m', 'dev hours fixture');
    work(h, 'hours-docs', 'bump: none\ntitle: Docs for hours');
    const asked = [], measure = range => { asked.push(range); return 2.6; }, at = () => Date.parse('2026-11-29T15:00:00.000Z');
    assert.equal(main(['--dry-run'], h, { ...quiet, measure, now: at }), 0);
    assert.match(logs.at(-1), /Dev hours: \+2\.6h agent-active → 536h/);
    assert.match(readFileSync(join(h, 'index.html'), 'utf8'), /DEV_HOURS     = '533h'/, 'dry run writes nothing');
    assert.equal(main([], h, { ...quiet, measure, now: at }), 0);
    const ledger = JSON.parse(readFileSync(join(h, 'memory/dev-hours.json'), 'utf8'));
    assert.equal(ledger.hours, 535.6); assert.equal(ledger.through, '2026-11-29T15:00:00.000Z');
    assert.match(readFileSync(join(h, 'index.html'), 'utf8'), /DEV_HOURS     = '536h'/);
    assert.equal(asked.at(-1).since, Date.parse('2026-11-29T10:00:00.000Z'), 'counts from the last cut');
    assert.match(run(h, 'show', '--stat', '--format=', 'HEAD'), /memory\/dev-hours\.json/);
    // Unreadable logs never block a release, and their time is counted by the next cut.
    work(h, 'hours-unread', 'bump: none\ntitle: Docs while logs are unreadable');
    const later = () => Date.parse('2026-11-29T18:00:00.000Z');
    assert.equal(main([], h, { ...quiet, measure: () => { throw new Error('no logs'); }, now: later }), 0);
    const kept = JSON.parse(readFileSync(join(h, 'memory/dev-hours.json'), 'utf8'));
    assert.deepEqual([kept.hours, kept.through], [535.6, '2026-11-29T15:00:00.000Z'], 'an unread stretch is not skipped');
    // Logs are read in pieces, so their size doesn't matter: lines and letters may be split anywhere.
    const home = join(h, '.context/hours-home'), logs1 = join(home, '.claude/projects/-x-today'), log = join(logs1, 'a.jsonl');
    mkdirSync(logs1, { recursive: true });
    const rows = ['10:00', '10:10', '10:20', '11:00', '11:05'].map(t => JSON.stringify({ timestamp: `2026-11-29T${t}:00.000Z`, text: 'ş✦ '.repeat(9) }));
    writeFileSync(log, rows.join('\n'));
    for (const size of [1, 7, 64, 1 << 20]) assert.deepEqual([...lines(log, size)], rows, `read ${size} bytes at a time`);
    const since = Date.parse('2026-11-29T10:00:00.000Z');
    assert.equal(Math.round(measureHours({ since, until: later(), home }) * 60), 25, 'two stretches: 20 and 5 minutes');
    utimesSync(log, new Date(since - 1000), new Date(since - 1000));
    assert.equal(measureHours({ since, until: later(), home }), 0, 'a log untouched since then is not read');
    console.log('  ✓ dev hours: every cut adds measured agent time since the last cut; dry run writes nothing; unread logs are counted by the next one; long logs are read in pieces');
  }

  // The cut lints its own output; a failing lint leaves the worktree untouched.
  {
    const l = session('l');
    mkdirSync(join(l, 'scripts'), { recursive: true });
    writeFileSync(join(l, 'scripts/design-lint.mjs'), "import{readFileSync}from'node:fs';if(readFileSync('index.html','utf8').includes('LINTBAD'))process.exit(1);\n");
    run(l, 'add', '-A'); run(l, 'commit', '-q', '-m', 'lint fixture');
    work(l, 'bad-copy', 'bump: patch\ntitle: Bad copy\nabout: LINTBAD line.');
    const before = run(l, 'rev-parse', 'HEAD');
    assert.throws(() => main([], l, quiet), /Design lint failed on the cut/);
    assert.equal(run(l, 'rev-parse', 'HEAD'), before, 'no release commit');
    assert.equal(run(l, 'status', '--porcelain', '--untracked-files=no'), '', 'cut output restored');
    console.log('  ✓ the cut lints its About copy and refuses without leaving changes behind');
  }

  // Refusals: dirty worktree, nothing to release.
  writeFileSync(join(final, 'index.html'), 'dirty'); run(final, 'checkout', '-q', '--detach');
  assert.throws(() => main([], final, quiet), /clean worktree/);
  run(final, 'checkout', '-q', '--', 'index.html');
  assert.equal(main([], final, quiet), 0); assert.match(logs.at(-1), /already a current cut/);
  run(final, 'config', 'user.name', 'final'); run(final, 'config', 'user.email', 'final@example.invalid');
  run(final, 'commit', '-q', '--allow-empty', '-m', 'work without a note');
  assert.throws(() => main([], final, quiet), /Nothing to release/);
  console.log('  ✓ real Git: parallel cuts collide only at push; the late session re-cuts on current dev with the next version and bug number');
} finally { rmSync(temp, { recursive: true, force: true }); }

console.log('\n✓ RELEASE CUT TEST PASSED');
