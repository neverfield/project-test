# Spike Report Template & Graduation Criteria

During fresh bootstrap, fold concise spike outcomes into the plan/playbook or the consolidated research doc. Save a standalone `/cursor/stores/self/internal/spikes/<kebab-slug>.md` only for substantial repros or when requested.

- **Verdict discipline:** Reserve `Verified` strictly for live checks against the real target system/API/CLI or primary vendor documentation. Always label self-mocked, simulated, or local-only checks as **`Synthetic / Local Only`**, never `Verified`.

```markdown
# Spike: <Short Question>

**Date:** YYYY-MM-DD
**Settles:** <Plan phase, Playbook runbook, or Decision ID (e.g., D-01)>
**Verdict:** `Verified` | `Synthetic / Local Only` | `Refuted` | `Unverified / Blocked (<offline | auth/403 | expired telemetry | isolation required>)`

## Hypothesis
<Falsifiable statement of what was tested>

## Environment & safety
- **Where run:** <e.g., isolated container / disposable VM / read-only MCP probe / operator paste-back>
- **Isolation:** <Confirm untrusted scripts were isolated from credentialed host and no prod/PII data was touched>

## Exact command / query & observed output (redacted)
```bash
<exact command(s) or read-only query run>
```

<Concise redacted output, exit code, and key numbers>

## Decision impact
- **What changed in our plan / playbook:** <Concrete change or confirmed path>
- **Remaining Unverified boundary:** <What the isolated spike could *not* prove>

## Graduation
- **Keep as verification harness or runbook probe?** `Yes` (target path: `<script/test/runbook path>`) | `No` (throwaway cleaned up)
```

## When to graduate a spike into the verification harness

Graduate the spike's code or query into a deterministic script/test/runbook when **any** of these hold:
- It caught a silent failure mode or runbook gap that standard tooling missed.
- Workers or on-call responders will rerun the same check repeatedly.
- It produces structured evidence (diff, timing, pass/fail table) that shrinks human review load.
