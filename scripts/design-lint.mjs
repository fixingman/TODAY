// TODAY — design lint
// Answers one question before every push: does the app still follow its own
// design rules? Pure static analysis of the app shell and its local runtime
// scripts — no browser, no build step.
// Checks token hygiene (Rule 19/22), CSS hygiene, voice/vocabulary (Philosophy.md),
// emoji-selector rule (Rule 20), the no-analytics boundary (Rule 32), and a soft
// parity check for Rule 27.
//
// This is NOT the "does it match the product philosophy" review — that needs
// judgment, not regex. Start at Design.md and the design-review command for that.
// This script catches objective, mechanical violations of documented rules.
//
// Run from repo root:  node scripts/design-lint.mjs
// ~1s. No dependencies.

import { readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// TODAY_LINT_ROOT lets the regression test lint a fixture copy.
const ROOT = process.env.TODAY_LINT_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..');
const src = await readFile(join(ROOT, 'index.html'), 'utf8');
const localRuntimeScriptPaths = [...src.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
  .map(match => match[1].split(/[?#]/)[0])
  .filter(path => /^\/?assets\//.test(path))
  .map(path => path.replace(/^\//, ''));
const runtimeSources = [
  { name: 'index.html', text: src },
  ...await Promise.all(localRuntimeScriptPaths.map(async path => ({
    name: path,
    text: await readFile(join(ROOT, path), 'utf8'),
  }))),
];

let failures = 0;
let warnings = 0;
const fail = (msg) => { console.error('✗ FAIL — ' + msg); failures++; };
const warn = (msg) => { console.warn('⚠ WARN — ' + msg); warnings++; };
const ok   = (msg) => console.log('  ✓ ' + msg);

const lineOf = (str, index) => str.slice(0, index).split('\n').length;

// Replace matched text with same-length whitespace, preserving newlines (and thus
// line numbers) so later regex offsets against the ORIGINAL src stay accurate.
const blank = (text) => text.replace(/[^\n]/g, ' ');

// Comment-stripped working copy — used wherever a check must ignore text that
// never reaches the user (HTML <!-- --> and CSS/JS /* */ block comments). Line
// comments (//) are deliberately NOT stripped: distinguishing `// comment` from
// `"https://..."` inside a string needs a real tokenizer, and getting it wrong
// risks silently hiding a real violation — safer to accept occasional // noise.
const scanSrc = src
  .replace(/<!--[\s\S]*?-->/g, blank)
  .replace(/\/\*[\s\S]*?\*\//g, blank);

// uiSrc — scanSrc with `//` line comments ALSO stripped. Used only by checks
// whose rule is about *rendered UI text* (voice Rule 3, emoji Rule 20): a "!" or
// a bare emoji glyph inside a dev comment isn't a shipped-text violation. The
// `(?<![:/])` lookbehind leaves `https://` and `///` alone so real URLs in
// strings aren't truncated. scanSrc (comments-in) is still used for banned
// vocabulary, where a phrase in a comment is a deliberate early-warning signal.
const uiSrc = scanSrc.replace(/(?<![:/])\/\/[^\n]*/g, blank);

// ── Extract all <style>...</style> blocks (main doc + PiP-injected) ──────────
// Textual regex extraction against the comment-stripped copy, not DOM parsing —
// this also catches the PiP style block even though it's embedded inside a JS
// template literal (still the literal substring "<style>...</style>" in the
// source), and comment-stripping first prevents a "<style>" mention inside an
// HTML comment from being mistaken for a real opening tag.
const styleBlocks = [...scanSrc.matchAll(/<style>([\s\S]*?)<\/style>/g)]
  .map(m => ({ text: m[1], offset: m.index + '<style>'.length, src, file: 'index.html' }));
// Separate stylesheets (assets/*.css) get the same checks as inline styles (CSS
// architecture review R1, 2026-11-30): moving CSS out of the page must not move it
// out of the guardrails.
const cssFiles = (await readdir(join(ROOT, 'assets'))).filter(f => f.endsWith('.css')).sort();
for (const f of cssFiles) {
  const text = await readFile(join(ROOT, 'assets', f), 'utf8');
  styleBlocks.push({ text: text.replace(/\/\*[\s\S]*?\*\//g, blank), offset: 0, src: text, file: 'assets/' + f });
  runtimeSources.push({ name: 'assets/' + f, text });
}
const at = (block, index) => `${block.file}:${lineOf(block.src, block.offset + index)}`;

if (!styleBlocks.length) fail('no <style> blocks found — extraction regex may be broken');

// ── Check 1: hardcoded hex/rgba outside :root (Rule 19) ──────────────────────
// Excludes: :root { ... } blocks themselves (both main + PiP — PiP literals are
// a documented, intentional exception since it's an isolated document that can't
// inherit the main page's custom properties). Also excludes url(#...) SVG refs
// and CSS comments, which can contain # without being a color.
{
  let hexHits = [];
  for (const block of styleBlocks) {
    // Strip :root { ... } sub-blocks (non-greedy to first closing brace — custom
    // property declarations never contain braces, so this is safe). Comments
    // are already stripped upstream (scanSrc).
    const stripped = block.text.replace(/:root\s*\{[^}]*\}/g, blank);

    const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
    let m;
    while ((m = hexRe.exec(stripped))) {
      // url(#fragment) refs (SVG filters/gradients) aren't colors.
      const precedingText = stripped.slice(Math.max(0, m.index - 5), m.index);
      if (/url\($/.test(precedingText)) continue;
      hexHits.push({ value: m[0], line: at(block, m.index) });
    }
    const rgbaRe = /rgba?\([^)]*\)/g;
    while ((m = rgbaRe.exec(stripped))) {
      hexHits.push({ value: m[0], line: at(block, m.index) });
    }
  }
  if (hexHits.length) {
    fail(`${hexHits.length} hardcoded color(s) outside :root (Rule 19 — tokenize instead):`);
    for (const h of hexHits.slice(0, 15)) console.error(`    ${h.line}: ${h.value}`);
    if (hexHits.length > 15) console.error(`    ...and ${hexHits.length - 15} more`);
  } else {
    ok('no hardcoded hex/rgba outside :root');
  }
}

// ── Check 2: transition: all (CSS Token Health, Performance-audit.md) ────────
{
  let hits = [];
  for (const block of styleBlocks) {
    const re = /transition\s*:\s*all\b/g;
    let m;
    while ((m = re.exec(block.text))) hits.push(at(block, m.index));
  }
  if (hits.length) {
    fail(`${hits.length} "transition: all" (use specific properties): lines ${hits.join(', ')}`);
  } else {
    ok('no "transition: all"');
  }
}

// ── Check 2b: motion uses tokens (Motion.md → Timing Tokens / Easing) ────────
// Durations and curves come from --dur-* / --ease-* (WAAPI: _motionDuration /
// _motionEasing). A bare `ease-out` is the browser's gentle curve, not --ease-out.
// Deliberate exceptions carry `motion-literal: <reason>` on the same or previous line.
{
  const hits = [];
  const allowed = (lines, n) => /motion-literal:/.test(lines[n - 1] || '') || /motion-literal:/.test(lines[n - 2] || '');
  const literal = v => {
    const bare = v.replace(/var\([^)]*\)/g, '');
    const found = [];
    for (const d of bare.match(/(?<![\w.-])\d*\.?\d+m?s\b/g) || []) if (parseFloat(d) !== 0) found.push(d);
    found.push(...(bare.match(/cubic-bezier\([^)]*\)|\b(?:ease-in-out|ease-in|ease-out|ease)\b/g) || []));
    return found;
  };
  for (const { name, text } of runtimeSources) {
    const lines = text.split('\n');
    const patterns = [
      /(?:transition|animation)(?:-duration|-delay|-timing-function)?\s*:\s*([^;"'`{}]+)/g,  // CSS + inline strings
      /\.style\.transition\s*=\s*(['"`])([^'"`]*)\1/g,                                        // el.style.transition = '...'
      /\b(?:duration|delay)\s*:\s*(\d+(?:\.\d+)?)\b/g,                                          // WAAPI numeric options
      /\beasing\s*:\s*(['"])([^'"]+)\1/g,                                                     // WAAPI string easings
    ];
    patterns.forEach((re, kind) => {
      let m;
      while ((m = re.exec(text))) {
        const n = lineOf(text, m.index);
        if (allowed(lines, n)) continue;
        const value = kind === 0 ? m[1] : kind === 2 ? m[1] + 'ms' : m[2];
        const found = kind === 2 ? (parseFloat(m[1]) ? [m[1] + 'ms'] : []) : literal(value);
        if (found.length) hits.push(`${name}:${n} ${[...new Set(found)].join(' ')}`);
      }
    });
  }
  const unique = [...new Set(hits)];
  if (unique.length) {
    fail(`${unique.length} hardcoded motion values (use --dur-*/--ease-* tokens, or mark "motion-literal: <reason>"):\n    ` + unique.join('\n    '));
  } else {
    ok('motion durations and curves use tokens');
  }
}

// ── Check 3: undefined CSS var(--x) references ────────────────────────────────
{
  const defined = new Set();
  for (const block of styleBlocks) {
    const re = /--([a-zA-Z0-9-]+)\s*:/g;
    let m;
    while ((m = re.exec(block.text))) defined.add(m[1]);
  }
  const used = new Map(); // name -> first line
  for (const block of styleBlocks) {
    const re = /var\(\s*--([a-zA-Z0-9-]+)/g;
    let m;
    while ((m = re.exec(block.text))) {
      if (!used.has(m[1])) used.set(m[1], at(block, m.index));
    }
  }
  const undef = [...used.entries()].filter(([name]) => !defined.has(name));
  if (undef.length) {
    fail(`${undef.length} undefined CSS var(s) referenced:`);
    for (const [name, line] of undef) console.error(`    ${line}: var(--${name})`);
  } else {
    ok(`no undefined CSS vars (${defined.size} tokens defined, all references resolve)`);
  }
}

// ── Check 4: banned vocabulary (Philosophy.md → Vocabulary table) ────────────
// Scans the comment-stripped copy (scanSrc: block comments + HTML comments
// removed, line comments kept) for literal banned strings. Phrases are specific
// enough (multi-word, exact casing) that a stray hit in JS logic or a // comment
// is unlikely — and a banned phrase in a line comment is often about to become a
// real string anyway, so keeping those visible is deliberate.
{
  const banned = [
    'No tasks', 'All tasks done', 'Good job',
    'Clear done tasks', 'Loading…', 'Loading...',
  ];
  let hits = [];
  for (const phrase of banned) {
    let idx = -1;
    while ((idx = scanSrc.indexOf(phrase, idx + 1)) !== -1) {
      hits.push({ phrase, line: lineOf(src, idx) });
    }
  }
  if (hits.length) {
    fail(`${hits.length} banned phrase(s) from Philosophy.md Vocabulary table:`);
    for (const h of hits) console.error(`    line ${h.line}: "${h.phrase}"`);
  } else {
    ok('no banned vocabulary (Philosophy.md table)');
  }
}

// ── Check 5: exclamation marks in user-facing string literals (voice Rule 3) ─
// A letter immediately followed by "!" that isn't "!=" catches sentence-end
// exclamations both before a closing quote ("done!") AND mid-string
// ("Connected! Loading…") — the earlier ["'<]-terminated version silently
// missed the mid-string case (2 of 3 real hits). Negation (!x) and comparison
// (a !== b) put a non-letter or space before the "!", so requiring a letter
// directly before it already excludes them; the (?!=) lookahead drops "a!=b".
{
  const re = /[a-zA-Z]!(?!=)/g;
  let hits = [];
  let m;
  while ((m = re.exec(uiSrc))) {
    // "!important" starts with a non-letter delimiter, so the letter-before-!
    // requirement already excludes it; this guard is belt-and-suspenders.
    const context = uiSrc.slice(Math.max(0, m.index - 20), m.index + 20);
    if (context.includes('!important')) continue;
    hits.push(lineOf(src, m.index));
  }
  if (hits.length) {
    fail(`${hits.length} exclamation mark(s) in string literals (voice Rule: "No exclamation marks"): lines ${hits.join(', ')}`);
  } else {
    ok('no exclamation marks in string literals');
  }
}

// ── Check 6: emoji glyphs missing the U+FE0E text-presentation selector ──────
// Rule 20: any emoji-capable glyph in UI text must carry FE0E or iOS may render
// it full-colour. The signal is Unicode's own `\p{Emoji}` property — true for
// the glyphs that carry an emoji variant (ℹ ⚡ ⏱ ⚠ ↩ ↗ ☕ ⬇ …), false for
// text-only symbols that look emoji-ish but never colorize (✦ U+2726, ◎ U+25CE).
//
// (An earlier version tried to *self-calibrate* — treat any glyph the code had
// paired with FE0E somewhere as "needs it everywhere." One stray `✦︎` on a line
// shared with `⚡︎` poisoned that: it demanded FE0E on 35 correct ✦ and, worse,
// never watched ⚠/↩/↗/☕ at all because they happened to never carry it. The
// standard-library property is both correct and simpler.)
//
// ASCII digits / # / * are `\p{Emoji}` (keycap-sequence bases) but aren't our
// concern. 🍅 (session badges) and ☕ (Buy Me a Coffee CTA) are documented
// intentional emoji exceptions — both rely on full-colour rendering.
{
  const EXEMPT = new Set(['🍅', '☕']);
  const re = /\p{Emoji}/gu;
  let hits = [];
  let m;
  while ((m = re.exec(uiSrc))) {
    const ch = m[0];
    if (EXEMPT.has(ch) || /[0-9#*]/.test(ch)) continue;
    const next = uiSrc.slice(m.index + ch.length, m.index + ch.length + 8);
    if (next.startsWith('\u{FE0E}') || next.startsWith('&#xFE0E;')) continue;
    hits.push({ ch, line: lineOf(src, m.index) });
  }

  if (hits.length) {
    const glyphs = [...new Set(hits.map(h => h.ch))].join(' ');
    fail(`${hits.length} emoji-capable glyph(s) missing U+FE0E (Rule 20 — glyphs: ${glyphs}):`);
    for (const h of hits.slice(0, 15)) console.error(`    line ${h.line}: "${h.ch}"`);
    if (hits.length > 15) console.error(`    ...and ${hits.length - 15} more`);
  } else {
    ok('no emoji-capable glyphs missing the FE0E text-presentation selector');
  }
}

// ── Check 7: no third-party analytics or session replay (Rule 32) ────────────
// TODAY's privacy promise is stronger than cookie-free analytics: the task app
// has no observer-owned sessions at all. Scan the app shell and every local
// runtime script it loads. Public landing surfaces are deliberately out of scope.
{
  const hits = [];
  const externalScriptRe = /<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\//gi;
  let externalMatch;
  while ((externalMatch = externalScriptRe.exec(scanSrc))) {
    hits.push({ label: 'external script tag', file: 'index.html', line: lineOf(src, externalMatch.index) });
  }

  const analyticsMarkers = [
    { label: 'Umami', re: /\b(?:cloud|gateway)\.umami\.is\b|\bumami\.(?:track|identify)\s*\(|\bdata-website-id\s*=|\brecorder\.js\b/gi },
    { label: 'Google Analytics', re: /\b(?:googletagmanager|google-analytics)\.com\b|\bgtag\s*\(/gi },
    { label: 'analytics/replay SDK', re: /\b(?:posthog|mixpanel|plausible|hotjar|fullstory)\b(?:\.|\/|\s*\()|\bclarity\.ms\b/gi },
  ];

  for (const unit of runtimeSources) {
    const scanned = unit.text
      .replace(/<!--[\s\S]*?-->/g, blank)
      .replace(/\/\*[\s\S]*?\*\//g, blank)
      .replace(/(?<![:/])\/\/[^\n]*/g, blank);
    for (const marker of analyticsMarkers) {
      marker.re.lastIndex = 0;
      let markerMatch;
      while ((markerMatch = marker.re.exec(scanned))) {
        hits.push({ label: marker.label, file: unit.name, line: lineOf(unit.text, markerMatch.index) });
      }
    }
  }

  if (hits.length) {
    fail(`${hits.length} in-app analytics/replay marker(s) found (Rule 32 — keep acquisition analytics outside the task app):`);
    for (const hit of hits.slice(0, 15)) console.error(`    ${hit.file}:${hit.line}: ${hit.label}`);
    if (hits.length > 15) console.error(`    ...and ${hits.length - 15} more`);
  } else {
    ok(`no external analytics/replay code in app shell (${runtimeSources.length} runtime files scanned)`);
  }
}

// ── Check 8 (soft): Rule 27 render-path feature parity ───────────────────────
// taskHTML(), the Trello 7s patch path, and the two zone renderers must retain
// their shared feature contracts. This is a heuristic marker check, not real
// parity verification — WARN, not FAIL, since it can't see intent.
{
  // renderTrello() lives in assets/trello.js since v2.33.5 (Roadmap #3 extraction);
  // taskHTML() moved to assets/connections.js with the renderer extraction. Both are
  // found by brace-matching from the declaration, so indentation inside an IIFE and
  // nested blocks do not break the lookup (the old regex stopped at the first
  // column-0 brace and silently missed the indented function).
  const extractFn = (source, name) => {
    const start = source.indexOf('function ' + name + '(');
    if (start === -1) return null;
    const open = source.indexOf('{', start);
    if (open === -1) return null;
    let depth = 0;
    for (let i = open; i < source.length; i++) {
      if (source[i] === '{') depth++;
      else if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
    }
    return null;
  };
  const trelloSrc = await readFile(join(ROOT, 'assets', 'trello.js'), 'utf8');
  const connSrc   = await readFile(join(ROOT, 'assets', 'connections.js'), 'utf8');
  const zonesSrc  = await readFile(join(ROOT, 'assets', 'zones.js'), 'utf8');
  const taskHTMLMatch = [extractFn(connSrc, 'taskHTML')];
  const renderTrelloMatch = [extractFn(trelloSrc, 'renderTrello')];
  if (!taskHTMLMatch[0] || !renderTrelloMatch[0]) {
    warn('could not locate taskHTML() (assets/connections.js) and/or renderTrello() (assets/trello.js) for Rule 27 parity check — functions may have been renamed or moved');
  } else {
    const markers = ['session-count', 'badge due', 'badge checklist', 'age-bucket'];
    const missing = markers.filter(mk =>
      taskHTMLMatch[0].includes(mk) && !renderTrelloMatch[0].includes(mk)
    );
    if (missing.length) {
      warn(`renderTrello() patch path may be missing feature(s) present in taskHTML(): ${missing.join(', ')} (Rule 27 — verify manually, this is a heuristic)`);
    } else {
      ok('taskHTML() / renderTrello() feature markers match (Rule 27, heuristic)');
    }
  }

  const zoneRenderers = ['renderSoon', 'renderPast'].map(name => ({ name, source: extractFn(zonesSrc, name) }));
  const missingZoneFns = zoneRenderers.filter(item => !item.source).map(item => item.name);
  if (missingZoneFns.length) {
    warn(`could not locate zone renderer(s): ${missingZoneFns.join(', ')} (Rule 27)`);
  } else {
    const sharedMarkers = ['task-tag', 'task-text', 'role="listitem"'];
    const missing = zoneRenderers.flatMap(item => sharedMarkers
      .filter(marker => !item.source.includes(marker))
      .map(marker => `${item.name}:${marker}`));
    if (missing.length) warn(`zone renderer shared feature marker(s) missing: ${missing.join(', ')} (Rule 27)`);
    else ok('renderSoon() / renderPast() shared task markers match (Rule 27, heuristic)');
  }
}

// ── Check 9: innerHTML = with template interpolation but no esc() on same line ─
// Catches the XSS-prone pattern: element.innerHTML = `...${raw}...` where raw
// has not been passed through esc(). Empty-string clears and assignments that
// already have esc() on the same line are excluded. The cap matches the audited
// baseline; bump it only after manually verifying a new site is safe.
{
  const KNOWN_SAFE_CAP = 4;
  const hits = [];
  for (const unit of runtimeSources) {
    const lines = unit.text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!/\.innerHTML\s*=/.test(line)) continue;
      // Extract the RHS after the last = on this line
      const eqIdx = line.lastIndexOf('=');
      const rhs = line.slice(eqIdx + 1).trim();
      if (!rhs || rhs === "''" || rhs === '""' || rhs === '``') continue;
      if (line.includes('esc(')) continue;
      if (!line.includes('${')) continue;
      hits.push({ file: unit.name, line: i + 1, rhs: rhs.slice(0, 60) });
    }
  }
  if (hits.length > KNOWN_SAFE_CAP) {
    fail(`${hits.length} innerHTML assignments use template interpolation without esc() (cap ${KNOWN_SAFE_CAP}) — new sites must be audited:`);
    for (const h of hits) console.error(`    ${h.file}:${h.line}: ${h.rhs}`);
  } else {
    ok(`innerHTML interpolation sites within audited cap (${hits.length}/${KNOWN_SAFE_CAP})`);
  }
}

// ── CSS rules (shared by checks 10–11) ───────────────────────────────────────
// Splits each style block into { selector, body } rules, descending into @media /
// @supports and skipping @keyframes steps and other at-rule heads.
const cssRules = [];
for (const block of styleBlocks) {
  const stack = []; let start = 0;
  for (let i = 0; i < block.text.length; i++) {
    const c = block.text[i];
    if (c === '{') { stack.push({ head: block.text.slice(start, i).trim(), at: start }); start = i + 1; }
    else if (c === '}') {
      const open = stack.pop(); const body = block.text.slice(start, i).trim(); start = i + 1;
      if (!open || open.head.startsWith('@') || /[{}]/.test(body)) continue;
      if (stack.some(s => s.head.startsWith('@keyframes'))) continue;
      const lead = block.text.slice(open.at).search(/\S/);
      cssRules.push({ block, selector: open.head.replace(/\s+/g, ' '), body, where: at(block, open.at + Math.max(lead, 0)) });
    }
  }
}

// ── Check 10: CSS ownership (CSS architecture review, T5) ───────────────────
// A screen's styles live in the file of the screen that renders the markup. Each
// feature file lists the class/id tokens it owns; a rule using one of those tokens
// anywhere else (the page's inline styles or another feature file) fails, so a
// screen's styles cannot drift back into index.html or be split across files.
// Shell pieces that are on screen at start (the Explore sheet and scrim, the
// meeting pill on the main list) stay inline and are listed as exceptions.
// When a screen moves to its own file, add its entry here in the same change.
{
  const OWNERS = {
    'assets/capture.css': {
      own: [/^#voicePill$/, /^\.voice-pill/, /^#voiceCapturePill$/, /^\.vc-/, /^#meetingOverlay$/, /^#meetingItems$/, /^\.meeting-/],
      except: [/^\.meeting-pill-/, /^\.meeting-name-prompt/],
    },
    'assets/exploration.css': {
      own: [/^\.ex-/],
      except: [/^\.ex-(sheet|scrim|hide|open|closing|task-active|view)\b/],
    },
    'assets/memory-view.css': {
      own: [/^#memory(Content|Kept|Coverage|Footer)$/, /^\.memory-/, /^\.reflection-(reading|feedback-manage|wording|reaction)$/, /^\.dream-recurrence/],
      // Rows and actions Explore shares stay inline under "Shared components".
      except: [/^\.memory-(type-name|item|item-text|item-btn)$/],
    },
    'assets/triage.css': {
      own: [/^#triage(Overlay|Title|List|Complete|Summary|Reflection|UndoBtn|Countdown)$/, /^\.triage-/,
        /^\.reflection-(intro|consent|question|feeling|confirmed|choice)/],
      // The bar, its buttons and the reason rows the task list reuses stay inline.
      except: [/^\.triage-(btn|msg|reason-row|reason-btn)$/],
    },
    'assets/connections.css': {
      own: [/^\.offline-banner/, /^\.connections?-/, /^#(pwaInstallSection|aiConfigSection|meetingNameInput)$/,
        /^\.conn-(check|default)$/, /^\.btn-forget$/, /^\.name-(card|chip)/],
      // Explore restyles the panel it mounts in its own sheet (scoped under .ex-content).
      guests: ['assets/exploration.css'],
    },
    'assets/habits.css': {
      own: [/^\.ht-/, /^\.habit/, /^#habit/],
      // Explore and focus mode mention a habit while Habits is closed; their rules stay inline.
      guests: ['assets/exploration.css'],
    },
  };
  const ownerOf = token => Object.entries(OWNERS)
    .find(([, o]) => o.own.some(r => r.test(token)) && !(o.except || []).some(r => r.test(token)))?.[0];
  const missingFiles = Object.keys(OWNERS).filter(f => !styleBlocks.some(b => b.file === f));
  if (missingFiles.length) fail(`CSS ownership map names missing file(s): ${missingFiles.join(', ')}`);
  // Rules that deliberately span every screen (one property for all text inputs).
  const SPANNING = [/^\.add-task-input, \.habit-input, \.habit-edit-input, \.ai-key-input,/,
    /\.task\b.*\.habit\b|\.habit\b.*\.task\b/, /\.focusing|focus-locked|\.ex-sheet/];
  const hits = [];
  for (const rule of cssRules) {
    if (rule.block.file === 'index.html' && SPANNING.some(r => r.test(rule.selector))) continue;
    for (const token of new Set(rule.selector.match(/[.#][a-zA-Z][\w-]*/g) || [])) {
      const owner = ownerOf(token);
      if (owner && owner !== rule.block.file && !(OWNERS[owner].guests || []).includes(rule.block.file)) hits.push(`${rule.where}: ${token} belongs in ${owner} (${rule.selector.slice(0, 70)})`);
    }
  }
  if (hits.length) {
    fail(`${hits.length} CSS rule(s) outside the file that owns their screen (move them, or add a shell exception in the ownership map):`);
    for (const h of hits) console.error('    ' + h);
  } else ok(`CSS ownership: ${Object.keys(OWNERS).length} feature files, no owned selector elsewhere`);
}

// ── Check 11: CSS ceilings (CSS architecture review, T5) ────────────────────
// Counts that may only fall: rules with an #id selector (specificity that invites
// overrides), !important, and repeated rule bodies (3+ identical declarations under
// another selector: copies drift apart). Above a ceiling fails; below it fails too,
// asking for the ceiling to be lowered in the same change, so a gain cannot be lost.
{
  const CEILINGS = { idRules: 174, important: 28, repeatedBodies: 27 };
  const seen = new Map();
  let idRules = 0, important = 0, repeatedBodies = 0;
  for (const block of styleBlocks) important += (block.text.match(/!important/g) || []).length;
  for (const rule of cssRules) {
    if (/#[a-zA-Z]/.test(rule.selector)) idRules++;
    const decl = rule.body.split(';').map(d => d.trim().replace(/\s+/g, ' ')).filter(Boolean).sort();
    if (decl.length < 3) continue;
    const key = decl.join(';');
    if (seen.has(key)) repeatedBodies++; else seen.set(key, rule.where);
  }
  const counts = { idRules, important, repeatedBodies };
  for (const [name, ceiling] of Object.entries(CEILINGS)) {
    const n = counts[name];
    if (n > ceiling) fail(`CSS ceiling: ${name} ${n} > ${ceiling} — don't add more; reuse a class or a shared rule`);
    else if (n < ceiling) fail(`CSS ceiling: ${name} fell to ${n} — lower CEILINGS.${name} in scripts/design-lint.mjs to ${n}`);
  }
  if (Object.entries(CEILINGS).every(([k, c]) => counts[k] === c))
    ok(`CSS ceilings held: ${idRules} #id rules, ${important} !important, ${repeatedBodies} repeated bodies`);
}

console.log('');
if (failures) {
  console.error(`✗ DESIGN LINT FAILED — ${failures} check(s) failed${warnings ? `, ${warnings} warning(s)` : ''}`);
  process.exit(1);
} else {
  console.log(`✓ DESIGN LINT PASSED${warnings ? ` (${warnings} warning(s) — review manually)` : ''}`);
}
