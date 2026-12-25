---
description: Review the current branch's PR diff with Go-specific criteria
argument-hint: "[base-branch | PR-URL | PR-number]"
---

Review the current branch's PR diff thoroughly using Go-specific review criteria. Produce a structured review report.

## Step 0: Load Go Skills

Before reviewing, load ALL of these skills to use as review criteria. Read each SKILL.md completely:

1. **go-dev** — idiomatic Go conventions, error handling, interfaces, package structure, naming
2. **go-testing** — table-driven tests, testify patterns, stubs, test organization
3. **go-safety** — nil panics, slice aliasing, map concurrent access, defensive coding
4. **go-concurrency** — goroutine lifecycle, channel ownership, race conditions, sync primitives

Apply every rule from these skills as review criteria in Step 3.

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

Analyze every change against the following criteria. Apply all rules from the Go skills loaded in Step 0.

### Correctness and Logic
- Off-by-one errors, nil dereferences, type assertion panics
- Missing edge cases, incorrect conditionals
- Unhandled return values
- Zero-value traps (uninitialized maps, nil slices vs empty slices)

### Go Error Handling (from go-dev skill)
- Errors wrapped with `%w` and lowercase messages
- No "failed" or "fail" prefix in error messages
- Meaningful context added at each wrapping layer
- No swallowed errors (`_ = fn()`)

### Go Interfaces and Design (from go-dev skill)
- Interfaces are consumer-defined, private (unexported), with `-er` suffix
- No `interfaces.go` files or producer-side interface definitions
- Constructor injection, functional options where appropriate
- Domain struct methods are pure (no I/O)
- Context is always the first parameter, never stored in structs

### Go Safety (from go-safety skill)
- Nil pointer dereferences, nil map writes, nil channel operations
- Slice append aliasing (callers mutating shared backing arrays)
- Numeric conversion overflow (`int64` → `int`, unsigned → signed)
- Defer in loops (resource leaks)
- Defensive copies for slices/maps returned from or passed to functions

### Go Concurrency (from go-concurrency skill)
- Every goroutine has a clear owner and exit condition
- Channel ownership is clear (who closes, who sends, who receives)
- No goroutine leaks — all goroutines are joined or cancelled
- Proper use of sync primitives (Mutex, RWMutex, Once, WaitGroup)
- Race conditions on shared state

### Security
- Hardcoded secrets, credentials, or tokens
- SQL injection, command injection
- Missing authorization checks, authentication gaps
- Sensitive data in logs

### Performance
- N+1 queries, unnecessary database round-trips
- Missing context cancellation or timeout propagation
- Unnecessary allocations in hot paths
- Unbounded loops or goroutine leaks

### Testing (from go-testing skill)
- Are new code paths covered by tests?
- Are tests black-box (`_test` package)?
- Are tests table-driven with meaningful names?
- Do tests use hand-written stubs (not mock frameworks)?
- Are `require` and `assert` used correctly (require to stop, assert to continue)?

### API Contract
- Breaking changes to public interfaces or API responses
- Missing input validation
- Changed error codes or response shapes

### Code Clarity (from go-dev skill)
- Package names: singular, no `utils`/`common`/`helpers`
- Go acronym casing (`ID`, `ACL`, `HTTP`, `URL`)
- Short variable names scoped to context
- No comments that restate what the code does — comments explain *why*
- Overly complex functions that should be split

## Step 4: Output the Review Report

### Summary

One paragraph: what the PR does, overall quality assessment, and whether it's ready to merge.

### Findings

Group findings by severity. For each finding:
- **File and line reference** (`file_path:line_number`)
- **What**: the issue, concisely
- **Why**: why it matters (bug risk, performance, convention violation, etc.)
- **Suggestion**: what the fix should look like (code snippet if helpful)

Severity levels:
- **Critical** — Bugs, security issues, data loss risks. Must fix before merge.
- **Warning** — Performance issues, missing error handling, test gaps. Should fix.
- **Suggestion** — Better patterns, clearer naming, minor refactors. Nice to have.
- **Nit** — Style, formatting, trivial preferences. Optional.

Omit severity sections that have no findings.

### Checklist

- [ ] Error handling follows conventions (wrapping with `%w`, lowercase, no "failed")
- [ ] Interfaces are consumer-defined and private
- [ ] Context is first parameter, not stored in structs
- [ ] Domain logic is pure (no I/O in domain methods)
- [ ] Tests are black-box, table-driven, with stubs
- [ ] No goroutine leaks or race conditions
- [ ] No nil-panic risks (maps initialized, pointers checked, type assertions guarded)
- [ ] No hardcoded secrets or credentials
- [ ] No breaking API changes (or they are documented)

Do NOT make any changes to the code. This is a read-only review.
