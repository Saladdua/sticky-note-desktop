# Frontend Design Skill
# Location: .claude/skills/frontend-design/SKILL.md

When building any UI component or page:

Step 1 — Check design system
Read ./DESIGN.md from the project root.
If missing, ask user which style from ~/.claude/repos/awesome-design-md/design-md/

Step 2 — Check for existing components
Use GitNexus: `query({query: "component name"})` 
If found: use `context()` to read it, then extend — never duplicate.

Step 3 — Build following the design system
Apply colors, typography, spacing, components exactly as specified in DESIGN.md.
Follow the Do's and Don'ts section strictly.

Step 4 — Responsive + Accessible
Mobile-first. Every component needs: hover, focus, disabled states.
Add aria labels to all interactive elements.

Step 5 — Test
Write a basic render test alongside the component.

Reference: @../../docs/component-patterns.md for project-specific patterns.
