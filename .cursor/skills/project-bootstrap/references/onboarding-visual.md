# Live Onboarding Progress Visual

During `/project-bootstrap` the user sees one small inline visual that shows setup progress, who acts at each step, what was found in the project, and the safety promise, without adding user stops. Never emit any visual when the Restraint Guard triggers (trivial 1-PR edits or active live outages).

## How to emit: run the script, never hand-write the HTML

```bash
PB="${CURSOR_PLUGIN_ROOT:-.cursor}"   # if unset: the folder that holds this skill's skills/ directory
node "$PB/scripts/render-bootstrap-visual.mjs" --out /cursor/stores/self/visualizations --step 1 \
  --found "repo org/service" --found "cloud workspace default"
```

The script writes a fresh file per update (`bootstrap-step-1.html`, then `-2`, `-3` suffixes if taken, so earlier transcript cards never change) and prints the embed line. Paste that line into chat on its own line:

```html
<cursor-content kind="visualization" src="visualizations/bootstrap-step-1.html"></cursor-content>
```

| Flag | Use |
|---|---|
| `--step 1\|2\|3` | The step that is `Now`. Earlier steps render `Done` or `Skipped`, later ones `Upcoming`. |
| `--found "<chip>"` | One per relevant item (repeatable, at most 6). Omit all for `no repos connected yet`. |
| `--done1 "<fact>"` | Required from step 2: a 2 to 5 word confirmed fact, e.g., `Upgrade · just you`. |
| `--done2 "<fact>"` or `--skip2 "<reason>"` | Required at step 3, e.g., `2 risks found · plan drafted` or `No blocking unknowns`. |
| `--in-flight` | Existing work was found: step 2 reads `Check existing work & research`. |
| `--playbook` | Ongoing queue: `playbook` replaces `plan`. |

The script owns the layout that was tuned for this flow: the header `Setting up your project`, the full-contrast safety promise (`Nothing in your code changes until you approve the plan in step 3.`), the `You` / `Agent` tag on each step, the dashed `Then` bar (`Agents work the tasks you approved`), four distinct states (`Now`, `Done`, `Skipped`, `Upcoming`) in light and dark mode, and the narrow-pane layout that collapses to one row per step. Do not restyle it or add steps.

If you cannot run the script, copy `references/onboarding-visual.sample.html` (its step 2 output) once per update instead: replace the slug `bootstrap-step-2` everywhere with the new file name, then change only the chips and the three step cards.

For any other diagram or chart you want to show the user, use the built-in `visualize` skill instead of hand-written HTML. It also defines how inline visuals are embedded; if it conflicts with this file on where files go or how they are embedded, follow `visualize`.

## Schedule: 3 visuals per run, zero extra user stops

- **Step 1** at kickoff, right after silent Pre-Flight passes the Restraint Guard and before the Readiness card or the 1-click confirmation / 4-question card. Every intake card (Readiness, 1-click confirmation, 4-question fallback, or conditional follow-up) runs under Step 1.
- **Step 2** when launching read-only research and quick checks, immediately followed by the single post-submit status line (Stage 3 of the skill).
- **Step 3** at the plan review and approval card. It is the last visual: do not emit a "done" visual after approval.

## What to pass in

- **Found in this project (relevant items only):** the repos and cloud workspace this work will use, plus only the connected tools the prompt names or the work clearly needs (for example, the alert channel of an on-call queue). Never list every connected tool. The chip row replaces any prose summary of what was found.
- **Done facts:** plain-language confirmed facts, never verification scorecards or internal taxonomy labels.
- **Never** pass raw secrets, tokens, PII, internal stage numbers, or plugin plumbing terms.
