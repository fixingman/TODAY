# CI phase 3 — exact-candidate release evidence

**Complete — October 30, v2.106.0 on dev/master (`2b5f229cb4f50d2d30559b62698d691aacbbb7c1`).** [Dev40962438500](https://github.com/fixingman/TODAY/actions/runs/40962438500) supplies accepted exact-SHA Linux proof: 61 suites, zero failures/flakes and all five performance runs. [Master40964846722](https://github.com/fixingman/TODAY/actions/runs/40964846722) verified `reuse=true` and passed in 15 seconds. Duplicate functional/performance work and npm/browser setup were skipped; cheap invariants and the final dependency check passed. Source artifact12937236095 and master artifact12937971159 digests/provenance were verified. Missing/incompatible proof keeps the full gate. The helper never promotes branches or changes repository protection.

## Recorded full release proof

**Latest: v3.8.14** at `28e78b8162c0cdebb100b8f05e64c47a7d479945` is published on dev and master. [Full dev42719382645](https://github.com/fixingman/TODAY/actions/runs/42719382645) passed the required functional inventory and all five performance runs; [master42721036073](https://github.com/fixingman/TODAY/actions/runs/42721036073) passed after exact-commit proof verification. This receipt covers this SHA only. Preserve the earlier v3.8.13 cold-FCP failure [42717829906](https://github.com/fixingman/TODAY/actions/runs/42717829906): functional checks passed, but7,004ms exceeded7,000ms. v3.8.14 removes the duplicated icon from critical HTML without changing timing limits. Deployed/installed BUG-135 and real-use acceptance remain open. Local publishing receipt: `.context/ci-42717829906/fix/.context/publish-6h0gHL/receipt.json`.

v3.4.0 at `150a66e01189ce0c1d4fbe34efc1d3aa1e323c4c` was published on dev/master. [Dev42128795111](https://github.com/fixingman/TODAY/actions/runs/42128795111) passed all62 suites with zero failures/flakes and all five performance runs; [master42129968148](https://github.com/fixingman/TODAY/actions/runs/42129968148) verified reuse and passed. This receipt applies only to that commit; newer candidates require their own evidence. Installed/account/writing acceptance remains separate. Earlier failed receipts remain retained.

Earlier v3.3.3 proof at `275930b2bd88d8aa59a36d229ba0e04b6ca67e6a`: [full dev41936998954](https://github.com/fixingman/TODAY/actions/runs/41936998954) and [master41938698136](https://github.com/fixingman/TODAY/actions/runs/41938698136).

## One publishing command

After reviewing and committing the candidate on `dev`, use its full 40-character SHA:

```sh
# Publish dev and wait quietly for its CI (default local check: smoke + invariants).
npm run release:publish --prefix scripts -- FULL_SHA

# Only after master publication is authorised; name the affected local suites.
npm run release:publish --prefix scripts -- FULL_SHA --master --suites ci-tooling-test,release-publish-test

# Resume the same candidate using its recorded dev run.
npm run release:publish --prefix scripts -- FULL_SHA --master --run RUN_ID
```

The command keeps review/staging/committing outside automation. It requires a clean candidate on `dev`, one trusted origin for both fetch and push, and ordinary fast-forward pushes. New candidates intended for master need the existing `CI-Validation: full` commit trailer. Default publication is dev-only; `--master` is the explicit promotion option and must only be used within the owner's authorisation. A dev-only selected run remains diagnostic, not master release proof.

It runs the existing fresh check with the explicitly named suites (or smoke by default), pushes dev, finds only that SHA's trusted workflow, and uses one quiet 60-second CI watcher. Registration lookup is bounded to two minutes at 15-second intervals; missing/failed/cancelled CI stops without retrying or starting another run. Master additionally requires the existing exact-candidate `release-status.mjs preflight` against the successful dev run. Local files, HEAD and remote branch refs are checked again before promotion. Master CI is watched once and final refs must still match the candidate. The command does not amend commits, force-push, dispatch CI or change release policy.

Milestones stay short; raw command logs and one atomic receipt live in `.context/publish-*/`. A second publisher in the same workspace is refused by `.context/publish.lock`. Normal completion/refusal releases its own lock; after an interrupted process, review the recorded owner before removing a stale lock. Failure preserves any already-pushed branch and concurrent work; use the receipt's SHA/run to resume. CI cannot invoke the publisher automatically. The launcher selects the existing supported Node, without changing global runtime or routing configuration.

## Commands

Run from a clean checkout of the exact candidate, using the supported Node version. SHA means a full 40-character commit ID, never a version number or moving branch name.

```sh
npm run release:status --prefix scripts -- SHA
npm run release:preflight --prefix scripts -- SHA --run RUN_ID
npm run release:dispatch --prefix scripts -- SHA
```

Status and preflight are read-only apart from refreshing remote-tracking refs and temporary artifact files. Neither pushes or modifies repository protection. For a normal dev push, an exact `CI-Validation: full` line in the candidate commit message additionally requests the complete functional/performance gate. This only escalates validation; default affected selection, shared/unknown fallbacks and all proof/promotion checks remain. The message must belong to the same candidate SHA. The flag never publishes a branch.

Dispatch explicitly starts one full dev workflow for the recorded candidate, then returns; do not poll/wait. The default branch must already contain the same release workflow before dispatch is allowed. Dispatch checks current dev again and supplies `mode=release` plus `candidate=SHA`; the workflow checks that its candidate, checkout and executing workflow SHA agree.

Without `--run`, preflight inspects the current successful dev runs for that SHA once. Missing, pending, failed, cancelled, partial, expired or incompatible evidence requests full release validation. It never silently accepts an old version-equivalent result. A selected-only run is not release approval; an automatic dev full fallback may supply proof only when every suite and all five performance runs actually passed.

Promotion remains an explicitly authorized action outside the helper. Immediately before an authorized identical-SHA fast-forward push, run preflight again. Dev must still point to the candidate, master must remain unchanged during verification, and master must be an ancestor. A merge, squash, rebase, metadata follow-up or other new SHA needs its own evidence. Never force master to fit an old proof.

### Bounded artifact-download recovery

Only the selected release-proof ZIP download may retry: at most two extra attempts, with1-second and2-second backoffs inside the existing30-second total command budget. Each attempt targets the same artifact ID in the fixed trusted repository; unsuccessful partial output is discarded. Retry only HTTP500/502/503/504 and specifically recognized temporary transport errors. Authentication/permission failures, missing artifacts, rate limits and unknown errors stop immediately. Exhausting the attempts or budget retains the existing full-validation fallback/refusal.

Digest, archive, run/attempt provenance, exact SHA, policy, complete zero-flake functional results and all five performance checks remain outside the retry boundary and unchanged. Invalid proof is never fetched repeatedly until accepted, and no failed test is rerun by this recovery. Retry logs contain only the artifact ID, failure classification, attempt and delay; normal successful retrieval has no retry delay. Offline controls in `release-evidence-test` cover recovery, both caps, unchanged request identity, partial-output discard and permanent/invalid-proof refusals.

## Parallel execution (November 8)

The existing change planner and full-release policy still choose the checks. The `plan` job checks payload before dependency/browser setup and assigns the selected inventory to at most eight balanced functional jobs, each on its own pinned Ubuntu runner. Small selections use fewer jobs. Weights affect scheduling only; unknown/shared changes retain the full fallback. The five-run performance gate has its own runner, with the original profile/budgets, and can overlap functional work without CPU contention on either runner.

The always-running `test` job remains the final gate. `ci-shards.mjs` checks the canonical plan, every suite exactly once, original first-attempt outcomes, candidate SHA, workflow/run attempt, environment and unchanged input fingerprints before combining reports. It keeps each shard's original summary and raw logs. Missing/duplicate/failed/flaky/changed results or artifact collisions fail the merge and final gate. The existing release-evidence verifier still requires the complete inventory and all five passing performance runs for the exact candidate. Selected-only success cannot approve master.

**Single-artifact transport:** the result combiner accepts either a nested artifact directory or a complete flat download for a canonical one-worker plan. Flat evidence is refused for multiple workers; mixed flat/nested or incomplete evidence is also refused. This corrects the observed documentation-only failure in [43774360676](https://github.com/fixingman/TODAY/actions/runs/43774360676), whose download extracted one matched artifact directly into the destination despite `merge-multiple: false`. All suite, provenance and original-log checks remain mandatory. The local command fixture covers selected two-suite flat/nested downloads and the existing multiworker transport. Hosted single-worker recovery is verified in [dev43975777473](https://github.com/fixingman/TODAY/actions/runs/43975777473): one functional artifact is downloaded flat and both planned suites combine successfully across one runner. This closes BUG-172's transport check; selected-run success remains separate from full master-release proof.

Verified master reuse skips the functional and performance jobs entirely and retains cheap invariants. Never combine jobs from different workflow attempts: use **Re-run all jobs** after a failed run. Old or partial artifacts do not supply approval. Evidence/artifact names include both run and attempt; the final proof artifact name and verifier contract stay unchanged.

The first parallel release, dev42530842799, passed 63 suites and all five performance runs in 258 seconds versus 577 seconds for the prior sequential workflow. The next candidate uses those actual per-suite durations to balance at most five runners; the64-check inventory (including the new publisher suite) is projected at about 110 seconds per worker before setup. Hosted dev42596706472 completed in200 seconds (3m20s); the later full dev42614802326 completed in206 seconds (3m26s), with all64 suites passing first try and all five performance runs. Its measured functional workers range from104 to137 seconds; the local advisory weights now use those64 measurements and project121.8–122.4 seconds each (roughly15 seconds less functional critical-path work, not a hosted guarantee). The deployed-performance preflight uses the same version parser as local payload evidence: matching straight single or double quotes are accepted; missing/mismatched versions, malformed quotes and HTTP errors still stop measurement. The separate deployed-performance workflow is unchanged by sharding; its November9 warm-start failure and local installed-shell repair remain tracked in BUG-135. Warm benchmark preparation now requires a complete active-version cache and reports its duration separately, before timing the entire next navigation. Limits, profiles, five iterations and exact-candidate proof requirements remain intact. Weights affect scheduling only; the complete inventory, exact-candidate proof, pinned environment, timeouts and all five performance runs remain required. Extra setup can slightly increase total runner minutes. GitHub's [matrix execution](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/run-job-variations) and [artifact transport](https://github.com/actions/download-artifact) document the mechanism.

**December 9 weight refresh.** Across five sampled runs with all 72 suites, functional worker 1 was the slowest each time. The old 3-second default underestimated `habit-tasks-test` by more than 30 seconds. The revised table uses per-suite medians from four successful Ubuntu runs with matching Node and Chrome versions. [Dec 6](https://github.com/fixingman/TODAY/actions/runs/47676186974), [Dec 8 v3.18.9](https://github.com/fixingman/TODAY/actions/runs/48153981776), [Dec 8 v3.18.10](https://github.com/fixingman/TODAY/actions/runs/48158654450), [Dec 9 v3.18.11](https://github.com/fixingman/TODAY/actions/runs/48201090763).

The held-out v3.18.12 run spent 128–190 seconds executing suites per worker. Summing that run's observed suite times under the revised plan projects 145–160 seconds per worker, about 30 seconds off the functional critical path. The estimate excludes job setup and future runner variation. All 72 suites and the existing performance and release evidence gates are preserved. [Held-out v3.18.12 run](https://github.com/fixingman/TODAY/actions/runs/48206512741).

**December 24: eight workers.** Suite time grew from about 725 to 830 seconds after the December 22 browser-test changes, and full dev runs took 4.0–4.3 minutes. The functional limit moves from five to eight workers, one per ten selected suites instead of twelve. Weights are per-suite medians from four successful runs: [v3.27.2](https://github.com/fixingman/TODAY/actions/runs/51193167948), [v3.28.2](https://github.com/fixingman/TODAY/actions/runs/51210249560), [v3.28.3](https://github.com/fixingman/TODAY/actions/runs/51445521361), [v3.29.0](https://github.com/fixingman/TODAY/actions/runs/51474486973). The plan estimates 104 seconds per worker. Replaying the held-out [v3.27.1 engineering run](https://github.com/fixingman/TODAY/actions/runs/51190179875) gives 93–107 seconds. Including setup, that projects to about 2.8 minutes per full run, not yet a hosted result. Beyond eight the performance job sets the pace, so more workers or split suites would not shorten the run. Each suite already starts its own server and browser, so placement does not affect results. Coverage, merge checks and the performance gate are unchanged.

## Evidence contract

The existing `test` workflow writes `.context/release-evidence.json` after all required checks succeed. It retains the original full logs/performance JSON and a compact proof in `ci-evidence-RUN_ID-ATTEMPT` for 30 days. PR and master runs cannot become dev promotion evidence.

Verification checks:

- The fixed `fixingman/TODAY` repository, dev source branch, trusted test workflow ID/path, completed successful run and matching run attempt.
- Exact candidate/checkout/end-of-checkout and executing workflow SHA, plus the actual workflow ref/event in the functional report.
- Hashes of committed runtime/test/workflow inputs and the complete test/tooling/workflow policy, including budgets and dependency locks. Tracked input edits and changed input fingerprints refuse proof creation.
- The canonical inventory, every suite executed exactly once with a passing first attempt, zero failures/flakes/timeouts and no missed selection. Incomplete/running or selected-only evidence is rejected.
- The pinned Linux/Node/Chrome environment, local-source benchmark, original CPU/network profile, current app version, current budgets, byte/script limits and every worst-of-five timing. Measurements are checked against budgets rather than trusting the stored `pass` label.
- Artifact run/attempt/SHA, expiry and GitHub's SHA256 archive digest. Downloaded archive bytes must match; only the fixed proof JSON member is read, with bounded size. Downloaded code is never executed.

The final `test` job step runs with `always()` and validates explicit dependency outcomes. With reuse off, full master checks keep running. Reuse is enabled for master pushes: the proof verifier either permits cheap invariants or falls back to the complete gate. A missing proof cannot cause a green skipped job. Master-targeting PRs remain full because head-only proof cannot approve a different integration SHA.

## Completed activation evidence

- Bootstrap dev40877228706 and master40877229222 passed on9888bf51. The default-branch workflow is available.
- Real dev preflight accepted artifact12898179670 (`ci-evidence-40877228706-1`), archive digest `sha256:a4fa7d5968b906537b363b6e6a816da5d6e3259be65e4044b1a8ba77772fdbbb`, policy digest `e722714c0419de0478717fe3de4e42e5caa12cf03eafb26d0be0e0afd1e1b67a`. Candidate/dev/master refs matched exactly.
- A local integration probe used that real hosted proof: reuse accepted, cheap invariants passed and the final check accepted skipped duplicate suites/benchmark. An actual wrong-checkout CLI invocation returned `reuse=false`; skipped fallback gates were rejected. This historical local probe preceded the accepted hosted master reuse above.
- Branch metadata on October30 confirms dev/master `protected=false`, no required status contexts, and zero repository/parent rulesets. The protection-details endpoint still returns403, but the branch/ruleset endpoints resolve the earlier configuration uncertainty. Existing `test` check is retained; no protection was added or removed.
- The candidate's offline CLI fixtures now execute fallback and final-check scripts in a disposable Git checkout, so future hosted full validation also exercises that refusal path. Rollback configuration must pass tooling tests; tests accept an explicit true or false switch rather than requiring bootstrap false forever.

Completed sequence:

1. Recorded-SHA release dispatch [40958666191](https://github.com/fixingman/TODAY/actions/runs/40958666191) passed for bootstrap9888bf51; artifact12935645833 was accepted by preflight. The API credential can read Actions evidence but dispatch returns403, so dispatch used the authenticated UI. No access was expanded.
2. v2.105.7 enabled reuse; v2.106.0 superseded that activation candidate and received its own complete hosted dev proof. The cancelled older dev run is not used as evidence.
3. Exact-SHA preflight accepted v2.106.0 before its authorized identical-SHA master promotion. No metadata commit was added during promotion.
4. The hosted master receipt verified reuse from dev40962438500/artifact12937236095, with duplicate setup/suites/benchmark skipped and cheap invariants/final dependency checks passing.

All three CI-efficiency phases are complete. The first-of-five release measurement is retained locally in `.context/ci-phase3-enable/.context/release-metrics.json`; record the next four during normal releases, without creating extra runs. Ordinary local work stays targeted; promotion relies on authoritative hosted dev proof. Pending results never approve promotion. For a dev-only request, share the link/status and hand off; check completion when asked. An explicit dev-and-master request covers verification through the authorized promotion. Keep one release receipt and report meaningful milestones rather than repetitive waiting updates. Rollback is `CI_RELEASE_REUSE: 'false'`, restoring full master functional and five-run performance checks; routine phase2 selection is independent. Keep original failures and deployed/installed BUG-135 open. Hosting BUG-138 was verified closed October 30 after the owner disabled RUM and both origins stopped injecting it; CI has no dependency on RUM.

## GitHub references

GitHub documents [workflow dispatch and default-branch availability](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), [executing workflow variables](https://docs.github.com/en/actions/reference/workflows-and-actions/variables), and [artifact metadata, expiry and digest](https://docs.github.com/en/rest/actions/artifacts). These references explain the workflow and provenance constraints; actual activation evidence is recorded above.

Historical activation local validation:11 affected/invariant/metadata checks passed with zero flakes/failures in96.9s; runtime/test/workflow inputs unchanged. Reuse-path policy, payload and invariants also pass with node_modules removed and CHROME_PATH pointing to a missing browser. This local check preceded the accepted hosted proof and master reuse above.
