---
description: Find and suggest tests for uncovered code
argument-hint: "<package-path>"
---

Analyze test coverage for a package and suggest tests for uncovered code paths.

## Step 1: Detect Project Language

Check for project markers in the repository root:
- `go.mod` → **Go**
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

If multiple markers exist, prefer the one closest to the target path ($1). If none are found, ask the user.

For **Go**: load the `go-testing` and `go-dev` skills.

## Step 2: Run Coverage

**Go:**
```
go test -coverprofile=coverage.out -covermode=atomic ./$1/...
```

**Rust:**
```
cargo llvm-cov --lcov --output-path lcov.info -- --manifest-path $1/Cargo.toml
```
If `cargo-llvm-cov` is not installed, fall back to:
```
cargo test --manifest-path $1/Cargo.toml -- --nocapture 2>&1
```
and note that line-level coverage requires `cargo-llvm-cov`.

**TypeScript/JavaScript:**
Check for a coverage script in package.json first. Otherwise:
```
npx vitest run --coverage --reporter=text $1
```
or if jest is used:
```
npx jest --coverage --collectCoverageFrom='$1/**/*.{ts,tsx,js,jsx}' $1
```

If tests fail, note the failures but continue with whatever coverage data was generated.

## Step 3: Analyze Coverage

**Go:**
```
go tool cover -func=coverage.out
```
Identify functions with less than 80% coverage, sorted by coverage percentage (lowest first).

Parse uncovered line ranges:
```
grep ":0$" coverage.out | head -40
```

**Rust:**
Parse the lcov.info for uncovered lines, or use:
```
cargo llvm-cov report
```

**TypeScript/JavaScript:**
Parse the text coverage output. Look for files with less than 80% branch or line coverage.

## Step 4: Read Uncovered Code

For each function with low coverage:
1. Read the full function source
2. Identify the uncovered branches: error paths, edge cases, switch cases, early returns
3. Categorize each uncovered path by risk:
   - **High risk**: error handling, security checks, data validation
   - **Medium risk**: business logic branches, state transitions
   - **Low risk**: logging, metrics, debug paths

## Step 5: Read Existing Tests

Read the test files for the package to understand:
- Current test style (table-driven, subtests, fixtures, etc.)
- Available test helpers, stubs, and mocks
- What's already covered

**Go**: Load the `go-testing` skill for test conventions (table-driven, testify, stubs).
**Rust**: Look for `#[cfg(test)]` modules and test helper patterns.
**TypeScript**: Look for describe/it blocks, test utilities, mock patterns.

## Step 6: Suggest Tests

For each uncovered path (ordered by risk, highest first):

### <function-name> (<current>% -> <projected>%)

**Uncovered path**: Describe what's not tested (e.g., "error branch when database returns ErrNotFound")

**Suggested test case**:
```
// Provide a concrete test case following the existing test style
// Use the project's test conventions (table-driven for Go, #[test] for Rust, describe/it for TS)
// Use the same stub/mock patterns already in the test file
```

**Why it matters**: Explain what bug this test would catch.

## Step 7: Output the Report

### Coverage Summary
| Package | Current | Target | Gap |
|---------|---------|--------|-----|

### Suggested Tests (by priority)
List all suggested test cases grouped by risk level.

### Quick Wins
Tests that would cover the most lines with the least effort.

Clean up generated coverage files when done:
```
rm -f coverage.out coverage.html lcov.info
```
