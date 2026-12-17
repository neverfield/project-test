# Source Ledger Schema & Templates

## `/cursor/stores/self/internal/research/sources.json`

Every external primary source cited by the Project lives in this JSON file so `check-sources.mjs` (run from its store copy, `internal/check-sources.mjs`) can detect quote drift or URL breakage later.

```json
{
  "version": 1,
  "sources": [
    {
      "id": "S-01",
      "title": "Short descriptive title of the official page",
      "url": "https://docs.example.com/path/to/reference",
      "supports": "Exact claim(s) or decision(s) this source backs",
      "quotes": [
        "Short verbatim phrase copied directly from the primary page"
      ],
      "verified": "YYYY-MM-DD",
      "lastChecked": "YYYY-MM-DD",
      "status": "verified"
    }
  ]
}
```

### Field rules
- `id`: unique identifier (`S-01`, `S-02`, ...); cap Day-0 discovery at **5 to 8 primary sources** by default, or **up to 10** for high-risk live-system migrations/upgrades when extra slots cover distinct failure classes (recent minor/security release notes & CVEs, cross-page vendor doc contradictions, or managed-role privilege / non-superuser catalog & flag-exposure limits).
- `url`: full `https://` or `http://` URL to a primary source (official docs, release notes, source repo, RFC). Keep full URLs, dates, and quotes inside `sources.json`, out of human prose.
- `quotes`: non-empty array with **1 tight, stable verbatim anchor quote per load-bearing claim** (rather than 3 per URL; avoid dynamic timestamps or navigation chrome).
- `verified` / `lastChecked` / `status`: exact verification metadata maintained by `check-sources.mjs` (`verified`, `changed`, `unreachable`, `blocked`, `stale`, or `unchecked`). Do **not** generate a separate `sources.md` unless explicitly requested (`--write` is optional/on-demand).

## Compact research note template (`/cursor/stores/self/internal/research/findings.md`)

Target **~60 to 80 lines** for consolidated Day-0 notes. Include **only** findings that change a decision, bound a constraint, or surface a risk (drop background tutorial prose). Lead with surprises/constraints and blocking unknowns; cite verified facts with terse `[S-nn]` footnotes and print inline labels **only** for non-verified exceptions.

```markdown
# Research: <Topic>

**Date:** YYYY-MM-DD
**Questions answered:** <1 to 3 crisp questions>

## Surprises & Constraints
- <Breaking limit, deprecation, recent minor/security CVE, upstream GA vs. managed-vendor support lag, or managed-role privilege/flag limit> ([S-01]) *(note caveats/errata if narrowed)*
- <Observed repo/runtime constraint> (`path/to/file:line`)

## Blocking Unknowns & Conflicts
- **[Conflicting]** <Source A says X> ([S-01]) vs. <Source B says Y> ([S-02]): escalate to spike or open question
- **[Synthetic / Local Only]** <Finding from local/mocked check>: needs live target check before relying on it
- **[Inferred]** <Conclusion>: rests on [S-01] and <observed repo fact>
- **[Unverified]** / **[Unverified / Blocked]** <Gap or unverified operator-kit privilege/catalog assumption>: reason (`unverified` | `offline` | `auth/403` | `expired telemetry`) + what settles it
- *(Optional, only when meaningful gaps remain)* **Not checked / dead ends** (3 to 5 bullets): `<scope>` via `<method>` on `YYYY-MM-DD`: `<scoped absence vs. unobserved/blocked>`

## Implications for planning / playbook
- <Concrete impact on architecture, slicing, runbooks, or risk>
```

## Blocked-access paste-back request template

Use when outbound web access is blocked (`--offline`) or an MCP/PAT returns `403` / `needsAuth`:

```markdown
Access to the following source(s) is blocked from this environment (`offline` or `auth/403`), so these claims remain **Unverified / Blocked**:
- `<URL or MCP/API target>`: need confirmation of <exact question / behavior>

Could you paste the relevant redacted excerpt (or run `<read-only command>` locally and paste the redacted output, omitting secrets/PII) so we can mark these Verified and lock the plan?
```
