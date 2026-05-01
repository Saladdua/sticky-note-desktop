# Code Style Rules
# Location: .claude/rules/code-style.md
# Loads: every session, unconditionally

- Use TypeScript — never plain JavaScript
- `const` by default, `let` only when reassignment needed, never `var`
- Destructure imports: `import { foo } from 'bar'`
- Async/await over .then() chains
- Named exports over default exports (except pages/routes)
- No magic numbers — use named constants at top of file
- Error handling: always use try/catch on async functions, never swallow errors silently
- No `any` type — use `unknown` + type narrowing if truly unknown
- File names: kebab-case for files, PascalCase for components
