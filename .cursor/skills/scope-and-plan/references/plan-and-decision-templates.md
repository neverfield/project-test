# Plan, Decision, and Task Templates

*(Keep fresh bootstrap compact: target 2 to 5 core files. Use the multi-phase `Slice X.Y` grid, a separate `docs/charter.md` or `docs/decisions.md`, and `Approver`/`Decider` columns only for multi-stream, multi-owner, or large In-Flight projects. Plain domain language throughout: `rules/bootstrap-invariants.mdc` #8.)*

## `plans/<name>.plan.md` (Bounded Projects)

*(For Ongoing Ops / Triage, write `docs/playbook.md` from `skills/project-bootstrap/references/ops-triage-guide.md` instead. Delete any section the work does not need; a one-line "not applicable, because" beats an empty table. Keep `todos` at `pending` until the user approves.)*

```markdown
---
name: <Project name>
overview: <One or two plain sentences: what changes, for whom, and what "done" means>
todos:
  - id: <kebab-step-id>
    content: <Outcome of step 1 and the check that proves it>
    status: pending
---

# <Project name>

**Scope & objective:** <Plain-language target outcome and verifiable "done" criteria. Fold non-goals, off-limits bounds, and repos here on focused single-stream work>
**Safety posture:** Standard | High-Risk
**Last updated:** YYYY-MM-DD

## Decisions

| ID | Decision | Status | Chosen option & evidence |
|---|---|---|---|
| D-01 | <Choice to make> | Open / Needs approval / Approved YYYY-MM-DD | <Option, why, main cost; link to evidence or approval> |

### D-01: <Title>
- **Facts:** <Verified facts with citations>
- **Gaps:** <Unverified items still open>
- **Ruled out:** <Option>, because <reason>
- **Viable options & trade-offs:**
  - **Option A:** gains <...>; main cost <...>
  - **Option B:** gains <...>; main cost <...>
- **Recommendation (labeled):** <Option and why, noting main cost>

## What exists today: keep, replace, or drop

| Exists today | Evidence it exists | Keep, replace, or drop | How, and in which step |
|---|---|---|---|
| <How it deploys> | `<path or command>` | <Keep / Replace / Drop> | <What takes its place, or why it can go> |
| <CI gates> / <Error handling> / <Monitoring> / <Release hooks> | `<path or command>` | <...> | <...> |

## Checks ("definition of done")

- **Sameness checks:** `<command>` exercises <what users or callers touch>. Green on the existing system on YYYY-MM-DD: <output summary or saved output path>.
- **Verification commands:** <Exact reproducible build/test/typecheck/lint command that proves correctness>
- **Verification hygiene:** Keep builds/tests reproducible, prove new harnesses and acceptance checks fail red-first on a broken baseline or planted fault before passing, never weaken or delete existing assertions to make a change pass, and run a read-back check after any state/config mutation (do not trust exit code 0 alone).

## Deterministic levers (build first)

- <Codemod, stop-the-bleeding lint ratchet, CI gate, or verification script that shrinks review surface>

## Steps

| Step (one landing each) | Target files / surfaces | Check | If only this lands, does today's system still work? | Does one action undo it? |
|---|---|---|---|---|
| 1. <Foundation / harness> | `<path(s)>` | `<exact command>` | Yes: <why> | Yes: `<the one action>` |
| 2. <Core change / shim removal> | `<path(s)>` | `<exact command>` | <Yes / No: why> | <Yes / No: why> |
| 3. <Cutover / release> | `<path(s)>` | `<exact command, soak check>` | <...> | <...> |

- **Point of no return:** <The first step with a "no", or "none: every step answers yes twice">
- **Rehearsal:** <What ran on a scratch copy for that step and its undo, and what it printed>
- **Pre-staged rollback / forward-fix & soak window:** <Tested procedure and rollback trigger>

*(Multi-stream or multi-owner projects: group steps into phases with `Slice X.Y` units, each phase ending on checkable exit evidence; add `Approver: <named human/team>` only when a specific sign-off applies.)*

## Open questions and stops

| Unknown | Work stops before | Who can answer |
|---|---|---|
| <Fact still missing> | <Step N, or "resolved before approval"> | <Name, or unknown> |

## Deviations

| Date | Step | Planned | Done instead | Why |
|---|---|---|---|---|
| | | | | |
```

## Task conventions (native Cursor Project Task Tracker)

*(Internal tracking only; never surface these conventions in the plan, playbook, or replies.)*

- **Outcomes only:** One task per step, milestone, or follow-up, with a short topic title, target repo/stream tag, owner (in multiplayer), and an explicit acceptance command. No question, approval, gate, or reminder tasks.
- **Pre-approval status:** Draft every task **unstarted / queued** (never `started` or `in progress`) so the task list shows nothing has started until the user approves.
- **Parents:** One per phase on multi-stream Bounded projects, or grouped follow-ups on Ops projects.
- **Done needs evidence:** Never mark a task done on a chat assertion or the builder's own say-so.
- **Workers:** They have read-only `ListTrackedTasks`, so they return structured task specs for the coordinator to create or update.
