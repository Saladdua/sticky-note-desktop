---
paths:
  - "src/components/**/*.tsx"
  - "src/pages/**/*.tsx"
  - "src/app/**/*.tsx"
---
# Frontend Rules
# Location: .claude/rules/frontend.md
# Loads: ONLY when working in component/page files

- Read DESIGN.md before building any component
- Use only Tailwind classes from the DESIGN.md spacing and color scale
- No arbitrary Tailwind values (e.g. no `w-[347px]`) — use scale values
- Components must be accessible: aria labels, keyboard nav, focus states
- Every interactive element needs hover + focus + disabled states
- Mobile-first: build small breakpoint first, then scale up
- No inline styles — Tailwind only
- Images must have alt text
- Use GitNexus query() to check if a similar component exists before building a new one
