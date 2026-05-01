# /ui Command
# Location: .claude/commands/ui.md
# Usage: /ui [component description]

Build a UI component: $ARGUMENTS

Steps:
1. Read ./DESIGN.md in project root — follow it exactly
2. If no DESIGN.md exists, ask me which style to use from:
   ~/.claude/repos/awesome-design-md/design-md/
3. Use GitNexus `query({query: "$ARGUMENTS"})` to check if similar component exists
4. If it exists: read it with `context()` and extend it — don't duplicate
5. Build the component following the design system colors, typography, spacing
6. Write a basic test for the component
7. Never use arbitrary Tailwind values — only values from the DESIGN.md scale
