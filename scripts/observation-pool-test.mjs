// Direct unit tests for the 12c observation-pool candidate builders.
// Pure module, no DOM — thresholds are testable without a browser, which is the
// property Phase 1 must preserve.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const {
  _weekReflectionTextIsGrounded,
  _buildOutcomeCandidates,
  _buildObservationCandidates,
  _buildWeekShapeFallback,
  _buildWeekCandidates,
  _observationNoveltyGate,
  _observationGateExplain,
  _observationEligibleFor,
  _observationPoolAudit,
} = require(join(ROOT, 'assets/week-reflection-policy.js'));

let passed = 0, failed = 0;
function test(label, assertion) {
  try {
    if (!assertion()) throw new Error('assertion returned false');
    console.log('  ✓ ' + label);
    passed++;
  } catch (error) {
    console.error('  ✗ ' + label + ' — ' + error.message);
    failed++;
  }
}

const TODAY = '2026-09-01';
const ago = n => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};
const out = (o) => ({
  id: o.id || ('t' + Math.random()),
  date: o.date || ago(3),
  outcome: o.outcome || 'done',
  obligation: !!o.obligation,
  focusSessions: o.focusSessions || 0,
  ...(o.reason ? { reason: o.reason } : {}),
});
const kinds = list => list.map(c => c.kind);
const find = (list, k) => list.find(c => c.kind === k);

console.log('\nobservation pool — candidate builders\n');

// ── focus-vs-obligation ─────────────────────────────────────────────────────
const focusSplit = [
  out({ focusSessions: 2 }), out({ focusSessions: 2 }), out({ focusSessions: 1 }),
  out({ obligation: true }), out({ obligation: true }),
];
test('focus-vs-obligation fires when all focus went to chosen work', () =>
  !!find(_buildOutcomeCandidates(focusSplit, TODAY), 'focus-vs-obligation'));

test('focus-vs-obligation states both sides in its evidence', () => {
  const c = find(_buildOutcomeCandidates(focusSplit, TODAY), 'focus-vs-obligation');
  return c.evidence.includes('5 focus sessions') && c.evidence.includes('2 framed as');
});

test('focus-vs-obligation is silent when obligations also got focus', () =>
  !find(_buildOutcomeCandidates(
    focusSplit.concat([out({ obligation: true, focusSessions: 1 })]), TODAY), 'focus-vs-obligation'));

test('focus-vs-obligation needs observations on both sides', () =>
  !find(_buildOutcomeCandidates(
    [out({ focusSessions: 3 }), out({ focusSessions: 3 })], TODAY), 'focus-vs-obligation'));

test('focus-vs-obligation ignores outcomes older than 30 days', () =>
  !find(_buildOutcomeCandidates(
    focusSplit.map(o => ({ ...o, date: ago(45) })), TODAY), 'focus-vs-obligation'));

// ── obligation-completion ───────────────────────────────────────────────────
const rateSplit = [
  ...Array.from({ length: 5 }, () => out({ outcome: 'done' })),
  out({ outcome: 'letgo' }),
  ...Array.from({ length: 4 }, () => out({ obligation: true, outcome: 'letgo' })),
  out({ obligation: true, outcome: 'done' }),
];
test('obligation-completion fires on a real rate gap', () =>
  !!find(_buildOutcomeCandidates(rateSplit, TODAY), 'obligation-completion'));

test('obligation-completion reports both counts, not a percentage', () => {
  const c = find(_buildOutcomeCandidates(rateSplit, TODAY), 'obligation-completion');
  return c.evidence.includes('5 of 6') && c.evidence.includes('1 of 5');
});

test('obligation-completion is silent when the rates are close', () =>
  !find(_buildOutcomeCandidates([
    ...Array.from({ length: 4 }, () => out({ outcome: 'done' })),
    ...Array.from({ length: 4 }, () => out({ obligation: true, outcome: 'done' })),
  ], TODAY), 'obligation-completion'));

test('obligation-completion needs 4+ samples per side', () =>
  !find(_buildOutcomeCandidates([
    out({ outcome: 'done' }), out({ outcome: 'done' }), out({ outcome: 'done' }),
    out({ obligation: true, outcome: 'letgo' }), out({ obligation: true, outcome: 'letgo' }),
  ], TODAY), 'obligation-completion'));

// ── letgo-reason ────────────────────────────────────────────────────────────
const letgos = [
  out({ outcome: 'letgo', reason: 'not_relevant' }),
  out({ outcome: 'letgo', reason: 'not_relevant' }),
  out({ outcome: 'letgo', reason: 'not_relevant' }),
  out({ outcome: 'letgo', reason: 'no_energy' }),
];
test('letgo-reason fires on a dominant reason', () =>
  !!find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason'));

test('letgo-reason uses the human label, not the storage key', () => {
  const c = find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason');
  return c.evidence.includes('not relevant any more') && !c.evidence.includes('not_relevant');
});

test('letgo-reason is silent when reasons are evenly spread', () =>
  !find(_buildOutcomeCandidates([
    out({ outcome: 'letgo', reason: 'not_relevant' }),
    out({ outcome: 'letgo', reason: 'no_energy' }),
    out({ outcome: 'letgo', reason: 'lost_interest' }),
    out({ outcome: 'letgo', reason: 'replaced' }),
  ], TODAY), 'letgo-reason'));

const reasonRows = reasons => reasons.map((reason, i) => ({
  id: 'reason-fixture-' + i, date: ago(3), outcome: 'letgo', obligation: null, focusSessions: 0,
  ...(reason ? { reason } : {}),
}));
const tiedReasons = reasonRows([
  'not_relevant', 'not_relevant', 'not_relevant', 'no_energy', 'no_energy', 'no_energy',
]);
test('a three-three reason tie cannot become a majority in either input order', () =>
  [tiedReasons, [...tiedReasons].reverse()].every(rows =>
    !find(_buildOutcomeCandidates(rows, TODAY), 'letgo-reason')));

test('reason-majority audit agrees with strict selection at the boundary', () => {
  return [[3,3,false], [2,2,false], [3,2,true], [4,3,true], [2,1,false]].every(([a,b,expected]) => {
    const outcomes = reasonRows([...Array(a).fill('not_relevant'), ...Array(b).fill('no_energy')]);
    const audit = _observationPoolAudit({ outcomes, todayISO:TODAY }, 'sunday', {});
    return !!find(_buildOutcomeCandidates(outcomes, TODAY), 'letgo-reason') === expected
      && audit.thresholds.find(row => row.kind === 'letgo-reason').met === expected;
  });
});

test('a plurality below half cannot become a majority', () =>
  !find(_buildOutcomeCandidates(reasonRows([
    'not_relevant','not_relevant','not_relevant','no_energy','no_energy','lost_interest','lost_interest',
  ]), TODAY), 'letgo-reason'));

test('rejecting a tied reason leaves another qualified Sunday relationship eligible', () => {
  const outcomes = tiedReasons.concat(Array.from({length:3},(_,i) => ({
    id:'pull-fixture-'+i, date:ago(3), outcome:'soon_pull', obligation:null, focusSessions:0,
  })));
  const audit = _observationPoolAudit({ outcomes, todayISO:TODAY }, 'sunday', {});
  return audit.selectedKind === 'soon-pullback'
    && !audit.candidates.some(row => row.kind === 'letgo-reason');
});

test('missing reasons stay unknown for every supported reason insight', () =>
  ['not_relevant','no_energy','lost_interest','replaced'].every(reason => {
    const other = reason === 'no_energy' ? 'not_relevant' : 'no_energy';
    const c = find(_buildOutcomeCandidates(reasonRows([
      reason,reason,reason,other,...Array(20).fill(null),
    ]), TODAY), 'letgo-reason');
    return !!c && c.signal.reasonedLetgos === 4 && c.signal.allLetgos === 24
      && /reasons you've given|stated reasons/i.test(c.insight)
      && _weekReflectionTextIsGrounded(c.insight,c);
  }));

test('a narrow reason majority cannot describe competing reasons as rare', () => {
  const c = find(_buildOutcomeCandidates(reasonRows([
    ...Array(4).fill('not_relevant'),...Array(3).fill('no_energy'),
  ]), TODAY), 'letgo-reason');
  return !!c && !/rarely/i.test(c.insight);
});

test('corrected reason wording preserves retirement and missed-reading cooldowns', () => {
  const c = find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason');
  return !!c
    && /retired/.test(_observationGateExplain(c,{todayISO:TODAY,kindVerdicts:{'letgo-reason':{retired:ago(3)}}}))
    && _observationGateExplain(c,{todayISO:TODAY,spokenLines:[{date:ago(27),surface:'Sunday reflection',kind:'letgo-reason',reaction:'missed'}]}) !== null;
});

// ── soon-pullback ───────────────────────────────────────────────────────────
test('soon-pullback fires at 3 pull-backs', () =>
  !!find(_buildOutcomeCandidates(
    Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' })), TODAY), 'soon-pullback'));

test('soon-pullback is silent at 2 — a repeat, not a pattern', () =>
  !find(_buildOutcomeCandidates(
    Array.from({ length: 2 }, () => out({ outcome: 'soon_pull' })), TODAY), 'soon-pullback'));

test('soon-pullback makes the person the subject, not Soon', () => {
  const c = find(_buildOutcomeCandidates(
    Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' })), TODAY), 'soon-pullback');
  return c.evidence.startsWith('You have pulled');
});

// ── shape and contract ──────────────────────────────────────────────────────
// ── letgo-return ────────────────────────────────────────────────────────────
// A let-go and a revive of the same task share an id; that link is the evidence.
const cycle = (id, lgDays, rvDays) => [
  out({ id, outcome: 'letgo', reason: 'no_energy', date: ago(lgDays) }),
  out({ id, outcome: 'revive', date: ago(rvDays) }),
];
const twoLoops = cycle('a', 20, 10).concat(cycle('b', 30, 5));

test('letgo-return fires when 2 revives link back to earlier let-gos', () =>
  !!find(_buildOutcomeCandidates(twoLoops, TODAY), 'letgo-return'));

test('letgo-return ignores revives with no matching let-go — counting side by side was the bug', () =>
  !find(_buildOutcomeCandidates([
    out({ id: 'x', outcome: 'letgo', reason: 'no_energy' }), out({ id: 'y', outcome: 'letgo', reason: 'no_energy' }),
    out({ id: 'p', outcome: 'revive' }), out({ id: 'q', outcome: 'revive' }),
  ], TODAY), 'letgo-return'));

test('letgo-return requires the let-go to precede the revive', () =>
  !find(_buildOutcomeCandidates(cycle('a', 5, 20).concat(cycle('b', 5, 20)), TODAY), 'letgo-return'));

test('letgo-return cannot link backfilled rows — synthetic ids never match', () =>
  !find(_buildOutcomeCandidates([
    out({ id: 'bf_letgo_no_energy_2026-07-20_0',  outcome: 'letgo',  reason: 'no_energy', date: ago(20) }),
    out({ id: 'bf_revive_no_energy_2026-07-30_0', outcome: 'revive', date: ago(10) }),
    out({ id: 'bf_letgo_no_energy_2026-07-20_1',  outcome: 'letgo',  reason: 'no_energy', date: ago(20) }),
    out({ id: 'bf_revive_no_energy_2026-07-30_1', outcome: 'revive', date: ago(10) }),
  ].map(e => ({ ...e, backfilled: true })), TODAY), 'letgo-return'));

test('letgo-return links a release from before the window — only the return must be recent', () =>
  !!find(_buildOutcomeCandidates(cycle('a', 70, 10).concat(cycle('b', 80, 5)), TODAY), 'letgo-return'));

test('letgo-return ignores returns older than 45 days', () =>
  !find(_buildOutcomeCandidates(cycle('a', 70, 46).concat(cycle('b', 80, 50)), TODAY), 'letgo-return'));

test('letgo-return is silent on a single linked return — an event, not a pattern', () =>
  !find(_buildOutcomeCandidates(cycle('a', 20, 10), TODAY), 'letgo-return'));

test('letgo-return names the tasks when the live lists still hold them', () => {
  const c = find(_buildOutcomeCandidates(twoLoops, TODAY, { a: 'call the dentist', b: 'renew passport' }), 'letgo-return');
  return c && c.evidence.includes('"call the dentist"') && c.evidence.includes('"renew passport"');
});

test('letgo-return falls back to counts once the tasks are gone from every list', () => {
  const c = find(_buildOutcomeCandidates(twoLoops, TODAY), 'letgo-return');
  return c && /\b2 things you had let go came back\./.test(c.evidence) && !/of them|of the/i.test(c.evidence);
});

test('letgo-return names one task cycling twice as the loop it is', () => {
  const c = find(_buildOutcomeCandidates(cycle('a', 40, 30).concat(cycle('a', 20, 10)), TODAY, { a: 'call the dentist' }), 'letgo-return');
  return c && /"call the dentist" has gone out and come back 2 times\./.test(c.evidence)
    && /has not stayed released/.test(c.insight) && /brought it back/.test(c.insight);
});

test('letgo-return truncates a long task name to 40 characters', () => {
  const long = 'x'.repeat(60);
  const c = find(_buildOutcomeCandidates(twoLoops, TODAY, { a: long, b: 'b' }), 'letgo-return');
  return c && c.evidence.includes('"' + 'x'.repeat(40) + '"') && !c.evidence.includes('x'.repeat(41));
});

test('letgo-return evidence names its window and never "this month"', () => {
  const c = find(_buildOutcomeCandidates(twoLoops, TODAY), 'letgo-return');
  return c && /45 days/.test(c.evidence) && !/this month/i.test(c.evidence);
});

test('letgo-return ranks below soon-pullback', () => {
  const k = kinds(_buildObservationCandidates({
    outcomes: twoLoops.concat(Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' }))),
    todayISO: TODAY,
  }));
  return k.indexOf('soon-pullback') < k.indexOf('letgo-return');
});

test('letgo-return is on a 30-day cross-surface cooldown — one firing per 45-day window', () => {
  const c = { kind: 'letgo-return', evidence: 'x', insight: 'y' };
  const said = d => ({ spokenLines: [{ surface: 'morning nudge', date: ago(d), kind: 'letgo-return' }], todayISO: TODAY });
  return typeof _observationGateExplain(c, said(29)) === 'string' && _observationGateExplain(c, said(30)) === null;
});

test('pool still returns nothing when the only events are 31–45 days old and unlinked', () =>
  _buildOutcomeCandidates([out({ outcome: 'letgo', reason: 'no_energy', date: ago(40) })], TODAY).length === 0);

test('every candidate carries a code-owned supported insight and no legacy contrast field', () =>
  _buildOutcomeCandidates(focusSplit.concat(letgos), TODAY)
    .every(c => typeof c.insight === 'string' && c.insight.length > 0 && !('contrast' in c)));

test('no candidate asserts a cause', () =>
  _buildOutcomeCandidates(focusSplit.concat(letgos, rateSplit), TODAY)
    .every(c => !/\bbecause\b|\bcaused\b|\bmade you\b|\bavoid/i.test(c.insight + ' ' + c.evidence)));

test('empty and malformed input yields no candidates, never throws', () =>
  _buildOutcomeCandidates([], TODAY).length === 0 &&
  _buildOutcomeCandidates(null, TODAY).length === 0 &&
  _buildOutcomeCandidates([null, {}, { date: 'nonsense' }], TODAY).length === 0);

// ── pool ranking and non-regression ─────────────────────────────────────────
test('pool ranks focus-vs-obligation above soon-pullback', () => {
  const all = _buildObservationCandidates({
    outcomes: focusSplit.concat(Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' }))),
    todayISO: TODAY,
  });
  const k = kinds(all);
  return k.indexOf('focus-vs-obligation') < k.indexOf('soon-pullback');
});

test('pool returns candidates sorted by score descending', () => {
  const all = _buildObservationCandidates({ outcomes: rateSplit.concat(letgos), todayISO: TODAY });
  return all.every((c, i, a) => i === 0 || a[i - 1].score >= c.score);
});

test('pool tolerates no input at all', () =>
  Array.isArray(_buildObservationCandidates()) && _buildObservationCandidates().length === 0);

test('the statistical week kinds are retired: a lopsided focus week alone yields nothing', () => {
  const days = [
    { iso: ago(6), tasks: 4, focus: 30, habitsKept: 1, habitsTotal: 1 },
    { iso: ago(5), tasks: 4, focus: 25, habitsKept: 1, habitsTotal: 1 },
    { iso: ago(4), tasks: 1, focus: 0,  habitsKept: 0, habitsTotal: 1 },
    { iso: ago(3), tasks: 1, focus: 0,  habitsKept: 0, habitsTotal: 1 },
    { iso: ago(2), tasks: 0, focus: 0,  habitsKept: 0, habitsTotal: 0 },
    { iso: ago(1), tasks: 0, focus: 0,  habitsKept: 0, habitsTotal: 0 },
  ];
  const kinds = _buildObservationCandidates({ days, history: [], outcomes: [], todayISO: TODAY }).map(c => c.kind);
  return kinds.length === 0;
});

test('no candidate kind is a productivity stat', () => {
  const retired = new Set(['focus-leverage', 'habit-alignment', 'recurring-day', 'bursts']);
  const src = require('node:fs').readFileSync(join(ROOT, 'assets/week-reflection-policy.js'), 'utf8');
  return ![...retired].some(k => src.includes(`kind: '${k}'`));
});


// ── backfilled and unknown-obligation rows ──────────────────────────────────
console.log('\nobservation pool — backfill safety\n');

const bf = (o) => ({ ...out(o), backfilled: true });

test('backfilled rows cannot produce focus-vs-obligation (focus is unknown, not zero)', () =>
  !find(_buildOutcomeCandidates([
    bf({ focusSessions: 0 }), bf({ focusSessions: 0 }), bf({ focusSessions: 0 }),
    bf({ obligation: true }), bf({ obligation: true }),
  ], TODAY), 'focus-vs-obligation'));

test('a backfilled row cannot pad the observed side into firing', () =>
  !find(_buildOutcomeCandidates([
    out({ focusSessions: 3 }), bf({ focusSessions: 0 }),
    out({ obligation: true }), bf({ obligation: true }),
  ], TODAY), 'focus-vs-obligation'));

test('observed rows still fire normally alongside backfilled ones', () =>
  !!find(_buildOutcomeCandidates(focusSplit.concat([bf({ obligation: true })]), TODAY),
    'focus-vs-obligation'));

test('unknown obligation is not counted as chosen', () => {
  const rows = [
    ...Array.from({ length: 5 }, () => out({ outcome: 'done' })),
    out({ outcome: 'letgo' }),
    ...Array.from({ length: 4 }, () => out({ obligation: true, outcome: 'letgo' })),
    out({ obligation: true, outcome: 'done' }),
    // Eight unknown-obligation let-gos: if treated as chosen they would crush the
    // chosen completion rate and suppress a real, correct observation.
    ...Array.from({ length: 8 }, () => ({ ...out({ outcome: 'letgo' }), obligation: null, backfilled: true })),
  ];
  const c = find(_buildOutcomeCandidates(rows, TODAY), 'obligation-completion');
  return !!c && c.evidence.includes('5 of 6');
});

test('backfilled let-gos still count for letgo-reason — reason and date are real', () =>
  !!find(_buildOutcomeCandidates([
    { ...out({ outcome: 'letgo', reason: 'no_energy' }), obligation: null, backfilled: true },
    { ...out({ outcome: 'letgo', reason: 'no_energy' }), obligation: null, backfilled: true },
    { ...out({ outcome: 'letgo', reason: 'no_energy' }), obligation: null, backfilled: true },
    { ...out({ outcome: 'letgo', reason: 'replaced' }),  obligation: null, backfilled: true },
  ], TODAY), 'letgo-reason'));

test('revive rows are carried without breaking any builder', () =>
  Array.isArray(_buildOutcomeCandidates([
    out({ outcome: 'revive', reason: 'changed_mind' }),
    out({ outcome: 'revive', reason: 'changed_mind' }),
  ], TODAY)));

// ── return-finished ─────────────────────────────────────────────────────────
console.log('\nobservation pool — return-finished\n');

// let-go → revive → done for three distinct tasks. Done rows use the live id but
// carry `key`; let-go/revive rows use the hash as id. Linking must cross that.
const loop = (k, lg, rv, dn) => [
  { id: k, key: k, date: ago(lg), outcome: 'letgo',  obligation: null, focusSessions: 0, reason: 'no_energy' },
  { id: k, key: k, date: ago(rv), outcome: 'revive', obligation: null, focusSessions: 0 },
  ...(dn == null ? [] : [{ id: 'manual_' + k, key: k, date: ago(dn), outcome: 'done', obligation: false, focusSessions: 1 }]),
];
const threeDone = [...loop('h1', 30, 20, 10), ...loop('h2', 28, 18, 8), ...loop('h3', 26, 16, 6)];
const texts = { h1: 'call insurance', h2: 'renew the permit', h3: 'fix the bike' };

test('fires when 3 distinct returned tasks all got done, linking done by key across the id boundary', () => {
  const c = find(_buildOutcomeCandidates(threeDone, TODAY, texts), 'return-finished');
  return !!c && c.evidence.includes('3 things you had let go came back') && c.evidence.includes('All 3 got done')
    && c.evidence.includes('"call insurance"') && /when you brought them back, you finished them/.test(c.insight);
});

test('silent at 2 returned tasks — that is letgo-return territory', () =>
  !find(_buildOutcomeCandidates([...loop('h1', 30, 20, 10), ...loop('h2', 28, 18, 8)], TODAY), 'return-finished'));

test('partial: 3 returned, 1 finished → the second reading', () => {
  const c = find(_buildOutcomeCandidates([...loop('h1', 30, 20, 10), ...loop('h2', 28, 18, null), ...loop('h3', 26, 16, null)], TODAY), 'return-finished');
  return !!c && c.evidence.includes('3 things you had let go came back; 1 of them got done')
    && /not been the same as finishing/.test(c.insight);
});

test('silent when nothing that came back got finished — verdict-shaped', () =>
  !find(_buildOutcomeCandidates([...loop('h1', 30, 20, null), ...loop('h2', 28, 18, null), ...loop('h3', 26, 16, null)], TODAY), 'return-finished'));

test('a done BEFORE the revive does not count as finishing it', () =>
  !find(_buildOutcomeCandidates([...loop('h1', 30, 20, 25), ...loop('h2', 28, 18, 22), ...loop('h3', 26, 16, 19)], TODAY), 'return-finished'));

test('a done for a different key does not count', () => {
  const rows = [...loop('h1', 30, 20, null), ...loop('h2', 28, 18, null), ...loop('h3', 26, 16, null),
    { id: 'manual_x', key: 'hx', date: ago(5), outcome: 'done', obligation: false, focusSessions: 0 }];
  return !find(_buildOutcomeCandidates(rows, TODAY), 'return-finished');
});

test('when it fires, letgo-return is not offered alongside it — same revives', () => {
  const ks = kinds(_buildOutcomeCandidates(threeDone, TODAY));
  return ks.includes('return-finished') && !ks.includes('letgo-return');
});

test('ranks above letgo-return, below letgo-reason', () => {
  const c = find(_buildOutcomeCandidates(threeDone, TODAY), 'return-finished');
  return c.score > 85 && c.score > 90 && c.score < 95;
});

test('aggregate kind: not eligible on the morning, eligible on Sunday', () => {
  const c = find(_buildOutcomeCandidates(threeDone, TODAY), 'return-finished');
  return _observationEligibleFor([c], 'nudge', { hasObligationOnList: true }).length === 0
    && _observationEligibleFor([c], 'sunday').length === 1;
});

test('has its own cooldown — a fresh firing is dropped for 30 days', () =>
  _observationNoveltyGate([{ kind: 'return-finished', score: 92, evidence: 'x', insight: 'y' }],
    { spokenLines: [{ surface: 'Sunday reflection', date: ago(20), text: 'said', kind: 'return-finished' }], todayISO: TODAY }).length === 0 &&
  _observationNoveltyGate([{ kind: 'return-finished', score: 92, evidence: 'x', insight: 'y' }],
    { spokenLines: [{ surface: 'Sunday reflection', date: ago(31), text: 'said', kind: 'return-finished' }], todayISO: TODAY }).length === 1);

test('a backfilled done row (hash as id, no key) still links — the key||id fallback', () => {
  const rows = [
    ...loop('h1', 30, 20, null), ...loop('h2', 28, 18, null), ...loop('h3', 26, 16, null),
    { id: 'h1', date: ago(10), outcome: 'done', obligation: false, focusSessions: 0, backfilled: true },
    { id: 'h2', date: ago(8),  outcome: 'done', obligation: false, focusSessions: 0, backfilled: true },
    { id: 'h3', date: ago(6),  outcome: 'done', obligation: false, focusSessions: 0, backfilled: true },
  ];
  const c = find(_buildOutcomeCandidates(rows, TODAY), 'return-finished');
  return !!c && c.evidence.includes('All 3 got done');
});

test('an old live-id done row with no key does NOT link — and must never be "fixed" by matching names', () => {
  const rows = [
    ...loop('h1', 30, 20, null), ...loop('h2', 28, 18, null), ...loop('h3', 26, 16, null),
    { id: 'manual_111', date: ago(10), outcome: 'done', obligation: false, focusSessions: 0 },
    { id: 'manual_222', date: ago(8),  outcome: 'done', obligation: false, focusSessions: 0 },
    { id: 'manual_333', date: ago(6),  outcome: 'done', obligation: false, focusSessions: 0 },
  ];
  return !find(_buildOutcomeCandidates(rows, TODAY), 'return-finished');
});

// ── novelty gate ────────────────────────────────────────────────────────────
console.log('\nobservation pool — novelty gate\n');

const said = (kind, daysAgo, surface = 'morning nudge') =>
  ({ surface, date: ago(daysAgo), text: 'whatever it said', kind });
const cand = (kind, extra = {}) =>
  ({ kind, score: 100, evidence: extra.evidence || 'Some grounded evidence.', insight: extra.insight || 'A supported insight.' });

test('keeps a candidate never said before', () =>
  _observationNoveltyGate([cand('focus-vs-obligation')], { spokenLines: [], todayISO: TODAY }).length === 1);

test('drops a kind said inside its cooldown', () =>
  _observationNoveltyGate([cand('focus-vs-obligation')],
    { spokenLines: [said('focus-vs-obligation', 5)], todayISO: TODAY }).length === 0);

test('keeps a kind said outside its cooldown', () =>
  _observationNoveltyGate([cand('focus-vs-obligation')],
    { spokenLines: [said('focus-vs-obligation', 22)], todayISO: TODAY }).length === 1);

test('cooldown is per kind — a different kind does not block', () =>
  _observationNoveltyGate([cand('focus-vs-obligation')],
    { spokenLines: [said('letgo-reason', 1)], todayISO: TODAY }).length === 1);

test('cooldown is cross-surface — Sunday blocks the nudge', () =>
  _observationNoveltyGate([cand('letgo-reason')],
    { spokenLines: [said('letgo-reason', 3, 'Sunday reflection')], todayISO: TODAY }).length === 0);

const pullbackHistory = [12, 11, 10, 5, 4, 3]
  .map((daysAgo, i) => out({ id: 'pull-' + i, outcome: 'soon_pull', date: ago(daysAgo) }));
const pullbackCandidate = find(_buildOutcomeCandidates(pullbackHistory, TODAY), 'soon-pullback');

test('cross-surface cooldown reopens after a week when 3 new events materially strengthen the evidence', () =>
  _observationNoveltyGate([pullbackCandidate], {
    spokenLines: [said('soon-pullback', 10, 'morning nudge')],
    outcomes: pullbackHistory, surface: 'sunday', todayISO: TODAY,
  }).length === 1);

test('Sunday can deepen an older morning let-go reason after 4 new reasoned releases', () => {
  const rows = [
    out({ id: 'old-a', outcome: 'letgo', reason: 'not_relevant', date: ago(21) }),
    out({ id: 'old-b', outcome: 'letgo', reason: 'not_relevant', date: ago(20) }),
    out({ id: 'old-c', outcome: 'letgo', reason: 'not_relevant', date: ago(19) }),
    out({ id: 'old-d', outcome: 'letgo', reason: 'no_energy', date: ago(18) }),
    out({ id: 'new-a', outcome: 'letgo', reason: 'not_relevant', date: ago(9) }),
    out({ id: 'new-b', outcome: 'letgo', reason: 'not_relevant', date: ago(8) }),
    out({ id: 'new-c', outcome: 'letgo', reason: 'not_relevant', date: ago(7) }),
    out({ id: 'new-d', outcome: 'letgo', reason: 'replaced', date: ago(6) }),
  ];
  const candidate = find(_buildOutcomeCandidates(rows, TODAY), 'letgo-reason');
  return _observationNoveltyGate([candidate], {
    spokenLines: [said('letgo-reason', 18, 'morning nudge')],
    outcomes: rows, surface: 'sunday', todayISO: TODAY,
  }).length === 1;
});

test('cross-surface cooldown stays closed when evidence has not materially changed', () => {
  const rows = pullbackHistory.slice(0, 5); // only 2 new pullbacks after the prior line
  const candidate = find(_buildOutcomeCandidates(rows, TODAY), 'soon-pullback');
  return _observationNoveltyGate([candidate], {
    spokenLines: [said('soon-pullback', 10, 'morning nudge')],
    outcomes: rows, surface: 'sunday', todayISO: TODAY,
  }).length === 0;
});

test('cross-surface material change still waits a full week', () => {
  const rows = [7, 6, 5, 4, 3, 2]
    .map((daysAgo, i) => out({ id: 'recent-pull-' + i, outcome: 'soon_pull', date: ago(daysAgo) }));
  const candidate = find(_buildOutcomeCandidates(rows, TODAY), 'soon-pullback');
  return _observationNoveltyGate([candidate], {
    spokenLines: [said('soon-pullback', 5, 'morning nudge')],
    outcomes: rows, surface: 'sunday', todayISO: TODAY,
  }).length === 0;
});

test('same-surface cooldown remains strict even after material change', () =>
  _observationNoveltyGate([pullbackCandidate], {
    spokenLines: [said('soon-pullback', 10, 'Sunday reflection')],
    outcomes: pullbackHistory, surface: 'sunday', todayISO: TODAY,
  }).length === 0);

test('a missed verdict disables the cross-surface material-change override', () =>
  _observationNoveltyGate([pullbackCandidate], {
    spokenLines: [{ ...said('soon-pullback', 10, 'morning nudge'), reaction: 'missed' }],
    outcomes: pullbackHistory, surface: 'sunday', todayISO: TODAY,
  }).length === 0);

test('cooldown explanation names the most recent blocker, not the first stored line', () =>
  /10 days ago/.test(_observationGateExplain(pullbackCandidate, {
    spokenLines: [said('soon-pullback', 16), said('soon-pullback', 10)],
    outcomes: pullbackHistory, surface: 'nudge', todayISO: TODAY,
  })));

test('an unknown kind gets the 14-day default cooldown', () =>
  _observationNoveltyGate([cand('some-future-kind')],
    { spokenLines: [said('some-future-kind', 15)], todayISO: TODAY }).length === 1 &&
  _observationNoveltyGate([cand('some-future-kind')],
    { spokenLines: [said('some-future-kind', 13)], todayISO: TODAY }).length === 0);

// 12e — the person's verdicts, stored on the lines
const reacted = (kind, daysAgo, reaction, surface) => ({ ...said(kind, daysAgo, surface), reaction, reactedAt: ago(daysAgo) });

test('12e: one missed reaction adds 7 days to the cooldown (letgo-reason 21 → 28)', () =>
  _observationNoveltyGate([cand('letgo-reason')],
    { spokenLines: [reacted('letgo-reason', 27, 'missed')], todayISO: TODAY }).length === 0 &&
  _observationNoveltyGate([cand('letgo-reason')],
    { spokenLines: [reacted('letgo-reason', 28, 'missed')], todayISO: TODAY }).length === 1);

test('12e: two missed reactions retire the kind, whatever the surfaces', () =>
  _observationGateExplain(cand('letgo-reason'), { spokenLines: [
    reacted('letgo-reason', 60, 'missed'),
    reacted('letgo-reason', 90, 'missed', 'Sunday reflection'),
  ], todayISO: TODAY }) === 'marked as not landing twice');

test('12e: landed never blocks — recognition is not a reason to repeat', () =>
  _observationNoveltyGate([cand('letgo-reason')],
    { spokenLines: [reacted('letgo-reason', 25, 'landed'), reacted('letgo-reason', 50, 'landed')], todayISO: TODAY }).length === 1);

test('12e: a retired kind in kindVerdicts is dropped with a dated reason', () =>
  _observationGateExplain(cand('letgo-reason'), { spokenLines: [],
    kindVerdicts: { 'letgo-reason': { landed: 0, missed: 2, retired: '2026-09-07', updated: 'x' } }, todayISO: TODAY })
    === 'retired by you on 2026-09-07');

test('12e: kindVerdicts misses add 7 days to the cooldown even when the reacted lines have aged out', () =>
  _observationNoveltyGate([cand('letgo-reason')], { spokenLines: [said('letgo-reason', 27)],
    kindVerdicts: { 'letgo-reason': { landed: 0, missed: 1, retired: null, updated: 'x' } }, todayISO: TODAY }).length === 0 &&
  _observationNoveltyGate([cand('letgo-reason')], { spokenLines: [said('letgo-reason', 28)],
    kindVerdicts: { 'letgo-reason': { landed: 0, missed: 1, retired: null, updated: 'x' } }, todayISO: TODAY }).length === 1);

test('12e: a brought-back kind (retired null, missed 0) is offered again', () =>
  _observationNoveltyGate([cand('letgo-reason')], { spokenLines: [],
    kindVerdicts: { 'letgo-reason': { landed: 0, missed: 0, retired: null, updated: 'x' } }, todayISO: TODAY }).length === 1);

test('12e: a miss on one kind does not touch another', () =>
  _observationNoveltyGate([cand('soon-pullback')],
    { spokenLines: [reacted('letgo-reason', 5, 'missed'), reacted('letgo-reason', 40, 'missed')], todayISO: TODAY }).length === 1);

test('lines with no kind are ignored by the gate', () =>
  _observationNoveltyGate([cand('focus-vs-obligation')],
    { spokenLines: [{ surface: 'morning nudge', date: ago(1), text: 'an old untagged line' }], todayISO: TODAY }).length === 1);

test('drops an age claim even when the kind is fresh', () =>
  _observationNoveltyGate([cand('some-future-kind', { evidence: 'Call insurance has sat here 9 days.' })],
    { spokenLines: [], todayISO: TODAY }).length === 0);

test('a 30-day window statement is not an age claim', () => {
  const real = _buildOutcomeCandidates(focusSplit, TODAY);
  return real.length > 0 &&
    _observationNoveltyGate(real, { spokenLines: [], todayISO: TODAY }).length === real.length;
});

test('explain gives a reason for a cooldown drop, null for a keep', () => {
  const why = _observationGateExplain(cand('letgo-reason'),
    { spokenLines: [said('letgo-reason', 2, 'Sunday reflection')], todayISO: TODAY });
  return typeof why === 'string' && why.includes('2 days ago') && why.includes('Sunday reflection') &&
    _observationGateExplain(cand('letgo-reason'), { spokenLines: [], todayISO: TODAY }) === null;
});

test('explain names the age rule when it fires', () =>
  /triage/.test(_observationGateExplain(
    cand('x', { evidence: 'It has been waiting 12 days.' }), { spokenLines: [], todayISO: TODAY })));

test('gate tolerates malformed input and never throws', () =>
  _observationNoveltyGate(null, {}).length === 0 &&
  _observationNoveltyGate([null, {}], { spokenLines: null, todayISO: TODAY }).length === 0 &&
  _observationNoveltyGate([cand('letgo-reason')], undefined).length === 1);

test('gate preserves ranking order of what survives', () => {
  const all = _buildObservationCandidates({
    outcomes: focusSplit.concat(Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' }))),
    todayISO: TODAY,
  });
  const kept = _observationNoveltyGate(all, { spokenLines: [], todayISO: TODAY });
  return kept.every((c, i, a) => i === 0 || a[i - 1].score >= c.score);
});


// ── letgo-reason: plain meaning, not a statistics report ──────────────────
console.log('\nobservation pool — letgo-reason shape\n');

const letgosWithDones = letgos.concat(Array.from({ length: 6 }, () => out({ outcome: 'done' })));

test('letgo-reason states the verified majority without reporting counts', () => {
  const c = find(_buildOutcomeCandidates(letgosWithDones, TODAY), 'letgo-reason');
  return !!c && /majority/.test(c.evidence) && /not relevant any more/.test(c.evidence)
    && !/\d/.test(c.evidence);
});

test('letgo-reason insight gives the bounded human reading', () => {
  const c = find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason');
  return !!c && /commitments current/i.test(c.insight)
    && /energy/i.test(c.insight) && /interest/i.test(c.insight) && !/\d/.test(c.insight);
});

test('letgo-reason insight is not a restatement of its evidence', () => {
  const c = find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason');
  return !!c && !/majority|this month/i.test(c.insight);
});

test('letgo-reason still fires with no completions in the window', () =>
  !!find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason'));

const letgoCandidate = find(_buildOutcomeCandidates(letgos, TODAY), 'letgo-reason');

test('Sunday wording guard rejects the reported statistics line', () =>
  !_weekReflectionTextIsGrounded('You closed out 41 of 206 threads this month, and 17 simply outlived their relevance—not burnout, just expiration.', letgoCandidate));

test('Sunday wording guard accepts the supported insight without statistics', () =>
  _weekReflectionTextIsGrounded('Letting go has kept your commitments current, rather than reflecting low energy or lost interest.', letgoCandidate));

test('Sunday wording guard rejects a fluent line that drops the selected relationship', () =>
  !_weekReflectionTextIsGrounded('You have been making thoughtful choices about your work.', letgoCandidate));

test('every observation kind supplies an insight that passes its own semantic guard', () => {
  const candidates = [
    find(_buildOutcomeCandidates(focusSplit, TODAY), 'focus-vs-obligation'),
    find(_buildOutcomeCandidates(rateSplit, TODAY), 'obligation-completion'),
    letgoCandidate,
    find(_buildOutcomeCandidates(Array.from({ length: 3 }, () => out({ outcome: 'soon_pull' })), TODAY), 'soon-pullback'),
    find(_buildOutcomeCandidates(twoLoops, TODAY), 'letgo-return'),
    find(_buildOutcomeCandidates(threeDone, TODAY), 'return-finished'),
  ];
  return candidates.every(c => c && _weekReflectionTextIsGrounded(c.insight, c));
});

test('Sunday wording guard accepts ordinary phrasings of each supported insight', () => [
  ['letgo-reason', { reason: 'replaced' }, 'You let go to make space for something new more often than because you were running low.'],
  ['letgo-reason', { reason: 'no_energy' }, 'You tend to let things go because you\'re low on energy, not because they got replaced.'],
  ['obligation-completion', {}, 'You finish what you choose more often than what you feel obligated to do.'],
  ['soon-pullback', {}, 'Marking something "soon" has often just postponed it. It comes right back to today.'],
  ['return-finished', { distinctReturned: 3, finishedReturned: 1 }, 'Bringing work back wasn\'t the same as finishing it.'],
  ['week-shape', { shape: 'mixed' }, 'This week you wrapped up a few things, let some go, and pulled others back from Soon.'],
].every(([kind, signal, text]) => _weekReflectionTextIsGrounded(text, { kind, signal })));

test('Sunday wording guard still rejects a different or overstated claim', () => [
  ['letgo-reason', { reason: 'replaced' }, 'You let go because you were running low.'],
  ['obligation-completion', {}, 'You finish things most evenings.'],
  ['soon-pullback', {}, 'Things will soon come back to you.'],
  ['return-finished', { distinctReturned: 3, finishedReturned: 1 }, 'You brought work back and finished it.'],
].every(([kind, signal, text]) => !_weekReflectionTextIsGrounded(text, { kind, signal })));

// ── per-surface eligibility ────────────────────────────────────────────────
console.log('\nobservation pool — eligibility\n');

const allKinds = ['focus-vs-obligation', 'obligation-completion', 'letgo-reason',
  'soon-pullback', 'letgo-return', 'return-finished'].map(k => cand(k));

test('morning nudge carries only kinds that point at the list now', () => {
  const kept = _observationEligibleFor(allKinds, 'nudge', { hasObligationOnList: true }).map(c => c.kind);
  return kept.length === 3
    && kept.includes('letgo-return') && kept.includes('soon-pullback') && kept.includes('focus-vs-obligation');
});

test('morning nudge rejects the aggregate kinds that read as month insights', () => {
  const kept = new Set(_observationEligibleFor(allKinds, 'nudge', { hasObligationOnList: true }).map(c => c.kind));
  return !kept.has('letgo-reason') && !kept.has('obligation-completion') && !kept.has('return-finished');
});

test('focus-vs-obligation needs an obligation on today\'s list to reach the morning', () => {
  const withHook = _observationEligibleFor([cand('focus-vs-obligation')], 'nudge', { hasObligationOnList: true });
  const without  = _observationEligibleFor([cand('focus-vs-obligation')], 'nudge', { hasObligationOnList: false });
  const noCtx    = _observationEligibleFor([cand('focus-vs-obligation')], 'nudge');
  return withHook.length === 1 && without.length === 0 && noCtx.length === 0;
});

test('Sunday carries every kind', () =>
  _observationEligibleFor(allKinds, 'sunday').length === allKinds.length);

test('an unknown surface is unrestricted rather than silently empty', () =>
  _observationEligibleFor(allKinds, 'noticed').length === allKinds.length);

test('eligibility preserves ranking order', () => {
  const kept = _observationEligibleFor(allKinds, 'sunday');
  return kept.every((c, i, a) => i === 0 || a[i - 1].score >= c.score);
});

test('eligibility tolerates malformed input and never throws', () =>
  _observationEligibleFor(null, 'nudge').length === 0
  && _observationEligibleFor([null, {}], 'nudge').length === 0
  && Array.isArray(_observationEligibleFor(allKinds, undefined)));

// ── local-only Sunday diagnostic ───────────────────────────────────────────
console.log('\nobservation pool — Sunday diagnostic\n');

test('audit explains sparse evidence without inventing a candidate', () => {
  const audit = _observationPoolAudit({ outcomes: [], todayISO: TODAY }, 'sunday', {});
  return audit.result === 'no-candidate' && audit.selectedKind === null
    && audit.thresholds.length === 6 && audit.thresholds.every(row => !row.met);
});

test('audit identifies the candidate that is ready for Sunday', () => {
  const audit = _observationPoolAudit({ outcomes: focusSplit, todayISO: TODAY }, 'sunday', {
    spokenLines: [], todayISO: TODAY,
  });
  return audit.result === 'candidate-ready'
    && audit.selectedKind === 'focus-vs-obligation'
    && audit.thresholds.find(row => row.kind === 'focus-vs-obligation')?.met === true;
});

test('audit labels a cross-surface candidate reopened by material evidence', () => {
  const audit = _observationPoolAudit({ outcomes: pullbackHistory, todayISO: TODAY }, 'sunday', {
    spokenLines: [said('soon-pullback', 10, 'morning nudge')],
  });
  const candidate = audit.candidates.find(row => row.kind === 'soon-pullback');
  return candidate?.selected === true && candidate.reopenedByMaterialChange === true;
});

test('audit marks only the highest-ranked survivor as selected', () => {
  const outcomes = letgos.concat(Array.from({ length: 3 }, (_, i) =>
    out({ id: 'audit-pull-' + i, outcome: 'soon_pull' })));
  const audit = _observationPoolAudit({ outcomes, todayISO: TODAY }, 'sunday', {});
  const reason = audit.candidates.find(row => row.kind === 'letgo-reason');
  const pull = audit.candidates.find(row => row.kind === 'soon-pullback');
  return reason?.survivesGate === true && reason.selected === true
    && pull?.survivesGate === true && pull.selected === false
    && audit.selectedKind === 'letgo-reason';
});

test('audit distinguishes evidence from a cooldown-suppressed candidate', () => {
  const audit = _observationPoolAudit({ outcomes: focusSplit, todayISO: TODAY }, 'sunday', {
    spokenLines: [{ date: TODAY, surface: 'Morning nudge', kind: 'focus-vs-obligation' }],
    kindVerdicts: { 'week-shape': { retired: TODAY, missed: 2 } },
    todayISO: TODAY,
  });
  const candidate = audit.candidates.find(row => row.kind === 'focus-vs-obligation');
  return audit.result === 'all-candidates-gated' && !candidate.selected
    && /already said today on Morning nudge/.test(candidate.gateReason);
});

test('audit never retains task ids, text, evidence prose, or spoken prose', () => {
  const privateId = 'PRIVATE-TASK-TEXT-HASH';
  const outcomes = focusSplit.map((row, i) => ({ ...row, id: privateId + i }));
  const audit = _observationPoolAudit({ outcomes, todayISO: TODAY }, 'sunday', {
    spokenLines: [{ date: ago(2), surface: 'Focus companion', kind: 'other', text: 'PRIVATE SPOKEN TEXT' }],
  });
  const serialized = JSON.stringify(audit);
  return !serialized.includes('PRIVATE') && !serialized.includes('Evidence:')
    && audit.recentSpoken[0].surface === 'Focus companion';
});

test('audit separates backfilled revives from observed-but-unlinked revives', () => {
  const audit = _observationPoolAudit({ outcomes: [
    { id: 'bf_revive_x', date: ago(4), outcome: 'revive', backfilled: true },
    { id: 'txt_observed', date: ago(3), outcome: 'revive', backfilled: false },
  ], todayISO: TODAY }, 'sunday', {});
  return audit.evidence.reviveLinkage45.total === 2
    && audit.evidence.reviveLinkage45.backfilled === 1
    && audit.evidence.reviveLinkage45.observed === 1
    && audit.evidence.reviveLinkage45.linked === 0;
});

// ── _buildWeekShapeFallback ─────────────────────────────────────────────────
console.log('\n_buildWeekShapeFallback\n');

test('returns null when fewer than 3 outcomes in 7 days', () => {
  const outcomes = [
    { id: 'a', date: ago(1), outcome: 'done' },
    { id: 'b', date: ago(2), outcome: 'done' },
  ];
  return _buildWeekShapeFallback(outcomes, TODAY) === null;
});

test('returns null for empty outcome array', () => {
  return _buildWeekShapeFallback([], TODAY) === null;
});

test('returns null when outcomes are all outside the 7-day window', () => {
  const outcomes = [
    { id: 'a', date: ago(8), outcome: 'done' },
    { id: 'b', date: ago(9), outcome: 'done' },
    { id: 'c', date: ago(10), outcome: 'done' },
    { id: 'd', date: ago(11), outcome: 'done' },
  ];
  return _buildWeekShapeFallback(outcomes, TODAY) === null;
});

test('done-dominant week: kind=week-shape, insight mentions done', () => {
  const outcomes = [
    { id: 'a', date: ago(1), outcome: 'done' },
    { id: 'b', date: ago(2), outcome: 'done' },
    { id: 'c', date: ago(3), outcome: 'done' },
    { id: 'd', date: ago(3), outcome: 'done' },
    { id: 'e', date: ago(4), outcome: 'done' },
    { id: 'f', date: ago(4), outcome: 'done' },
    { id: 'g', date: ago(5), outcome: 'letgo' },
  ];
  const r = _buildWeekShapeFallback(outcomes, TODAY);
  return r !== null && r.kind === 'week-shape' && r.score === -1
    && r.insight.includes('done') && typeof r.evidence === 'string';
});

test('letgo-dominant week: insight mentions let go', () => {
  const outcomes = [
    { id: 'a', date: ago(1), outcome: 'letgo' },
    { id: 'b', date: ago(2), outcome: 'letgo' },
    { id: 'c', date: ago(3), outcome: 'letgo' },
    { id: 'd', date: ago(3), outcome: 'letgo' },
    { id: 'e', date: ago(4), outcome: 'letgo' },
    { id: 'f', date: ago(5), outcome: 'done' },
    { id: 'g', date: ago(5), outcome: 'done' },
  ];
  const r = _buildWeekShapeFallback(outcomes, TODAY);
  return r !== null && r.kind === 'week-shape' && r.insight.includes('let go');
});

test('soon-pullback-dominant week: insight mentions Soon', () => {
  const outcomes = [
    { id: 'a', date: ago(1), outcome: 'soon_pull' },
    { id: 'b', date: ago(2), outcome: 'soon_pull' },
    { id: 'c', date: ago(3), outcome: 'soon_pull' },
    { id: 'd', date: ago(3), outcome: 'soon_pull' },
    { id: 'e', date: ago(4), outcome: 'soon_pull' },
    { id: 'f', date: ago(5), outcome: 'done' },
    { id: 'g', date: ago(5), outcome: 'done' },
  ];
  const r = _buildWeekShapeFallback(outcomes, TODAY);
  return r !== null && r.kind === 'week-shape' && r.insight.includes('Soon');
});

test('mixed week: returns week-shape with all-three insight', () => {
  const outcomes = [
    { id: 'a', date: ago(1), outcome: 'done' },
    { id: 'b', date: ago(2), outcome: 'done' },
    { id: 'c', date: ago(3), outcome: 'done' },
    { id: 'd', date: ago(4), outcome: 'letgo' },
    { id: 'e', date: ago(5), outcome: 'letgo' },
    { id: 'f', date: ago(6), outcome: 'soon_pull' },
    { id: 'g', date: ago(1), outcome: 'soon_pull' },
  ];
  const r = _buildWeekShapeFallback(outcomes, TODAY);
  return r !== null && r.kind === 'week-shape';
});

test('outcome events outside 7-day window are excluded from tally', () => {
  const outcomes = [
    { id: 'a', date: ago(8),  outcome: 'done' }, // outside
    { id: 'b', date: ago(9),  outcome: 'done' }, // outside
    { id: 'c', date: ago(1),  outcome: 'done' }, // inside
    { id: 'd', date: ago(2),  outcome: 'done' }, // inside
    { id: 'e', date: ago(3),  outcome: 'done' }, // inside
    { id: 'f', date: ago(4),  outcome: 'done' }, // inside
    { id: 'g', date: ago(4),  outcome: 'done' }, // inside
    { id: 'h', date: ago(5),  outcome: 'letgo' }, // inside
  ];
  const r = _buildWeekShapeFallback(outcomes, TODAY);
  // 5 done + 1 letgo = 6 inside-window events; done-dominant
  return r !== null && r.kind === 'week-shape' && r.insight.includes('done');
});

// Independent cases for false comparisons, boundary dates and actual feedback gates.
const weekRows = (done, released, pulled, date = ago(1)) =>
  [['done',done],['letgo',released],['soon_pull',pulled]].flatMap(([outcome,n]) =>
    Array.from({length:n},(_,i) => out({id:outcome+i,date,outcome,obligation:null})));
const weekShape = _buildWeekShapeFallback(weekRows(3,0,0),TODAY);

test('a minority is not called more than the other outcomes combined', () => {
  const c = _buildWeekShapeFallback(weekRows(4,5,2),TODAY);
  return c?.signal.shape === 'mixed' && !/more|most/.test(c.insight);
});

test('two-way ties cannot claim a majority or three observed actions', () =>
  [[2,2,0],[0,2,2],[2,0,2]].every(counts =>
    _buildWeekShapeFallback(weekRows(...counts),TODAY) === null));

test('fallback includes today through six days ago, not the preceding Sunday or future', () => {
  const inside = weekRows(2,0,0).concat(weekRows(1,0,0,ago(6)));
  const outside = weekRows(2,0,0).concat(weekRows(1,0,0,ago(7)),weekRows(1,0,0,ago(-1)));
  return !!_buildWeekShapeFallback(inside,TODAY) && _buildWeekShapeFallback(outside,TODAY) === null;
});

test('seven calendar dates are independent of host timezone across DST', () => {
  const previous = process.env.TZ;
  try {
    return ['UTC','America/New_York','Europe/Berlin','Pacific/Kiritimati'].every(zone => {
      process.env.TZ=zone;
      return ['2026-03-11','2026-11-04'].every(today => {
        const d=new Date(today); d.setUTCDate(d.getUTCDate()-6);
        const oldest=d.toISOString().slice(0,10);
        return !!_buildWeekShapeFallback(weekRows(2,0,0,today).concat(weekRows(1,0,0,oldest)),today);
      });
    });
  } finally { if(previous === undefined) delete process.env.TZ; else process.env.TZ=previous; }
});

test('all four fallback insights pass the real semantic validator', () =>
  [[5,1,1],[1,5,1],[1,1,5],[1,1,1]].every(counts => {
    const c=_buildWeekShapeFallback(weekRows(...counts),TODAY);
    return c && _weekReflectionTextIsGrounded(c.insight,c);
  }));

test('fallback rejects unrelated prose and the wrong dominant action', () =>
  !_weekReflectionTextIsGrounded('You should trust your instincts.',weekShape)
  && !_weekReflectionTextIsGrounded('You let go of more commitments than you finished.',weekShape));

test('mixed fallback requires all observed actions and cannot invent a majority', () => {
  const c=_buildWeekShapeFallback(weekRows(1,1,1),TODAY);
  return !_weekReflectionTextIsGrounded('You finished things and let some go.',c)
    && !_weekReflectionTextIsGrounded('You mostly finished commitments, let some go, and brought others back from Soon.',c);
});

test('one missed Sunday sentence does not skip the following weekly fallback', () => {
  const prior={date:ago(7),surface:'Sunday reflection',kind:'week-shape',reaction:'missed'};
  const k={todayISO:TODAY,surface:'sunday',spokenLines:[prior]};
  return _observationGateExplain(weekShape,k) === null
    && _observationGateExplain(weekShape,{...k,spokenLines:[{...prior,date:ago(6)}]}) !== null
    && _observationGateExplain(weekShape,{...k,spokenLines:[{...prior,date:TODAY}]}) !== null
    && _observationGateExplain(weekShape,{...k,spokenLines:[{...prior,reaction:'landed'}]}) === null;
});

test('a retained single-miss verdict cannot add another week after its sentence expires', () => {
  const k={todayISO:TODAY,surface:'sunday',
    spokenLines:[{date:ago(7),surface:'Sunday reflection',kind:'week-shape'}],
    kindVerdicts:{'week-shape':{missed:1,retired:null}}};
  return _observationGateExplain(weekShape,k) === null;
});

test('two recent misses pause Sunday and old misses give a fresh week another chance', () => {
  const miss = date => ({date, kind:'week-shape', surface:'Sunday reflection', reaction:'missed'});
  const k = {todayISO:TODAY,surface:'sunday',spokenLines:[miss(ago(7)),miss(ago(14))]};
  return _observationGateExplain(weekShape,k) === 'marked as not landing twice'
    && _observationGateExplain(weekShape,{...k,spokenLines:[miss(ago(28)),miss(ago(35))],
      kindVerdicts:{'week-shape':{retired:ago(28),missed:2}}}) === null
    && /retired/.test(_observationGateExplain(weekShape,{...k,spokenLines:[],
      kindVerdicts:{'week-shape':{retired:ago(27),missed:2}}}));
});

test('a disputed Sunday claim waits for new evidence, while usefulness feedback leaves fresh choices open', () => {
  const vote={date:ago(7),kind:'week-shape',surface:'Sunday reflection',reaction:'missed'};
  const previous = weekRows(3,0,0).map(row=>({...row,date:ago(8)}));
  const outcomes = [...previous,...weekRows(3,0,0)];
  const k={todayISO:TODAY,surface:'sunday',outcomes,spokenLines:[{...vote,reactionReason:'not_true'}]};
  const changed=_buildWeekShapeFallback([...previous,...weekRows(0,3,0)],TODAY);
  return _observationGateExplain(weekShape,k)==='needs fresh supporting evidence'
    && _observationGateExplain(changed,k)===null
    && _observationGateExplain(weekShape,{...k,spokenLines:[
      {...vote,reactionReason:'wrong_moment'},{...vote,date:ago(14),reactionReason:'not_useful'}],
      kindVerdicts:{'week-shape':{retired:ago(7),missed:2}}})===null;
});

test('Sunday does not repeat what the person already knew until it changes; the morning keeps its own rule', () => {
  const vote={date:ago(35),kind:'week-shape',surface:'Sunday reflection',reaction:'missed',reactionReason:'already_knew'};
  const previous=weekRows(3,0,0).map(row=>({...row,date:ago(36)})), k={todayISO:TODAY,surface:'sunday',spokenLines:[vote]};
  const now=[...previous,...weekRows(3,0,0)], other=[...previous,...weekRows(0,3,0)];
  return _observationGateExplain(_buildWeekShapeFallback(now,TODAY),{...k,outcomes:now})==='you already knew this'
    && _observationGateExplain(_buildWeekShapeFallback(other,TODAY),{...k,outcomes:other})===null
    && _observationGateExplain(_buildWeekShapeFallback(now,TODAY),{...k,surface:'nudge',outcomes:now})===null;
});

// ── what this week held (Sunday only) ──────────────────────────────────────
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ago(a + i));
const focusDays = (week, prior) => Object.fromEntries([...range(0, 6).map(d => [d, week]), ...range(7, 30).map(d => [d, prior])]);
const weekFull = {
  todayISO: TODAY, focus: focusDays(220, 120),
  habits: [{ name: 'Stretch', days: [ago(1), ago(2), ago(3), ago(5), ago(20), ago(34), ago(40)] }, { name: 'Read', days: range(0, 40) }],
  tasks: [{ text: 'Sort the shed', added: ago(4), done: ago(1), sessions: 14 }, { text: 'Call the bank 0700-12 34 56', added: ago(33), done: ago(2), sessions: 1 }],
};
const week = change => _buildWeekCandidates({ ...weekFull, ...change });

test('the week offers a habit, a big week, the main task and a long wait, in that order', () =>
  week().map(c => c.kind).join() === 'habit-up,big-week,main-task,long-finished'
  && _observationNoveltyGate(week(), { surface:'sunday', todayISO:TODAY, spokenLines:[], outcomes:[] })[0].kind === 'habit-up');
test('every week finding passes its own check and keeps phone numbers out', () =>
  week().every(c => _weekReflectionTextIsGrounded(c.insight, c)) && !JSON.stringify(week()).includes('0700'));
test('quiet weeks, dropped habits, thin history and modest differences stay silent', () =>
  !week({ focus: focusDays(40, 120) }).some(c => c.kind === 'big-week')
  && !week({ focus: focusDays(140, 120) }).some(c => c.kind === 'big-week')
  && !week({ focus: Object.fromEntries(range(0, 12).map((d, i) => [d, i < 7 ? 300 : 60])) }).some(c => c.kind === 'big-week')
  && !week({ habits: [{ name: 'Stretch', days: range(7, 40) }] }).some(c => c.kind === 'habit-up')
  && !week({ habits: [{ name: 'New', days: range(0, 6) }] }).some(c => c.kind === 'habit-up'));
test('a task takes the week only when added this week and far ahead of every rival', () => {
  const main = tasks => week({ tasks }).find(c => c.kind === 'main-task'), shed = weekFull.tasks[0];
  return !main([{ ...shed, added: ago(20) }]) && !main([shed, { text:'Tax form', added:ago(50), done:null, active:ago(1), sessions:8 }])
    && main([{ ...shed, done:null, active:ago(1) }]).insight.endsWith('it is still open.') && !main([{ ...shed, text:'' }]);
});
test('week wording keeps its facts: right numbers, right name, no reproach', () => {
  const [habit, big, main, old] = week(), open = { ...main, signal:{ ...main.signal, finished:false } };
  return [[habit,'Stretch picked up: four days this week, up from about one.'],[big,'About 26 hours of focus, well above your usual 14.'],
    [main,'Sorting the shed took 14 focus sessions, and now it is done.'],[old,'You finally called the bank. It had waited 31 days.'],[open,'The shed took 14 focus sessions and is still open.']]
      .every(([c, t]) => _weekReflectionTextIsGrounded(t, c))
    && [[habit,'Stretch happened six days, more than usual.'],[habit,'A habit picked up this week.'],[big,'You focused 40 hours, more than usual.'],
      [big,'You focused more than usual; last week fell behind.'],[main,'The garden took 14 focus sessions and is done.'],[main,'The shed took most of your focus, and it is done.'],[habit,'Stretch happened four days, more than usual. Nicely done.'],[open,'The shed took 14 focus sessions and got finished.']]
      .every(([c, t]) => !_weekReflectionTextIsGrounded(t, c));
});
test('the same name rests for a month and no week kind but a finished wait runs two Sundays', () => {
  const [habit,, , old] = week(), gate = (c, text, days) => _observationGateExplain(c, { surface:'sunday', todayISO:TODAY, outcomes:[], spokenLines:[{ date:ago(days), kind:c.kind, surface:'Sunday reflection', text }] });
  return gate(habit, 'Stretch picked up.', 21) !== null && gate(habit, 'Stretch picked up.', 35) === null
    && gate(habit, 'Read picked up.', 7) !== null && gate(old, 'You finally fixed the lamp.', 7) === null;
});

test('a prior landed theme breaks a close Sunday ranking without bypassing eligibility', () => {
  const other = {kind:'soon-pullback',score:40,evidence:'Recorded outcome',insight:'A fresh return'};
  const preferred = {...weekShape,score:39};
  const k={todayISO:TODAY,surface:'sunday',spokenLines:[{date:ago(8),kind:'week-shape',surface:'Sunday reflection',reaction:'landed'}]};
  return _observationNoveltyGate([other,preferred],k)[0]===preferred
    && _observationNoveltyGate([other,preferred],{...k,spokenLines:[{...k.spokenLines[0],date:ago(2)}]})[0]===other;
});

test('fallback respects retirement even when its voted lines have expired', () =>
  /retired/.test(_observationGateExplain(weekShape,{todayISO:TODAY,
    kindVerdicts:{'week-shape':{retired:ago(35),missed:2}},spokenLines:[]})));

test('Sunday audit reports actual fallback selection and its rejection', () => {
  const input={outcomes:weekRows(3,0,0),todayISO:TODAY};
  const ready=_observationPoolAudit(input,'sunday',{});
  const retired=_observationPoolAudit(input,'sunday',{kindVerdicts:{'week-shape':{retired:TODAY,missed:2}}});
  const today=_observationPoolAudit(input,'sunday',{spokenLines:[{date:TODAY,surface:'Sunday reflection',kind:'other'}]});
  return ready.selectedKind === 'week-shape' && ready.candidates[0]?.fallback === true
    && ready.result === 'candidate-ready' && retired.selectedKind === null
    && /retired/.test(retired.candidates[0].gateReason) && today.selectedKind === null;
});

console.log('\nobservation pool — habit return\n');
{
  const habits = [
    { name: 'Stretch', days: [ago(6), ago(1)] },          // 4 missed days, then back yesterday
    { name: 'Read', days: [ago(3), ago(1)] },             // 1 missed day: not a return
    { name: 'Walk', days: [ago(5), ago(2)] },             // back, but not yesterday
  ];
  const ranked = _buildObservationCandidates({ outcomes: [], todayISO: TODAY, habits });
  const habit = ranked.find(c => c.kind === 'habit-return');
  test('a habit checked yesterday after 2+ missed days becomes one habit-return candidate', () =>
    ranked.filter(c => c.kind === 'habit-return').length === 1 && habit.signal.name === 'Stretch' && habit.signal.missed === 4
    && habit.evidence === 'Yesterday "Stretch" was checked again after 4 missed days.');
  test('one missed day, an older return, a first-ever check or no habits give no candidate', () =>
    !_buildObservationCandidates({ outcomes: [], todayISO: TODAY, habits: habits.slice(1) }).some(c => c.kind === 'habit-return')
    && !_buildObservationCandidates({ outcomes: [], todayISO: TODAY, habits: [{ name: 'New', days: [ago(1)] }] }).some(c => c.kind === 'habit-return')
    && !_buildObservationCandidates({ outcomes: [], todayISO: TODAY }).some(c => c.kind === 'habit-return'));
  test('habit-return is eligible on the morning line, with no praise or trait in its evidence or insight', () =>
    _observationEligibleFor([habit], 'nudge', {}).length === 1
    && !/great|well done|proud|good job|you always/i.test(habit.evidence + ' ' + habit.insight) && /never praise of the person/.test(habit.insight));
  test('habit-return waits 5 days before the same kind speaks again on the morning line', () => {
    const said = d => ({ spokenLines: [{ kind: 'habit-return', date: ago(d), surface: 'nudge' }], surface: 'nudge', todayISO: TODAY });
    return _observationNoveltyGate([habit], said(4)).length === 0 && _observationNoveltyGate([habit], said(5)).length === 1;
  });
  test('morning topics recover after two older misses age out', () => {
    const k = ages => ({spokenLines:ages.map(n=>({kind:'habit-return',date:ago(n),reaction:'missed'})),surface:'nudge',todayISO:TODAY});
    return _observationNoveltyGate([habit],k([7,14])).length===0
      && _observationNoveltyGate([habit],k([28,35])).length===1;
  });
  test('Rules 35: always/never about the person or praise of character is rejected; a rhythm is not', () =>
    !_weekReflectionTextIsGrounded('You always come back to Stretch after a gap', habit)
    && !_weekReflectionTextIsGrounded('Good instinct returning to Stretch', habit)
    && _weekReflectionTextIsGrounded('You tend to come back to Stretch after a gap', habit)
    && require(join(ROOT, 'assets/week-reflection-policy.js'))._observationTextIsGrounded('Stretch is back after 4 days off, good to see', 26)
    && !require(join(ROOT, 'assets/week-reflection-policy.js'))._observationTextIsGrounded('You always come back to Stretch', 26));
}

console.log('\n' + (failed === 0 ? '✓ ' : '✗ ') + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed === 0 ? 0 : 1);
