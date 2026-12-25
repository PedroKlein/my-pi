---
name: proof-of-work
description: "Implementation discipline that turns build claims into durable proof artifacts. Use while building features or fixing bugs with frozen acceptance criteria, strict verification, TDD, prove it works, or show evidence. Do NOT use for planning or post-work verification; use verify after implementation. Covers implementation with frozen criteria, bug-bound regression evidence, build-mode verification, and evidence that a blind reviewer can inspect."
---

# Proof of Work: Evidence Over Claims

For every piece of work, produce an artifact that a blind reviewer can inspect to
confirm the work was done. The reviewer never saw your implementation session.
They see only: the plan, the criteria, and your proof artifacts.

## Meaningful Assertions

The core of proof-of-work is showing WHAT was tested, not just that tests passed.

Not this:
```
✓ 52 tests passed
```

This:
```
✓ freezeTask throws when no criteria defined
  Assert: expect(() => freezeTask(graph, "task-1")).toThrow("no acceptance criteria")
✓ frozen task blocks criterion updates
  Assert: expect(() => updateTask(graph, "task-1", { acceptanceCriteria: [...] })).toThrow("frozen")
```

Before claiming tests prove your work:

| Check | Why |
|-------|-----|
| Would the test FAIL if you reverted your change? | Proves it exercises your code |
| Does the assertion check behavior, not implementation? | Survives refactoring |
| Is there at least one error/edge case test? | Happy path alone proves little |
| Does the test use realistic inputs? | Toy inputs miss real bugs |

## Criterion-Mapped Evidence

The highest level of proof: each acceptance criterion maps to a named test or artifact.

```
### Acceptance Criteria Mapping
- AC1: "Frozen tasks reject updates" → test: freezeTask.throws-when-frozen
- AC2: "API returns 201 on create" → transcript: curl POST /tasks → 201
- AC3: "UI shows success state" → screenshot: proof/create-success.png
```

A reviewer can verify each AC without reading implementation code.

## Anti-Patterns

- **Testing the mock** — assertion verifies mock setup, not real code. Ask: "If I deleted my implementation, would this test still pass?" If yes → testing the mock.
- **Tautological tests** — `expect(fn()).toBeDefined()` proves existence, not behavior.
- **Coverage theater** — touching lines without exercising edge cases or error paths.
- **"Tests pass" without showing assertions** — reviewer can't verify what was tested.
- **Happy path only** — one golden-path test; no error, edge, or boundary tests.
- **Existing tests "good enough"** — if tests exist but don't meet the checklist above, add assertions. Show the before/after diff as evidence.
- **Screenshot of code** instead of screenshot of running behavior — code is not evidence of behavior.

## Evidence by Work Type

| Work type | Required proof |
|-----------|---------------|
| Code changes | Test output showing meaningful assertions (see above) |
| UI work | Screenshots via `agent_browser` showing the rendered state |
| API work | Request/response transcripts with expected output |
| Documentation | Diff showing content improvement (not just reformatting) |
| Refactoring | Tests still pass + diff review showing no behavior change |
| Performance | Benchmark before/after with statistical significance |
| Config changes | Before/after state comparison (kubectl diff, env diff) |

## Promote Failures to Tests

When a reviewer finds a bug or re-verification catches a regression:

1. Reviewer says: "Input: empty array causes crash on line 42"
2. Fix the bug
3. Write a test reproducing the exact failure: `expect(() => fn([])).not.toThrow()`
4. That test permanently guards against reintroduction

Every verification failure that becomes a test compounds the value of the review. The test suite learns what reviewers keep catching.

## Evidence-SHA binding

Every proof artifact must record the exact **source state** it was generated against. Evidence that cannot be traced back to a specific commit is anecdote, not proof.

Threat model: SHA binding is **non-cryptographic provenance**. It prevents stale evidence from being mistaken for current evidence, but it does not prove a trusted party ran the command and it does not prevent someone who can edit files from forging a receipt. For untrusted contributors, release gates, regulated work, or cross-org handoff, require signed commits, signed receipts, or an external timestamped attestation in addition to SHA binding.

At the top of every evidence bundle (test output log, screenshot record, receipt JSON) record:

```
git_sha: <full 40-char SHA of HEAD when the evidence was produced>
git_status: <output of `git status --porcelain` — must be empty for shipping evidence>
generated_at: <ISO-8601 UTC timestamp>
```

Rules:

- **Dirty tree = invalid evidence.** If `git status --porcelain` is non-empty, the evidence is stale the moment it lands. Either commit and re-run, or mark the receipt `provisional`.
- **SHA drift = re-verify.** If the current HEAD differs from the recorded SHA, the receipt no longer proves anything about current code. Rerun before shipping.
- **Merges invalidate downstream evidence.** After a rebase or merge, receipts for the touched files must be regenerated.

A reviewer's first check is: does the SHA in this receipt match the SHA I am reviewing? If no → reject without reading the rest.

## Counter-metric per gate

Every quality metric can be gamed. Pair each metric with a **counter-metric** that becomes harder to move as the primary metric is gamed — this is the operational form of Goodhart's Law defense.

| Primary metric | Counter-metric | Why the pair works |
|---|---|---|
| Line coverage % | Mutation score (surviving mutants) | High coverage with poor assertions kills mutants; both together force meaningful tests |
| "Tests pass" | No test was modified in the same commit as the code it tests | Cheapest way to make a test pass is to loosen it; the counter forbids the shortcut |
| Style / lint compliance | Cyclomatic complexity per function | Auto-formatters make style trivial; complexity resists formatting and rewards genuine simplification |
| Perf benchmark green | Fixture is representative of production data | Toy fixtures inflate perf numbers; the counter forces the fixture to match reality |
| Coverage of new lines | The new coverage is bound to a specific bug ID or acceptance criterion | Coverage padding writes tests that touch lines without asserting behavior |
| CI is green | An independent verifier ran with fresh context and locked rubric | Green CI can be produced by a skipped or xfailed test; the counter needs a human/agent judgment anchored in criteria |
| Type-checker clean | No new `any` / `interface{}` / `unwrap()` / `# type: ignore` introduced | Types can be defeated by escape hatches; the counter tracks the escape hatches |
| Docs updated | Docs answer a question a new reader would ask, not restate the diff | Restated diffs pass any "docs updated" gate without teaching anything |

When you claim a gate has passed, name its counter-metric in the same breath. A gate without a counter-metric is a lever waiting to be pulled.

## pass^k over pass@k · deterministic pass

For an agent whose per-run success probability is 70%, `pass@3` (any run passes) is 97.3% — but `pass^3` (all three runs pass) is only 34.3%. If a run passes once out of three tries, that is not evidence — it is noise.

Enforce:

- **Retry-passed = fail.** A test that passes on `--retry 2` and fails without retry is a failing test. Flaky is fail.
- **Deterministic reproduction is part of the evidence.** The receipt records the exact command; running the same command against the same SHA must produce the same result.
- **When variance is unavoidable** (LLM-in-the-loop, network, timing) declare the tolerance up front in the acceptance criterion and record the seed / temperature / clock in the receipt. "Passed in one of three attempts" is never acceptable unless the AC explicitly says so.
- **Publish the k.** Say `pass^3=3/3` (deterministic across 3 runs) instead of `pass@3=3/3` (at least one passed). The exponent is honest; the at-symbol is not.

## NEVER

- **NEVER claim "tests pass" without showing the assertions** — unverifiable claim
- **NEVER skip proof because "it's obvious"** — if it's obvious, proving it is fast
- **NEVER produce evidence before loading task references** — skills, files, and memory keys inform what constitutes valid proof
- **NEVER accept a test that passes with implementation deleted** — that's a mock test, not proof
- **NEVER submit proof without mapping to criteria** — unmapped evidence doesn't demonstrate completion
