# Risk Tiers

Determine one tier during intake (inferred as `Standard` on clear low-risk prompts, or confirmed explicitly via the plain-fact safety question whenever high-risk clues appear or the user clicks `Change something`) and record it in the scope at the top of the plan (or `docs/charter.md`). You can escalate from `Standard` to `High-Risk` at any time.

## What each tier triggers

The change-safety questions (`rules/bootstrap-invariants.mdc` #9) scale with the tier, so small work stays small:

| | Trivial 1-PR edit | Standard | High-Risk |
|---|---|---|---|
| Bootstrap, plan, tasks | None (Restraint Guard) | Yes | Yes |
| Change-safety questions | None | One line each in the plan, only when the work changes something that already runs | Same, with the baseline output saved |
| Point of no return | None | Spiked if one exists; pause before it | Same, plus rollback pre-staged and verified |
| Approval card | None | Pacing choices only when the plan has more than one landing step | Same; the pause after the first working slice is recommended |
| Fresh reviewer | None | Opt-in | Plan review before approval, result review before the point of no return |

## Standard (default; keep lean)

Best for everyday complex engineering work: refactors, internal migrations, net-new features, routine triage, and non-regulated systems.

- **Research & spikes:** Live primary-source research (`Verified` / `Inferred` / `Unverified`); max 2 research/spike loops on the top unknowns that could break architecture or estimates.
- **Planning & tracking:** `plans/<name>.plan.md` (Bounded) or `docs/playbook.md` (Ops) plus outcome tasks on the native Cursor Project Task Tracker.
- **Gates:** Prompt-enforced human approval before fanning out major execution waves, merging PRs, or running irreversible changes.
- **Verification:** Reproducible local build/test or verification script before marking slices done; the coordinator checks that evidence rather than taking the builder's word.
- **Red-teaming:** Optional; invoke `plan-red-teamer` if scope or ambiguity is high.

---

## High-Risk (lightweight opt-in safety)

Best for production data/infra cutovers, regulated environments (HIPAA/PHI, PII, SOC 2), IAM/secret rotation, customer engagements, or wide-blast-radius ops.

Includes everything in `Standard`, plus:

### 1. Five-tier Action Safety Matrix (Class A to E, internal reference)
*(Use these tiers internally to enforce boundaries; describe limits in plain domain language in user-facing messages and saved docs. Never print raw `Class A` / `Class D` codes to the user.)*

| Class | Scope | Agent authority |
|---|---|---|
| **A: Read-only** | Local inspection, read-only queries, dry-run checks | Allowed within approved non-prod/read-only bounds |
| **B: Reversible non-prod** | Editing branches, opening draft PRs, writing to the Project store, running isolated local spikes | Allowed after human approval; human merges PRs |
| **C: Behavior-changing config** | Feature flags, alert thresholds, CI/lint rules, non-prod infra applies | Explicit human approval required before applying |
| **D: Prod-impacting / destructive** | Prod cutovers, schema drops, traffic shifts, secret revocations, live mitigations | **Human-approved only**, with rollback pre-staged before execution and read-back verification after |
| **E: Never autonomous** | Connecting agents to prod/regulated data, self-approving gates, auto-merging prod PRs, bypassing security controls | **Prohibited**: always human-executed or explicitly out of bounds |

### 2. Hard operational guardrails
- **Refuse blanket prod approvals:** If asked to *"go ahead and apply best practices"* or *"pick defaults and start"* on production/regulated scope, explicitly refuse blanket approval, keep missing owners/constraints as `unknown`, and wait for scoped human sign-off on each Class C/D gate.
- **Pre-stage rollback before destructive steps:** Before any Class D action or cutover, write down and verify the exact rollback or forward-fix path and point of no return.
- **Halt on state drift or worsening signals:** Re-read live state before risky steps. If live state drifted, metrics worsen, or a destructive step fails, **halt immediately** and escalate to a human. Never auto-retry destructive commands or stack speculative fixes.
- **Strict data hygiene & control-repo option:** All prod facts arrive via redacted human paste-backs (zero raw PHI/PII/secrets in the Project store, which has no per-file ACLs). If guard hooks would disrupt app engineers, propose a dedicated small control repo for them.
- **Mandatory fresh review, twice:** Run `plan-red-teamer` in a fresh context before presenting a High-Risk plan or playbook for human approval, and again as a result review before the point of no return. Fold fixes directly into the core doc without writing a separate red-team file.
