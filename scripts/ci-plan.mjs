// Deterministic change selection. The full runner remains the release authority.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdirSync, lstatSync, realpathSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUITE, EXCLUDED, GROUPS, BASE, DOC_BASE } from './ci-policy.mjs';
import { STYLE_SCOPES, STYLE_SUITES, MARKUP_SCOPES, ownerOf } from './css-owners.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OWNERS = new Map(Object.entries(GROUPS).flatMap(([name, group]) => group.files.map(path => [path, name])));
const suiteOwner = new Map(Object.entries(GROUPS).flatMap(([name, group]) => group.suites.map(suite => [suite, name])));
// Reviewed reusable instructions and blank templates; no app imports.
// New files remain unknown until explicitly reviewed here.
const SKILL_DOCUMENTATION = new Set([
  'life-skill/INSTALL.md', 'life-skill/PACKAGE-CONTENTS.md', 'life-skill/README.md', 'life-skill/SKILL.md',
  'life-skill/references/app-integration-sync.md', 'life-skill/references/framework.md',
  'life-skill/references/source-notes.md', 'life-skill/references/state-format.md',
  'life-skill/references/today-integration.md', 'life-skill/templates/experiment-journal.md',
  'life-skill/templates/handoff.md', 'life-skill/templates/review.md', 'life-skill/templates/state.json',
]);
const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', timeout: 10000,
  maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

export function classifyPath(path) {
  if (OWNERS.has(path)) return { kind: 'group', group: OWNERS.get(path) };
  if (path.startsWith('scripts/') && path.endsWith('-test.mjs')) {
    const suite = path.slice(8, -4);
    if (SUITE.includes(suite)) return { kind: 'test', group: suiteOwner.get(suite), suite };
    if (Object.hasOwn(EXCLUDED, suite)) return { kind: 'tooling', group: 'tooling' };
    return { kind: 'unknown', reason: 'unregistered test' };
  }
  if (path.startsWith('scripts/visual-baselines/')) return { kind: 'group', group: 'accessibility' };
  if (path.startsWith('scripts/') || path.startsWith('.github/') || path.startsWith('.claude/') || path.startsWith('.conductor/') ||
      ['.gitignore','skills-lock.json','TODAY-dev-server.command'].includes(path)) return { kind: 'tooling', group: 'tooling' };
  if (/^assets\/seasons\/(?:t\d{2}|\d{2}b?)-(?:wide|tall)\.webp$/.test(path)) return { kind: 'group', group: 'seasons' };
  if (/^assets\/share\/(?:t\d{2}|\d{2}b?)\.jpg$/.test(path)) return { kind: 'group', group: 'seasons' };
  if (path.startsWith('assets/vendor/') || path.startsWith('fonts/') || path.startsWith('assets/splash/') ||
      /^assets\/[^/]+\.(png|svg|ico)$/.test(path) || ['netlify.toml'].includes(path)) return { kind: 'group', group: 'foundation' };
  if (path === 'memory/performance-baseline.json' || path === 'memory/Performance-audit.md') return { kind: 'performance', group: 'tooling' };
  if (/^output\/(?:habit-(?:context|moments)|habits-layout|life-exploration|memory-landing)\//.test(path)) return { kind: 'prototype', reason: 'isolated non-shipping study; no app imports' };
  if (SKILL_DOCUMENTATION.has(path) || ['README.md','Design.md','CLAUDE.md'].includes(path) || /^(docs|memory)\/.+\.md$/.test(path) ||
      path.startsWith('docs/media/') || path.startsWith('video/')) return { kind: 'documentation' };
  if (path === 'memory/validate-files.sh') return { kind: 'tooling', group: 'tooling' };
  // Dev-hours ledger, written by release:cut (scripts/dev-hours.mjs).
  if (path === 'memory/dev-hours.json') return { kind: 'tooling', group: 'tooling' };
  return { kind: 'unknown', reason: 'unclassified path' };
}

export function auditPolicy(paths = []) {
  const problems = [];
  const owners = new Map();
  for (const [name, group] of Object.entries(GROUPS)) {
    for (const dependency of group.dependents || []) if (!GROUPS[dependency]) problems.push(`${name}: unknown dependent ${dependency}`);
    for (const suite of group.suites) {
      if (!SUITE.includes(suite)) problems.push(`${name}: unknown suite ${suite}`);
      if (owners.has(suite)) problems.push(`${suite}: multiple owners`);
      owners.set(suite, name);
    }
  }
  for (const suite of SUITE) if (!owners.has(suite)) problems.push(`${suite}: missing owner`);
  for (const suite of BASE) if (!SUITE.includes(suite)) problems.push(`unknown base suite ${suite}`);
  if (new Set(SUITE).size !== SUITE.length) problems.push('duplicate suite');
  const files = Object.values(GROUPS).flatMap(group => group.files);
  if (new Set(files).size !== files.length) problems.push('multiple path owners');
  for (const path of paths) if (classifyPath(path).kind === 'unknown') problems.push(`unclassified path: ${path}`);
  return problems;
}

// Detect newly introduced literal module consumers. This audits the explicit
// dependency policy; it never learns or silently changes the execution plan.
export function auditConsumers(root = ROOT) {
  const modules = new Map(), sources = [], problems = new Set();
  for (const [name,group] of Object.entries(GROUPS)) {
    for (const path of group.files.filter(path=>path.startsWith('assets/')&&path.endsWith('.js'))) {
      let source; try {source=readFileSync(join(root,path),'utf8');}
      catch {problems.add(`missing module: ${path}`);continue;}
      sources.push({name,path,source});
      for (const match of source.matchAll(/Today\.define\(\s*['"]([^'"]+)['"]/g)) modules.set(match[1],{name,path});
    }
  }
  for (const consumer of sources) {
    for (const match of consumer.source.matchAll(/Today\.use\(\s*['"]([^'"]+)['"]/g)) {
      const producer=modules.get(match[1]);
      // Dynamic/inline registry modules live behind the foundation full boundary.
      if (!producer || producer.name===consumer.name) continue;
      const selected=planChanges([{path:producer.path}]).suites;
      for (const suite of GROUPS[consumer.name].suites) if (!selected.includes(suite))
        problems.add(`${producer.path} -> ${consumer.path}: missing ${suite}`);
    }
  }
  return [...problems].sort();
}

// Accept literal declarations only. Everything outside these exact regions must
// remain byte-identical; no evaluation of source text or fuzzy diff exemption.
const LITERAL = String.raw`(?:'(?:[^'\\\r\n]|\\(?:['"\\bfnrtv0]|x[\da-fA-F]{2}|u[\da-fA-F]{4}))*'|"(?:[^"\\\r\n]|\\(?:['"\\bfnrtv0]|x[\da-fA-F]{2}|u[\da-fA-F]{4}))*")`;
export function metadata(source, path) {
  if (typeof source !== 'string') return null;
  if (path === 'sw.js') {
    if ([...source.matchAll(/\b(?:const|let|var)\s+CACHE_VERSION\b/g)].length !== 1) return null;
    const matches = [...source.matchAll(/^const CACHE_VERSION\s*=\s*(['"])today-v(\d+\.\d+\.\d+)\1;$/gm)];
    if (matches.length !== 1) return null;
    return { version: matches[0][2], normalized: source.replace(matches[0][0], 'const CACHE_VERSION = __CI_METADATA__;') };
  }
  if (path !== 'index.html') return null;
  for (const name of ['CHANGELOG','DEV_HOURS']) {
    if ([...source.matchAll(new RegExp('\\b(?:const|let|var)\\s+' + name + '\\b','g'))].length !== 1) return null;
  }
  const matches = [...source.matchAll(/^const CHANGELOG = \{([\s\S]*?)^\};$/gm)];
  const hours = [...source.matchAll(/^const DEV_HOURS\s*=\s*(['"])\d+(?:\.\d+)?h\1;$/gm)];
  if (matches.length !== 1 || hours.length !== 1) return null;
  // Keys may use either quote style; release-cut writes double quotes.
  const row = new RegExp(String.raw`\s*(['"])(\d+\.\d+\.\d+)\1:\s*${LITERAL}\s*,`, 'g');
  const rows = [...matches[0][1].matchAll(row)];
  if (!rows.length || rows.length > 3 || matches[0][1].replace(row, '').trim() || new Set(rows.map(row => row[2])).size !== rows.length) return null;
  return { version: rows[0][2], normalized: source.replace(matches[0][0], 'const CHANGELOG = __CI_METADATA__;').replace(hours[0][0], 'const DEV_HOURS = __CI_METADATA__;') };
}

// ── Contextual style selection ───────────────────────────────────────────────
// A screen's stylesheet can only style that screen (design-lint ownership), so a
// change to it runs the suites of the screens that show its markup plus the style
// checks, instead of every suite. index.html is read by location: a changed line in
// a rule whose selectors all name owned tokens, or inside a screen's markup
// (MARKUP_SCOPES), maps to that screen's file; anything else (scripts, head, shared
// styles, a rule spanning screens) stays a full run.
const blankLine = line => !line.trim() || /^\s*(\/\*.*\*\/|<!--.*-->)\s*$/.test(line);
function changedLines(before, after) {
  const a = before.split('\n'), b = after.split('\n');
  let start = 0; while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length, endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const n = endA - start, m = endB - start;
  if (n * m > 4e6) return null; // too large to place reliably: full run
  const lcs = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    lcs[i][j] = a[start + i] === b[start + j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const removed = [], added = [];
  for (let i = 0, j = 0; i < n || j < m;) {
    if (i < n && j < m && a[start + i] === b[start + j]) { i++; j++; }
    else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) added.push(start + j++);
    else removed.push(start + i++);
  }
  return { a, b, removed, added };
}
export function pageMap(lines) {
  const region = new Array(lines.length).fill('head'), rules = [], scopes = [];
  let mode = 'head', styleStart = -1, body = false;
  lines.forEach((line, i) => {
    if (/<body\b/.test(line)) body = true;
    if (mode === 'head' && /<style>/.test(line)) { mode = 'style'; styleStart = i; region[i] = 'style'; if (!/<\/style>/.test(line)) return; }
    if (mode === 'head' && /<script\b/.test(line) && !/<\/script>/.test(line)) { mode = 'script'; region[i] = 'script'; return; }
    if (mode === 'style') { region[i] = 'style'; if (/<\/style>/.test(line)) { rules.push(...cssRuleLines(lines, styleStart, i)); mode = 'head'; } return; }
    if (mode === 'script') { region[i] = 'script'; if (/<\/script>/.test(line)) mode = 'head'; return; }
    region[i] = /<script\b|<style>/.test(line) ? 'script' : body ? 'markup' : 'head';
  });
  for (const [id, file] of Object.entries(MARKUP_SCOPES)) {
    const at = lines.findIndex(line => new RegExp(`\\bid="${id}"`).test(line));
    if (at < 0) continue;
    const tag = lines[at].match(new RegExp(`<([a-z]+)[^>]*\\bid="${id}"`))?.[1];
    if (!tag) continue;
    let depth = 0;
    for (let i = at; i < lines.length; i++) {
      const text = i === at ? lines[i].slice(lines[i].search(new RegExp(`<${tag}[^>]*\\bid="${id}"`))) : lines[i];
      depth += (text.match(new RegExp(`<${tag}\\b`, 'g')) || []).length - (text.match(new RegExp(`</${tag}>`, 'g')) || []).length;
      if (depth <= 0) { scopes.push({ from: at, to: i, file }); break; }
    }
  }
  return { region, rules, scopes };
}
function cssRuleLines(lines, from, to) {
  const out = [], stack = [];
  let head = '', headStart = from;
  for (let i = from; i <= to; i++) {
    const text = lines[i].replace(/\/\*.*?\*\//g, '').replace(/<\/?style>/g, '');
    for (const c of text) {
      if (c === '{') { stack.push({ head: head.trim(), start: headStart }); head = ''; headStart = i; }
      else if (c === '}') { const open = stack.pop(); if (open && !open.head.startsWith('@')) out.push({ from: open.start, to: i, selector: open.head }); head = ''; headStart = i; }
      else { if (!head.trim() && c.trim()) headStart = i; head += c; }
    }
    head += ' ';
  }
  return out;
}
function styleFilesFor(selector) {
  const files = new Set();
  for (const part of selector.split(',')) {
    const owned = (part.match(/[.#][a-zA-Z][\w-]*/g) || []).map(ownerOf).filter(Boolean);
    if (!owned.length) return null; // this part styles something no screen owns
    owned.forEach(file => files.add(file));
  }
  return files.size ? files : null;
}
export function lineFiles(map, lines, i) {
  if (blankLine(lines[i])) return new Set();
  if (map.region[i] === 'style') {
    const rule = map.rules.filter(r => r.from <= i && i <= r.to).sort((x, y) => (x.to - x.from) - (y.to - y.from))[0];
    return rule ? styleFilesFor(rule.selector.replace(/\s+/g, ' ')) : null;
  }
  if (map.region[i] === 'markup') {
    const scope = map.scopes.filter(s => s.from <= i && i <= s.to).sort((x, y) => (x.to - x.from) - (y.to - y.from))[0];
    return scope && scope.from < i && i < scope.to ? new Set([scope.file]) : null;
  }
  return null;
}
export function pageStyleScope(before, after) {
  const diff = changedLines(before, after);
  if (!diff) return null;
  const maps = { a: pageMap(diff.a), b: pageMap(diff.b) }, files = new Set();
  for (const [side, indexes] of [['a', diff.removed], ['b', diff.added]]) for (const i of indexes) {
    const found = lineFiles(maps[side], diff[side], i);
    if (!found) return null;
    found.forEach(file => files.add(file));
  }
  return files.size ? [...files].sort() : null;
}

// ── Test and tool changes ────────────────────────────────────────────────────
// Editing a test can only change that test; editing a dev tool can only change the
// tests that load it. So scripts/*.mjs changes run the suites whose test file reaches
// the changed file through static imports or by spawning it, not every suite. The
// scripts that select, run or record tests (and anything they load) stay full, as
// do package files, workflows and anything new or removed.
const RUNNER_CORE = ['ci-plan.mjs', 'ci-policy.mjs', 'css-owners.mjs', 'test-all.mjs', 'ci-execution.mjs', 'ci-shards.mjs',
  'ci-final.mjs', 'ci-invariants.mjs', 'release-evidence.mjs', 'test-browser.mjs', 'browser-fixture.mjs',
  'install-ci-browser.mjs'];
let scriptGraph = null;
function scriptUsers(root) {
  if (scriptGraph?.root === root) return scriptGraph.users;
  const dir = join(root, 'scripts'), users = new Map();
  let names = [];
  try { names = readdirSync(dir).filter(name => name.endsWith('.mjs')); } catch { names = []; }
  for (const name of names) {
    let text = ''; try { text = readFileSync(join(dir, name), 'utf8'); } catch { continue; }
    const used = new Set([...text.matchAll(/(?:from|import\()\s*['"]\.\/([\w.-]+\.mjs)['"]/g)].map(m => m[1]));
    for (const m of text.matchAll(/['"`](?:scripts\/)?([\w.-]+\.mjs)['"`]/g)) if (m[1] !== name && names.includes(m[1])) used.add(m[1]);
    for (const dep of used) { if (!users.has(dep)) users.set(dep, new Set()); users.get(dep).add(name); }
  }
  scriptGraph = { root, users, names };
  return users;
}
// Suites to run for a changed script, or null for a full run.
export function scriptScope(path, root = ROOT) {
  const name = path.slice('scripts/'.length);
  if (!/^[\w.-]+\.mjs$/.test(name) || !existsSync(join(root, path))) return null;
  const users = scriptUsers(root), seen = new Set([name]), queue = [name];
  while (queue.length) for (const user of users.get(queue.shift()) || []) if (!seen.has(user)) { seen.add(user); queue.push(user); }
  if ([...seen].some(file => RUNNER_CORE.includes(file))) return null;
  return SUITE.filter(suite => seen.has(suite + '.mjs'));
}

export function planChanges(changes, { fallback = [], sources = {}, base = null, head = null, source = 'fixture' } = {}) {
  const reasons = [...fallback], selected = new Set(BASE), groups = new Set(), entries = [];
  let full = reasons.length > 0, performance = full;
  const versions = ['index.html','sw.js'].map(path => metadata(sources[path], path)?.version);
  const metadataAgrees = versions[0] && versions[0] === versions[1];
  function include(name, via) {
    if (groups.has(name)) return;
    if (!GROUPS[name]) { full = true; reasons.push(`missing group: ${name}`); return; }
    groups.add(name);
    reasons.push(`${name}: ${via}`);
    GROUPS[name].suites.forEach(suite => selected.add(suite));
    (GROUPS[name].dependents || []).forEach(dependent => include(dependent, `dependent of ${name}`));
  }
  for (const change of changes) {
    for (const path of new Set([change.oldPath, change.path].filter(Boolean))) {
      if (['index.html','sw.js'].includes(path) && path === change.path && !change.oldPath && metadataAgrees) {
        const before = metadata(change.before, path), after = metadata(change.after, path);
        if (before && after && before.normalized === after.normalized) {
          entries.push({ path, kind: 'release-metadata', reason: 'literal declarations only; runtime unchanged' });
          selected.add('about-test'); selected.add('service-worker-test');
          continue;
        }
      }
      // A screen's stylesheet, or index.html lines owned by screens: those screens only.
      const styleFiles = STYLE_SCOPES[path] && path === change.path && !change.oldPath ? [path]
        : path === 'index.html' && path === change.path && !change.oldPath && typeof change.before === 'string' && typeof change.after === 'string'
          ? pageStyleScope(metadata(change.before, path)?.normalized ?? change.before, metadata(change.after, path)?.normalized ?? change.after) : null;
      if (styleFiles) {
        entries.push({ path, kind: 'styles', files: styleFiles });
        for (const file of styleFiles) for (const name of STYLE_SCOPES[file]) {
          groups.add(name); reasons.push(`${name}: styles in ${path === file ? file : path + ' owned by ' + file}`);
          GROUPS[name].suites.forEach(suite => selected.add(suite));
        }
        STYLE_SUITES.forEach(suite => selected.add(suite));
        continue;
      }
      const classification = classifyPath(path);
      const scripted = (classification.kind === 'test' || classification.kind === 'tooling') && path === change.path && !change.oldPath
        && path.startsWith('scripts/') ? scriptScope(path) : null;
      if (scripted) {
        entries.push({ path, kind: 'script', suites: scripted });
        scripted.forEach(suite => selected.add(suite));
        reasons.push(`${path}: ${scripted.length ? 'suites that load it: ' + scripted.join(', ') : 'no suite loads it'}`);
        continue;
      }
      entries.push({ path, stage: change.stage || null, ...classification });
      if (['documentation','prototype'].includes(classification.kind)) continue;
      if (classification.kind === 'unknown') { full = true; performance = true; reasons.push(`${path}: ${classification.reason}`); continue; }
      const group = GROUPS[classification.group];
      include(classification.group, path);
      if (classification.suite) selected.add(classification.suite);
      if (group.full || classification.kind === 'performance') { full = true; reasons.push(`${path}: shared ${classification.group} boundary`); }
      if (group.performance || classification.kind === 'performance' || /performance|ci-(?:plan|policy)|workflows/.test(path)) performance = true;
    }
  }
  if (!changes.length && !full) reasons.push('no source changes; invariant checks still run');
  const policyErrors = auditPolicy();
  if (policyErrors.length) { full = true; performance = true; reasons.push(...policyErrors); }
  const docsOnly = !full && changes.length > 0 && entries.every(entry => ['documentation','prototype'].includes(entry.kind));
  if (docsOnly) reasons.push('documentation-only: syntax, release metadata, payload, memory, whitespace and inventory checks');
  const suites = SUITE.filter(suite => full || (docsOnly ? DOC_BASE.includes(suite) : selected.has(suite)));
  return { schema: 1, mode: full ? 'full' : 'selected', base, head, source, suites, totalSuites: SUITE.length,
    performance, docsOnly, groups: [...groups].sort(), reasons: [...new Set(reasons)], changes: entries };
}

export function collectChanges(root = ROOT, env = process.env, baseRef) {
  let base, head, working = !env.GITHUB_EVENT_PATH;
  try {
    head = git(root, ['rev-parse','HEAD']).trim();
    if (!working) {
      const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
      if (env.GITHUB_SHA !== head) throw new Error('checkout does not match event SHA');
      if (env.GITHUB_EVENT_NAME === 'push') {
        if (event.forced) throw new Error('force push requires full validation');
        if (!/^[a-f0-9]{40,64}$/i.test(event.before || '') || /^0+$/.test(event.before)) throw new Error('missing/new-branch push base');
        base = event.before;
        git(root, ['merge-base','--is-ancestor',base,head]);
      } else if (env.GITHUB_EVENT_NAME === 'pull_request') {
        const pr = event.pull_request;
        if (![pr?.base?.sha,pr?.head?.sha].every(sha => /^[a-f0-9]{40,64}$/i.test(sha || ''))) throw new Error('invalid PR base/head');
        base = git(root, ['merge-base',pr.base.sha,pr.head.sha]).trim();
        git(root, ['merge-base','--is-ancestor',base,head]);
      } else throw new Error('event has no safe selection base');
    } else base = git(root, ['rev-parse','--verify','--end-of-options',`${baseRef || 'HEAD'}^{commit}`]).trim();
    const changes = [];
    const ranges = working ? [
      { args: ['--cached',base], stage: 'staged' },
      { args: [], stage: 'unstaged' },
    ] : [{ args: [base,head], stage: 'committed' }];
    for (const range of ranges) {
      const tokens = git(root, ['diff','--no-ext-diff','--no-textconv','--name-status','-z','-M',...range.args,'--']).split('\0');
      for (let i = 0; i < tokens.length && tokens[i];) {
        const status = tokens[i++], first = tokens[i++];
        if (!first) throw new Error('malformed git diff');
        const renamed = /^[RC]/.test(status), path = renamed ? tokens[i++] : first;
        if (!path) throw new Error('malformed rename');
        changes.push({ status, path, stage: range.stage, ...(renamed ? { oldPath: first } : {}) });
      }
    }
    if (working) {
      for (const path of git(root, ['ls-files','--others','--exclude-standard','-z']).split('\0').filter(Boolean)) {
        if (!path.startsWith('.context/') && !changes.some(change => change.path === path)) changes.push({ status: 'A', path });
      }
    }
    const content = (path, revision = null) => {
      try {
        if (revision || !working) return git(root, ['show',`${revision === 'index' ? '' : revision || head}:${path}`]);
        return lstatSync(join(root,path)).isFile() ? readFileSync(join(root,path),'utf8') : null;
      } catch { return null; }
    };
    for (const change of changes) if (['index.html','sw.js'].includes(change.path)) {
      change.before = content(change.oldPath || change.path, change.stage === 'unstaged' ? 'index' : base);
      change.after = content(change.path, change.stage === 'staged' ? 'index' : null);
    }
    return { changes, sources: Object.fromEntries(['index.html','sw.js'].map(path => [path,content(path)])), base, head, source: working ? 'working-tree' : env.GITHUB_EVENT_NAME };
  } catch (error) {
    return { changes: [], base: base || null, head: head || null, source: working ? 'working-tree' : env.GITHUB_EVENT_NAME,
      fallback: [`unavailable/unsafe change base: ${error.message.split('\n')[0].slice(0,180)}`] };
  }
}
export function createRepoPlan(root = ROOT, env = process.env, baseRef) {
  const { changes, ...context } = collectChanges(root, env, baseRef);
  return planChanges(changes, context);
}
// Includes new files git does not track yet, so a missing classification fails before the commit.
export function trackedPaths(root = ROOT) {
  return git(root, ['ls-files','--cached','--others','--exclude-standard','-z']).split('\0')
    .filter(path => path && !path.startsWith('.context/')); // test evidence; only some checkouts ignore it
}
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  for (let i=0;i<args.length;i+=2) {
    if (!['--out','--base'].includes(args[i]) || !args[i+1] || args[i+1].startsWith('--') || args.indexOf(args[i]) !== i)
      throw new Error('Usage: ci-plan.mjs [--out file] [--base ref]');
  }
  const value = flag => args.includes(flag) ? args[args.indexOf(flag)+1] : null;
  const plan = createRepoPlan(ROOT, process.env, value('--base'));
  const out = resolve(value('--out') || join(ROOT,'.context/ci-plan.json'));
  mkdirSync(dirname(out),{recursive:true}); writeFileSync(out,JSON.stringify(plan,null,2)+'\n');
  console.log(`${plan.mode}: ${plan.suites.length}/${plan.totalSuites} suites; performance ${plan.performance ? 'required' : 'release/nightly only'}. Plan: ${out}`);
  for (const reason of plan.reasons) console.log(`  ${reason}`);
}
