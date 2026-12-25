---
name: coding-discipline
description: "Universal coding discipline for regression tests, background-job observability, export restraint, linter suppression, exact-command reproduction, and pre-PR verification. Use when writing, reviewing, debugging, or fixing code, especially before claiming work is done. Do NOT replace language or domain guidance such as go-dev or kubernetes. Triggers include bug fix, regression test, PR discipline, background job, long-running process, export, test coverage, build verification, and comment policy."
---

# Coding Discipline

Language-agnostic principles for every coding task.

## Verification Evidence

A completion claim needs observable evidence: the exact command, result, and source state tested.
For a clean checkout, record HEAD. For uncommitted work, also identify the staged/unstaged diff and
relevant untracked file contents; HEAD alone does not identify the code under test. Regenerate
stale evidence after source changes, or state what has not been reverified.

Tests may change with the implementation. A bug regression test must fail on the unpatched code
and pass with the fix; review test changes for weakened assertions rather than requiring separate
commits. Coverage alone is not correctness. Use risk-appropriate counterchecks, such as malformed
input, harmless lookalikes, or mutation testing, without inventing mandatory metrics for every task.

See [proof-of-work](../proof-of-work/SKILL.md) for durable evidence and
[verify](../verify/SKILL.md) for independent review.

---

## Testing

- Test behavior through public interfaces, not implementation details
- Black-box only — never peek at internals from tests
- Mock at system boundaries (HTTP, DB, filesystem), not internal collaborators
- Low coverage = missing behavior tests, not missing exports

## Bug Fixes

1. Inspect command safety first, then reproduce the exact failing scenario in a bounded fixture or safe environment
2. Write a failing test that captures the bug
3. Fix the code, test turns green
4. Test stays forever — no regression

No test, no proof, no fix. Every bug fix MUST include a regression test that:
- Fails without the fix (proves the bug existed)
- Passes with the fix (proves the fix works)
- Guards against reintroduction forever

If existing tests already cover the exact failure mode, note which test and why it's sufficient.

**Before marking a bug fixed:**

| Check | Why |
|---|---|
| Does a test fail on the unpatched code? | Without this, you cannot prove the bug existed at that path |
| Does the same test pass with the fix? | Without this, the test may pass for wrong reasons |
| Is the test asserting behavior, not internals? | Internal assertions break on refactor, creating false failures |
| Did you reproduce the exact command safely, or record why a fixture was needed? | Preserve the failure's arguments and environment without risking production, data loss, or unapproved cost |

## Linters

- Read the project lint config before writing code
- Fix code, never suppress with blanket exclusions
- Inline nolint only when the linter is genuinely wrong — with a reason

## Build Verification

After each logical change, run the repository's applicable format, build, lint, and test checks.
Use the narrowest bounded domain checks specified by the repository; do not invent missing build
steps or run real installers/deployments as verification. Report checks not run and why.

## Comments

Last resort. Code reads clearly on its own.

Never: what the code does, obvious behavior, closing braces.
Only: why something non-obvious exists, external constraints, links to specs/RFCs.

If a comment explains what code does, rewrite the code.

## Exports

Export for consumers, not for tests. If only tests need it, the test is wrong.

## Debugging

1. Inspect safety before executing an unfamiliar command
2. Reproduce before choosing a fix; use a fixture for destructive, privileged, paid, or production actions
3. Check actual output, preserve the exact arguments/environment, and report reproduction limits

## PR Discipline

- Fix PRs are minimal — no bundled improvements, refactors, or new features
- One concern per PR — if tempted to refactor nearby code, make a separate PR
- Apply humanizer before posting PR descriptions and comments
- Run lint AND check GH comments before calling review done

## Background Jobs & Long-Running Processes

- All long-running background jobs MUST emit incremental timestamped logs
- Log: items scanned, items processed, errors with identifiers, final counts
- Never just a final summary — the intermediate state must be observable
- If a job can get stuck, it must be debuggable from its log alone

**Log entry quality table:**

| Pattern | Problem |
|---|---|
| `"processed 1000 items"` (final only) | If job stalls at item 600, log is silent — no way to know where it died |
| `"error processing item"` (no ID) | Cannot identify which item failed; impossible to retry selectively |
| `"started"` then `"done"` | Provides zero observability into intermediate state or partial failures |
| `"[timestamp] scanned 45/1000, processed 40, errors: 2 (ids: X, Y)"` | ✓ Fully debuggable from log alone |

## NEVER

- **NEVER suppress linter warnings with blanket exclusions** — suppressions accumulate silently; within weeks the team stops seeing real warnings and real issues pile up as invisible, untriaged debt
- **NEVER log only a final summary in background jobs** — if the job stalls mid-run the summary never arrives; the intermediate log is the only window into where it died and what it had already processed
- **NEVER bundle refactors or improvements into a fix PR** — reviewers cannot isolate the bug fix from unrelated changes; when a regression appears later, the source is untraceable
- **NEVER write a test that requires exporting an internal symbol** — exporting for test visibility hides the real problem: the test is asserting implementation details, not behavior; low coverage means missing behavior tests, not missing exports
- **NEVER run a destructive, production, privileged, or paid command merely to reproduce a bug** — inspect its definition and use a bounded fixture or obtain explicit approval
- **NEVER write a comment that describes what the code does** — it rots the moment the code changes, creating documentation that actively misleads; if the code needs explaining, rewrite the code
