---
paths:
  - "src/api/**/*.ts"
  - "src/handlers/**/*.ts"
  - "src/routes/**/*.ts"
---
# API Rules
# Location: .claude/rules/api-conventions.md
# Loads: ONLY when working in API/handler/route files

- All handlers return consistent shape: `{ data, error }`
- Use zod for ALL request body and query param validation
- Never expose internal error details or stack traces to clients
- Always check authentication before authorization
- Rate limit sensitive endpoints
- Use GitNexus context() on any handler before editing it
- Log all errors with context (user id, route, timestamp) — never console.log
- HTTP status codes: 200 success, 201 created, 400 bad request, 401 unauth, 403 forbidden, 404 not found, 500 server error
