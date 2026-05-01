# /deploy Command
# Location: .claude/commands/deploy.md
# Usage: /deploy [environment]

Deploy to $ARGUMENTS environment.

Steps:
1. Run GitNexus `detect_changes({scope: "all"})` — confirm what's shipping
2. Run tests: `pnpm test`
3. Run lint: `pnpm lint`  
4. Run typecheck: `pnpm typecheck`
5. Read @../docs/deployment.md for environment-specific steps
6. Check .env variables are set correctly for $ARGUMENTS
7. Confirm with me before executing any deployment command
8. After deploy: verify health check endpoint responds
