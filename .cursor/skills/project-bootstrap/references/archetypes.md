# Evergreen Archetype Lenses

Archetype lenses inject **durable engineering invariants only** for `Bounded Project` runs. They contain zero vendor flags, version numbers, or dates; all stack facts come from `live-research`.

Each lens ends with one line of **change-safety examples** for the questions in `rules/bootstrap-invariants.mdc` #9. They are examples, not rules.

## 1. `code-migration` (language/framework ports, large-scale changes, structural refactors, API retirements)
- **Behavioral baseline first:** Pin current observable behavior via characterization/golden tests before moving code; prove tests fail red-first on a planted fault.
- **Port 1:1 before modernizing:** Separate mechanical translation and structural moves from idiomatic cleanup so regressions bisect cleanly.
- **Expand, change, contract:** Keep old and new paths coexisting behind adapters or flags; delete legacy code or deprecated APIs only on empirical zero-usage/parity evidence (never a calendar date alone).
- **Stop the bleeding early:** Ship a CI or lint ratchet blocking new occurrences of the deprecated pattern on day one, and delete dead code before migrating what remains.
- **Determinism over fan-out:** Write AST codemods or scripts for repetitive changes and shard PRs by ownership so humans review a small script instead of thousands of mechanical edits.
- **Shadow parity safely:** Compare read/compute paths side-by-side before flipping traffic; never double-execute non-idempotent writes.
- **Prototype real consumer surfaces & audit shims:** Before locking the plan, run an isolated scratch-copy prototype exercising real caller surfaces (example apps, documentation snippets, downstream fixtures) through the full quality gate (`test`, `typecheck`, `lint`/`build`/`codegen`, warnings-as-errors). Never stop after clearing internal crash blockers or rely solely on synthetic helper fixtures, and check whether native target APIs let you delete or inherit existing compatibility shims, thin wrappers, or re-exports outright.
- **Deterministic golden contracts & safe read probes:** Require two-run deterministic golden capture (byte-identical outputs with hashed manifests, failing on drift), treat golden contracts as immutable unless recaptured with an attributed human approval record, and enforce read-only DB state probes that reject writable CTEs (`WITH ... INSERT/UPDATE/DELETE`).
- **Change-safety examples:** sameness = the same user journeys replayed against the running old build, then the new one, on data the old build saved; keep, replace, or drop = release script, error reporter, translated text; point of no return = often the first step that swaps shared build config, not the last.

## 2. `dependency-upgrade` (package, SDK, or runtime upgrades)
- **Read every intermediate changelog:** Map breaking changes, removed APIs, and flipped defaults across all intermediate versions to real call sites and live deployed state.
- **Compatibility-graph order, one wave at a time:** Upgrade one major target (or tightly coupled set) per wave in dependency order so every step builds, tests, and rolls back cleanly.
- **End-to-end consumer-surface prototype:** Do not stop after patching the first 1 to 2 internal crash/import blockers and defer public API, typing, compiler, or build compatibility as `[Unverified]`. Prototype on an isolated scratch copy running real consumer surfaces (example apps, documentation snippets, downstream fixtures) through the repo's full quality gate (`test`, `typecheck`, `lint`/`build`/`codegen`, warnings-as-errors); never rely solely on synthetic helper fixtures.
- **Delete or inherit legacy shims:** Explicitly audit existing compatibility shims, thin wrappers, custom overrides, and legacy re-exports during prototyping to check whether the target version's native APIs allow deleting or inheriting them outright rather than blindly patching wrappers in place.
- **Compiling is not behavioral parity:** Add boundary contract tests (serialization, retries, auth, error shapes) before upgrading; never weaken tests to make the bump pass.
- **Clean lockfile regeneration:** Treat the lockfile as toolchain-owned; regenerate cleanly with the pinned package manager and review transitive diffs without blanket force flags.
- **Isolate codemods from semantic fixes:** Land official AST codemods in a separate commit from hand-written compatibility shims, and track shim removal once all environments upgrade.
- **Lockfile-backed canary rollback:** Verify staging/canary error rates and latency against baseline while retaining fast rollback to the prior lockfile.
- **Change-safety examples:** sameness = boundary contract tests green on the currently pinned version; keep, replace, or drop = companion packages that must support the new major (install the whole target set together; registry metadata alone proves nothing); point of no return = usually none while the old lockfile restores in one action.

## 3. `data-migration` (database major upgrades, schema evolutions, ETL/warehouse migrations)
- **Discover every consumer empirically:** Combine multi-repo code search with live connection, query, BI, cron, and CDC telemetry (via redacted operator paste-back) so hidden readers/writers are not missed.
- **Expand, dual-run, switch, contract:** Use additive schema changes with short lock timeouts, idempotent/checkpointed/throttled backfills, and CDC slots created before historical exports.
- **Never connect agents to prod or regulated clones:** Generate read-only diagnostic kits for operators to execute and paste back; reproduce upgrade mechanics on disposable containers first.
- **Verify data parity & idempotency:** Reconcile schema, counts, aggregates, and key hashes across real business boundaries, and verify double-runs produce identical output with no duplicates.
- **Rehearse end-to-end & mark point of no return:** Time a full clone rehearsal (including stats/cache warmup and backup restore) against the downtime budget, and clearly separate lossless rollback from forward-fix.
- **Change-safety examples:** sameness = counts and key hashes read through the queries consumers actually run, on rows the old code wrote; keep, replace, or drop = backups, scheduled jobs, exports, change feeds; point of no return = the first write old readers cannot parse, not the final cleanup.

## 4. `infra-migration` (cloud, IaC, CI/CD, or platform migrations)
- **Zero-drift baseline & state locking:** Audit live IaC drift (`plan`), cloud quotas, and workload/network identity rules first; enforce one concurrency lock per state root.
- **Parallel target environment (Blue-Green):** Stand up the target infra alongside the existing one and verify auth, secrets, networking, and private-vs-public exposure before moving traffic.
- **IaC rollback is not app rollback:** On a failed `apply`, stop concurrent runs, inspect real cloud state, and reconcile forward rather than re-applying a stale plan.
- **Prep cutover levers early:** Lower DNS TTLs well before the cutover window and pre-declare numeric rollback thresholds (5xx, latency, restart rate).
- **Reversible cutover freeze:** Use reversible write-blocking freeze mechanisms (such as push-blocking rulesets, read-only flags, or traffic drains) during cutover rather than destructive or hard-to-reverse state changes (such as archiving repositories or tearing down endpoints) until post-cutover verification passes.
- **Ordered weighted traffic shifting:** Move stateless read workloads first, then writes, then cron/background workers last, stepping traffic incrementally with an observation window at each step.
- **Change-safety examples:** sameness = smoke probes through the existing environment's public endpoint; keep, replace, or drop = alerts, dashboards, secrets, scheduled jobs; point of no return = the step after which traffic cannot shift back in one action.

## 5. `ops-reliability` (Bounded reliability deliverables: SLO rollout, GA readiness, alert hygiene, chaos drills)
> **Distinction from `Ongoing Ops / Triage`:** Use `Bounded Project` + `ops-reliability` for a time-boxed reliability project with a finish line (e.g., GA readiness, SLO migration, toil burndown). Use the `Ongoing Ops / Triage` track for continuous standing queues (on-call rotation, bug triage, alert monitoring). A completed `ops-reliability` project can graduate into `Ongoing Ops` by updating `docs/charter.md` and adding `docs/playbook.md`.

- **Live-incident fast path:** If an active outage occurs mid-project, pause planning ceremony and jump straight to read-only triage and a human-approved reversible mitigation (MTTM before MTTR).
- **Baseline SLIs/SLOs before tuning:** Define user-visible SLIs/SLOs and error-budget policy up front rather than negotiating reliability ad hoc during incidents.
- **Actionable alerting only:** Convert noisy cause-based alerts into symptom/burn-rate monitors; every paging alert must map to a 30-second runbook row and a verified reversible mitigation lever.
- **Safe toil automation:** Turn recurring manual ops into dry-runnable, policy-scoped scripts with explicit human approval boundaries.
- **Rehearse with bounded drills:** Validate runbooks and rollback levers via hypothesis-driven game days with pre-declared blast-radius limits and abort criteria.
- **Change-safety examples:** sameness = a replayed past incident still pages before an alert is retuned; keep, replace, or drop = every paging alert and runbook row being retired.

## 6. `net-new` (greenfield feature, service, or subsystem)
- **Spike the riskiest assumption first:** Build a minimal throwaway prototype for the hardest UX, latency, or external-integration unknown before full scaffolding.
- **Contract-first boundaries:** Lock core schemas, APIs, error shapes, idempotency, and state transitions before fanning out implementation.
- **Walking Skeleton & red-first acceptance on Slice 1:** Ship one thin end-to-end vertical slice traversing all layers, including a headless verification harness proved red-first (failing on a broken baseline or planted fault before implementation passes), before building horizontal breadth.
- **MVP timebox & explicit non-goals:** Keep secondary features in follow-up slices to prevent second-system bloat.
- **Day-1 production readiness:** Before live traffic, verify core telemetry (logs, metrics, traces), auth/secrets hygiene, rollback path, and a basic runbook.
- **Change-safety examples:** usually none apply; ask only where the new work wraps or replaces something that already runs.

## 7. `security-remediation` (credential/cert rotation, vulnerability patching, compliance hardening)
- **Complete asset & trust-boundary inventory:** Enumerate every host, workload, non-browser/mTLS trust store, shared credential consumer, and reload path; verify actual patched behavior rather than banner versions.
- **Direction-aware zero-downtime rotation:** Separate generation, dual-acceptance, migration, and revocation (receivers accept both keys before senders flip; DBs add a second principal rather than mutating a pooled password in place).
- **Compromise overrides overlap:** For active compromise, isolate affected principals and force revocation immediately even at availability cost.
- **Zero secrets or PII in the store or diffs:** Reference key IDs, file paths, or hashes only; never paste tokens, keys, or regulated payloads into `/cursor/stores/self/`.
- **Expiring waivers & empirical verification:** Close remediation only on post-change scan/telemetry proof; every exception requires an owner, scope, and expiry date.
- **SHA-pinned security tooling & CI supply chain:** Pin third-party CI actions, hooks, and security binaries to reviewed full commit SHAs rather than floating branches or mutable tags.
- **Change-safety examples:** sameness = every consumer authenticates with the new credential while the old one still works; point of no return = revocation.

## 8. `perf-cost-optimization` (latency, throughput, memory, or cloud/inference cost optimization)
- **Falsifiable budget & baseline first:** Pin the exact target metric (p95/p99 latency, memory ceiling, unit cost) and correctness/error guardrails before changing code.
- **Profile to find the real bottleneck:** Use systematic profiling (Utilization/Saturation/Errors, Rate/Errors/Duration, flamegraphs, query plans, billing drivers); never optimize from intuition or averages.
- **One variable per experiment:** Test one lever at a time under identical hardware, warmup, and workload shape so gains are attributable.
- **Protect correctness & secondary resources:** Reject optimizations that regress accuracy, tail latency, error rates, or memory/cost elsewhere.
- **Canary validate & lock a regression check:** Confirm wins under realistic traffic/cardinality and add a benchmark, plan check, or budget alert to keep the gain.
- **Change-safety examples:** sameness = correctness checks green on the current build before any tuning; point of no return = usually none.

## `none` (general engineering project)
- Apply core `bootstrap-invariants.mdc` and `epistemic-discipline.mdc` without extra archetype constraints.
