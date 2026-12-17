---
name: refresh-project
description: Keep a bootstrapped Cursor Project (Bounded or Ongoing Ops) fresh by re-verifying cited sources via check-sources.mjs, spot-checking documented commands and runbook queries, handling Ops shift handoffs, pruning stale artifacts, and promoting repeated workflows into project-local skills under the rule of two. Use on explicit `/refresh-project` (or `/refresh`) requests or via a scheduled timer subscription.
---

# Refresh Project

Prevent the Project store, citations, verification commands, and Ops runbooks from quietly rotting over time.

## Workflow

1. **Re-verify primary sources (`sources.json`).**
   Run (when `/cursor/stores/self/internal/research/sources.json` exists) from the store copy, which works when `CURSOR_PLUGIN_ROOT` is unset or the plugin is not installed on this machine:
   ```bash
   S=/cursor/stores/self/internal
   PB="${CURSOR_PLUGIN_ROOT:-.cursor}"   # if unset: the folder that holds this skill's skills/ directory
   [ -f "$S/check-sources.mjs" ] || cp "$PB/scripts/check-sources.mjs" "$S/"
   node "$S/check-sources.mjs" --file "$S/research/sources.json" --json
   ```
   - **`verified`**: citation still holds.
   - **`changed`**: flag every research note, decision, and section in the plan or playbook citing that `[S-nn]` ID and trigger targeted `live-research`.
   - **`blocked` / `unreachable`**: validate schema with `--offline`, mark dependent claims `Unverified / Blocked`, and draft a paste-back request.
   - Pass `--max-age 30` (or project cadence) to flag aged `verified` sources as `stale`, and `--check-refs "$S/research"` to catch dangling `[S-nn]` citations or status mismatches.

2. **Spot-check verification commands & codebase drift.**
   - Scan recent commits/PRs in scope to check whether dependencies, target versions, or constraints changed.
   - **Lightweight command/query replay:** Spot-check that key documented build/test/verification commands (in the plan, `AGENTS.md`, or repo scripts), including the plan's sameness checks, or read-only Ops runbook queries (in `docs/playbook.md`) still resolve and run cleanly. Flag broken paths, flags, or expired queries for repair.
   - Flag any spike verdict (in the plan or `internal/spikes/`) whose underlying premise changed.

3. **Ongoing Ops / Triage refresh (when `docs/charter.md` defines an ongoing ops/triage queue or `docs/playbook.md` exists):**
   - **Shift handoff:** Summarize active issues, mitigated-but-unfixed items, and open follow-ups for the incoming owner.
   - **Retire stale runbooks:** Flag noisy, obsolete, or failed-30s-test rows in the playbook for update or removal.
   - **Spin off systemic root causes:** When a recurring alert/bug requires a multi-slice engineering fix, propose spinning it off into a dedicated `Bounded Project` (with its own plan) rather than bloating the playbook.
   - **Graduation hint:** If an Ongoing Ops loop has been stable for 2+ weeks and needs deterministic execution, evals, or service-account runs, consider graduating it to the Agent SDK.

4. **Prune & check Project scope.**
   - Identify superseded research drafts, resolved conflicts, or obsolete scratch notes in the store and propose archiving or deleting dead prose (confirm before removing user-authored files or approved decisions).
   - **Thread-soup guard:** When a Project accumulates 3+ loosely coupled ongoing tracks, recommend spinning off a sibling Project (linked via `@`-mention) to keep the coordinator thread focused.

5. **Evaluate repeated workflows under the Rule of Two.**
   - Review completed slices or recurring Ops triage loops: has the team run the **same multi-step procedure at least twice** and found it stable?
   - If yes, check `references/skill-promotion-checklist.md` and propose a focused repo-local `.cursor/skills/<name>/SKILL.md` via a human-reviewed PR (never write `.cursor/` inside `/cursor/stores/`). Otherwise, do not mint speculative skills.

6. **Report & follow up.**
   - Return a compact freshness report: sources verified/changed/blocked, command/query replay results, drift or shift-handoff items, pruning suggestions, and any Rule-of-Two skill or Bounded spin-off candidates.
   - Open a follow-up task in the native Project Task Tracker for each repair that is real work (or return structured task specs to the coordinator if running as a worker); questions go to the user as question cards, not tasks. Never silently alter an `Approved` decision.
