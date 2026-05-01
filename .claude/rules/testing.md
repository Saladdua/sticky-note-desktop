# Testing Rules
# Location: .claude/rules/testing.md
# Loads: every session, unconditionally

- Write tests alongside implementation — never after
- Test file location: same folder as the file being tested, named `*.test.ts`
- Every new function needs at minimum: happy path + one edge case test
- Mock external services (DB, APIs) — never hit real services in tests
- Use descriptive test names: `it('returns 404 when user does not exist')`
- Don't test implementation details — test behavior and outputs
- Use GitNexus impact() to find what tests might break before changing a function
