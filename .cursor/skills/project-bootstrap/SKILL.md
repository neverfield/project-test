---
name: project-bootstrap
description: Bootstrap a Cursor Project for complex engineering work (Bounded Projects or Ongoing Ops / Triage, fresh or in-flight) using a live 3-step progress visual, repo/workspace readiness checks, a 1-click confirmation opener with plain-language fallback cards, live research, bounded spikes, and an explicit human approval card with pacing. Use only when explicitly invoked via `/project-bootstrap`.
disable-model-invocation: true
---

# Project Bootstrap

Turn an empty or in-flight Cursor Project into a lean, evidence-backed workspace: a plan or playbook in the Project store (`/cursor/stores/self`, shown to users as `Library`) and outcome tasks on the native Cursor Project Task Tracker (shown to users as the Project's `task list` / `task board`).

Stated once elsewhere, and binding here: the store layout, the plain-language rule, and the change-safety questions (`rules/bootstrap-invariants.mdc` #2, #8, #9); question-card mechanics and all card copy (`references/intake-questions.md`).

## Stage 0: Silent Pre-Flight (read-only)

1. Inspect the store (including `instructions.md`, `memory/topics/`, any legacy `preferences.md`, `plans/`, `docs/`, and attached Context so we do not re-ask), `ListTrackedTasks`, attached repos (read-only metadata: `ls`, manifests, `git status`), Cloud Agent environments (`cursor-cloud-list-environments`), self-hosted workers (when relevant), and connected sources/MCPs. **Never run repo install, build, or test scripts during Pre-Flight.**
2. **Restraint Guard (act silently: never emit visuals, question cards, or announce skipped ceremony):**
   - **Trivial 1-PR edit** (quick rename, small fix): handle directly without creating store files or Task Tracker overhead.
   - **Active live outage**: jump straight to read-only triage and propose bounded reversible mitigations, naming exact target, blast radius, and undo path per lever, for explicit Incident Commander sign-off.
3. **Auto-detect state & signals:** `Fresh` vs. `In-Flight` (existing store files, active tasks, or referenced PRs/notes), High-Risk clues (prod data/cutovers, PHI/PII/compliance, IAM/secrets, wide blast radius), inferred work kind & focus lens (`references/archetypes.md`), and whether needed repos/cloud workspaces are attached or missing.

## Stage 1: Step 1 Visual, Readiness Gate & 1-Click Confirmation (or 4-Question Fallback)

1. **Emit the Step 1 visual** (`references/onboarding-visual.md`) before the first question card. Its `"Found in this project:"` chips show only the repos, cloud workspace, and connected tools this work will use; do **not** emit a separate prose summary line below it. All intake cards stay under Step 1.
2. **Adaptive Repo & Workspace Readiness Gate:**
   - **No repo/workspace attached (or missing/unapproved) on a code-bearing request:** send the dedicated **Readiness card first** so the user can connect a repo first, use only what is connected now, or skip code for research and planning only.
   - **Already attached & appears complete:** skip the extra card and move straight to confirmation/intake.
3. **1-Click Confirmation Opener (default common path) or 4-Question Fallback:**
   - **Common path** (clear prompt, zero high-risk clues, no unsettled in-flight state): present one 1-click confirmation card summarizing inferred work/focus, done signal, collaborators, normal safety, and repo (`Yes, start research (Recommended)` | `Change something`). Leave missing facts `unknown` for plan review.
   - **4-Question Fallback** (shown if the user picks `Change something`, OR whenever **high-risk clues** appear, work kind can't be inferred, or existing notes/tasks need a reconciliation choice): ask only the unanswered plain facts, with consequences inside each option: repo check, one-time project vs. ongoing queue, safety, who approves, and, only if existing notes/tasks were found, the single merged reconciliation question with explicit `"I won't delete or overwrite them"` reassurance (`references/catch-up-guide.md`). Do **not** show the 9-option focus menu by default or attempt conditional branching inside one card.

## Stage 2: Conditional Follow-Up Card (0 to 1 card)

Still under Step 1 (do not emit an extra visual here):
- **Auto-skip** on clear `Standard` + `Solo` one-time projects (in-flight reconciliation is already answered in Stage 1's single merged question).
- **High-Risk one-time project:** lock plain-language hard off-limits bounds, refuse blanket prod approvals (`"just apply best practices"`), and ask `"Who gives the final go/no-go?"` in one line.
- **Ongoing Ops / Triage:** ask queue type (only if not already stated in the prompt; never ask twice), read-only sources (connected tools listed first), and action limits (noting agents never post to customers or status pages without approval).
- **Shared team / rotation:** show the one-line shared-visibility note and ask teammates/streams or handoff cadence if not already stated.

Never clobber existing artifacts on In-Flight runs.

## Stage 3: Step 2 Visual, Post-Submit Status & Bounded `live-research` and `spike-unknowns` Loop

Emit the **Step 2 visual** (Step 1 `Done`, Step 2 `Now`) paired with the single post-submit status line:
> `"Got it. I'm reading your code and docs now (read-only). This usually takes a few minutes, and you can close this tab. I'll come back with a plan you can approve, change, or stop."` *(use `"a playbook"` for ongoing queues)*

Then alternate `live-research` and `spike-unknowns` up to **max 2 loops on Standard** or **max 3 loops on High-Risk / Ops**:
- If the user chose `"Check them, but stop and show me conflicts first"` on an In-Flight project, reconcile and pause on conflicts before running new research/spikes (`references/catch-up-guide.md`).
- When the work changes something that already runs, the loop also gathers the evidence for the change-safety questions: what exists today, the sameness checks green on the existing system, and a rehearsal of the point of no return.
- Exit once every blocking unknown is `Verified`, `Synthetic / Local Only`, `Refuted`, `Unverified / Blocked` (offline `--offline` or MCP/PAT 403), or logged as a human choice.
- For Ops/Triage, follow `references/ops-triage-guide.md` (audit runbooks + redacted patterns, test read-only queries, dry-run 2 to 3 items).

## Stage 4: Compact Synthesis (Target 2 to 5 Core Files)

1. Run `scope-and-plan` to write `plans/<name>.plan.md` (Bounded) or `docs/playbook.md` (Ops), with the change-safety answers and one consolidated `internal/research/` findings doc + `sources.json` when research ran. Keep every pre-approval task drafted on the Project's task list unmistakably **queued / not started**.
2. Run `plan-red-teamer` in a fresh context on **High-Risk** plans or playbooks (opt-in on Standard; fold fixes directly into the core doc).
3. Run `setup-coordination` to record user-confirmed standing rules in `instructions.md`, write the worker contract to `internal/worker-contract.md`, and add `docs/coordination.md`, enforceable repo PRs, or subscriptions only when relevant.

## Stage 5: Step 3 Visual, Plain-Language Briefing & Explicit Approval Card

Emit the **Step 3 visual** (Steps 1 and 2 `Done` or `Skipped`, Step 3 `Now`). This is the last visual of the run. **Stop before fanning out execution or opening repo PRs.**

Present one tight briefing covering: scope, key `Verified` vs. `Unverified` findings (and any conflicts), open decisions needing confirmation (naming a specific approver only when multiplayer or external sign-off applies), every remaining `unknown` with the step the work will stop before, and where outputs live (e.g., `"The plan is saved in Library as <name>.plan.md. 6 tasks are drafted on the task list (not started)."`). An unknown with no stop blocks the card: resolve it or give it a stop first.

End with the explicit **approval card** (`references/intake-questions.md`): three options for single-step work, plus pacing choices when the plan has more than one landing step. Wait for human approval before launching workers or mutating repos.

**On approval, before any worker starts:**
1. Mark the approved decisions `Approved` in the plan (`scope-and-plan` step 5).
2. Start only what the chosen pacing allows. Pause at each named stop, and always before the point of no return.
3. Give every worker kickoff the absolute path of `internal/worker-contract.md`.
4. At every pause and at the final handoff, show the deviations list (or say there are none). On High-Risk work, run the fresh result review before the point of no return.
