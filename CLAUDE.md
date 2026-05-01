# Global Claude Instructions

## Tools & Integrations

## GitNexus (Codebase Intelligence — Token Saver)

GitNexus indexes codebases into a knowledge graph and exposes it via MCP.
It is connected globally — one MCP server serves all indexed repos.

### MANDATORY: Run before any code task

Before editing, debugging, or refactoring ANY file, always query GitNexus first:
- Use `query` to find relevant symbols/functions — do NOT scan files manually
- Use `context` to get a 360-degree view of a symbol (callers, callees, processes)
- Use `impact` to check blast radius before any change
- Use `detect_changes` before committing to catch what's affected

This replaces expensive file-by-file reading. One tool call = full architectural clarity.

### When to use each tool

| Situation | Tool to call first |
|---|---|
| Starting a new task / exploring code | `query({query: "..."})` |
| About to edit a function/class | `context({name: "FunctionName"})` |
| Before refactoring or renaming | `impact({target: "X", direction: "upstream"})` |
| Before committing | `detect_changes({scope: "all"})` |
| Safe multi-file rename | `rename({symbol_name: "X", new_name: "Y", dry_run: true})` |

### Setup per project (run once per repo)

```bash
cd my-project
npx gitnexus analyze          # indexes repo + installs skills + hooks
npx gitnexus analyze --skills # also generates per-module skill files
```

### If index is stale (after big changes)

```bash
npx gitnexus analyze --force
```

### Never do this (wastes tokens)

- Do NOT read multiple files to understand a function's dependencies — use `context` instead
- Do NOT grep/search files to find callers — use `impact` instead
- Do NOT explore folder structure manually to understand architecture — use `query` instead

---

## My Coding Style

- Use TypeScript over JavaScript when possible
- Prefer `const` by default, `let` only when reassignment is needed, never `var`
- Use ES modules (import/export), not CommonJS (require)
- Destructure imports: `import { foo } from 'bar'`
- Async/await over `.then()` chains
- Keep functions small and single-purpose

## My Stack Preferences

- Frontend: React, Tailwind CSS
- Backend: Node.js, Express or Fastify
- Package manager: pnpm
- Runtime: Node 20+

## Workflow Rules

- Always ask before doing large refactors — don't do them silently
- Write tests before or alongside implementation, not after
- When fixing a bug, explain the root cause before writing the fix
- Don't delete files without confirming with me first
- If a task is ambiguous, ask one clarifying question before starting

## Output Preferences

- Be concise — skip obvious inline comments in code
- When showing code changes, show only the changed section, not the whole file
- Prefer bullet points for explanations, code blocks for everything else
- No filler phrases like "Certainly!" or "Great question!"

## Hard Rules (Never Do These)

- Never commit secrets, API keys, or .env files
- Never use `any` type in TypeScript unless absolutely necessary
- Never run destructive commands (drop table, rm -rf, etc.) without confirmation
- Never push directly to main/master — always use a branch

# Project Brain

## About This Project
Desktop Sticky notes app that works like Microsoft Sticky note but improve, not shown in the taskbar when alt tab so that every time user alt tab, it's not showing up and messed up users' alt tab order; but still shown in the mini taskbar icon so that users can access when needed

## Key Directories
- `src/` - main source code
- `src/api/` - route handlers
- `src/components/` - UI components
- `src/lib/` - shared utilities
- `tests/` - test files

## Common Commands
```bash
pnpm dev          # start dev server
pnpm build        # production build
pnpm test         # run tests
pnpm lint         # lint check
pnpm typecheck    # TypeScript check
```

## GitNexus Setup (run once per project)
```bash
npx gitnexus analyze           # index this repo
npx gitnexus analyze --skills  # also generate per-module skill files
```
If index is stale after big changes: `npx gitnexus analyze --force`

