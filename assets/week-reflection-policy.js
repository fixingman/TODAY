// TODAY — pure evidence policy for the observation pool (Sunday reflection, morning nudge).
//
// This file deliberately has no DOM, storage, network, or app-state dependencies.
// The browser receives the two helpers as globals; Node tests require the same
// implementation directly, so threshold/ranking tests do not need Puppeteer.
(function(root, factory) {
  'use strict';
  const policy = factory();
  root._weekReflectionTextIsGrounded = policy._weekReflectionTextIsGrounded;
  root._buildObservationCandidates = policy._buildObservationCandidates;
  root._buildOutcomeCandidates = policy._buildOutcomeCandidates;
  root._buildWeekShapeFallback = policy._buildWeekShapeFallback;
  root._buildWeekCandidates = policy._buildWeekCandidates;
  root._observationNoveltyGate = policy._observationNoveltyGate;
  root._observationGateExplain = policy._observationGateExplain;
  root._observationTextIsGrounded = policy._observationTextIsGrounded;
  root._observationEligibleFor = policy._observationEligibleFor;
  root._observationPoolAudit = policy._observationPoolAudit;
  if (typeof module === 'object' && module.exports) module.exports = policy;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';

  // Outcome relationships only; statistical week kinds remain retired.
  // Editorial ranking rationale: memory/research/ObservationSelection.md.
  const _LETGO_LABELS = {
    not_relevant: 'not relevant any more',
    no_energy: 'no energy',
    lost_interest: 'lost interest',
    replaced: 'replaced by something else',
  };
  // The evidence proves the relationship; the insight states its bounded human
  // reading. Keeping this in policy code means the model phrases meaning selected
  // by the product instead of trying to discover meaning from a table of counts.
  const _LETGO_INSIGHT = {
    not_relevant: 'In the reasons you\'ve given, letting go has mostly kept commitments current rather than reflected low energy or lost interest.',
    no_energy: 'Your stated reasons for letting go have mostly reflected limited energy, rather than changing relevance or replacement.',
    lost_interest: 'Your stated reasons for letting go have mostly reflected lost interest, rather than limited energy or replacement.',
    replaced: 'In the reasons you\'ve given, letting go has mostly made room for something else, rather than reflected low energy.',
  };

  function _outcomesWithin(outcomes, dayCount, todayISO) {
    if (!Array.isArray(outcomes)) return [];
    const base = todayISO ? new Date(todayISO) : new Date();
    if (isNaN(base.getTime())) return [];
    const floor = new Date(base);
    floor.setUTCDate(floor.getUTCDate() - dayCount);
    return outcomes.filter(e => {
      if (!e || !e.date) return false;
      const d = new Date(e.date);
      return !isNaN(d.getTime()) && d >= floor && d <= base;
    });
  }

  function _buildOutcomeCandidates(outcomes, todayISO, taskTexts) {
    const candidates = [];
    const win   = _outcomesWithin(outcomes, 30, todayISO);
    // letgo-return alone reads 45 days (below). The empty check must use the wider
    // window, or a log whose only events are 31–45 days old returns before reaching it.
    const win45 = _outcomesWithin(outcomes, 45, todayISO);
    if (!win45.length) return candidates;

    const sumFocus = list => list.reduce((n, e) => n + (Number(e.focusSessions) || 0), 0);
    // Strict equality, never truthiness: backfilled rows carry `obligation: null`
    // because they were reconstructed from dated counts with no text to test. A
    // `!e.obligation` test would silently file every unknown as "chosen".
    const obligation = win.filter(e => e.obligation === true);
    const chosen     = win.filter(e => e.obligation === false);

    // Where focus went, and where it did not. Observed rows only — backfilled ones
    // have no focus data, and counting their zeros would make this trivially true
    // ("all focus went to chosen work") out of missing data rather than evidence.
    const obligationObserved = obligation.filter(e => !e.backfilled);
    const chosenObserved     = chosen.filter(e => !e.backfilled);
    const obligationFocus = sumFocus(obligationObserved);
    const chosenFocus     = sumFocus(chosenObserved);
    if (obligationObserved.length >= 2 && chosenObserved.length >= 2 && chosenFocus >= 3 && obligationFocus === 0) {
      candidates.push({
        kind: 'focus-vs-obligation',
        score: 115,
        signal: { chosenObserved: chosenObserved.length, obligationObserved: obligationObserved.length, chosenFocus, obligationFocus },
        evidence: `Over 30 days, ${chosenFocus} focus sessions went to things you chose; the ${obligationObserved.length} framed as "have to" got none.`,
        insight: 'Your attention has followed work you chose, while "have to" work has stayed outside your focus.',
      });
    }

    // Completion rate on the two kinds of commitment. Both sides need enough
    // samples for a rate to mean anything.
    if (obligation.length >= 4 && chosen.length >= 4) {
      const obligationDone = obligation.filter(e => e.outcome === 'done').length;
      const chosenDone     = chosen.filter(e => e.outcome === 'done').length;
      const gap = (chosenDone / chosen.length) - (obligationDone / obligation.length);
      if (gap >= 0.25) {
        candidates.push({
          kind: 'obligation-completion',
          score: 105,
          signal: { chosen: chosen.length, obligations: obligation.length, chosenDone, obligationDone, gap: Number(gap.toFixed(3)) },
          evidence: `You finished ${chosenDone} of ${chosen.length} things you chose, and ${obligationDone} of ${obligation.length} you framed as "have to".`,
          insight: 'Chosen and "have to" commitments have not held equally; work you chose has been more likely to finish.',
        });
      }
    }

    // One reason accounting for most of what gets released. The output deliberately
    // describes the reason mix rather than reporting let-go volume: the subject is why
    // commitments stopped belonging, not a productivity denominator.
    // Backfilled rows are fine here: reason and date are both genuinely observed.
    const allLetgos = win.filter(e => e.outcome === 'letgo');
    const letgos    = allLetgos.filter(e => e.reason);
    const ended     = win.filter(e => e.outcome === 'done').length + allLetgos.length;
    if (letgos.length >= 4) {
      const tally = {};
      for (const e of letgos) tally[e.reason] = (tally[e.reason] || 0) + 1;
      const [topReason, topCount] = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
      if (topCount >= 3 && topCount / letgos.length > 0.5) {
        const label  = _LETGO_LABELS[topReason] || String(topReason).replace(/_/g, ' ');
        candidates.push({
          kind: 'letgo-reason',
          score: 95,
          signal: { reason: topReason, reasonedLetgos: letgos.length, dominantCount: topCount, allLetgos: allLetgos.length, ended },
          evidence: `Among the reasons you gave for letting things go this month, "${label}" was the majority.`,
          insight: _LETGO_INSIGHT[topReason]
            || `Letting go has followed one stated reason much more often than the others.`,
        });
      }
    }

    // Deferrals that come back. The person is the subject, not Soon.
    const pulls = win.filter(e => e.outcome === 'soon_pull');
    if (pulls.length >= 3) {
      candidates.push({
        kind: 'soon-pullback',
        score: 88,
        signal: { pullbacks: pulls.length },
        evidence: `You have pulled ${pulls.length} things back from Soon this month.`,
        insight: 'Soon has often been a pause rather than a release; deferred work has kept returning to today.',
      });
    }

    // Link a release to its later return by privacy-safe text key across 45 days.
    // Synthetic backfill ids cannot prove linkage. taskTexts only names currently live work.
    const log = Array.isArray(outcomes) ? outcomes.filter(e => e && e.id && e.date) : [];
    const releasedBefore = (id, date) =>
      log.some(e => e.outcome === 'letgo' && e.id === id && e.date <= date);
    const returned = _outcomesWithin(outcomes, 45, todayISO)
      .filter(e => e.outcome === 'revive' && e.id && releasedBefore(e.id, e.date));
    if (returned.length >= 2) {
      const texts = (taskTexts && typeof taskTexts === 'object') ? taskTexts : {};
      const nameOf = id => {
        const t = String(texts[id] || '').trim();
        return t ? '"' + t.slice(0, 40) + '"' : null;
      };
      const perId = {};
      for (const e of returned) perId[e.id] = (perId[e.id] || 0) + 1;
      const [loopId, loopCount] = Object.entries(perId).sort((a, b) => b[1] - a[1])[0];
      if (loopCount >= 2) {
        // One task cycling is the sharper observation: released and retrieved, more than once.
        const name = nameOf(loopId);
        candidates.push({
          kind: 'letgo-return',
          score: 85,
          signal: { linkedReturns: returned.length, distinctReturned: Object.keys(perId).length, maxLoop: loopCount },
          evidence: name
            ? `${name} has gone out and come back ${loopCount} times.`
            : `One thing you let go has come back ${loopCount} times.`,
          insight: name
            ? `${name} has not stayed released; you have let it go and brought it back more than once.`
            : 'One commitment has not stayed released; you have let it go and brought it back more than once.',
        });
      } else {
        const names = Object.keys(perId).map(nameOf).filter(Boolean).slice(0, 3);
        const list = names.length <= 1 ? names.join('')
          : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
        candidates.push({
          kind: 'letgo-return',
          score: 85,
          signal: { linkedReturns: returned.length, distinctReturned: Object.keys(perId).length, maxLoop: loopCount },
          evidence: `Over 45 days, ${returned.length} things you had let go came back` + (list ? ' — ' + list : '') + '.',
          insight: 'Letting go has not always settled a commitment; some things have returned to your list.',
        });
      }
    }

    // Link release → return → done by key. Older rows without keys cannot link.
    // Three distinct returned tasks qualify; zero later completions stays silent.
    const keyOf = e => e.key || e.id;
    const returnedKeys = [...new Set(returned.map(keyOf))];
    if (returnedKeys.length >= 3) {
      const finishedKeys = returnedKeys.filter(k =>
        returned.some(r => keyOf(r) === k &&
          log.some(e => e.outcome === 'done' && keyOf(e) === k && e.date >= r.date)));
      const total = returnedKeys.length, finished = finishedKeys.length;
      const texts = (taskTexts && typeof taskTexts === 'object') ? taskTexts : {};
      const names = finishedKeys.map(k => String(texts[k] || '').trim()).filter(Boolean)
        .map(t => '"' + t.slice(0, 40) + '"').slice(0, 3);
      const list = names.length <= 1 ? names.join('')
        : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
      if (finished === total) {
        candidates.push({
          kind: 'return-finished',
          score: 92,
          signal: { distinctReturned: total, finishedReturned: finished },
          evidence: `Over 45 days, ${total} things you had let go came back` + (list ? ' — ' + list : '') + `. All ${total} got done.`,
          insight: 'Letting go did not end these commitments; when you brought them back, you finished them.',
        });
      } else if (finished >= 1) {
        candidates.push({
          kind: 'return-finished',
          score: 92,
          signal: { distinctReturned: total, finishedReturned: finished },
          evidence: `Over 45 days, ${total} things you had let go came back; ${finished} of them got done` + (list ? ' — ' + list : '') + '.',
          insight: 'Bringing work back has not been the same as finishing it; the return itself was only one decision.',
        });
      }
      // finished === 0: silence. "Came back, none finished" is verdict-shaped.
    }

    // Same revives, sharper reading — never offer both in one build.
    if (candidates.some(c => c.kind === 'return-finished')) {
      return candidates.filter(c => c.kind !== 'letgo-return');
    }

    return candidates;
  }

  function _buildWeekShapeFallback(outcomes, todayISO) {
    const w = _outcomesWithin(outcomes, 6, todayISO);
    const d = w.filter(e => e.outcome === 'done').length;
    const l = w.filter(e => e.outcome === 'letgo').length;
    const p = w.filter(e => e.outcome === 'soon_pull').length;
    const m = d + l + p;
    if (m < 3) return null;
    const shape = d > m / 2 ? 'done' : l > m / 2 ? 'letgo'
      : p > m / 2 ? 'soon' : d && l && p ? 'mixed' : null;
    if (!shape) return null;
    return { kind: 'week-shape', score: -1, signal: { shape },
      evidence: d + ' done, ' + l + ' let go, ' + p + ' from Soon (7d).',
      insight: shape === 'done' ? 'Most movement this week was things reaching done.'
        : shape === 'letgo' ? 'More commitments were let go than finished or brought back from Soon.'
        : shape === 'soon' ? 'More commitments came back from Soon than were finished or let go.'
        : 'You finished commitments, let go of others, and brought some back from Soon.',
    };
  }

  // ── 12c: novelty gate ───────────────────────────────────────────────────────
  // Subjective interestingness — novelty, actionability — cannot be computed without
  // an explicit model of what the user already knows (Geng & Hamilton; see
  // memory/research/ObservationSelection.md). That model is two things: `spokenLines`,
  // which is what TODAY has already said, and the fact that triage already prints every
  // task's age. This is the layer v2.79.0's voice memory belongs in — a filter that
  // eliminates candidates deterministically, rather than prompt text asking the model to
  // police itself.
  const _KIND_COOLDOWN_DAYS = {
    // Not two Sundays running; a different finished task each week is fine.
    'habit-up': 8, 'big-week': 8, 'main-task': 8, 'long-finished': 7,
    'week-shape': 7,
    // One day's event, not a month aggregate: at most about once a week.
    'habit-return': 5,
    // Month-window observations. Saying one twice inside its own window is repetition,
    // not accumulation.
    'focus-vs-obligation': 21,
    'obligation-completion': 21,
    'letgo-reason': 21,
    'soon-pullback': 21,
    // 45-day window — see _buildOutcomeCandidates. 30 keeps one firing per window.
    'letgo-return': 30,
    'return-finished': 30,
  };
  const _DEFAULT_COOLDOWN_DAYS = 14;

  // Age-as-content. Triage prints today / yesterday / N days for every task, so a tenure
  // claim restates a visible counter. Deliberately narrow: "Over 30 days, 5 focus
  // sessions…" states a *window* and must survive; "sat here 9 days" is a tenure claim
  // and must not.
  const _AGE_CLAIM = /\b\d+\s*days?\s*(?:old|ago|now|without|untouched)\b|\b(?:been|sat|sitting|waiting|unopened|untouched|still here)\b[^.]{0,24}\b\d+\s*days?\b/i;

  function _daysBetweenISO(fromISO, toISO) {
    const a = new Date(fromISO), b = new Date(toISO);
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return Infinity;
    return Math.round((b - a) / 86400000);
  }

  const _CROSS_SURFACE_MIN_DAYS = 7;

  // ── What this one week held: Sunday only, in the owner's order (2026-12-27) ──
  const _WEEK_KINDS = new Set(['habit-up', 'big-week', 'main-task', 'long-finished']);
  const _dayBefore = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') - n * 86400000).toISOString().slice(0, 10);
  // A title as it can be quoted: no links or phone numbers, cut at a word.
  function _quotable(text) {
    const t = String(text || '').replace(/https?:\/\/\S+/g, '').replace(/\+?\d[\d\s-]{6,}\d/g, '').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
    return t.length <= 48 ? t : t.slice(0, 49).replace(/\s+\S*$/, '');
  }

  // input: { todayISO, focus:{ISO:minutes}, habits:[{name,days}], tasks:[{text,added,done,sessions,active}] }
  function _buildWeekCandidates(input) {
    const { todayISO, focus = {}, habits = [], tasks = [] } = input || {};
    if (!/^\d{4}-\d\d-\d\d$/.test(todayISO || '')) return [];
    const start = _dayBefore(todayISO, 6), from = _dayBefore(todayISO, 34);
    const inWeek = d => d >= start && d <= todayISO, before = d => d >= from && d < start;
    const out = [];

    // A habit picking up. Only ever up: a drop would be nagging.
    const up = habits.map(h => {
      const days = [...new Set(h?.days || [])], name = _quotable(h?.name);
      return { name, days: days.filter(inWeek).length, usual: days.filter(before).length / 4, known: days.some(d => d <= from) };
    }).filter(h => h.name && h.known && h.days >= 3 && h.days - h.usual >= 2).sort((a, b) => (b.days - b.usual) - (a.days - a.usual))[0];
    if (up) {
      const usual = Math.round(up.usual);
      out.push({ kind: 'habit-up', score: 140, signal: { name: up.name, numbers: [up.days, usual] },
        evidence: 'A habit was kept on more days than usual.',
        insight: `You kept "${up.name}" on ${up.days} days this week, ${usual ? `up from about ${usual} in a usual week` : 'more than in the weeks before'}.` });
    }

    // Much more focus than usual. A quiet week is never mentioned.
    const minutes = test => Object.entries(focus).reduce((n, [d, m]) => n + (test(d) ? Number(m) || 0 : 0), 0);
    const first = Object.keys(focus).filter(before).sort()[0];
    const span = first ? _daysBetweenISO(first, start) : 0;
    const now = minutes(inWeek), usual = span ? minutes(before) / span * 7 : 0;
    if (span >= 14 && usual >= 120 && now >= usual * 1.3 && now - usual >= 180) {
      const hours = [Math.round(now / 60), Math.round(usual / 60)];
      out.push({ kind: 'big-week', score: 130, signal: { numbers: hours },
        evidence: 'Focus time was well above a usual week.',
        insight: `You focused for about ${hours[0]} hours this week; a usual week is about ${hours[1]}.` });
    }

    // One new task that took the week. Sessions are lifetime counts, so only a task
    // added this week can be credited; any other active task still counts as a rival.
    const ranked = tasks.filter(t => t && t.sessions > 0 && (inWeek(t.done || '') || (!t.done && inWeek(t.active || '')))).sort((a, b) => b.sessions - a.sessions);
    const main = ranked[0], mainName = _quotable(main?.text);
    if (mainName && inWeek(main.added || '') && main.sessions >= 6 && main.sessions >= 2 * (ranked[1]?.sessions || 0)) {
      out.push({ kind: 'main-task', score: 120, signal: { name: mainName, finished: !!main.done, numbers: [main.sessions] },
        evidence: 'One task took far more focus sessions than any other.',
        insight: `"${mainName}" took ${main.sessions} focus sessions this week, and ${main.done ? 'you finished it' : 'it is still open'}.` });
    }

    // Something finished after a long wait.
    const old = tasks.filter(t => t && t.added && inWeek(t.done || '') && _quotable(t.text))
      .map(t => ({ name: _quotable(t.text), waited: _daysBetweenISO(t.added, t.done) })).filter(t => t.waited >= 10 && t.waited < 400).sort((a, b) => b.waited - a.waited)[0];
    if (old) {
      out.push({ kind: 'long-finished', score: 110, signal: { name: old.name, numbers: [old.waited] },
        evidence: 'A task was finished long after it was added.',
        insight: `You finished "${old.name}" this week, ${old.waited} days after adding it.` });
    }
    return out;
  }

  const _NUMBER_WORDS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  // A week line may use its own numbers and names, and no others.
  function _weekLineIsTrue(text, { kind, signal }) {
    const s = String(text || ''), lower = s.toLowerCase(), has = re => re.test(s);
    const name = String(signal.name || '').toLowerCase();
    const rest = name ? lower.split(name).join(' ') : lower;
    const allowed = new Set([...(signal.numbers || []), ...(name.match(/\d+/g) || [])].map(Number));
    if (/%/.test(rest) || (rest.match(/\d+(?:[.,:]\d+)?/g) || []).some(n => !allowed.has(Number(n)))) return false;
    if (/\b(?:thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|twice|double|triple|half)\b/.test(rest)
      || _NUMBER_WORDS.some((w, n) => n > 1 && new RegExp('\\b' + w + '\\b').test(rest) && !allowed.has(n))) return false;
    if (name) {
      const words = name.split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3);
      if (kind === 'habit-up' || !words.length ? !lower.includes(name) : !words.some(w => lower.includes(w))) return false;
    }
    const finished = /\b(?:finish\w*|done|complet\w*|wrapped|closed|finally|at last|off your list)\b/i;
    // No reproach, no praise, and never "most of your focus": only "more than any other task" is known.
    if (/\b(?:less|fewer|dropped|behind|only|majority|(?:nicely|well) done|(?:good|great|nice) (?:job|work)|proud|congrat\w*)\b/i.test(rest)
      || (kind === 'main-task' && /\bmost\b|\ball (?:of )?your\b/i.test(rest))) return false;
    if (kind === 'habit-up') return has(/\b(?:more|up from|usual\w*|picked up|back)\b/i);
    if (kind === 'big-week') return has(/\bfocus\w*\b/i) && has(/\b(?:more|usual\w*|above|than|up from|normal\w*)\b/i);
    if (kind === 'main-task') return has(/\b(?:focus\w*|sessions?|time|attention)\b/i)
      && (signal.finished ? has(finished) : has(/\b(?:still|open|not|yet|unfinished|ongoing)\b|n['’]t\b/i));
    return kind === 'long-finished' && has(finished);
  }

  function _surfaceGroup(surface) {
    const s = String(surface || '').toLowerCase();
    if (s === 'nudge' || s.includes('morning nudge')) return 'nudge';
    if (s === 'sunday' || s.includes('sunday reflection')) return 'sunday';
    return s || null;
  }

  // Reconstruct prior signals from retained outcomes; a new surface needs a week plus material evidence.
  function _observationMateriallyChanged(candidate, outcomes, priorISO) {
    if (!candidate || !candidate.kind || !candidate.signal || !Array.isArray(outcomes)) return false;
    const prior = candidate.kind === 'week-shape' ? _buildWeekShapeFallback(outcomes, priorISO)
      : _buildOutcomeCandidates(outcomes, priorISO).find(row => row.kind === candidate.kind);
    if (!prior || !prior.signal) return false;
    const before = prior.signal;
    const now = candidate.signal;
    switch (candidate.kind) {
      case 'week-shape': return now.shape !== before.shape;
      case 'focus-vs-obligation':
        return now.chosenFocus >= before.chosenFocus + 3;
      case 'obligation-completion':
        return (now.chosen + now.obligations) >= (before.chosen + before.obligations) + 4;
      case 'letgo-reason':
        return now.reason !== before.reason
          || (now.dominantCount >= before.dominantCount + 3
            && now.reasonedLetgos >= before.reasonedLetgos + 4);
      case 'soon-pullback':
        return now.pullbacks >= before.pullbacks + 3;
      case 'letgo-return':
        return now.linkedReturns >= before.linkedReturns + 2;
      case 'return-finished':
        return now.finishedReturned >= before.finishedReturned + 1
          && now.distinctReturned >= before.distinctReturned;
      default:
        return false;
    }
  }

  // Returns null to keep, or a human-readable reason to drop. A reason rather than a
  // boolean so Phase 3 can log why a surface went quiet, and so 12d can show it — a
  // silent filter is untraceable when a surface unexpectedly says nothing.
  function _observationGateExplain(candidate, knowledge) {
    if (!candidate || !candidate.kind) return 'malformed candidate';
    const k = knowledge || {};
    const today = k.todayISO || new Date().toISOString().slice(0, 10);

    if (!_WEEK_KINDS.has(candidate.kind) && _AGE_CLAIM.test(String(candidate.evidence || '') + ' ' + String(candidate.insight || ''))) {
      return 'restates task age, which triage already prints';
    }

    const spoken = Array.isArray(k.spokenLines) ? k.spokenLines : [];

    if (_surfaceGroup(k.surface) === 'sunday') {
      // "Already knew" holds until the finding itself changes; the same name rests for a month.
      const name = String(candidate.signal?.name || '').toLowerCase();
      const said = spoken.filter(l => l?.kind === candidate.kind && l.date < today && (!name || String(l.text || '').toLowerCase().includes(name)));
      const knew = said.filter(l => l.reactionReason === 'already_knew').sort((a, b) => b.date.localeCompare(a.date))[0];
      if (knew && !(candidate.kind === 'big-week' ? _daysBetweenISO(knew.date, today) >= 28 : _observationMateriallyChanged(candidate, k.outcomes, knew.date))) return 'you already knew this';
      if (name && said.some(l => _daysBetweenISO(l.date, today) <= 28)) return 'said about the same thing this month';
    }

    const verdict = k.kindVerdicts?.[candidate.kind];
    const learns = ['nudge','sunday'].includes(_surfaceGroup(k.surface));
    const recent = date => { const age = _daysBetweenISO(date,today); return age >= 0 && age < 28; };
    const missed = spoken.filter(l => l?.kind===candidate.kind && l.reaction==='missed'
      && (!learns || recent(String(l.reactedAt || l.date).slice(0,10))));
    const disputed = learns && missed.filter(l=>l.reactionReason==='not_true').sort((a,b)=>b.date.localeCompare(a.date))[0];
    if (disputed && !_observationMateriallyChanged(candidate,k.outcomes,disputed.date)) return 'needs fresh supporting evidence';
    if (verdict?.retired && (!learns || recent(verdict.retired) && !missed.some(l=>l.reactionReason)))
      return 'retired by you on ' + verdict.retired;
    const misses = learns ? missed.filter(l=>!l.reactionReason).length
      : Math.max(Number(verdict?.missed)||0,missed.length);
    if (misses >= 2) return 'marked as not landing twice';

    const baseCooldown = Object.prototype.hasOwnProperty.call(_KIND_COOLDOWN_DAYS, candidate.kind)
      ? _KIND_COOLDOWN_DAYS[candidate.kind]
      : _DEFAULT_COOLDOWN_DAYS;
    // One rejected weekly sentence must not skip the next week's fresh fallback.
    // Outcome kinds retain their extra week; two misses/retirement were checked above.
    const cooldown = baseCooldown + (misses && candidate.kind !== 'week-shape' ? 7 : 0);

    const active = spoken
      .filter(line => line && line.date && line.kind === candidate.kind)
      .map(line => ({ line, age: _daysBetweenISO(line.date, today) }))
      .filter(item => item.age >= 0 && item.age < cooldown)
      .sort((a, b) => a.age - b.age); // newest first: the real effective blocker
    if (!active.length) return null;

    const explain = item => {
      const when = item.age === 0 ? 'today'
        : item.age + ' day' + (item.age === 1 ? '' : 's') + ' ago';
      return 'already said ' + when + ' on ' + (item.line.surface || 'another surface');
    };
    const currentSurface = _surfaceGroup(k.surface);
    if (!currentSurface || misses) return explain(active[0]);

    // Same-surface repetition stays on the full kind cooldown, even when counts grew.
    const sameSurface = active.find(item => _surfaceGroup(item.line.surface) === currentSurface);
    if (sameSurface) return explain(sameSurface);

    // Cross-surface is not a free retry. A week must have passed, and the exact
    // candidate's privacy-safe evidence signal must have crossed a material delta.
    const latest = active[0];
    if (latest.age < _CROSS_SURFACE_MIN_DAYS
     || !_observationMateriallyChanged(candidate, k.outcomes, latest.line.date)) {
      return explain(latest);
    }
    return null;
  }

  // The morning needs a present-day hook. Sunday reflects on the week.
  const _SURFACE_KINDS = {
    nudge:  new Set(['letgo-return', 'soon-pullback', 'focus-vs-obligation', 'habit-return']),
    sunday: null, // null = every kind
  };

  function _observationEligible(candidate, surface, ctx) {
    if (!candidate || !candidate.kind) return false;
    const allowed = Object.prototype.hasOwnProperty.call(_SURFACE_KINDS, surface)
      ? _SURFACE_KINDS[surface] : null;
    if (allowed && !allowed.has(candidate.kind)) return false;
    // focus-vs-obligation is a 30-day aggregate. On the morning it needs a hook —
    // an obligation-framed task on today's list — or it is a month insight again.
    if (surface === 'nudge' && candidate.kind === 'focus-vs-obligation') {
      return !!(ctx && ctx.hasObligationOnList);
    }
    return true;
  }

  function _observationEligibleFor(candidates, surface, ctx) {
    if (!Array.isArray(candidates)) return [];
    return candidates.filter(c => _observationEligible(c, surface, ctx));
  }

  // Same-surface cooldowns are strict. Cross-surface cooldowns reopen only after a
  // week plus material new evidence; a different container is not itself novelty.
  function _readingFit(candidate,k) {
    const votes = (k?.spokenLines || []).filter(l => l?.kind===candidate.kind && l.reaction
      && _surfaceGroup(l.surface)===_surfaceGroup(k.surface)
      && l.date<k.todayISO && _daysBetweenISO(l.date,k.todayISO)<=28);
    const latest = votes.sort((a,b)=>b.date.localeCompare(a.date))[0];
    return (candidate.score || 0)+(latest?.reaction==='landed' ? 3 : latest?.reactionReason ? -3 : 0);
  }
  function _observationNoveltyGate(candidates, knowledge) {
    if (!Array.isArray(candidates)) return [];
    return candidates.filter(c => _observationGateExplain(c, knowledge) === null)
      .sort((a,b)=>_readingFit(b,knowledge)-_readingFit(a,knowledge));
  }

  // A habit checked again yesterday after 2+ missed days. The return, not the gap, is
  // the observation (Rules 35: a dated fact, never praise or a trait). Habit days use
  // the same local ISO dates as habit completions; yesterday is the newest closed day.
  function _buildHabitReturnCandidates(habits, todayISO) {
    if (!Array.isArray(habits) || !todayISO) return [];
    const base = new Date(todayISO + 'T12:00:00');
    if (isNaN(base.getTime())) return [];
    base.setDate(base.getDate() - 1);
    const yesterday = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
    let best = null;
    for (const habit of habits) {
      const name = typeof habit?.name === 'string' ? habit.name.trim().slice(0, 80) : '';
      const days = Array.isArray(habit?.days) ? [...new Set(habit.days)].filter(d => typeof d === 'string').sort() : [];
      if (!name || !days.includes(yesterday)) continue;
      const before = days.filter(d => d < yesterday).at(-1);
      if (!before) continue;
      const missed = _daysBetweenISO(before, yesterday) - 1;
      if (missed < 2 || missed > 60) continue;
      if (!best || missed > best.missed) best = { name, missed };
    }
    if (!best) return [];
    return [{
      kind: 'habit-return',
      score: 90,
      signal: { name: best.name, missed: best.missed },
      evidence: `Yesterday "${best.name}" was checked again after ${best.missed} missed days.`,
      insight: 'The habit came back after a gap instead of stopping there; a brief warm note about the comeback itself fits (glad it is back), never praise of the person.',
    }];
  }

  // The pool: every candidate, ranked. Callers apply gates and per-surface
  // eligibility; this function only proposes. Input is appMemory.taskOutcomes;
  // the week grid's day counts are deliberately not an input any more.
  function _buildObservationCandidates(input) {
    const inp = input || {};
    return _buildOutcomeCandidates(inp.outcomes, inp.todayISO, inp.taskTexts)
      .concat(_buildHabitReturnCandidates(inp.habits, inp.todayISO))
      .sort((a, b) => b.score - a.score);
  }

  // Local diagnostic: aggregates/kinds only, never task ids/text, candidate prose or model payload.
  function _observationPoolAudit(input, surface, knowledge, ctx) {
    const inp = input || {};
    const date = inp.todayISO || new Date().toISOString().slice(0, 10);
    const outcomes = Array.isArray(inp.outcomes) ? inp.outcomes : [];
    const win30 = _outcomesWithin(outcomes, 30, date);
    const win45 = _outcomesWithin(outcomes, 45, date);
    const countBy = (list, field) => list.reduce((all, row) => {
      const key = row && row[field] != null ? String(row[field]) : 'unknown';
      all[key] = (all[key] || 0) + 1;
      return all;
    }, {});
    const focus = list => list.reduce((n, row) => n + (Number(row.focusSessions) || 0), 0);
    const chosen = win30.filter(row => row.obligation === false);
    const obligations = win30.filter(row => row.obligation === true);
    const chosenObserved = chosen.filter(row => !row.backfilled);
    const obligationObserved = obligations.filter(row => !row.backfilled);
    const chosenDone = chosen.filter(row => row.outcome === 'done').length;
    const obligationDone = obligations.filter(row => row.outcome === 'done').length;
    const completionGap = chosen.length && obligations.length
      ? (chosenDone / chosen.length) - (obligationDone / obligations.length) : null;
    const reasonedLetgos = win30.filter(row => row.outcome === 'letgo' && row.reason);
    const reasonCounts = countBy(reasonedLetgos, 'reason');
    const dominantReason = Object.entries(reasonCounts).sort((a, b) => b[1] - a[1])[0] || [null, 0];

    const log = outcomes.filter(row => row && row.id && row.date);
    const releasedBefore = (id, rowDate) =>
      log.some(row => row.outcome === 'letgo' && row.id === id && row.date <= rowDate);
    const returned = win45.filter(row =>
      row.outcome === 'revive' && row.id && releasedBefore(row.id, row.date));
    const keyOf = row => row.key || row.id;
    const returnedKeys = [...new Set(returned.map(keyOf).filter(Boolean))];
    const finishedKeys = returnedKeys.filter(key =>
      returned.some(revival => keyOf(revival) === key &&
        log.some(row => row.outcome === 'done' && keyOf(row) === key && row.date >= revival.date)));

    const thresholdRows = [
      {
        kind: 'focus-vs-obligation',
        met: obligationObserved.length >= 2 && chosenObserved.length >= 2
          && focus(chosenObserved) >= 3 && focus(obligationObserved) === 0,
        requires: '2 observed chosen + 2 observed obligations; chosen focus >=3; obligation focus =0',
        observed: {
          chosen: chosenObserved.length, obligations: obligationObserved.length,
          chosenFocus: focus(chosenObserved), obligationFocus: focus(obligationObserved),
        },
      },
      {
        kind: 'obligation-completion',
        met: chosen.length >= 4 && obligations.length >= 4 && completionGap >= 0.25,
        requires: '4 chosen + 4 obligations; chosen completion-rate gap >=0.25',
        observed: {
          chosen: chosen.length, obligations: obligations.length,
          chosenDone, obligationDone,
          completionGap: completionGap == null ? null : Number(completionGap.toFixed(3)),
        },
      },
      {
        kind: 'letgo-reason',
        met: reasonedLetgos.length >= 4 && dominantReason[1] >= 3
          && dominantReason[1] / reasonedLetgos.length > 0.5,
        requires: '4 reasoned let-gos; dominant reason >=3 and >50%',
        observed: {
          reasonedLetgos: reasonedLetgos.length,
          dominantReason: dominantReason[0], dominantCount: dominantReason[1],
        },
      },
      {
        kind: 'soon-pullback',
        met: win30.filter(row => row.outcome === 'soon_pull').length >= 3,
        requires: '3 Soon pullbacks in 30 days',
        observed: { pullbacks: win30.filter(row => row.outcome === 'soon_pull').length },
      },
      {
        kind: 'letgo-return',
        met: returned.length >= 2,
        requires: '2 linked release-to-return events in 45 days',
        observed: { linkedReturns: returned.length, distinctReturned: returnedKeys.length },
      },
      {
        kind: 'return-finished',
        met: returnedKeys.length >= 3 && finishedKeys.length >= 1,
        requires: '3 distinct returned commitments; at least 1 later finished',
        observed: { distinctReturned: returnedKeys.length, finishedReturned: finishedKeys.length },
      },
    ];

    // Never pass taskTexts: candidate generation may use them to name a task, while
    // this diagnostic must be structurally unable to retain one.
    const ranked = _buildObservationCandidates({ outcomes, todayISO: date }).concat(Array.isArray(inp.week) ? inp.week : []).sort((a, b) => b.score - a.score);
    const k = { ...(knowledge || {}), todayISO: date, surface: surface || 'sunday', outcomes };
    const candidateRows = ranked.map(candidate => {
      const eligible = _observationEligible(candidate, surface || 'sunday', ctx);
      const gateReason = eligible ? _observationGateExplain(candidate, k) : 'not eligible on this surface';
      const cooldown = Object.prototype.hasOwnProperty.call(_KIND_COOLDOWN_DAYS, candidate.kind)
        ? _KIND_COOLDOWN_DAYS[candidate.kind] : _DEFAULT_COOLDOWN_DAYS;
      const latestPrior = (Array.isArray(k.spokenLines) ? k.spokenLines : [])
        .filter(line => line && line.date && line.kind === candidate.kind)
        .map(line => ({ line, age: _daysBetweenISO(line.date, date) }))
        .filter(item => item.age >= 0 && item.age < cooldown)
        .sort((a, b) => a.age - b.age)[0];
      return {
        kind: candidate.kind,
        score: candidate.score,
        eligible,
        gateReason,
        survivesGate: eligible && gateReason === null,
        selected: false,
        reopenedByMaterialChange: !!(eligible && gateReason === null && latestPrior
          && _surfaceGroup(latestPrior.line.surface) !== _surfaceGroup(surface || 'sunday')),
      };
    });
    if (!candidateRows.some(row => row.survivesGate) && (surface || 'sunday') === 'sunday') {
      const fallback = _buildWeekShapeFallback(outcomes, date);
      if (fallback) {
        const sameDay = (Array.isArray(k.spokenLines) ? k.spokenLines : []).some(line =>
          line && line.date === date && _surfaceGroup(line.surface) === 'sunday');
        const gateReason = sameDay ? 'already said today on Sunday reflection' : _observationGateExplain(fallback, k);
        candidateRows.push({ kind:fallback.kind, score:fallback.score, fallback:true,
          eligible:true, gateReason, survivesGate:gateReason === null,
          selected:false, reopenedByMaterialChange:false });
      }
    }
    const selected = candidateRows.filter(row => row.survivesGate).sort((a,b)=>_readingFit(b,k)-_readingFit(a,k))[0];
    if (selected) selected.selected = true;
    const recentSpoken = _outcomesWithin(k.spokenLines, 45, date).map(line => ({
      date: line.date,
      surface: line.surface || null,
      kind: line.kind || null,
      reaction: line.reaction || null,
    }));

    return {
      schema: 1,
      date,
      surface: surface || 'sunday',
      evidence: {
        totalRecords: outcomes.length,
        within30: win30.length,
        within45: win45.length,
        outcomes30: countBy(win30, 'outcome'),
        backfilledOutcomes30: countBy(win30.filter(row => row.backfilled), 'outcome'),
        framing30: {
          chosen: chosen.length,
          obligations: obligations.length,
          unknown: win30.length - chosen.length - obligations.length,
          chosenObserved: chosenObserved.length,
          obligationObserved: obligationObserved.length,
        },
        focusSessions30: {
          chosen: focus(chosenObserved), obligation: focus(obligationObserved),
        },
        letgoReasons30: reasonCounts,
        linkedReturns45: returned.length,
        reviveLinkage45: {
          total: win45.filter(row => row.outcome === 'revive').length,
          observed: win45.filter(row => row.outcome === 'revive' && !row.backfilled).length,
          backfilled: win45.filter(row => row.outcome === 'revive' && row.backfilled).length,
          linked: returned.length,
        },
        distinctReturned45: returnedKeys.length,
        finishedReturned45: finishedKeys.length,
      },
      thresholds: thresholdRows,
      candidates: candidateRows,
      selectedKind: selected ? selected.kind : null,
      result: selected ? 'candidate-ready'
        : (candidateRows.length ? 'all-candidates-gated' : 'no-candidate'),
      recentSpoken,
    };
  }

  // Generalized so every pool-fed surface shares one guard. The rules are the same
  // wherever a model is given evidence and asked only to phrase it: identity and
  // causal claims outrun the evidence, and are rejected even when the model ignores
  // the prompt. Word cap varies by surface.
  function _observationTextIsGrounded(text, maxWords) {
    if (!text || /^none\.?$/i.test(text.trim())) return false;
    if (/\bwho you are\b|\bthat(?:'s| is) (?:just )?you\b|\byou(?:'re| are) (?:the kind|the type|someone who|a person who)\b/i.test(text)) return false;
    // Rules 35: rhythms are fine; no always/never about the person, character judgements or praise.
    if (/\byou (?:always|never)\b|\bgood instinct\b|\boverestimat|\bprocrastinat|\bnight owl\b|\bmorning person\b/i.test(text)) return false;
    if (/\b(?:caused|made you|because of)\b/i.test(text)) return false;
    if (/\b\d{2,4}\s+days? in\b/i.test(text)) return false;
    return text.trim().split(/\s+/).length <= (maxWords || 26);
  }

  function _weekReflectionCarriesInsight(text, candidate) {
    if (!candidate || !candidate.kind) return true;
    const s = String(text || '');
    const has = re => re.test(s);
    // Ordinary ways to say the same thing: a check that knows one phrasing drops good lines.
    const CHOSE = /\b(?:cho(?:se|sen|ose|osing|ice|ices))\b/i;
    const OBLIGED = /\b(?:ha(?:ve|d) to|obligat\w*|obliged)\b/i;
    const FINISHED = /\b(?:finish\w*|done|complet\w*|wrapped up)\b/i;
    const LET_GO = /\b(?:let(?:ting)?(?: \w+){0,3} go|releas\w+)\b/i;
    const CAME_BACK = /\b(?:back|return\w*|again|brought)\b/i;
    const SOON = /\bSoon\b|["“'‘]soon["”'’]/;
    switch (candidate.kind) {
      case 'focus-vs-obligation':
        return has(/\b(?:focus|attention)\b/i)
          && has(CHOSE)
          && has(OBLIGED);
      case 'obligation-completion':
        return has(FINISHED)
          && has(CHOSE)
          && has(OBLIGED);
      case 'letgo-reason': {
        if (!has(LET_GO) && !has(/\b(?:leave|leaves|left)\b/i)) return false;
        const reason = candidate.signal && candidate.signal.reason;
        if (reason === 'not_relevant') return has(/\b(?:relevant|relevance|current|belong|belongs|belonged)\b/i);
        if (reason === 'no_energy') return has(/\b(?:energy|tired|capacity|running low)\b/i);
        if (reason === 'lost_interest') return has(/\binterest\w*\b/i);
        if (reason === 'replaced') return has(/\b(?:replac\w+|(?:room|space|way) (?:for|to) (?:something|other|new|what|whatever)|something (?:else|new|other) (?:took|takes|came))\b/i);
        return true;
      }
      case 'soon-pullback':
        return has(SOON) && has(CAME_BACK);
      case 'letgo-return':
        return has(LET_GO) && has(CAME_BACK);
      case 'return-finished':
        if (!has(CAME_BACK) || !has(FINISHED)) return false;
        // Some came back unfinished: the line must not read as if everything got done.
        return candidate.signal && candidate.signal.finishedReturned < candidate.signal.distinctReturned
          ? has(/\bnot\b|n['’]t\b|\b(?:some|only|one|few|part|without|different|separate)\b/i) : has(LET_GO);
      case 'habit-return': {
        const name = String(candidate.signal && candidate.signal.name || '').toLowerCase();
        return !!name && s.toLowerCase().includes(name) && has(/\b(?:back|again|return|returned|resumed|picked up)\b/i);
      }
      case 'week-shape': {
        const shape = candidate.signal && candidate.signal.shape;
        const claim = shape === 'mixed' ? s : s.split(/\bthan\b/i)[0];
        const done = FINISHED.test(claim);
        const released = LET_GO.test(claim);
        const pulled = SOON.test(claim) && /\b(?:back|return\w*|brought|came|pulled)\b/i.test(claim);
        const majority = has(/\b(?:most|more|mostly|majority)\b/i);
        if (shape === 'done') return done && majority;
        if (shape === 'letgo') return released && majority;
        if (shape === 'soon') return pulled && majority;
        return shape === 'mixed' && done && released && pulled && !majority;
      }
      default:
        return true;
    }
  }

  // Sunday may be warm and memorable, but the sentence must still carry the exact
  // supported relationship. This is candidate-aware so semantic drift cannot pass
  // merely by avoiding a short list of bad words.
  function _weekReflectionTextIsGrounded(text, candidate) {
    if (candidate && _WEEK_KINDS.has(candidate.kind)) return _observationTextIsGrounded(text, 32) && _weekLineIsTrue(text, candidate);
    if (!_observationTextIsGrounded(text, 24)) return false;
    // Sunday is an insight, not the evidence table rendered as prose.
    if (/\d|%/.test(text)) return false;
    return _weekReflectionCarriesInsight(text, candidate);
  }

  return { _weekReflectionTextIsGrounded, _observationTextIsGrounded, _buildOutcomeCandidates, _buildObservationCandidates, _buildWeekCandidates, _buildWeekShapeFallback, _observationNoveltyGate, _observationGateExplain, _observationEligible, _observationEligibleFor, _observationPoolAudit };
});
