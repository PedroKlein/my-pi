---
description: Review the current branch's PR diff
argument-hint: "[base-branch | PR-URL | PR-number]"
---

Review the current branch's PR diff thoroughly and produce a structured review report.

## Step 0: Detect Language and Load Skills

Check for project markers in the repository root:
- `go.mod` → **Go**: Load `go-dev`, `go-testing`, `go-safety`, and `go-concurrency` skills. Apply all rules from those skills as review criteria.
- `Cargo.toml` → **Rust**
- `tsconfig.json` or `package.json` → **TypeScript/JavaScript**

Multiple languages are possible (e.g., Go backend + TypeScript frontend). Load skills for all detected languages.

## Step 1: Determine the Review Target

Check the argument provided (`$1`):

- **No argument**: Review the current local branch against `main`.
- **Branch name** (no `/` prefix, not a number, not a URL): Review the current local branch against that base branch.
- **PR URL** (starts with `https://`): Parse the owner, repo, and PR number from the URL.
- **PR number** (digits only): Use the number against the current repo.

### For local branch mode (no argument or branch name):

1. Get the current branch name:
   ```
   git rev-parse --abbrev-ref HEAD
   ```

2. Set the base branch: use `$1` if provided, otherwise `main`.

3. Get all commit messages since divergence:
   ```
   git log <base>..HEAD --pretty=format:"%h %s%n%b" --reverse
   ```

4. Get the diff summary:
   ```
   git diff <base>...HEAD --stat
   ```

5. Get the full diff:
   ```
   git diff <base>...HEAD
   ```
   If the diff exceeds 5000 lines, process it in chunks per file instead.

### For PR URL or PR number mode:

1. If a URL was provided, extract the owner/repo and PR number from the URL pattern `https://github.com/<owner>/<repo>/pull/<number>`.

2. Fetch PR metadata:
   ```
   gh pr view <number> --repo <owner>/<repo> --json title,body,state,baseRefName,headRefName,files
   ```
   Omit `--repo` if using a number and the current directory matches the repo.

3. Fetch the PR diff:
   ```
   gh pr diff <number> --repo <owner>/<repo>
   ```

4. Fetch commits:
   ```
   gh pr view <number> --repo <owner>/<repo> --json commits --jq '.commits[].messageHeadline'
   ```

## Step 2: Read Changed Files

For each file in the diff, read the full file (not just the diff hunks) to understand the changes in their full context. This is critical for catching issues that span beyond the diff.

For PR URL/number mode: use `gh api repos/<owner>/<repo>/contents/<path>?ref=<head-branch>` or check out the branch locally if in the same repo.

## Step 3: Review the Diff

Analyze every change against the following criteria. Be thorough — check each file, each function, each hunk.

### Correctness and Logic
- Off-by-one errors, nil/null dereferences, type mismatches
- Missing edge cases, incorrect conditionals
- Unhandled return values or errors

### Language-Specific Review

**Go** (apply rules from loaded skills):
- Error handling: wrapped with `%w`, lowercase messages, no "failed" prefix, no swallowed errors
- Interfaces: consumer-defined, private, `-er` suffix, no `interfaces.go`
- Safety: nil maps/pointers/channels, slice append aliasing, numeric conversion overflow, defer in loops
- Concurrency: goroutine lifecycle and ownership, channel ownership, race conditions, sync primitives
- Context: always first parameter, never stored in structs
- Domain purity: domain struct methods have no I/O

**Rust**:
- Error handling: proper use of Result/Option, no unnecessary unwrap/expect in non-test code, thiserror for library errors
- Ownership: unnecessary clones, missing borrows, lifetime issues
- Safety: unsafe blocks justified and minimal, proper Send/Sync bounds
- Concurrency: Arc/Mutex usage, deadlock risks, async task lifecycle
- Naming: snake_case functions, CamelCase types, SCREAMING_CASE constants

**TypeScript/JavaScript**:
- Type safety: proper typing (no unnecessary `any` or `as` casts), null/undefined handling
- Async: proper await usage, no floating promises, error handling in async paths
- Error handling: proper try/catch, no swallowed errors, typed error responses
- Imports: no circular dependencies, proper barrel exports

### Security
- Hardcoded secrets, credentials, or tokens
- Injection vulnerabilities (SQL, command, template)
- Missing authorization or authentication checks
- Sensitive data in logs or error messages

### Performance
- Unnecessary database round-trips or N+1 queries
- Missing timeout or cancellation propagation
- Unbounded loops, memory leaks, resource leaks

### Testing
- Are new code paths covered by tests?
- Are tests meaningful (not just happy-path)?
- Do tests actually assert the behavior introduced by the change?
- **Go**: black-box tests (`_test` package), table-driven, hand-written stubs, require vs assert
- **Rust**: `#[test]` organization, test helper patterns, proptest where applicable
- **TypeScript**: describe/it structure, proper mocking, async test patterns

### API Contract
- Breaking changes to public interfaces, APIs, or response shapes
- Missing input validation
- Changed error codes or response formats

### Code Clarity
- Overly complex functions that should be split
- Poor naming that doesn't communicate intent
- Dead code, unused imports, commented-out code

## Step 4: Output the Review Report

### Summary

One paragraph: what the PR does, overall quality assessment, and whether it's ready to merge.

### Findings

Group findings by severity. For each finding:
- **File and line reference** (`file_path:line_number`)
- **What**: the issue, concisely
- **Why**: why it matters (bug risk, performance, security, etc.)
- **Suggestion**: what the fix should look like (code snippet if helpful)

Severity levels:
- **Critical** — Bugs, security issues, data loss risks. Must fix before merge.
- **Warning** — Performance issues, missing error handling, test gaps. Should fix.
- **Suggestion** — Better patterns, clearer naming, minor refactors. Nice to have.
- **Nit** — Style, formatting, trivial preferences. Optional.

Omit severity sections that have no findings.

### Checklist

- [ ] No hardcoded secrets or credentials
- [ ] No breaking API changes (or they are documented)
- [ ] Error cases are handled, not swallowed
- [ ] New code paths have test coverage
- [ ] Code reads clearly without relying on comments
- [ ] No nil/null/undefined safety issues
- [ ] No resource leaks (goroutines, file handles, connections)

Do NOT make any changes to the code. This is a read-only review.
