---
name: tdd
description: "Test-driven development through red-green-refactor and tracer bullet vertical slices. Use for test-first features, bug regression tests, integration tests, prevent this regression, or explicit TDD requests. Do NOT use for general review or Go test mechanics; use go-testing for table tests, httptest, mocks, benchmarks, and similar mechanics. Covers vertical slices, integration-test tracer bullets, bug-bound regressions, and deciding what behavior to test before implementation."
---

# Test-Driven Development

-> See `go-testing` skill for Go-specific test patterns and mechanics (table-driven tests, testify, httptest, goleak, fuzzing, benchmarks).

## Before Writing Any Test, Ask Yourself

- **Am I testing observable behavior, or internal wiring?** If the test would break on a rename of a private method, it's testing wiring.
- **Would this test survive a complete internal rewrite of the implementation?** If no, it's coupled to the wrong layer.
- **Am I writing the minimum test for the current behavior, or speculating about future requirements?** Speculative tests commit you to test structure before understanding the implementation.
- **Is this the first test (tracer bullet) or the Nth increment (loop)?** First test: prove the end-to-end path works. Nth test: add one observable behavior.

**The diagnostic signal**: your test breaks when you refactor, but behavior hasn't changed. That test is coupled to implementation, not behavior.

**MANDATORY — Read [tests.md](tests.md) before writing or reviewing any test in this session.** It defines the target with Good/Bad examples.
**MANDATORY — Read [mocking.md](mocking.md) before introducing any mock.** It defines when mocking is appropriate and when it is not.

## Anti-Pattern: Horizontal Slices

**DO NOT write all tests first, then all implementation.** This is "horizontal slicing" - treating RED as "write all tests" and GREEN as "write all code."

This produces **crap tests**:

- Tests written in bulk test _imagined_ behavior, not _actual_ behavior
- You end up testing the _shape_ of things (data structures, function signatures) rather than user-facing behavior
- Tests become insensitive to real changes - they pass when behavior breaks, fail when behavior is fine
- You outrun your headlights, committing to test structure before understanding the implementation

**Correct approach**: Vertical slices via tracer bullets. One test → one implementation → repeat. Each test responds to what you learned from the previous cycle. Because you just wrote the code, you know exactly what behavior matters and how to verify it.

```
WRONG (horizontal):
  RED:   test1, test2, test3, test4, test5
  GREEN: impl1, impl2, impl3, impl4, impl5

RIGHT (vertical):
  RED→GREEN: test1→impl1
  RED→GREEN: test2→impl2
  RED→GREEN: test3→impl3
  ...
```

## Workflow

### 1. Planning

Before writing any code, ask yourself:
- What is the public interface? (Don't design tests around internals you haven't built yet.)
- Which behaviors matter most? (You can't test everything — confirm with the user.)
- Can I write a tracer bullet test that proves the end-to-end path works? (If not, why not?)
- What does "done" look like? (Exit condition: all agreed behaviors have a passing test.)

**MANDATORY — Read [deep-modules.md](deep-modules.md) and [interface-design.md](interface-design.md) before designing the interface.** They define testability patterns.

Ask the user: "What should the public interface look like? Which behaviors are most important to test?"

**Exit Planning when:** you have a list of behaviors (not implementation steps) and user approval on the scope.

### 2. Tracer Bullet

Write ONE test that confirms ONE thing about the system:

```
RED:   Write test for first behavior → test fails
GREEN: Write minimal code to pass → test passes
```

This is your tracer bullet — proves the end-to-end path works.

Ask yourself: **Is this test verifying a real end-to-end path, or am I testing a stub?** A stub passing is not a tracer bullet.

**Exit Tracer Bullet when:** one real behavior is tested and passing end-to-end.

### 3. Incremental Loop

For each remaining behavior:

```
RED:   Write next test → fails
GREEN: Minimal code to pass → passes
```

Each cycle, ask yourself:
- **What is the next most important behavior?** (Don't write the easy test — write the one that matters.)
- **Am I writing only enough code to pass THIS test?** Speculative code means you've outrun the tests.

**MANDATORY — Read [mocking.md](mocking.md) before introducing any mock in this loop.**

**Exit the loop when:** all agreed behaviors from Planning have a passing test. If new behaviors emerge, surface them explicitly — don't silently expand scope.

Rules:
- One test at a time
- Only enough code to pass current test
- Don't anticipate future tests
- Keep tests focused on observable behavior

### 4. Refactor

After all tests pass, ask yourself:
- **Is there duplication that reveals a missing abstraction?**
- **Are any modules shallow (complex interface, thin implementation)?**
- **Does the new code reveal anything about the existing code that should change?**

**MANDATORY — Read [refactoring.md](refactoring.md) and [deep-modules.md](deep-modules.md) before refactoring.**

**Never refactor while RED.** Get to GREEN first, then refactor.

**Exit Refactor when:** tests still pass and no remaining duplication or shallow modules are visible.

### 5. Verify

After each cycle, run the build verification chain: `fmt → build → vet → lint → test`. Don't batch this to the end — catching lint issues early is cheaper than rewriting.

When debugging a reported bug: **reproduce first, read code second.** Run the exact failing command or test before reading source code. One real observation beats ten minutes of code reading.

### 6. Bug Fixes

Every bug fix starts with a failing test. No test, no proof, no fix.

```
RED:   Write test that fails due to the bug (proves the bug exists)
GREEN: Fix the bug, test passes (proves the fix works)
DONE:  Test stays forever as regression guard (prevents reintroduction)
```

Never mark a bug-fix task complete without a regression test. If existing tests already cover the failure mode, explicitly state which test and why it's sufficient — don't silently assume coverage.

**Bug-bound regression protocol** — the test and the fix must be committed **together** and traceable to the reported bug:

1. Reproduce the bug with the exact user-reported command. Record the command, the observed output, and the expected output.
2. On the buggy commit (before the fix), the new test must **fail with a diagnostic that names the bug** — not a compile error, not a timeout, but an assertion that reads like the bug report. Verify this by running the test against `HEAD` before applying the fix.
3. Apply the fix. The same test now passes.
4. Commit the test **and** the fix in the same commit (or in an atomic PR). A commit that only adds the fix without the test is invalid — a future refactor can silently reintroduce the bug.
5. Reference the bug ID (issue link, incident ticket, or reproduction case) in the test name or a comment on the test. The next agent seeing this test must be able to trace it back to the bug it guards against.

Rule of thumb: if the test would still pass on the pre-fix code, it does not guard the bug. Delete it and write a real one.

### 7. Mutation graduation

After green + refactor, run mutation testing on the changed module. Surviving mutants are missing tests, not tolerable noise.

A mutant is a small semantic change to your production code (flip `>` to `>=`, replace `+` with `-`, invert a boolean, return the zero value). If your test suite still passes after the mutation, your tests do not exercise the mutated behavior.

Per-stack tooling:

| Stack | Tool | Command |
|---|---|---|
| Go | [go-mutesting](https://github.com/avito-tech/go-mutesting) or `mewt` | `go-mutesting ./internal/mypackage/` |
| Rust | [cargo-mutants](https://mutants.rs) | `cargo mutants --file src/mymodule.rs` |
| TypeScript / JS | [Stryker](https://stryker-mutator.io) | `npx stryker run --mutate 'src/mymodule/**/*.ts'` |
| Python | [mutmut](https://github.com/boxed/mutmut) or `cosmic-ray` | `mutmut run --paths-to-mutate=src/mymodule` |
| Java / Kotlin | [PIT](https://pitest.org) | `mvn org.pitest:pitest-maven:mutationCoverage` |

Graduation gate:

- **Any surviving mutant** = at least one missing test. Write it before merging.
- **Timeouts / equivalent mutants** are legitimate escapes — record them in the receipt so the next agent knows they were considered, not ignored.
- Run mutation on **the module you changed**, not the whole repo. Full-repo mutation is a nightly job, not a per-PR gate.
- The mutation score is a **counter-metric to line coverage**: a module with 95% line coverage and 40% mutation score has tests that touch lines without asserting behavior. That is not tested code.

Exit graduation when: mutation score on the changed module has no un-triaged surviving mutants.

## Checklist Per Cycle

```
[ ] Test describes behavior, not implementation
[ ] Test uses public interface only (package foo_test)
[ ] Test would survive internal refactor
[ ] Code is minimal for this test
[ ] No speculative features added
[ ] gofumpt + build + vet + lint pass
```

## NEVER

- **NEVER refactor while RED** — you can't distinguish whether tests start passing because the implementation was correct or because the refactor accidentally fixed it; the binary red/green signal becomes meaningless and you lose the only proof of causality
- **NEVER write all tests first, then all implementation (horizontal slicing)** — tests written against an unimplemented interface test imagined behavior, not actual behavior; you commit to test structure before understanding the implementation, and your tests end up sensitive to the wrong things
- **NEVER mock internal collaborators** — if you control the collaborator, the mock tests implementation structure rather than observable behavior; any internal rename breaks the test without proving anything about external correctness
- **NEVER mark a bug-fix complete without a regression test** — without a test, there is no proof the fix works, no guard against reintroduction, and no signal to the next developer that this code path is load-bearing; the bug will return silently
- **NEVER write a test that accesses private methods or internal state** — it breaks on every refactor even when external behavior is unchanged, making the test suite a maintenance burden and discouraging the refactoring that keeps code healthy
