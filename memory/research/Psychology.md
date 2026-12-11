# User Psychology

> Research on why task apps fail and how TODAY addresses it.

---

## Why Most Task Apps Fail

~47% user churn on todo apps. Main causes:

### 1. Feature Overwhelm
Apps add features → users feel obligated to use them → guilt → abandonment.

**TODAY's answer:** Radical constraint. No projects, labels, due dates.

### 2. The Guilt Spiral
Undone tasks accumulate → list becomes monument to failure → avoidance.

**TODAY's answer:** Single-day focus. Morning is clean slate.

### 3. Productivity Theater
Planning feels productive → actual doing decreases → shame.

**TODAY's answer:** No planning features. Just today's intentions.

### 4. Gamification Backfire
Streaks create anxiety → breaking streak feels like failure → quit entirely.

**TODAY's answer:** Acknowledge streaks without pressure. No "streak broken!" messages.

---

## The Emotional Positioning

**Primary:** "I feel scattered → I want to feel intentional"
**Secondary:** "I feel alone in my productivity → I want a companion"

The app is a **companion**, not a manager.

---

## Why Open TODAY?

### Real Triggers (what we support)
- Morning brain dump
- "What should I do next?"
- Quick capture of a thought
- End-of-day review
- Checking progress

### False Triggers (what we avoid)
- Boredom scrolling
- Procrastination disguised as planning
- Anxiety checking

---

## The Acknowledgment Principle

| Gamification | Acknowledgment |
|--------------|----------------|
| Points, badges | Recognition of effort |
| External motivation | Reflects what you did |
| Creates anxiety | Creates closure |
| Manipulative | Honest |

TODAY acknowledges without gamifying.

---

## Earned Personalization

Personal language is valuable when it carries a useful observation; it becomes intimacy theatre when tone outruns evidence. TODAY's rule is **confident voice, conservative claim**: wit and warmth are welcome in phrasing, but identity, causation, and “the system knows the real you” claims require stronger evidence and user ratification.

The adjacent research converges on four practical constraints:

- Perceived personalization drives message effectiveness more than the sender's actual personalization process, so more history is not automatically better ([Li, 2016](https://scholarship.miami.edu/esploro/outputs/journalArticle/When-does-web-based-personalization-really-work/991031577120502976)).
- Anthropomorphic presentation improved calibrated trust only when it communicated contextually useful reliability information; superficial humanness did not ([Carter, Loft & Visser, 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11457490/)).
- People can find algorithmic personal-trait profiles uncomfortably authoritative and need meaningful control over them ([Warshaw et al., CHI 2015](https://research.ibm.com/publications/can-an-algorithm-know-the-real-you-understanding-peoples-reactions-to-hyper-personal-analytics-systems)).
- A recent preprint found 35–49% unsupported user-profile claims across 12 tested LLMs and found model self-assessment unreliable at model-selection level. Treat this as emerging rather than settled evidence, but it directly supports external claim verification ([Sun, Zhang & Sheng, 2026](https://arxiv.org/abs/2608.04570)).

**Product inference:** code or a separately verifiable analysis layer determines what the data supports; the LLM writes it. A candidate must add evidence-backed novelty and usefulness. Otherwise silence beats both faux insight and a bland factual recap. If an interpretation may become durable memory, show its basis and let the user confirm or reject it.

---

## Reflection Without Mood Tracking

A reflection prompt and a mood measurement can look identical, but they have different jobs.
Mood monitoring alone is useful as data, yet randomized evidence does not show a robust wellbeing
benefit; qualitative research also finds that repeated tracking can produce rumination, guilt,
foreboding, or the feeling of another task to maintain. Brief reflection has better support when it
helps a person **name** an experience or connect it to meaning or action. Affect-labeling research
likewise supports putting feelings into words more directly than selecting an unlabeled score.

**TODAY's product/privacy decision (v2.65.7):** opt-in evening reflections shipped. The explicit choices made, each driven by the above tensions:

- **Opt-in with two-tap consent** — prompt shown once after triage; “Remember” or “Not for me.” Consent is local, revocable at any time from the Memory panel.
- **Whole-history deletion** — Memory's global clear wipes reflection policy and history, stamps the watermark, and immediately sends a silent Dropbox backup so deletion propagates to all devices.
- **Categorical words only** — since v2.93.14 ten, in two columns: lighter *joyful · alive · content · calm · present* and heavier *scattered · tense · frustrated · drained · sad* (v2.65.7 shipped six: drained · tense · present · off · calm · alive; *off* is retired from the picker but remains valid history). Expanded because the owner often could not find the feeling he meant (Wallpaper verdict, 2026-10-05); balanced 5/5 so the list does not lean negative. No scores, no sliders, no unlabeled ratings, no emojis. Affect-labeling benefit without numeric-score baggage.
- **30-day local retention** — responses stay on device and in Dropbox if connected; they do not accumulate indefinitely.
- **Selected-population wording** — all in-app observations say “On evenings you reflected…” to acknowledge the selection bias: the sample is not a random cross-section of all evenings.
- **Commitment relationship or silence** — a dominant feeling and a focus-duration split were retired in v2.90.7: both turn the person into a frequency or productivity statistic. On-device code now requires two groups of ≥4 reflected evenings tied to different ways of handling commitments, a ≥30 percentage-point feeling difference, and ≥3 appearances on the stronger side. Mixed obligation/chosen evenings are excluded rather than made to support both sides.
- **Code selects; AI phrases** — when a relationship qualifies, opening Memory automatically asks the configured AI to phrase that one candidate. The request contains only aggregate group sizes, the selected feeling, and the two commitment contexts—never task text, raw dates, identifiers, the full feeling distribution, or alternative candidates. The result is session-only and never stored.
- **No streaks or trends** — the panel shows the inspectable count for the rolling 30-day record, but no completion indicator, streak, score, or comparison across weeks.

**Evidence boundary (research pass, 2026-08):** mood-monitoring RCT meta-analysis found no robust
benefit or harm ([Astill Wright et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC12779106/)); a brief
daily self-care reflection RCT reduced stress and negative affect but included behavioural reflection
and planning, not a single rating ([Fiodorova & Farb](https://pubmed.ncbi.nlm.nih.gov/34313502/));
user-experience synthesis found both insight and risks such as rumination and guilt
([Astill Wright et al.](https://www.nature.com/articles/s41746-025-02118-8)). The value of TODAY's
opt-in closure version therefore remains a product hypothesis, not a proven wellbeing intervention.
The wellbeing benefit of even the brief one-tap form is unproven; rumination and guilt remain real
risks. See `Backlog.md` → Watching for the Wallpaper Test watchlist entry (re-evaluate ~2 weeks
after release).

---

## Companion Psychology — research pass (2026-08-31)

*Grounding for the companion arc (Items 12a–12d). Sources: SDT.org, Psychology Today, APA, Decision Lab, James Clear, positive psychology literature.*

### Self-Determination Theory — autonomy is the lever

Motivation exists on a spectrum from fully external ("have to") to fully integrated ("I choose this"). The more internalized a commitment, the more durable the behavior. This is why obligation language is a meaningful signal: tasks framed as "have to / must / should" sit at the low-autonomy end and are measurably less likely to be completed.

**Product implication:** the obligation-language tip ("Have to — or choosing to?") isn't moralizing — it's SDT applied. Surfacing the framing once invites the user to move the task up the autonomy spectrum, or to let it go cleanly.

### Procrastination — emotional, not time management

Procrastination is emotion-driven, not a planning failure. The cycle: anticipated discomfort → avoidance → short-term relief → amplified negative emotion → harder to start. Key distinction from genuine deprioritization: avoidance is accompanied by self-blame and guilt; deliberate deprioritization is neutral and reasoned.

**Key behavioral signals:**
- Substitution — active on small tasks while avoiding one big one
- Deadline rush — confirms the task was valued but avoided
- Zero recorded focus sessions is missing app evidence, not proof of avoidance or that work never started; intentional waiting and work outside the timer remain possible

**Product implication:** the companion should surface *what is happening* without speculating about *why*. "This has been on the list 12 days and hasn't been opened" is an observation. The user draws their own conclusion. This is also why the Wallpaper Test matters: a repeated phrase stops being an observation and becomes a verdict.

### Task-level help: clarification before prescription (October 24, 2026)

The owner found Focus Ask generic even when highlighted. [TaskGenies](https://hci.stanford.edu/publications/2013/TaskGenies/TaskGenies-ToCHI2013.pdf) supports testing externally supplied concrete action plans, but its studies do not establish LLM advice quality. [STaR-GATE](https://arxiv.org/abs/2403.19154) evaluates questions through subsequent response improvement in simulated dialogue; TODAY currently displays one line, so borrow the outcome criterion rather than claiming the same effect. [Context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) supports curating relevant input; removing unrelated person/list context here remains a local hypothesis, not an isolated causal finding.

A source-label-masked Codex review of 72 fictional local-Claude outputs rated current Ask 3/24 useful, narrower questions 16/24, and action-first help 14/24 useful plus 5 appropriate acknowledgements. Action-first also assumed photo deletion and an exact bank statement period and never asked a question. This was a selected stress set, with overlapping prompt author/reviewer and a different model/transport from the app, not independent human or production evidence. Two current-arm repeat inputs changed unrelated context; they cannot measure unchanged-input repetition. No replacement sampling.

The accepted iteration asks only about consequential uncertainty, otherwise permits a supported step or deliberate wait, and removes the history-density attention cue. Task input is the name alone; existing count/history records remain stored for their other surfaces. Counts/age/returns do not reveal missing decisions. No new task field, chat, per-task prose history, collection or telemetry. The combined prompt is a new iteration rather than the measured winner; real-use usefulness remains open in `Backlog.md`. The local report, exact fixtures, raw outputs and locked per-output judgments remain in `.context/focus-ask-comparison/`.

### Zeigarnik Effect — unfinished tasks occupy mental space

Unresolved tasks create ambient cognitive load — they intrude on thinking until either completed or consciously abandoned. The key word is *consciously*: tasks that are neither completed nor deliberately let go create ongoing low-level stress. More importantly, a long-accumulating list doesn't feel neutral — it carries weight.

**Product implication:** tasks 14+ days old are a proxy for ambient cognitive load, not just list age. The companion can name this without judgment. "4 tasks have been here more than 2 weeks" is factual, not accusatory. The *Noticed* block and the *task view age signal* (12c) serve this function — showing rather than telling.

### Self-awareness research — "what" not "why"

Only 10–15% of people demonstrate genuine self-awareness despite most believing they do. Critically: asking *"what circumstances lead to this?"* is more useful than *"why?"* — because internal processes are often unconscious. Contextual observations ("you tend to not start tasks added on Fridays") are more actionable than character observations ("you avoid difficult work").

**Product implication:** the companion voice should describe patterns, not diagnose personality. The AI should be a mirror, not a therapist. This is why the companion prompt says "name the pattern without judgment" — the observation creates space; the user fills in the meaning.

### Identity-based habits — behavior as self-evidence

Behaviors mirror beliefs about self. Each action is "evidence" for or against a self-concept. Relevant for TODAY: a list that keeps growing is an identity signal — not just a planning failure. "More added than completed this week" is a fact about how commitments are being made right now.

**Product implication:** the list growth signal (signal 2 in `_memoryForAI`) surfaces this without commentary. Combined with returning tasks, it gives the companion enough context to say something genuinely observational rather than generic.

### The "what" design principle for companion voice

Across all four psychological frameworks, the same practical rule emerges: show the specific circumstance, not the character judgment. Not "you procrastinate" — "this hasn't been started." Not "you overcommit" — "more tasks were added than completed this week." The companion names the pattern; the user makes the meaning.

This maps directly to the Earned Personalization rule in this file: confident voice, conservative claim.

---

## Task Aging Philosophy

Old tasks don't need action — they need **acknowledgment**.

- Visual fade over 7 days (not binary stale/fresh)
- AI notices: "This has been here a while. Still relevant?"
- No auto-archive or forced decisions

The urge is for acknowledgment, not action.

---

## Empty State Psychology

Empty list can feel like:
- **Void** — "nothing to do, purposeless"
- **Victory** — "all done, accomplished"
- **Invitation** — "clean slate, what matters?"

TODAY treats empty as **invitation**, not void.

---

## Energy Rhythm

People have predictable productive hours. TODAY notices:

| Time | Suggestion Style |
|------|------------------|
| Peak hour | "Good moment for deep work" |
| Pre-peak | "Start light" |
| Post-peak | "Wind down with quick ones" |

No lecture, just smarter suggestions.

---

## The Reward Moment

Completing the last task deserves more than text.

- Visual: accent glow pulse
- Haptic: double success pattern
- Message: variable, warm ("8 tasks cleared. Impressive.")

Not fireworks. Just acknowledgment.

---

## Habit Anchors — a Chosen Moment for an Action

**Researched 2026-10-15 for the owner's proposal; not implemented.** Habit tracking records an action after the fact. An anchor specifies a recognizable situation in which the person intends to begin it. This overlaps with implementation intentions and context-dependent habit learning; “habit stacking” is a popular name, not evidence that linking several habits is necessary. Backlog: `Backlog.md` → 14.

### Evidence and its limits

- **Planning can help enact an intention.** [Gollwitzer & Sheeran (2006)](https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes) synthesized 94 independent tests of cue-linked plans and reported an average goal-attainment effect of d = .65. This spans different goals and interventions: it is not a predicted completion-rate increase for TODAY, nor proof that a passive label produces the same effect.
- **Routine cues are not proven superior to clock cues.** [Keller et al. (2021)](https://pubmed.ncbi.nlm.nih.gov/33405284/) randomized 192 adults to link a nutrition action to an existing routine or a particular time, with 84 days of questionnaires. Both groups improved, without a between-group difference; repeated enactment predicted automaticity. There was no no-planning control, so this comparison cannot isolate planning's benefit. The full report retained 135 participants for trajectory analyses, and relied on self-report. Support both cue types rather than impose a clock-only or routine-only rule.
- **Consistent context can aid automaticity without guaranteeing maintained behavior.** [Ebert & Lin (2024)](https://pubmed.ncbi.nlm.nih.gov/39225981/) randomized 127 working midlife adults to consistent-context walking plans, varied-context plans or no required plan. After a four-week intervention and four-week follow-up, only the consistent-context group developed and sustained automaticity; the anticipated walking-maintenance result for that group was absent. This supports the cue mechanism, not a guaranteed long-term outcome, universal population effect or app-design recipe.
- **Formation time varies; a miss is not a reset.** [Lally et al. (2010)](https://doi.org/10.1002/ejsp.674) followed 96 volunteers attempting daily actions in a consistent context over 12 weeks. Modeled trajectories differed widely (18–254 days to near-asymptotic automaticity), and one missed opportunity did not materially derail the process. Observational/self-reported data and modeled estimates are not a formation deadline. Avoid “habit formed” claims from elapsed days or completion counts.

### Implication for TODAY — a product hypothesis, not an established effect

An optional person-authored cue alongside a chosen habit may reduce the need to repeatedly decide when to start. A familiar routine, place or clock time can serve; “fixed” means a recognizable, dependable context, not necessarily the same minute every day. The person chooses it; the app must not prescribe their routine or infer occurrence. Environmental arrangements, such as keeping a phone elsewhere, may also make an action easier, but these studies do not validate any particular bedtime/nutrition prescription.

Start with the existing Habits surface, no AI and no reminders. A cue is not a due date: preserve the 3am grace, gentle strength philosophy and explicit check/uncheck. A first-client-call cue may never occur on weekends or no-call days. Existing daily completion records cannot distinguish that from forgetting, nor reveal whether an action followed its cue. Any future contextual adherence or causal insight requires separately justified evidence/consent; no retrospective claims from today's data.

Evaluate whether a cue-bearing name already suffices before adding metadata/UI. If a separate moment detail is useful, keep it optional, easy to change/remove, private under existing habit storage, and out of new AI input by default. Test actual remembering/decision effort and perceived usefulness, not logging alone. Two weeks can test whether the feature is wallpaper; it cannot certify automaticity or a durable behavior change.

**Existing-product constraint (the owner, 2026-10-15):** the new hypothesis must be evaluated against what already works and what is already being considered. Preserve current check/uncheck, history/strength, focus, 3am grace, evening attention and sync rather than replace them with a scheduling system. No extra setup for established habits. Keep the observation-pool, Memory and Calendar decisions independent; a chosen cue is not an observed event or earned insight. Existing habit names can already enter configured AI context, so the name-only alternative and a separate AI-excluded cue field have different privacy consequences. Neither a new field nor AI wiring is settled by this research.

**Contextual-companion direction (agreed with the owner, 2026-10-15):** use meaningful existing interactions, not real-time notification delivery. Setup can establish an association; a morning reading can occasionally make it relevant. Neither licenses repeating a saved cue or interrupting unrelated focus. Check-off is an observed app action, not proof of an external event's exact timing; Calendar timing is not attendance. The app may not observe lunch or bedtime at all. Require evidence, novelty and usefulness before a habit contribution; do not weaken the ordinary morning path or force habit content into it. The research supports a mechanism worth exploring, not an entitlement for the app to speak.

**Follow-up research / revised recommendation (recorded 2026-10-16; not implementation approval):** [Tiny Habits](https://tinyhabits.com/tell-me-more4/) describes using an existing routine as the cue and revising an unsuitable pairing. This is a practitioner method, not a controlled evaluation of TODAY's proposed UI. [Habitify's documented implementation](https://intercom.help/habitify-app/en/articles/6113696-how-to-set-a-habit-stacking-reminders) links a logged habit status to another habit's notification; it is product precedent, not effectiveness evidence or TODAY's recommended delivery model. The [adaptive-support framework](https://pmc.ncbi.nlm.nih.gov/articles/PMC4732268/) distinguishes an opportunity from receptivity and includes providing nothing; borrow that restraint, not a real-time intervention system. These sources do not establish that a passive field or additional reminders will improve this product.

The “Habits with a place” hypothesis separates choosing context from useful daily recognition; judge both independently. The initial linked-task completion reminder was withdrawn after the interaction/noticing review, not validated by this research. **October 16 UI review:** The owner does not want a separate Moment section and finds the sketches inferior to existing Habits; the field-based journey is withdrawn, not an evidence-backed next build. Research supporting a cue mechanism does not justify that interface. Current status: `design/Personalization.md` → Habit Moments. No new AI input, task-linking system, cue-adherence scoring or notification machinery is approved.

---

## Habit Strength Philosophy

Habit tracking has the same gamification backfire risk as streaks. If missing one day drops the indicator too far, users feel punished → anxiety → abandon the habit entirely.

**The 30–80% zone problem:** With symmetric smoothing (α=0.9 both ways), gains in the 30–80% range are tiny (+2-3% per day) but misses are large (−8-10%). One bad day undoes a week of progress. This is the zone where most users are most of the time — making it feel like Sisyphus.

**TODAY's answer (v2.15.0):** Asymmetric smoothing:
- Build rate unchanged: `alpha_up = 0.90` — gaining strength still takes consistent effort
- Miss penalty softened: `alpha_down = 0.97` — one miss from a 30-day streak drops ~3%, not 10%

**Design principle:** Building a habit should feel like work. Missing one day should feel like life, not failure. The indicator reflects the pattern, not the exception.

---

## Habit Deadline & the 3am Grace

A firm midnight cutoff acts as a **commitment device** — a self-imposed deadline that raises completion (the deadline effect), powered by loss aversion over the streak. That pressure is valuable; don't dissolve it.

But "unchecked at midnight" hides two very different things:
- **A true miss** — you didn't do it. The deadline *should* bite (and asymmetric smoothing already softens it).
- **A false negative** — you did it (or finished at 12:30am) but the clock beat your tap. This is uniquely corrosive: the tracker punishes a thing you actually did, eroding trust in the data.

**Free next-day editing is the wrong fix** — it can't tell the two apart, so it removes the deadline for both and invites moral licensing ("I'll just backfill tomorrow").

**TODAY's answer (v2.17.61):** a bounded **3am grace rollover** for habits — "the day ends when you sleep, not when the clock flips." It keeps a real deadline (at a humane hour), fixes the common false-negative, and closes the licensing hole (still a hard cutoff, no editing the distant past). The reframe underneath: we measure *doing the habit*, not *logging on time*.

---

## Comparison Framing (week-over-week)

Any feature that compares the user to their past self (week-over-week, month-over-month) inherits the streak/gamification backfire risk: a "down" period can read as a verdict.

**TODAY's rule (first used in `#weekCompare`, v2.17.59; that feature removed v2.17.66):**
- An up-period is stated plainly ("A little more focus than last week.").
- A down-period is only ever surfaced when it can be framed as permission, not failure ("Quieter than last week — that's alright.").
- When there isn't a confident *and* kind thing to say, **say nothing**. Silence beats a neutral metric the user reads as judgement.
- Gate on real data (≥3 known prior days) and clear deltas (~1.4×) so noise never triggers a comparison.

**Why `#weekCompare` was removed (v2.17.66):** even with kind framing, rule-based phrases become wallpaper after the first few readings. The principle above applies to all future comparative/predictive surfaces (incl. the WEEK companion) — but the presentation should be AI-generated and fresh, not a fixed phrase from a lookup table. Now formalized as **the Wallpaper Test** in `design/Philosophy.md`.


---

## Adaptive challenge in daily habit suggestions — November 17, 2026

The owner agreed with gentle progression and requested a research pass. The [source review and candidate behavior](../../docs/habit-suggestion-progression.md) distinguish consistency, automaticity and skill. Adaptive goals have relevant but domain-specific evidence; streak length does not measure ease or mastery. Preserve the chosen cue and setup limits, allow consolidation, and treat isolated misses without a reset. Skill development and maintaining a routine need different suggestions; increasing workload is not the default meaning of progress. These are product hypotheses, not validated effects of TODAY.

Implementation detail affects interpretation: checking a habit and its linked daily task share the same completion record. Current history cannot independently establish that the generated suggestion was performed. Earlier suggestion texts include uncompleted actions. A local bounded-selection implementation and fictional paired wording check now follow the agreed direction; the linked report preserves weak evidence and distinguishes local correctness from genuine-use acceptance. Thresholds remain product hypotheses. Existing Habit Moments decisions and 3am grace remain intact.
