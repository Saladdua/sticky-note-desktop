# /review Command
# Location: .claude/commands/review.md
# Usage: /review [file or feature name]

Run a full code review on $ARGUMENTS.

Steps:
1. Use GitNexus `detect_changes({scope: "all"})` to see what changed
2. Use GitNexus `impact({target: "$ARGUMENTS"})` to check blast radius
3. Read .claude/agents/code-reviewer.md and follow its checklist
4. Read .claude/agents/security-auditor.md and run security checks
5. Output findings in this order:
   - Summary of changes
   - Critical issues (block merge)
   - Warnings (should fix)
   - Suggestions (nice to have)
   - Final verdict: APPROVE or REQUEST CHANGES
