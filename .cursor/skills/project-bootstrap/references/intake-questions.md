# Bootstrap Readiness Gate, Intake Cards & Handoff

Ask friendly, plain-fact questions where every option states its consequence, never internal taxonomy menus. Skip anything already answered by the prompt or Stage 0 read-only Pre-Flight. Never fabricate missing identifiers (owners, deadlines, channel IDs, downtime budgets): ask in one brief line alongside the card if needed, or record as `unknown`. All copy follows the plain-language rule in `rules/bootstrap-invariants.mdc` #8.

**How to ask (Cursor Projects question cards).** On a Project coordinator, send cards with `SendMessage` and its `questions` field.
- Every question carries the `task_key` of the task its answer unblocks. On a fresh Project, first create one unstarted task named for the user's goal and key the intake and approval questions to it.
- The card adds its own free-text answer row. Never add `Something else`, `Other`, or any catch-all option; when no listed option fits, the user types.
- Outside a Project coordinator, use the question tool you have with the same copy.

**User stops per run:** **2** on the common path (the 1-click confirmation, then the approval card), **3** when a Readiness card, `"Change something"`, or a follow-up card runs, and **at most 4** when both readiness/edit and a High-Risk or Ongoing Queue follow-up run.

For the 3-step progress visual (including the `"Found in this project:"` chip row), follow `references/onboarding-visual.md`.

---

## Adaptive Repo & Workspace Readiness Gate

Decide from Stage 0 Pre-Flight (`ls`/manifests/`git status`, `cursor-cloud-list-environments`, self-hosted workers when relevant, connected sources/MCPs):

### Path A: No repo or workspace connected on a code-bearing request (or needed repo missing/unapproved)
Send a **dedicated Readiness card first** under Step 1:
- **Prompt:** `"This project can't see any code yet. How do you want to start?"`
- **Options:**
  1. `Connect a repo first, and I'll walk you through it (Recommended)`: pause intake and guide attachment via `RequestAccess` / `ConnectScm` or Cursor Project settings / Dashboard. Explain `cloud workspace (the machine agents use to build and test)` if workspace setup comes up. If secrets are added, say plainly: `"New secrets need a fresh agent to see them. I'll handle that."` Resume intake once ready.
  2. `Use only what's connected now` *(show ONLY if at least one repo or workspace is already connected)*: continue using only what is currently connected (mark unattached repos as out of scope / unverified).
  3. `Skip code for now: research and plan only (I can't test against your code)`: skip repo attachment and continue to intake.

### Path B: Repos and cloud workspace are already connected and appear complete
Skip the separate Readiness card. Show what Stage 0 found in the visual's `"Found in this project:"` chip row and proceed straight to the 1-click confirmation card below (or include the repo check inside the 4-question fallback card if triggered).

---

## Step 1 Default: 1-Click Confirmation Card (Common Path)

Before showing this card, infer the kind of work, focus (`references/archetypes.md`), safety level (`references/risk-tiers.md`), and who approves changes from the prompt and Stage 0 read-only checks.

**When NOT to offer the 1-click shortcut (drop directly into the 4-question fallback card below):**
- Stage 0 or the prompt contains **high-risk clues** (production data or cutovers, customer data / PII / PHI / compliance, secrets / IAM / credentials, or wide blast radius): always ask the safety question explicitly.
- The kind of work (one-time project vs. ongoing queue) cannot be inferred cleanly from the prompt.
- Stage 0 found existing notes or open tasks (`In-Flight`) and the user did not already state how to handle them.

**Confirmation card (1 question, 1 click):**
- **Prompt:** `"Here's my read: <inferred focus/work>, <done signal if given> · <just you / you and teammates> · normal safety · <using repo org/service or no repo>. Start research?"`
  *(Example: `"Here's my read: dependency upgrade, done when CI passes on v5 · just you · normal safety · using repo org/service. Start research?"`)*
- **Options:**
  - `Yes, start research (Recommended)`: proceed straight to read-only research (or to the Ongoing Queue follow-up card if this is an ongoing queue whose sources/limits are not yet settled).
  - `Change something`: open the short 4-question fallback card below.

Leave any missing facts marked `unknown` and confirm them at plan review; never guess owners, deadlines, or limits.

---

## Step 1 Fallback: Short 4-Question Card

Show this card ONLY if the user picked `Change something`, high-risk clues appeared, the work kind could not be inferred, or existing notes/tasks need a reconciliation choice. Include only unanswered questions. **Never put conditional "if one-time ask focus; if ongoing ask queue" branching inside this single card**: infer one-time focus from the prompt, and ask ongoing queue details on the Ongoing Queue follow-up card below.

1. **Repo check (Path B only; skip if the dedicated Readiness card already ran):**
   - *Prompt:* `"Is anything missing from \"Found in this project\" above?"`
   - `No, that's everything (Recommended)`
   - `Yes, I need to add a repo or workspace` *(pause and guide connection, explaining `cloud workspace (the machine agents use to build and test)` and `"New secrets need a fresh agent to see them. I'll handle that."` if needed)*
   - `This doesn't need code (research and plan only)`
2. **Kind of work:**
   - *Prompt:* `"Is this a one-time project or an ongoing queue?"`
   - `One-time project, done when a goal is met (Recommended)` *(internal: `Bounded Project`)*
   - `Ongoing queue, like on-call or bug triage` *(internal: `Ongoing Ops / Triage`)*
3. **Safety (ask a plain fact; show the consequence in the option):**
   - *Prompt:* `"Could this touch production, customer data, or secrets?"`
   - `No, normal reviews are enough (Recommended)` *(internal: `Standard`)*
   - `Yes, keep agents away from production and ask me before each risky step` *(internal: `High-Risk`; mark `(Recommended)` when Stage 0 spotted high-risk clues)*
4. **People:**
   - *Prompt:* `"Who approves changes here?"`
   - `Just me (Recommended)` *(internal: `Solo`)*
   - `Me and teammates (I'll note who owns what)` *(internal: `Multiplayer / Rotation`)*
   - **Shared visibility note (show ONLY when collaborating with teammates):** `"Notes here are visible to everyone in this project, so I'll keep secrets and customer data out."`
5. **Existing work (show ONLY if Stage 0 found existing notes/tasks or the prompt referenced prior PRs/notes; a single merged question, replacing any second reconciliation card):**
   - *Prompt:* `"I found existing notes and <N> open tasks. I won't delete or overwrite them. How should I use them?"` *(adapt to what was actually found, e.g., `"I found existing notes. I won't delete or overwrite them. How should I use them?"` when there are no open tasks)*
   - `Check them against the code and flag anything out of date in the plan (Recommended)` *(internal: `In-Flight` reconcile & flag at review)*
   - `Check them, but stop and show me conflicts first` *(internal: `In-Flight` pause on conflicts before new research)*
   - `Leave them as they are and plan alongside them` *(internal: `Fresh` scope alongside untouched existing notes)*

### Focus lens inference (do NOT ask the 9-option menu by default)

Infer the matching archetype lens (`references/archetypes.md`) from the prompt and surface it in plain language inside the confirmation card. Only if focus truly cannot be inferred AND materially changes which checks to run, ask in a short follow-up with **at most the 3 likeliest options** (the card's free-text row covers anything else; treat a typed answer that matches no lens as `none`) and the description `"This only changes which extra checks I add to the plan."`:

| Plain-language label | Internal lens (`references/archetypes.md`) |
|---|---|
| `Move code to a new language or framework` | `code-migration` |
| `Upgrade a library, SDK, or runtime` | `dependency-upgrade` |
| `Move or change a database or data pipeline` | `data-migration` |
| `Move cloud, infrastructure, or CI` | `infra-migration` |
| `Get a service launch-ready or more reliable` | `ops-reliability` |
| `Build something new` | `net-new` |
| `Fix security issues or rotate credentials` | `security-remediation` |
| `Make it faster or cheaper` | `perf-cost-optimization` |

---

## Step 1 Conditional Follow-Up Card (0 to 1 card)

### Auto-skip the follow-up card when ALL hold:
- One-time project (`Bounded Project`) + normal safety (`Standard`, zero high-risk clues) + just you (`Solo`).
- (Existing-work reconciliation is already settled by the single merged question above; never send a separate card just for reconciliation.)

### Otherwise, show 1 focused follow-up card for the active branch (skip anything already answered):

**Branch A: High-Risk one-time project**
- *Prompt:* `"Which limits should agents always follow?"` (set `allow_multiple: true` on this question; recommend all):
  - `Never connect to production`
  - `No secrets or customer data in project notes`
  - `Nothing merges or deploys automatically`
  - `Look only: no code changes, even on branches`
- **Blanket-approval check:** If the user asked to *"just apply best practices"* or *"pick defaults and start"*, explicitly refuse blanket prod approval and ask who gives final sign-off (or record `unknown`).
- Alongside the card, ask in one brief line: `"Who gives the final go/no-go?"` (plus deadline or downtime budget only if missing and load-bearing; leave unanswered facts `unknown`).

**Branch B: Ongoing queue (`Ongoing Ops / Triage`)**
- *Queue type (include ONLY if not already stated in the prompt; never ask twice):*
  - *Prompt:* `"What comes into this queue?"`
  - `On-call pages` | `Bug reports` | `Failing CI or monitoring alerts` | `Customer escalations`
- *Sources:*
  - *Prompt:* `"Which should I read to learn this queue? (read-only)"` (set `allow_multiple: true` on this question; list already-connected tools first and mark them `(connected)`):
  - `Slack alert or triage channels` | `Linear or issue tracker` | `Sentry, Datadog, or logs` | `Existing runbooks or Notion docs`
- *Limits:*
  - *Prompt:* `"How far can agents go on their own?"`
  - *Description:* `"Agents never post to customers or status pages without you."`
  - `Investigate and draft fixes; you merge (Recommended)`
  - `Also suggest quick fixes like rollbacks or flag flips, run only after you OK each one`
- Ask in one concise line for specific channel names, runbook paths, or rotation owners if not already given.

**Shared team / rotation note (if `"Me and teammates"` selected):**
- Include the one-line shared visibility reminder: `"Notes here are visible to everyone in this project, so I'll keep secrets and customer data out."`
- Ask teammates' names/streams or rotation handoff cadence in one brief line if not already stated.

---

## Step 3 Plan Review & Approval Card

At the end of synthesis, emit the Step 3 visual, present one tight plain-language briefing, and end with one explicit approval card.

- **Unknowns first:** Approval never covers an unresolved unknown. Before the card, settle each one or show it as a named stop, e.g., `"Still unknown: where this deploys. Agents will stop before the release step until that is settled."`
- **Where outputs live (UI labels):** e.g., `"The plan is saved in Library as <name>.plan.md. 6 tasks are drafted on the task list (not started)."` (Adapt for a playbook and mention any extra saved docs; always confirm that drafted tasks have **not started**.)
- **Approval card:**
  - *Prompt:* `"Start work on this plan?"` *(or `"Start using this playbook?"` for ongoing queues)*
  - *Description:* `"Agents start the first tasks. Each code change comes back as a PR you review, and nothing merges automatically."`
  - *Options when the plan has one landing step (or for a playbook):*
    1. `Approve and start (Recommended)`
    2. `Change something first`
    3. `Stop here and keep the plan only`
  - *Options when the plan has more than one landing step (pacing):*
    1. `Approve, and pause after the first working slice (Recommended)`
    2. `Approve, and run straight through`
    3. `Change something first`
    4. `Stop here and keep the plan only`
  - *Always-on pause:* when the plan has a point of no return, add to the description: `"Either way, agents pause for your OK before <that step in plain words>, because it can't be undone in one step."` No option turns this pause off, and named stops still apply under `run straight through`.
- **At each pause and at the end:** say what was done, show what differed from the plan (or that nothing did), and ask whether to continue.

---

## Scope fields (top of the plan, or `docs/charter.md`)

For focused single-stream projects, fold these compact fields into the top of the plan; use a standalone `docs/charter.md` (~25 to 40 lines) only for multi-stream, multi-owner, or Ongoing Ops projects. Plain domain headings only, never internal routing or taxonomy metadata:
- **Engagement / Scope:** plain-language summary of whether this is a time-bounded delivery (and its domain focus) or an ongoing operations/triage queue
- **Safety posture:** Standard or High-Risk (with concrete safety boundaries in plain language)
- **Objective & verifiable "done" criteria** (or standing SLO / triage mission for ongoing ops)
- **Explicit non-goals & hard off-limits bounds**
- **Repos / connected sources in scope**
- **Constraints, collaborators & named owners** (`unknown` if not supplied, never guessed)
- **Scope guard:** Keep work focused; if it accumulates 3+ loosely coupled ongoing tracks, split out a separate effort rather than letting one thread sprawl.
