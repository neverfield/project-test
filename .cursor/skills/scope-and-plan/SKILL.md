---
name: scope-and-plan
description: Synthesize scope, live research, and spike verdicts into an executable plan (plans/<name>.plan.md) or Ops playbook (docs/playbook.md), answer the change-safety questions with evidence, and draft outcome tasks on the native Cursor Project Task Tracker. Use after research and spikes complete. Do not auto-trigger for trivial edits or active live outages.
---

# Scope and Plan

Convert verified facts and spike verdicts into an executable plan (Bounded) or playbook (Ongoing Ops) without unnecessary ceremony. Store layout, plain-language rule, and the change-safety questions are stated once in `rules/bootstrap-invariants.mdc` (#2, #8, #9); templates are in `references/plan-and-decision-templates.md`.

## Workflow

1. **Keep it compact (target 2 to 5 core files).**
   - Fold scope, open decisions, and concise spike outcomes into the plan or playbook. Write a separate `docs/charter.md` only for multi-stream, multi-owner, or Ongoing Ops projects, and a separate `docs/decisions.md` only when a large decision register or In-Flight conflict audit warrants it.
   - **Never self-approve a decision.** If asked to "just pick" or given blanket prod approval, recommend an option with its main cost and hold it at `Needs approval`.

2. **Write the operating artifact:**
   - **Bounded Project (`plans/<name>.plan.md`):** Apply the active archetype lens, call out deterministic levers first (codemods, lint ratchets, verification scripts), and specify practical verification checks. For focused single-stream work, prefer a tight step or milestone table over boilerplate `Slice X.Y` hierarchy; reserve multi-phase `Slice X.Y` grids and `Approver` lines for multi-stream or multi-owner projects where a specific sign-off exists (omit placeholder `Approver: unknown` lines on solo/unassigned plans). For large fan-outs (migrations or backlogs), schedule a small pilot batch first (verify output, tune standing rules, then scale).
   - **Ongoing Ops / Triage (`docs/playbook.md`):** Follow `skills/project-bootstrap/references/ops-triage-guide.md` to write the mitigate-first OODA loop, plain-language severity & safety boundaries, 30-second runbooks (with verified read-only queries and inverted-flag hazards), and escalation boundaries.

3. **Answer the change-safety questions in the plan, with evidence.** Do this when the work changes or replaces something that already runs; skip questions that do not apply and say so in one line. One line each is enough on `Standard`. A row with no evidence is an open unknown, not an answer.

   | Question | Evidence that answers it | Where it goes |
   |---|---|---|
   | Does the sameness check pass on the old system first? | The check's command and its green output from the existing system as it actually runs, through what users or callers touch. Reject any check that reads a marker, flag, or attribute the new code writes for it. | `Checks` |
   | Does everything that exists today have a keep, replace, or drop? | One row per thing found running or enforced today (deploy path, CI gates, error handling, monitoring, release hooks, then anything else), each with the file or command that shows it exists. | `What exists today` |
   | Where is the point of no return? | The two answers per landing step in the step table. The first "no" is the point of no return; record the rehearsal of that step and of its pre-staged undo (or forward-fix) on a scratch copy. If every step answers "yes" twice, write "none". | `Steps` |
   | Is every unknown resolved or a named stop? | Each remaining `unknown` with the step the work stops before and who can answer. | `Open questions and stops` |
   | Who checked the result against the plan? | Decision statuses, the deviations list, and (High-Risk) the fresh reviewer's comparison to the baseline. | `Decisions`, `Deviations` |

4. **Draft outcome tasks on the native Task Tracker (internal tracking; do not add a tracker section to the plan or playbook).**
   - One task per deliverable outcome (a step, milestone, or follow-up), each with its acceptance check. No question, approval, gate, or reminder tasks: those live in the plan and reach the user as question cards.
   - **Pre-approval queued state (mandatory):** Every task drafted before human approval MUST stay unmistakably **queued / unstarted** (never `started` or `in progress`, and never linked to a running worker). At plan review, tell the user the tasks are drafted on the task list and **not started** until they approve.
   - Workers have read-only `ListTrackedTasks`; if running as a worker, return structured task specs (title, parent, owner, acceptance check) for the Project coordinator to write.

5. **Keep the plan the record after approval.**
   - On approval, mark every decision the user approved `Approved (YYYY-MM-DD)` in the plan before any worker starts, and keep the frontmatter `todos` in step with the steps.
   - Log every deviation (what was planned, what was done, why) in `Deviations` as it is reported, and show the list, or say there are none, at every pause and at the final handoff.
   - A step is done when the coordinator has run or read the evidence for its check, not when its builder says so.

6. **Red-team when warranted.**
   - **High-Risk:** Run `plan-red-teamer` in a fresh context against the plan or playbook before approval, and again as a result review before the point of no return. Fold findings into the core doc (do not write a separate red-team file; not required on minor incremental catch-ups).
   - **Standard:** Opt-in only when scope or ambiguity is high.
