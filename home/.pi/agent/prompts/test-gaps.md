---
description: Find untested behaviors and suggest test cases
argument-hint: "<file | function | package-path>"
---

Analyze code for behavioral test gaps — untested edge cases, error paths, and state transitions — and suggest concrete test cases.

This is different from `/coverage` which looks at line coverage. This template focuses on **what behaviors are missing from tests**, regardless of whether lines are technically "covered."

## Step 1: Detect Language and Load Skills

Check for project markers in the repository root:
- `go.mod` → **Go**: Load `go-testing` and `go-dev` skills.
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

## Step 2: Identify the Target

Parse the argument ($@):

- **file path**: Analyze all functions in the file.
- **function name**: Find the function and analyze it specifically.
- **package/directory path**: Analyze the full package (prioritize public API).

Locate the target:
```
grep -rn "func.*<name>" --include="*.go" --include="*.rs" --include="*.ts" .
```

## Step 3: Read the Code

1. Read the target source files completely.
2. Read the corresponding test files completely.
3. Understand the types, interfaces, and dependencies involved.

## Step 4: Catalog Existing Test Behaviors

For each test, note what behavior it actually verifies:
- What input/state does it set up?
- What assertion does it make?
- What execution path does it exercise?

Build a list of **tested behaviors** per function/method.

## Step 5: Identify Behavioral Gaps

For each function/method, systematically check for untested behaviors:

### Input boundaries
- Zero values, empty inputs, nil/null
- Maximum/minimum values, boundary integers
- Unicode, special characters, very long strings
- Invalid types or formats

### Error paths
- Every `return err` / `Err()` / `throw` path — is there a test that triggers it?
- External dependency failures (network, disk, DB)
- Timeout and cancellation behavior
- Partial failures (some items succeed, some fail)

### State transitions
- Initial state → first operation
- Repeated operations (idempotency)
- Concurrent access (if applicable)
- State after error recovery

### Conditional branches
- Every `if/else`, `switch/match` arm
- Short-circuit evaluations
- Default/fallback cases

### Contract obligations
- Does the function's documented behavior match what tests verify?
- Are invariants (pre/post conditions) tested?
- If it implements an interface/trait, are all methods tested for the contract?

### Interaction patterns
- Does the function call dependencies correctly? (right arguments, right order)
- Are side effects verified? (writes, notifications, metrics)
- Is cleanup verified? (defer, finally, Drop)

## Step 6: Categorize by Risk

Group gaps into:

- **Critical gaps** — Error handling, security validation, data integrity that could cause production failures if untested
- **Important gaps** — Business logic branches, state transitions, edge cases that could cause subtle bugs
- **Nice-to-have gaps** — Defensive checks, cosmetic behaviors, rare edge cases

## Step 7: Suggest Concrete Test Cases

For each gap (ordered by risk), provide:

### Gap: <brief description>

**Function**: `function_name` in `file_path`
**Untested behavior**: What specific behavior is missing (e.g., "returns ErrNotFound when key doesn't exist in cache")
**Risk if untested**: What could go wrong in production

**Suggested test**:
```
// Concrete test case in the project's existing test style
// Match patterns from existing tests: table-driven (Go), #[test] (Rust), describe/it (TS)
// Use the same stubs/mocks/helpers already in the test file
```

**Go-specific** (from `go-testing` skill):
- Use `_test` package (black-box) unless testing unexported internals
- Table-driven with meaningful subtest names
- `require` for setup/preconditions, `assert` for test assertions
- Hand-written stubs over mock frameworks

**Rust-specific**:
- `#[test]` with descriptive names
- Use `assert_eq!`/`assert!` with context messages
- Separate test modules for integration vs unit

**TypeScript-specific**:
- `describe/it` with readable names
- Proper async test patterns
- Mock dependencies at module boundaries

## Step 8: Output the Report

### Summary
- **Target**: what was analyzed
- **Existing tests**: X test functions covering Y behaviors
- **Gaps found**: N total (C critical, I important, H nice-to-have)

### Critical Gaps
List each with suggested test.

### Important Gaps
List each with suggested test.

### Nice-to-Have Gaps
List each with suggested test.

### Quick Wins
Gaps where a single test case covers the most untested behavior with the least effort.

Do NOT make any changes to the code or write any test files. Only output the analysis and suggestions.
