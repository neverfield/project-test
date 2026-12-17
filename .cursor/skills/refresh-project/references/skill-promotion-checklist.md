# Rule-of-Two Skill Promotion Checklist

Only propose minting a project-local `.cursor/skills/<name>/SKILL.md` (via a human-reviewed repo PR) when **all** criteria below hold:

1. **Repeated at least twice:** The exact workflow has already run successfully on at least two real slices/tasks in this Project (not a one-off guess).
2. **Decision-changing steps:** The skill captures concrete steps, failure modes, or verification checks that actually prevent mistakes, not generic advice already in `AGENTS.md` or model defaults.
3. **Deterministic where possible:** Any mechanical checks (linting, schema diff, smoke tests, codemod invocation) are backed by a script/command rather than prose alone.
4. **Compact and scoped:** Clear YAML frontmatter (`name`, `description` stating when to use and when *not* to use), lean body, zero hardcoded secrets or PII, and explicit scope boundaries.
5. **Human-reviewed:** Delivered as a small PR to the target repository (or control repo) so the team owns and reviews it before agents rely on it.
