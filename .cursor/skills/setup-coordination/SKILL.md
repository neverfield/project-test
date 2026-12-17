---
name: setup-coordination
description: Configure the Cursor Projects store layout, the worker contract that carries the project's rules to workers on fresh machines, lightweight solo or multiplayer/rotation coordination conventions, optional enforceable repo PRs, and optional real cursor-subscriptions triggers. Do not auto-trigger for trivial edits or active live outages.
---

# Setup Coordination

Establish just enough shared structure so workers on fresh machines follow the project's rules, solo work stays focused, and multiplayer/rotation teammates avoid collisions without bureaucratic overhead.

## Workflow

1. **Verify the store layout and record standing rules.**
   - Layout: `rules/bootstrap-invariants.mdc` #2.
   - **Standing rules:** Read `instructions.md`, `memory/topics/`, and any legacy `preferences.md` first so we do not re-ask. Append only user-confirmed standing rules to `instructions.md` as dated one-liners without clobbering, and save durable verified project facts (not rules) as a `memory/topics/<slug>.md` topic. Only the coordinator writes these files; workers report candidates. Never dump internal plugin or worker meta-instructions into them or into user-facing deliverables.

2. **Write the worker contract (`internal/worker-contract.md`), every run that will start workers.**
   - Workers start on fresh machines with no plugin, rules, skills, or chat history. The contract is how the invariants reach them: compact (under about 40 lines), written from `references/coordination-templates.md`, and specific to this project and its active lens, not a copy of the plugin.
   - **Pass its absolute path in every worker kickoff**, using the store's real id (`readlink /cursor/stores/self`), because `self` can point at a different store on a worker. Tell the worker to read it before anything else.
   - The store copy of the source checker (`internal/check-sources.mjs`, made by `live-research` step 5) lets workers and scheduled refreshes run it without the plugin; make that copy now if research did not.
   - Update the contract when the plan's stops, checks, or point of no return change. Keep it out of user-facing replies.

3. **Configure coordination by operating mode:**
   - **`Solo`:** Skip `docs/coordination.md`.
   - **`Multiplayer / Rotation`:** Write lightweight `docs/coordination.md` in plain domain language (`references/coordination-templates.md`):
     - **Stream/repo ownership map** (Bounded) or **rotation & shift-handoff table** (Ops) so separate teammates do not collide.
     - **Shared-workspace data reminder (1 line):** shared workspace docs have no per-file ACLs. Every member's agents can read and write them, so keep secrets, tokens, and raw PII out of shared docs.
     - **Work claiming rule:** claim or assign a slice/follow-up before starting work so parallel streams do not collide.
   - **Small-pilot rule:** For large fan-outs (migrations or Ops backlogs), run a small pilot batch first (verify output, tune standing rules, then scale).

4. **Propose targeted repo PRs strictly for enforceable artifacts (never working docs).**
   - Only when the plan/playbook calls for enforceable repo mechanics (CI checks, "stop the bleeding" lint rules, verification scripts, or High-Risk guard hooks), list the exact files to propose via a human-reviewed PR.
   - **Control-repo check (High-Risk):** If guard hooks would disrupt everyday engineers in an app repo, recommend placing them in a dedicated small control repo.

5. **Offer optional real `cursor-subscriptions` triggers only when requested or directly relevant to standing Ops (never create silently or append boilerplate timer sections to the plan or `coordination.md`).**
   - Use only supported triggers (`references/coordination-templates.md`): Slack channels (`subscribe_slack_channel`), Linear (`subscribe_linear_issue` / `subscribe_linear_comment`), or scheduled timers (`subscribe_timer`). Never promise nonexistent native Datadog, PagerDuty, or Sentry subscriptions; route external alerts through a Slack channel or scheduled timer instead. Describe offers in plain language (no internal script/env-var/timer jargon).
   - **Verify & archive cleanup:** After creating any subscription, verify it via `list_subscriptions`. Note that archiving a Project does not cancel child worker timers; unsubscribe or clean up timers before archiving.
