# Code Review Skill
# Location: .claude/skills/code-review/SKILL.md

When asked to review code or a PR:

Step 1 — Understand scope with GitNexus
`detect_changes({scope: "all"})` → what changed?
`impact({target: "changed function"})` → what else could break?

Step 2 — Check against rules
Read @../../rules/code-style.md
Read @../../rules/testing.md
Read @../../rules/api-conventions.md (if API files changed)

Step 3 — Security pass
Read @../../agents/security-auditor.md and run all its checks.

Step 4 — Output
- Summary of what changed
- 🔴 Critical (blocks merge)
- 🟠 Warnings (should fix)  
- 🟢 Suggestions (nice to have)
- Verdict: APPROVE or REQUEST CHANGES
